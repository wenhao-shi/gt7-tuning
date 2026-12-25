import { describe, expect, test } from "bun:test";
import { assess, balanceTable, DEG, drive, G, NEUTRAL, PHASES, sampleAt, type Phase } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, ITEM_IDS, ITEMS, TRACKS, type Setup, type SetupKey } from "../library/index.ts";
import { buildCar, PARTS } from "./index.ts";
import { MOTION_RATIO } from "./linkage.ts";

const car = buildCar(DEFAULT_SETUP);

test("默认设定落在资料给出的 GT3 范围里", () => {
  const { roll, rideFrequency, frontRollShare } = assess(car, 1, 55);
  // optimumg-2：高下压力赛车 0.2–0.7°/g；setup-genius：2.0–3.5 Hz
  expect(roll / DEG).toBeGreaterThan(0.2); expect(roll / DEG).toBeLessThan(0.7);
  for (const x of ["f", "r"] as const) {
    expect(rideFrequency[x]).toBeGreaterThan(2); expect(rideFrequency[x]).toBeLessThan(3.5);
    expect(car.axle[x].spring(1) / MOTION_RATIO[x] ** 2).toBeGreaterThan(80e3);
  }
  // 前轴侧倾刚度占比应比前轴重量占比（48%）高 5 个百分点左右
  expect(frontRollShare).toBeGreaterThan(0.5); expect(frontRollShare).toBeLessThan(0.57);
});
test("每个收录的弯都过得完：时间和里程一直增加，没有轮胎超出摩擦圆", () => {
  for (const c of [...CORNERS, ...TRACKS.flatMap((t) => t.corners)]) {
    const { frames } = drive(car, c, 1);
    for (let i = 1; i < frames.length; i++) {
      expect(frames[i].t).toBeGreaterThan(frames[i - 1].t); expect(frames[i].s).toBeGreaterThan(frames[i - 1].s);
      expect(Math.max(...frames[i].wheels.map((w) => w.use))).toBeLessThan(1 + 1e-5);
    }
  }
});

/*
 * 平衡表的物理检查。用真实的参考车和整个滑块范围，不用假车：
 * 结论错了会直接教错玩家，而假车测不出数量级的问题。
 */
describe("平衡表", () => {
  const build = (b: Partial<Setup> = {}) => buildCar({ ...DEFAULT_SETUP, ...b });
  const list = ({ min, max, step }: { min: number; max: number; step: number }, n: number) =>
    [...new Set(Array.from({ length: n }, (_, i) => min + Math.round(((max - min) * i) / (n - 1) / step) * step))];
  const [arbF, arbR] = ITEMS.arb.controls, [springF, springR] = ITEMS.spring.controls;
  const bars = list(arbF, 6).flatMap((f) => list(arbR, 7).map((r): Partial<Setup> => ({ "arb.f": f, "arb.r": r })));
  const springs = list(springF, 5).flatMap((f) => list(springR, 4).map((r): Partial<Setup> => ({ "spring.f": f, "spring.r": r })));
  const extremes = [{ "arb.f": 1, "arb.r": 7 }, { "arb.f": 6, "arb.r": 1 }].flatMap((b) => springs.map((s) => ({ ...b, ...s })));
  const SETUPS = [...bars, ...springs, ...extremes];
  const cellsOf = (c: typeof car) => balanceTable(c, CORNERS).flatMap(({ cells }) => PHASES.map((p) => cells[p]));

  test("防倾杆 42 种组合都在内", () => expect(bars.length).toBe(42));

  test("每一格都和回放一致：在那个里程，把车速平方乘上倍数，先用满的正是表里说的那根轴", () => {
    for (const s of SETUPS) {
      const c = build(s);
      for (const { corner, cells } of balanceTable(c, CORNERS)) for (const p of PHASES) {
        const { balance, verdict, at } = cells[p], f = sampleAt(drive(c, corner), at);
        expect(f.s).toBeCloseTo(at, 9); expect(f.balance).toBe(balance);
        const first = f.margin.f.factor < f.margin.r.factor ? "understeer" : "oversteer";
        if (verdict !== "neutral") expect(verdict).toBe(first); else expect(Math.abs(balance)).toBeLessThanOrEqual(NEUTRAL);
      }
    }
  });
  test("用极限的 70%、85%、100% 回放，每一格的数字都相同", () => {
    for (const s of SETUPS) {
      const c = build(s), full = balanceTable(c, CORNERS, 1);
      for (const pace of [0.5, 0.7, 0.85]) balanceTable(c, CORNERS, pace).forEach((row, i) => {
        for (const p of PHASES) {
          expect(row.cells[p].balance).toBeCloseTo(full[i].cells[p].balance, 6);
          expect(row.cells[p].reason).toBe(full[i].cells[p].reason);
        }
      });
    }
  });
  /*
   * 两种例外，都只出现在入弯、内侧前轮几乎抬起时：
   * - 原因从侧滑变成抱死的那一步会跳几个百分点：前轮几乎刚好抱死，差一点就换了结论
   * - 已经是抱死的格子，加硬后极限线上的减速度也变了，数字可能反向动不到 1 个百分点
   */
  test("前面加硬，每一格都往推头走；后面加硬，每一格都往甩尾走；每动一小格都不会突然跳", () => {
    const others: Partial<Setup>[] = [{}, { "arb.f": 1, "arb.r": 7 }, { "arb.f": 6, "arb.r": 1 }, { "spring.f": 160, "spring.r": 280 }, { "spring.f": 380, "spring.r": 160 }];
    for (const [control, sign] of [[arbF, 1], [springF, 1], [arbR, -1], [springR, -1]] as const) for (const other of others) {
      const n = (control.max - control.min) / control.step + 1;
      const rows = list(control, n).map((v) => cellsOf(build({ ...other, [control.key]: v })));
      for (let i = 1; i < rows.length; i++) rows[i].forEach((cell, k) => {
        const before = rows[i - 1][k], moved = (cell.balance - before.balance) * sign, lock = [cell, before].filter((c) => c.reason === "lock").length;
        expect(moved).toBeGreaterThan(lock === 2 ? -0.01 : 0); expect(moved).toBeLessThan(lock === 1 ? 0.1 : 0.06);
      });
    }
  });
  test("制动越靠前，入弯越推头；越靠后，入弯越甩尾。弯中和出弯不受影响", () => {
    const at = (brakeFront: number) => balanceTable({ ...car, body: { ...car.body, brakeFront } }, CORNERS);
    const rows = [0.55, 0.6, 0.65, 0.7, 0.75, 0.8].map(at);
    for (let i = 1; i < rows.length; i++) CORNERS.forEach((_, k) => {
      expect(rows[i][k].cells.entry.balance).toBeGreaterThan(rows[i - 1][k].cells.entry.balance);
      for (const p of ["mid", "exit"] as Phase[]) expect(rows[i][k].cells[p].balance).toBeCloseTo(rows[0][k].cells[p].balance, 2);
    });
  });
  test("最大侧倾和转向在装配测试检查过的范围里", () => {
    // assembly.test.ts 用 10.6° 侧倾（画面放大 9 倍）和 10.4° 转向
    const deg = SETUPS.concat({ "arb.f": 1, "arb.r": 1, "spring.f": 160, "spring.r": 160 }).flatMap((s) =>
      CORNERS.map((c) => drive(build(s), c).frames.map((f) => [f.roll / DEG, Math.abs(f.steer) / DEG])).flat());
    expect(Math.max(...deg.map((x) => x[0])) * 9).toBeLessThan(10.6);
    expect(Math.max(...deg.map((x) => x[1]))).toBeLessThan(10.4);
  });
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
      const at = (v: number) => assess(buildCar({ ...DEFAULT_SETUP, [c.key as SetupKey]: v }), 1, 55).roll;
      expect(at(c.min)).not.toBeCloseTo(at(c.max), 6);
    }
  });
});
