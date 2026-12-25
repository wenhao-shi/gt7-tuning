import { describe, expect, test } from "bun:test";
import { DEG, drive, G } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../library/index.ts";
import { benchOf, buildCar, follow, solve } from "./index.ts";
import { wheelParts } from "./wheel-geometry.ts";
import { WHEEL_R } from "./linkage.ts";

const at = (p: Partial<Setup>) => ({ ...DEFAULT_SETUP, ...p });

/* 试验台没有自己的公式：每条曲线都要和整车用的受力规律对得上 */
describe("试验台和整车用同一份受力规律", () => {
  test("空力：曲线就是整车的空力在静止车高下的数。真开起来车身会被压低，数字会再变", () => {
    const s = at({ "aero.f": 120, "aero.r": 80 }), car = buildCar(s), areas = car.aero.areas(car.axle.f.rideHeight, car.axle.r.rideHeight);
    for (const v of [20, 55, 80]) for (const a of ["f", "r"] as const) {
      const [down, drag] = benchOf("wing", s, a).curves;
      expect(down.law(v) / (0.5 * 1.225 * areas[a] * v * v)).toBeCloseTo(1, 6);
      expect(drag.law(v) / (0.5 * 1.225 * areas.drag * v * v)).toBeCloseTo(1, 6);
    }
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

test("轮胎零件的半径和悬挂几何用的相同", () => {
  const g = wheelParts.tire();
  g.computeBoundingBox();
  expect(g.boundingBox!.max.y).toBeCloseTo(WHEEL_R, 4);
});
