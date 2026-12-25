import { describe, expect, test } from "bun:test";
import { assess, compare, DEG } from "../engine/index.ts";
import { DEFAULT_SETUP, ITEM_IDS, ITEMS, TRACKS, type SetupKey } from "../library/index.ts";
import { buildCar, PARTS } from "./index.ts";
import { MOTION_RATIO } from "./linkage.ts";

const car = buildCar(DEFAULT_SETUP);

test("默认设定落在资料给出的 GT3 范围里", () => {
  const { roll, rideFrequency, frontRollShare } = assess(car, 1, 0);
  // optimumg-2：高下压力赛车 0.2–0.7°/g；setup-genius：2.0–3.5 Hz
  expect(roll / DEG).toBeGreaterThan(0.2); expect(roll / DEG).toBeLessThan(0.7);
  for (const x of ["f", "r"] as const) {
    expect(rideFrequency[x]).toBeGreaterThan(2); expect(rideFrequency[x]).toBeLessThan(3.5);
    expect(car.axle[x].spring(1) / MOTION_RATIO[x] ** 2).toBeGreaterThan(80e3);
  }
  // 前轴侧倾刚度占比应比前轴重量占比（48%）高 5 个百分点左右
  expect(frontRollShare).toBeGreaterThan(0.5); expect(frontRollShare).toBeLessThan(0.57);
});
test("参考车的下压力：越快弯中极限越高，去掉下压力就都等于车速 0 时的极限", () => {
  const none = { ...car, aero: { ...car.aero, downforceArea: 0 } }, at = (c: typeof car, kmh: number) => assess(c, 1, kmh / 3.6).limit;
  // 1.39039 是加入下压力之前的结果
  for (const kmh of [0, 80, 150, 220]) expect(at(none, kmh)).toBeCloseTo(1.39039, 5);
  expect(at(car, 0)).toBe(at(none, 0));
  expect(at(car, 80)).toBeGreaterThan(at(car, 0)); expect(at(car, 150)).toBeGreaterThan(at(car, 80)); expect(at(car, 220)).toBeGreaterThan(at(car, 150));
});
test("默认设定能循线过完每一个收录的弯", () => {
  for (const c of TRACKS.flatMap((t) => t.corners))
    expect(Math.max(...compare(car, car, c).a.frames.map((f) => Math.abs(f.offset)))).toBeLessThan(2);
});

/** 验收：每个登记的调校项都自动接受这组检查，新零件不用另写 */
describe.each(ITEM_IDS)("调校项 %s", (id) => {
  const item = ITEMS[id], { law, bench } = PARTS[item.part];
  test("默认值和预设都在滑块范围内", () => {
    for (const s of [DEFAULT_SETUP, ...item.presets.map((p) => ({ ...DEFAULT_SETUP, ...p.b }))])
      for (const c of item.controls) {
        expect(s[c.key]).toBeGreaterThanOrEqual(c.min); expect(s[c.key]).toBeLessThanOrEqual(c.max);
        expect(Number.isInteger((s[c.key] - c.min) / c.step)).toBe(true);
      }
  });
  test("受力规律过原点、单调不减", () => {
    for (const c of item.controls) for (const v of [c.min, c.max]) {
      const f = law(c.axle, v), max = bench.chart.x.max / bench.chart.x.scale;
      expect(f(0)).toBeCloseTo(0, 9);
      for (let i = 1; i <= 20; i++) expect(f((i / 20) * max)).toBeGreaterThanOrEqual(f(((i - 1) / 20) * max));
    }
  });
  test("手动加载到两端，读数不超出图表，对比表行数一致", () => {
    for (const c of item.controls) for (const v of [c.min, c.max]) {
      for (const l of [bench.load.min, bench.load.max]) {
        const x = bench.manual(c.axle, v, l);
        expect(Math.abs(x) * bench.chart.x.scale).toBeLessThanOrEqual(bench.chart.x.max);
        expect(Math.abs(law(c.axle, v)(x)) * bench.chart.y.scale).toBeLessThanOrEqual(bench.chart.y.max + 1e-9);
      }
      expect(bench.facts(c.axle, v).map((x) => x.name)).toEqual(bench.facts(c.axle, c.min).map((x) => x.name));
    }
  });
  test("每个滑块都真的改变整车", () => {
    for (const c of item.controls) {
      const at = (v: number) => assess(buildCar({ ...DEFAULT_SETUP, [c.key as SetupKey]: v }), 1, 0).roll;
      expect(at(c.min)).not.toBeCloseTo(at(c.max), 6);
    }
  });
});
