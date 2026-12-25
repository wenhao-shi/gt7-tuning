import { describe, expect, test } from "bun:test";
import { AIR_DENSITY, cornerFit, G, trackFit, type AxleModel, type CarModel } from "./index.ts";
import { buildPath, compare, simulate } from "./sim.ts";
import { axleWeights, downforce, limit, steadyState, type Phase } from "./steady.ts";

/** 只有几个数字的假车：引擎的测试不需要零件库和资料库 */
interface Spec { barF?: number; barR?: number; spring?: number; downforceArea?: number; frontShare?: number }
const make = ({ barF = 120e3, barR = 80e3, spring = 200e3, downforceArea = 3, frontShare = 0.45 }: Spec = {}): CarModel => {
  const axle = (k: number, rollCenter: number): AxleModel =>
    ({ rollCenter, motionRatio: 1.4, barTravel: 0.6, spring: (x) => spring * x, bar: (x) => k * x });
  return {
    body: {
      mass: 1400, wheelbase: 2.6, track: 1.7, frontWeight: 0.48, cgHeight: 0.43, unsprung: 45,
      rollInertia: 480, yawInertia: 2000, rollDamping: 19000, brakeFront: 0.7,
    },
    aero: { downforceArea, dragArea: 1, frontShare },
    axle: { f: axle(barF, 0.05), r: axle(barR, 0.08) },
    tyre: {
      capacity: (n) => (n <= 0 ? 0 : 1.5 * (1 - 0.14 * (n / 3433 - 1)) * n),
      usage: (a) => Math.sign(a) * (1 - (1 - Math.min(Math.abs(a) / 0.14, 1)) ** 3),
    },
  };
};
const A = make(), hardF = make({ barF: 230e3 }), hardR = make({ barR: 160e3 });
const corner = { radius: 55, angle: 100 };

describe("稳态", () => {
  test("前杆越硬越推头，后杆越硬越容易甩尾", () => {
    const base = limit(A, "mid", 0).balance;
    expect(limit(hardF, "mid", 0).balance).toBeGreaterThan(base);
    expect(limit(hardR, "mid", 0).balance).toBeLessThan(base);
  });
  test("任何一处加硬都减少侧倾", () => {
    for (const c of [hardF, hardR, make({ spring: 300e3 })]) expect(steadyState(c, 8, 0).roll).toBeLessThan(steadyState(A, 8, 0).roll);
  });
  test("载荷只重新分配，总和等于车重", () => {
    for (const c of [A, hardF, hardR]) {
      const { load: { f, r } } = steadyState(c, 9, 0);
      expect(f.inner + f.outer + r.inner + r.outer).toBeCloseTo(1400 * G, 3);
    }
  });
  test("内侧轮不会出现负载荷", () => {
    const { load } = steadyState(hardR, 20, 0);
    expect(Math.min(load.f.inner, load.r.inner)).toBeGreaterThanOrEqual(0);
  });
});

describe("下压力", () => {
  const PHASES: Phase[] = ["entry", "mid", "exit"], SPEEDS = [0, 15, 30, 45, 60, 75];
  const flat = make({ downforceArea: 0 });

  /*
   * 手算，车速 60 m/s（216 km/h），Cl·A 3 m²，前轴占 45%：
   *   下压力 = 0.5 × 1.225 × 3 × 60² = 6615 N，前 6615 × 0.45 = 2976.75，后 3638.25
   *   车重   = 1400 × 9.81 = 13734 N，前 48% = 6592.32，后 52% = 7141.68
   *   轴荷   = 前 6592.32 + 2976.75 = 9569.07，后 7141.68 + 3638.25 = 10779.93，合计 20349
   */
  test("和手算一致", () => {
    expect(AIR_DENSITY).toBe(1.225);
    const air = downforce(A, 60), w = axleWeights(A, 0, 60);
    expect(air.f).toBeCloseTo(2976.75, 6); expect(air.r).toBeCloseTo(3638.25, 6);
    expect(w.f).toBeCloseTo(9569.07, 6); expect(w.r).toBeCloseTo(10779.93, 6);
  });
  test("越快，弯中极限越高", () => {
    const g = SPEEDS.map((v) => limit(A, "mid", v).g);
    for (let i = 1; i < g.length; i++) expect(g[i]).toBeGreaterThan(g[i - 1]);
  });
  test("没有下压力的车，任何车速的极限都相同；有下压力的车停在 0 时也是这个数", () => {
    for (const p of PHASES) for (const v of SPEEDS) expect(limit(flat, p, v)).toEqual(limit(flat, p, 0));
    for (const p of PHASES) expect(limit(A, p, 0)).toEqual(limit(flat, p, 0));
  });
  test("四轮载荷之和等于车重加下压力，没有负数，内侧轮离地时也一样", () => {
    let lifted = 0;
    for (const c of [A, hardF, hardR]) for (const v of SPEEDS) for (const ay of [0, 9, 20, 40]) for (const ax of [-3, 0, 2]) {
      const { load: { f, r } } = steadyState(c, ay, v, ax), all = [f.inner, f.outer, r.inner, r.outer];
      expect(all.reduce((n, x) => n + x, 0)).toBeCloseTo(1400 * G + 0.5 * AIR_DENSITY * 3 * v ** 2, 6);
      expect(Math.min(...all)).toBeGreaterThanOrEqual(0);
      if (Math.min(...all) === 0) lifted++;
    }
    expect(lifted).toBeGreaterThan(0);
  });
  test("多出来的载荷按前轴占比分", () => {
    for (const frontShare of [0, 0.3, 0.45, 1]) {
      const c = make({ frontShare }), still = steadyState(c, 5, 0).load, fast = steadyState(c, 5, 60).load;
      const more = (a: "f" | "r") => fast[a].inner + fast[a].outer - still[a].inner - still[a].outer;
      expect(more("f") / (more("f") + more("r"))).toBeCloseTo(frontShare, 9);
    }
  });
  test("下压力压在哪根轴上，另一根轴就更容易先滑", () => {
    const at = (frontShare: number) => limit(make({ frontShare }), "mid", 60).balance;
    expect(at(0.35)).toBeGreaterThan(at(0.45)); expect(at(0.45)).toBeGreaterThan(at(0.55));
  });
  test("摩擦系数不变、下压力和车重前后分配相同时，极限 = 摩擦系数 ×（1 + 下压力 ÷ 车重），再大也不被搜索上限截断", () => {
    const c = { ...make({ downforceArea: 12, frontShare: 0.48 }), tyre: { ...A.tyre, capacity: (n: number) => 1.5 * n } };
    for (const v of [0, 40, 80])
      expect(limit(c, "mid", v).g).toBeCloseTo(1.5 * (1 + (0.5 * AIR_DENSITY * 12 * v ** 2) / (1400 * G)), 6);
  });
});

describe("过弯", () => {
  test("两车相同则轨迹完全相同", () => {
    const { a, b } = compare(A, make(), corner);
    expect(b.frames.at(-1)!.x).toBeCloseTo(a.frames.at(-1)!.x, 6);
  });
  test("同样操作下，硬前杆跑向弯外，硬后杆收向弯内", () => {
    const at = (c: CarModel) => {
      const r = compare(A, c, corner), i = r.a.frames.findIndex((f) => f.s >= r.path.marks.end);
      return r.b.frames[i].offset - r.a.frames[i].offset;
    };
    expect(at(hardF)).toBeLessThan(-0.3);
    expect(at(hardR)).toBeGreaterThan(0.3);
  });
  test("左弯时右侧车轮承重增加，车身向右倾", () => {
    const path = buildPath(corner), { frames } = simulate(A, path, 20);
    const f = frames.find((x) => x.s > (path.marks.mid + path.marks.exit) / 2)!;
    expect(f.loads[1]).toBeGreaterThan(f.loads[0]);
    expect(f.roll).toBeGreaterThan(0);
  });
});

describe("赛道适配", () => {
  const mk = (radius: number, bump: number) => ({ radius, angle: 90, bump, flow: 0 });
  test("两车相同则差值为零", () => expect(trackFit(A, make(), [mk(40, 0.2), mk(90, 0)]).delta).toBeCloseTo(0, 9));
  test("同样加硬后杆，高速弯比慢弯更吃亏", () =>
    expect(cornerFit(A, hardR, mk(130, 0.1)).parts.balance).toBeLessThan(cornerFit(A, hardR, mk(25, 0.1)).parts.balance));
  test("越颠簸，加硬越吃亏", () => {
    const stiff = make({ barF: 230e3, barR: 160e3 });
    expect(cornerFit(A, stiff, mk(60, 1)).delta).toBeLessThan(cornerFit(A, stiff, mk(60, 0)).delta);
  });
});
