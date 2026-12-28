import { describe, expect, test } from "bun:test";
import { buildPath, drive, G, PHASES, rates, sampleAt, stanceOf, tyresOf, type Axle, type CarModel, type Frame } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../library/index.ts";
import { buildCar } from "./index.ts";

/*
 * 受力自己对不对得上：每一条都只用牛顿定律和零件自己的受力规律另算一遍，不用求解器里的式子。
 * 摆臂直接传走多少载荷，看每根轴真正的侧向力；车头转动、左右后轮推得不一样，都会在前后轴之间搬走一点侧向力。
 */
type B = Partial<Setup>;
const make = (b: B = {}) => buildCar({ ...DEFAULT_SETUP, ...b });
/** 默认、差速器最紧、束角推到头、一头高一头低、压到缓冲块 */
const SETS: B[] = [{}, { "diff.initial": 60, "diff.accel": 60, "diff.brake": 60 }, { "toe.f": -0.5, "toe.r": 0.5 }, { "ride.f": 80, "arb.f": 7, "arb.r": 1 }, { "ride.f": 40, "ride.r": 60, "spring.f": 160 }];
const CARS = SETS.map((b) => ({ b, car: make(b) }));
const AXLES = ["f", "r"] as const, pair = <T,>(x: readonly T[], a: Axle) => (a === "f" ? [x[0]!, x[1]!] : [x[2]!, x[3]!]) as [T, T];
/** 三个弯、入弯到出弯，开到极限和回放的速度 */
const moments = (see: (f: Frame, car: CarModel, b: B) => void) => {
  for (const { b, car } of CARS) for (const c of CORNERS) for (const pace of [0.85, 1]) { const { read } = buildPath(c); for (const p of PHASES) see(sampleAt(drive(car, c, pace), read[p]), car, b); }
};
const sideOf = (f: Frame, a: Axle) => { const [l, r] = pair(f.wheels, a); return l.fy + r.fy; };
/** 前轴比按重量分的多出多少 N */
const extraOf = (f: Frame, car: CarModel) => sideOf(f, "f") - car.body.mass * car.body.frontWeight * f.ay;

describe("前后轴的侧向力", () => {
  test("加起来等于质量 × 横向加速度", () => { moments((f, car) => expect(sideOf(f, "f") + sideOf(f, "r")).toBeCloseTo(car.body.mass * f.ay, 6)); });
  test("对重心的力矩差 = 横摆惯量 × 车头转动的加减速 + 左右后轮推得不一样的力矩；束角让每个轮子的力歪一点，也算进去", () => {
    moments((f, { body: { wheelbase: L, frontWeight: w, track: T, yawInertia }, axle }) => {
      const [rl, rr] = pair(f.wheels, "r"), tilted = (a: Axle) => (T / 2) * Math.sin(axle[a].toe) * sideOf(f, a);
      expect(L * (1 - w) * sideOf(f, "f") - L * w * sideOf(f, "r") - tilted("f") - tilted("r")).toBeCloseTo(yawInertia * f.yawAccel + ((rl.fx - rr.fx) * T) / 2, 5);
    });
  });
});

describe("载荷", () => {
  test("左右一共搬多少：离心力 × 重心高，加上车身歪出去以后重力的那一份", () => {
    moments((f, { body: { mass, track, cgHeight, frontWeight: w }, axle }) => {
      const moved = AXLES.reduce((n, a) => { const [l, r] = pair(f.wheels, a); return n + (r.load - l.load) / 2; }, 0), arm = cgHeight - axle.f.rollCenter * w - axle.r.rollCenter * (1 - w);
      expect(moved * track).toBeCloseTo(mass * f.ay * cgHeight + mass * G * arm * f.roll, 1);
    });
  });
  test("每根轴搬多少：真正的侧向力 × 侧倾中心高，加上弹簧、缓冲块、防倾杆按各自的变形扳回来的", () => {
    let most = 0;
    moments((f, car) => {
      const { body: { track: T, mass, frontWeight: w } } = car;
      for (const a of AXLES) {
        const { spring, bar, bumpStop, motionRatio: mr, barTravel, rollCenter } = car.axle[a], x0 = rates(car).staticCompression[a], [l, r] = pair(f.wheels, a);
        const push = (t: number) => (spring(Math.max(x0 + t / mr, 0)) - spring(x0) + bumpStop(t / mr)) / mr, twist = (2 * bar((barTravel * (r.travel - l.travel)) / T) * barTravel) / T;
        const arms = (r.load - l.load) / 2 - (push(r.travel) - push(l.travel)) / 2 - twist;
        expect(Math.abs(arms - (sideOf(f, a) * rollCenter) / T)).toBeLessThan(0.01);
        most = Math.max(most, Math.abs(arms - (mass * (a === "f" ? w : 1 - w) * f.ay * rollCenter) / T));
      }
    });
    // 按重量分侧向力的话，这里会差这么多，不是可以忽略的零头
    expect(most).toBeGreaterThan(50);
  });
  test("轮胎压着多少，就扁多少；车身、悬挂、轮胎的位置接得上", () => {
    moments((f, car) => f.wheels.forEach((w, i) => {
      const a = i < 2 ? "f" : "r", still = (car.body.mass * G * (a === "f" ? car.body.frontWeight : 1 - car.body.frontWeight)) / 2;
      if (w.load > 0) expect(Math.abs(w.load - (still - car.tyre.verticalRate * w.rise))).toBeLessThan(0.01);
      expect(w.rise).toBeCloseTo(w.travel + f.ride[a] - car.axle[a].rideHeight + ((i % 2 ? -1 : 1) * f.roll * car.body.track) / 2, 9);
    }));
  });
  test("回放、极限、稳定过弯读到的载荷，都是按真正的侧向力解出来的那一组", () => {
    let most = 0;
    moments((f, car) => {
      const at = stanceOf(car), real = at(f.speed ** 2, f.ax, f.ay, extraOf(f, car)), plain = at(f.speed ** 2, f.ax, f.ay);
      f.wheels.forEach((w, i) => { expect(Math.abs(w.load - real.load[i]!)).toBeLessThan(0.01); expect(w.travel).toBeCloseTo(real.travel[i]!, 7); most = Math.max(most, Math.abs(w.load - plain.load[i]!)); });
      expect(f.roll).toBeCloseTo(real.roll, 7);
    });
    // 漏了第四个参数会差这么多：上面那几行因此查得出来
    expect(most).toBeGreaterThan(20);
  });
  test("车头转得不快不慢，左右后轮又推得一样：和按重量分侧向力完全相同", () => {
    for (const b of [{}, { "ride.f": 40, "ride.r": 60 }, { "arb.f": 7 }] as B[]) {
      const car = make({ ...b, "toe.f": 0, "toe.r": 0 }), open = { ...car, drive: { ...car.drive, diff: { preload: 0, power: 0, coast: 0 } } };
      for (const c of CORNERS) for (const n of [0.4, 1, 1.4]) {
        const v2 = n * G * c.radius, t = tyresOf(open)({ curvature: 1 / c.radius, curvatureRate: 0, v2, ax: 0 }), plain = stanceOf(open)(v2, 0, v2 / c.radius);
        t.load.forEach((x, i) => expect(x).toBeCloseTo(plain.load[i]!, 6)); expect(t.roll).toBeCloseTo(plain.roll, 12);
      }
    }
  });
  test("直着重刹、车身压到缓冲块时，左右换一换结果也换一换，不会因为横向加速度是 0 就算不出来", () => {
    for (const b of [{}, { "ballast.mass": 200, "ballast.position": -50 }] as B[]) {
      const at = stanceOf(make({ ...b, "spring.f": 160, "spring.r": 160, "arb.f": 1, "arb.r": 1, "aero.f": 140, "aero.r": 140 }));
      for (const v of [40, 60, 65]) for (const ax of [-10, -14, -18]) {
        const l = at(v * v, ax, 0, 50), r = at(v * v, ax, 0, -50);
        [1, 0, 3, 2].forEach((k, i) => expect(l.load[i]).toBeCloseTo(r.load[k]!, 3)); expect(l.roll).toBeCloseTo(-r.roll, 8);
      }
    }
  });
});
