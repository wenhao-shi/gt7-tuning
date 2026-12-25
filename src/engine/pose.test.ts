import { describe, expect, test } from "bun:test";
import { bump, DEG, drive, G, partMotion, roadHeight, sampleAt, straight, dampingSweep, type BumpCase, type CarModel, type Pose } from "./index.ts";

/** 只有几个数字的假车，测的是接口的约定，不是参考车 */
const damper = (c: number) => (v: number) => (v > 0 ? 0.65 : 1.3) * c * v;
const car = (c = 9000): CarModel => {
  const axle = { rollCenter: 0.06, motionRatio: 1.4, barTravel: 0.6, spring: (x: number) => 220e3 * x, bar: (x: number) => 1e5 * x,
    damper: damper(c), bumpStop: (x: number) => 4e5 * Math.max(x - 0.03, 0), rideHeight: 0.07, camber: 3 * DEG, camberGain: 0.6, toe: 0 };
  const grip = (n: number) => 1.5 * Math.max(n, 0) * (1 - 0.03 * (n / 3500 - 1));
  return {
    body: { mass: 1400, wheelbase: 2.6, track: 1.7, frontWeight: 0.48, cgHeight: 0.43, unsprung: 45, yawInertia: 2000, pitchInertia: 1700, rollInertia: 480, brakeFront: 0.7 },
    aero: { areas: () => ({ f: 1.3, r: 1.7, drag: 1 }) }, axle: { f: axle, r: { ...axle, rideHeight: 0.09 } },
    drive: { push: (v) => 333e3 / v, gearAt: () => ({ gear: 1, rpm: 6000 }), wheelRadius: 0.35, engineBrake: 1000, diff: { preload: 100, power: 0.3, coast: 0.4 } },
    tyre: { gripX: grip, gripY: grip, slip: (u) => 0.14 * u, grab: (a) => Math.min(a / 0.14, 1), slipRatio: 0.1, verticalRate: 340e3, verticalDamping: 0 },
  };
};
const A = car(), KERB: BumpCase = { road: { kind: "kerb", side: "right", start: 5, height: 0.05, ramp: 0.8 }, speed: 28, length: 70 };
/** pose.ts 开头写的那条关系：车轮收了多少，由车轮高度、底板高度和侧倾唯一决定 */
const holds = (c: CarModel, f: Pose) => f.wheels.forEach((w, i) => {
  const a = i < 2 ? "f" : "r", sign = i % 2 ? 1 : -1;
  expect(w.travel).toBeCloseTo(w.rise - (f.ride[a] - c.axle[a].rideHeight) + (sign * f.roll * c.body.track) / 2, 9);
});

test("过弯和过颠簸的每一帧都满足同一条几何关系", () => {
  for (const f of drive(A, { radius: 55, angle: 90, ease: 39 }).frames) holds(A, f);
  for (const f of bump(A, KERB).frames) holds(A, f);
});
test("过弯：车身往外倾时，外侧车轮的外倾角被扳直，内侧车轮往弯内倒得更少；防倾杆和弹簧读到的变形和侧倾一致", () => {
  const f = sampleAt(drive(A, { radius: 55, angle: 90, ease: 39 }), 100), [inner, outer] = f.wheels, still = 3 * DEG;
  expect(f.roll).toBeGreaterThan(0); expect(outer.lean).toBeLessThan(still); expect(inner.lean).toBeLessThan(-still);
  // 防倾杆只读到悬挂的那一份侧倾，轮胎压扁带来的那一份不经过它
  const squash = (outer.rise - inner.rise) / A.body.track;
  expect(squash).toBeLessThan(0); expect(partMotion(A, f, "f").bar).toBeCloseTo((f.roll + squash) * 0.6, 9); expect(partMotion(A, f, "f").spring).toBeGreaterThan(partMotion(A, f, "r").damper);
});

describe("过颠簸", () => {
  const run = bump(A, KERB);
  test("没碰到路肩之前停稳不动，四轮接地力是静载加下压力，车已经被压低", () => {
    const f = run.find("s", 3), q = 0.5 * 1.225 * 28 ** 2;
    f.wheels.forEach((w, i) => { expect(w.load).toBeCloseTo((1400 * G * (i < 2 ? 0.48 : 0.52) + q * (i < 2 ? 1.3 : 1.7)) / 2, 5); expect(w.travel).toBeGreaterThan(1e-3); expect(w.piston).toBeCloseTo(0, 9); });
  });
  test("只压右边：右轮升上去停在上面，左轮下的路面不动；晃完以后接地力回到开始时", () => {
    const end = run.frames.at(-1)!, start = run.frames[0].wheels[1];
    expect(end.wheels.map((w) => w.road)).toEqual([0, 0.05, 0, 0.05]); expect(end.wheels[1].rise - start.rise).toBeCloseTo(0.05, 3);
    expect(end.wheels[1].load).toBeCloseTo(start.load, -2); expect(run.settle!).toBeGreaterThan(0.1);
  });
  test("按时间和按里程查到同一刻，超出范围停在首尾；同一辆车同一种情形只算一次", () => {
    expect(run.find("s", 28)).toBe(run.find("t", 1)); expect(run.find("t", 1e9)).toBe(run.frames.at(-1)!); expect(bump(A, KERB)).toBe(run);
  });
  test("粗糙路面上，阻尼太小和太大都让接地力波动变大，最好的在中间", () => {
    const rough: BumpCase = { road: { kind: "rough", side: "both", start: 0, roughness: 16e-6 }, speed: 50, length: 150 };
    const list = dampingSweep(A, rough, [0.1, 0.3, 0.6, 1, 2, 4]).map((p) => p.variation[1]), best = Math.min(...list);
    expect(best).toBeLessThan(list[0]); expect(best).toBeLessThan(list.at(-1)!);
  });
  test("路面：左右只影响该影响的一侧，起点之前是平的", () => {
    expect(roadHeight(KERB.road, "left", 50)).toBe(0); expect(roadHeight(KERB.road, "right", 5)).toBe(0); expect(roadHeight(KERB.road, "right", 50)).toBe(0.05);
  });
});
test("直道：最高车速是推力等于阻力的地方；越快加得越慢", () => {
  const { topSpeed, frames, time } = straight(A);
  expect(topSpeed).toBeCloseTo(Math.cbrt(333e3 / (0.5 * 1.225)), 3);
  expect(time(100 / 3.6, 200 / 3.6)).toBeGreaterThan(3); expect(time(200 / 3.6, 200 / 3.6)).toBe(0); expect(time(30, 1000)).toBe(Infinity);
  expect(frames.at(-1)!.ax).toBeLessThan(frames[0].ax);
});
