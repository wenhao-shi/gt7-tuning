import { describe, expect, test } from "bun:test";
import { buildPath, DEG, downforce, drive, G, rates } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../library/index.ts";
import { actual, benchOf, buildCar, follow, measure, solve } from "./index.ts";
import { wheelParts } from "./wheel-geometry.ts";
import { WHEEL_R } from "./linkage.ts";

const at = (p: Partial<Setup>) => ({ ...DEFAULT_SETUP, ...p });

/* 试验台没有自己的公式：每条曲线都要和整车用的受力规律对得上 */
describe("试验台和整车用同一份受力规律", () => {
  test("空力：曲线用开到那个车速、车身被压低以后的高度，和主面板是同一个数", () => {
    for (const p of [{}, { "aero.f": 120, "aero.r": 80 }, { "ride.f": 45, "ride.r": 80, "spring.f": 200 }, { "aero.r": 130 }] as Partial<Setup>[]) {
      const x = solve(at(p));
      for (const a of ["f", "r"] as const) {
        const [down, drag] = benchOf("wing", x.setup, a).curves;
        for (const v of [20, 55, 80]) expect(down.law(v) / downforce(x.car, v)[a]).toBeCloseTo(1, 6);
        expect(down.law(200 / 3.6) / G).toBeCloseTo(measure(x, `down.${a}`), 6);
        expect(drag.law(200 / 3.6) / G).toBeCloseTo(measure(x, "drag"), 6);
      }
    }
  });
  test("空力：下压力加大，阻力跟着变大", () => {
    const drag = (p: Partial<Setup>) => benchOf("wing", at(p), "r").curves[1].law(55), was = drag({});
    expect(drag({ "aero.r": 130 })).toBeGreaterThan(was * 1.1); expect(drag({ "aero.f": 130 })).toBeGreaterThan(was); expect(drag({ "aero.r": 70 })).toBeLessThan(was * 0.9);
  });
  test("制动：前轴那一份和整车的分配相同，前后合计等于踩出来的力", () => {
    const s = at({ "brake.front": 62 }), [f, r] = benchOf("brake", s, "f").curves;
    expect(f.law(1e4)).toBeCloseTo(buildCar(s).body.brakeFront * 1e4, 6);
    expect(f.law(1e4) + r.law(1e4)).toBeCloseTo(1e4, 6);
  });
  test("配重：前轴占比和装好的车相同", () => {
    for (const position of [-50, 0, 50]) {
      const s = at({ "ballast.mass": 150, "ballast.position": position }), b = benchOf("ballast", s, "f");
      expect(b.curves[0].law(b.manual(100))).toBeCloseTo(buildCar(s).body.frontWeight, 9);
    }
  });
  test("外倾角：曲线最高处是 1，数值来自整车轮胎的侧向抓地", () => {
    const { curves: [{ law }] } = benchOf("tyre", DEFAULT_SETUP, "f"), { tyre, body } = buildCar(DEFAULT_SETUP), load = (body.mass * G * 1.5) / 4;
    const leans = Array.from({ length: 121 }, (_, i) => (i / 10 - 4) * DEG);
    expect(Math.max(...leans.map(law))).toBeCloseTo(1, 9);
    for (const l of [0, 2, 5]) expect(law(l * DEG) / law(DEG)).toBeCloseTo(tyre.gripY(load, l * DEG) / tyre.gripY(load, DEG), 9);
  });
  test("动力：限制器只减高转速，输出调整每个转速都减", () => {
    const curve = (p: Partial<Setup>) => benchOf("engine", at(p), "r").curves[0].law, full = curve({}), choke = curve({ "power.restrictor": 75 }), less = curve({ "power.output": 75 });
    expect(choke(2000)).toBeCloseTo(full(2000), 6);
    expect(choke(7000)).toBeLessThan(full(7000) * 0.8);
    for (const n of [2000, 5000, 7000]) expect(less(n) / full(n)).toBeCloseTo(0.75, 6);
  });
  test("束角：直着开时，内束和外束的力大小相同、方向相反；正前方没有力", () => {
    const force = (toe: number) => { const b = benchOf("tyre", at({ "toe.f": toe }), "f").byItem!.toe; return b.curves[0].law(b.manual(0)); };
    expect(force(0)).toBe(0);
    expect(force(0.3)).toBeGreaterThan(0);
    expect(force(-0.3)).toBeCloseTo(-force(0.3), 6);
  });
});

test("跟随回放：过弯时外侧车轮的倾斜和制动力有数，过颠簸和束角没有", () => {
  const car = buildCar(DEFAULT_SETUP), { frames } = drive(car, CORNERS[1]), bumpFrame = solve(DEFAULT_SETUP).bump(0).frames[0];
  // 还在直道上，但车身已经被下压力压低，车轮收进去就多倒一点
  const lean = follow("tyre", car, frames[0], "f", "camber")! / DEG;
  expect(lean).toBeGreaterThan(DEFAULT_SETUP["camber.f"]); expect(lean).toBeLessThan(DEFAULT_SETUP["camber.f"] + 1);
  expect(Math.max(...frames.map((f) => follow("brake", car, f, "f")!))).toBeGreaterThan(1e4);
  expect(follow("tyre", car, frames[0], "f", "toe")).toBeUndefined();
  expect(follow("tyre", car, bumpFrame, "f")).toBeUndefined();
  expect(follow("brake", car, bumpFrame, "f")).toBeUndefined();
});

test("跟随回放：防倾杆的力加上弹簧、连杆和车轮自己离心力的，正好是这根轴左右载荷之差", () => {
  for (const p of [{}, { "arb.f": 6, "arb.r": 1 }] as Partial<Setup>[]) {
    const x = solve(at(p)), { car } = x, { staticCompression } = rates(car), w = car.body.track;
    for (const corner of [0, 1, 2]) for (const { path, frame } of x.run(corner).frames.map((frame) => ({ path: buildPath(CORNERS[corner]!), frame }))) for (const [a, i] of [["f", 0], ["r", 2]] as const) {
      const { spring, bumpStop, motionRatio, barTravel, rollCenter } = car.axle[a], [l, r] = [frame.wheels[i], frame.wheels[i + 1]];
      if (l.load <= 0) continue;
      const push = (t: number) => (spring(Math.max(staticCompression[a] + t / motionRatio, 0)) + bumpStop(t / motionRatio)) / motionRatio;
      const bar = (2 * benchOf("arb", x.setup, a).curves[0].law(follow("arb", car, frame, a)!) * barTravel) / w;
      // 车轮斜着，往弯内的力按各自的朝向分；车身自己的横向加速度也扣掉车头偏的那几度
      const k = Math.min(Math.floor(frame.s / path.step), path.heading.length - 2), nose = frame.heading - path.heading[k]! - (path.heading[k + 1]! - path.heading[k]!) * (frame.s / path.step - k);
      const inward = [l, r].reduce((n, o, j) => { const at = (a === "f" ? frame.steer : 0) + (j ? 1 : -1) * car.axle[a].toe; return n + o.fy * Math.cos(at) + o.fx * Math.sin(at); }, 0);
      const own = 2 * car.body.unsprung * (frame.ay * Math.cos(nose) - frame.ax * Math.sin(nose)) * (0.35 - rollCenter);
      expect(Math.abs((r.load - l.load) / 2 - ((push(r.travel) - push(l.travel)) / 2 + bar + (inward * rollCenter + own) / w))).toBeLessThan(0.01);
    }
  }
});

test("跟随回放：空力读那一刻真实的下压力。直线匀速时在线上，刹车时前面更大", () => {
  const car = buildCar(DEFAULT_SETUP), { frames } = drive(car, CORNERS[2]), stop = frames.reduce((a, b) => (b.ax < a.ax ? b : a));
  for (const f of frames) expect(actual("wing", f, "f")).toBe(f.downforce.f);
  expect(actual("wing", stop, "f")!).toBeGreaterThan(benchOf("wing", DEFAULT_SETUP, "f").curves[0].law(stop.speed) * 1.05);
  expect(actual("wing", solve(DEFAULT_SETUP).bump(0).frames[0], "f")).toBeUndefined();
  expect(actual("arb", stop, "f")).toBeUndefined();
});

test("轮胎零件的半径和悬挂几何用的相同", () => {
  const g = wheelParts.tire();
  g.computeBoundingBox();
  expect(g.boundingBox!.max.y).toBeCloseTo(WHEEL_R, 4);
});

test("动力限制器：转速很高时发动机自己的功率已经掉到上限以下，就不再说空气过不来", () => {
  const now = benchOf("engine", { ...DEFAULT_SETUP, "power.restrictor": 90 }, "r"), free = benchOf("engine", DEFAULT_SETUP, "r"), power = (b: typeof now, n: number) => b.curves[0].law(n);
  expect(power(now, 6500)).toBeLessThan(power(free, 6500) * 0.95); expect(now.note!(6500)).toContain("被限住");
  expect(power(now, 7800)).toBe(power(free, 7800)); expect(now.note!(7800)).toBe("空气够用");
});
