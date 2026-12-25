import { describe, expect, test } from "bun:test";
import { tyresOf } from "../../../engine/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { balance, limits } from "../../model/car.ts";
import { at, carWith, engine, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import { checkChapter, integral } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import arb, { STEPS } from "../arb/index.ts";
import links from "../links/index.ts";
import spring from "../spring/index.ts";
import { checks } from "./checks.ts";
import { times, timesLong, type Lean } from "./lean.ts";
import { axleMost, bestOf, cancel, DEG, design, EDGE, lab, leanAt, limitOf, most, outerOnly, perDegree, phases, rollOf, search, SET, simple, STOCK, term, termWith } from "./model.ts";
import { ACTS, LINE, points, strokes, VIEW } from "./upright.ts";

checkChapter("camber", { said: { setF: "3°", setR: "2.5°", perDeg: "6 mm", giving: "0.267", edge: "1.37", roll: "1.29°", lost: "1.09°", per: "0.85°", outF: "1.9°", inF: "4.1°", outR: "1.4°", inR: "3.6°", outer: "4.1°", best: "3°", thrust: "0.08°", more: "3%", third: "4.7%", skew: "0.8", sixLong: "11%", stockLong: "3%", bestF: "3.2°", bestR: "2.2°", within1: "0.5%", was: "+2.6%", B: "+1.2%", by: "−1.4", gainF: "+1.0%", gainR: "−0.6%", pMid: "3.3° / 2.1°", pLow: "2.2° / 1.4°", pHigh: "4.9° / 3.2°", pFlat: "3.1° / 1.9°", pSteep: "3.7° / 2.7°", pWorst: "2.4° / 1.9°", zMid: "1.4%", zLow: "2.3%", zHigh: "1.2%", zFlat: "0.0%", zSteep: "5.7%", zWorst: "9.3%", sMid: "0.0%", sLow: "1.2%", sHigh: "0.1%", sFlat: "0.0%", sSteep: "0.1%", sWorst: "1.4%", xO: "3.2 m", xHalf: "1.6 m", xNone: "0.49 m", l0: "1.3°", lNow: "1.1°", lHalf: "0.9°", lNone: "0.0°", j0: "0.0°", jNow: "0.5°", jHalf: "1.1°", jNone: "3.5°", h0: "0 mm", hNow: "45 mm", hHalf: "91 mm", hNone: "297 mm", a1: "+4.6%", a2: "−2.5%", a3: "−19.0%", b1: "+4.4%", b2: "+0.4%", b3: "−15.6%", c1: "+7.5%", c2: "−1.8%", c3: "−19.0%", d1: "+3.3%", d2: "−3.1%", d3: "−18.6%", e1: "+3.5%", e2: "−4.9%", e3: "−22.5%", aL: "1.460", bL: "1.447", cL: "1.458", dL: "1.446", eL: "1.431" }, given: [
  "GT7", "GT3", "1°", "1 米", "15 cm", "6°", "3.5°", "3.0°", "30 mm", "前 3°", "后 2°", "5°", "0°",
], done: { camber: { n: 1.37, front: 3.2 } } });

const mine: CauseId[] = [...term.needs ?? [], ...term.covers], HEAVY = { ...REF, mass: 1600, cgHeight: 0.5 }, SETS = [0, 1.5, 3, 4.5, 6], AXLES = ["f", "r"] as const;
/** 假设的两个数，合理范围的四个角和中间 */
const law = (best: number, more: number): Lean => ({ best: best * DEG, more }), LAWS = [1.5, 3, 5].flatMap((b) => [0.001, 0.03, 0.1].map((m) => law(b, m)));
const balanceWith = (l: Lean, f: number, r: number) => { const e = limits(grow([arb.model!, spring.model!, links.model!, termWith(l)], at({ "camber.f": f, "camber.r": r }))); return balance(e); };

describe("外倾角：倒了多少", () => {
  test("四个轮子的倾斜和引擎一样：外倾的全部范围、几对防倾杆、轻重两辆车", () => {
    for (const car of [REF, HEAVY]) for (const set of [0, 3, 6]) for (const bars of [{}, { "arb.f": 1, "arb.r": STEPS.r }, { "arb.f": STEPS.f, "arb.r": 1 }]) for (const n of [0.3, 0.8, 1.2]) {
      const setup = { ...bars, "camber.f": set, "camber.r": set }, { lean: [fi, fo, ri, ro] } = tyresOf(carWith(at(setup, car), mine))({ curvature: 1 / 55, curvatureRate: 0, v2: n * G * 55, ax: 0 }), f = leanAt("f", n, setup, car), r = leanAt("r", n, setup, car);
      for (const [real, own] of [[fi, f.in], [fo, f.out], [ri, r.in], [ro, r.out]] as const) expect(Math.abs(real - own) / DEG).toBeLessThan(0.05);
    }
  });
  test("侧倾从左右两个轮子拿走同样多，外倾给一个、拿另一个", () => {
    for (const a of AXLES) { const x = leanAt(a, 1.2, { [`camber.${a}`]: 0 }), y = leanAt(a, 1.2, { [`camber.${a}`]: 2 }); expect(x.out).toBeCloseTo(x.in, 12); expect((y.out - x.out) / DEG).toBeCloseTo(2, 9); expect((y.in - x.in) / DEG).toBeCloseTo(-2, 9); }
    expect(rollOf("f", 1).lost).toBeLessThan(rollOf("f", 1).roll); expect(1 - rollOf("f", 1).lost / rollOf("f", 1).roll).toBeCloseTo(0.15, 2); expect(perDegree()).toBeGreaterThan(0);
  });
});

describe("外倾角：轮胎", () => {
  test("倾斜的圆踩在地上，毛根走的就是写出来的那段弧；加起来是 kℓ³sinχ/12r", () => {
    const r = 0.33, l = 0.15, chi = 3 * DEG, side = (x: number) => (r - Math.sqrt(r * r - x * x)) * Math.sin(chi), end = side(l / 2);
    for (const u of [0.1, 0.3, 0.5, 0.8]) expect((end - side(l * (u - 0.5))) / ((l * l * Math.sin(chi)) / (2 * r) * u * (1 - u))).toBeCloseTo(1, 1);
    const total = integral((u) => ((l * l * Math.sin(chi)) / (2 * r)) * u * (1 - u) * l, 0, 1); expect(total / ((l ** 3 * Math.sin(chi)) / (12 * r))).toBeCloseTo(1, 5);
    // 顶得上多少侧偏角：除以 ½kℓ² 的斜率
    expect(total / (0.5 * l * l) / chi).toBeCloseTo(l / (6 * r), 3);
  });
  test("里外压得不匀，亏的就是 bN²ω²/3；里边刚好离地，亏 s/3", () => {
    const N = TYRE.N0, b = (TYRE.mu0 * TYRE.s) / N, at1 = (w: number) => integral((x) => { const p = N * (1 + w * x); return (grip(TYRE, p)) / 2; }, -1, 1);
    for (const w of [0.3, 0.8, 1]) expect((at1(0) - at1(w)) / ((b * N * N * w * w) / 3)).toBeCloseTo(1, 4);
    expect((at1(0) - at1(1)) / at1(0)).toBeCloseTo(TYRE.s / 3, 4);
  });
  test("两座山包和实验室的轮胎一样；最好处多 ν，两倍处回到原样，往前立直最大", () => {
    for (const l of LAWS) { const t = lab(3, 2.5, l).tyre; for (let c = -6; c <= 6; c++) { expect(t.gripY(4000, c * DEG) / grip(TYRE, 4000)).toBeCloseTo(times(l, c * DEG), 9); expect(t.gripX(4000, c * DEG) / grip(TYRE, 4000)).toBeCloseTo(timesLong(l, c * DEG), 9); } }
    expect(times(STOCK, 0)).toBeCloseTo(1, 12); expect(times(STOCK, STOCK.best)).toBeCloseTo(1 + STOCK.more, 12); expect(times(STOCK, 2 * STOCK.best)).toBeCloseTo(1, 12); expect(timesLong(STOCK, 0)).toBe(1);
  });
});

describe("外倾角：装多少", () => {
  test("式子和一格一格试出来的差不到 0.4°，偏 1° 几乎不亏", () => {
    const topOf = (more: number) => { let best = 0; for (let s = 0; s <= 6; s += 0.02) if (axleMost("f", s, law(3, more)) > axleMost("f", best, law(3, more))) best = s; return best; }; expect(topOf(0.1) - topOf(0.001)).toBeGreaterThan(0.3); expect(topOf(0.1) - topOf(0.001)).toBeLessThan(0.8);
    for (const a of AXLES) { let best = 0; for (let s = 0; s <= 6; s += 0.02) if (axleMost(a, s) > axleMost(a, best)) best = s; expect(Math.abs(best - bestOf(a))).toBeLessThan(0.4); }
    const F = most("f"); expect(F.out / F.in).toBeCloseTo(8, 0); expect(bestOf("r")).toBeLessThan(bestOf("f") - 0.8); expect(outerOnly()).toBeGreaterThan(bestOf("f"));
  });
  test("假设取到范围两头：中速弯里前轮都比后轮多；原始设定和前 3° 后 2° 都离最好的不远，不装可能亏很多", () => {
    let zero = 0;
    for (const l of LAWS) for (const R of [20, 55, 130]) {
      const top = search(l, R), short = (f: number, r: number) => 1 - limitOf(f, r, l, R) / top.limit;
      expect(short(SET.f, SET.r)).toBeLessThan(0.03); expect(short(3, 2)).toBeLessThan(0.03); if (R !== 55) continue; expect(top.f).toBeGreaterThan(top.r); zero = Math.max(zero, short(0, 0));
    }
    expect(zero).toBeGreaterThan(0.08);
  }, 60000);
  test("式子和完整计算在中速弯找到的差不到半度，多出 10% 的几行大约半度", () => {
    for (const b of [1.5, 3, 5]) for (const m of [0.001, 0.03, 0.1]) { const top = search(law(b, m)); for (const a of AXLES) expect(Math.abs(top[a] - bestOf(a, b * DEG))).toBeLessThan(m < 0.1 ? 0.5 : 0.8); }
  }, 60000);
  test("平衡中途掉头：从零加前外倾先少推头，过了山顶又推头；后外倾反过来", () => {
    for (const l of [STOCK, law(1.5, 0.03), law(3, 0.1)]) {
      const f = SETS.map((s) => balanceWith(l, s, SET.r)), r = SETS.map((s) => balanceWith(l, SET.f, s));
      expect(f[1]!).toBeLessThan(f[0]!); expect(f[4]!).toBeGreaterThan(f[3]!); expect(r[1]!).toBeGreaterThan(r[0]!); expect(r[4]!).toBeLessThan(r[3]!);
    }
  });
  test("GT7 那张表里的方向：前轮装多了入弯先坏；后轮装多了三个阶段都往甩尾走", () => {
    const now = phases(SET.f, SET.r), front = phases(5, SET.r), rear = phases(SET.f, 5);
    expect(front.entry - now.entry).toBeGreaterThan(0.02); expect(Math.abs(front.mid - now.mid)).toBeLessThan(0.01); for (const k of ["entry", "mid", "exit"] as const) expect(rear[k]).toBeLessThan(now[k]);
  });
  test("放软以后，最好的外倾变大：小模型里前后都是", () => {
    const soft = { "spring.f": 160, "spring.r": 120, "arb.f": 1, "arb.r": 1 }; for (const a of AXLES) expect(rollOf(a, EDGE, soft).lost).toBeGreaterThan(rollOf(a, EDGE).lost);
  });
});

describe("外倾角：放回整车", () => {
  test("外倾、防倾杆、车高的全部范围里和引擎对得上", () => {
    let worst = 0;
    for (const f of SETS) for (const r of SETS) for (const bars of [{}, { "arb.f": 1, "arb.r": STEPS.r }, { "arb.f": STEPS.f, "arb.r": 1 }]) for (const ride of [{}, { "ride.f": 50, "ride.r": 105 }]) {
      const setup = { ...bars, ...ride, "camber.f": f, "camber.r": r }; worst = Math.max(worst, Math.abs(simple(setup).balance - engine(at(setup), mine).balance));
    }
    expect(worst).toBeLessThan(0.0005);
    for (const f of SETS) for (const r of SETS) { const setup = { "camber.f": f, "camber.r": r }; expect(Math.abs(simple(setup, HEAVY).balance - engine(at(setup, HEAVY), mine).balance)).toBeLessThanOrEqual(term.within); }
  });
  test("瞬心越近，侧倾带走的越少，跳动时倒得越多；正好扳平时外侧轮只要装 3°", () => {
    const row = [0, 0.314, 0.628, cancel()].map(design); row.slice(1).forEach((d, i) => { expect(d.lost).toBeLessThan(row[i]!.lost); expect(d.bump).toBeGreaterThan(row[i]!.bump); expect(d.set).toBeLessThan(row[i]!.set); });
    expect(row[3]!.lost).toBeCloseTo(0, 9); expect(row[3]!.set / DEG).toBeCloseTo(3, 9);
  });
  test("检查：手算四舍五入也能过，滑块停在最近的一档也对得上", () => {
    for (const v of [4.05, 4.09, 4.1]) expect(mark(checks.lean, v).ok).toBe(true); for (const v of [3.15, 3.19, 3.2]) expect(mark(checks.axle, v).ok).toBe(true);
    expect(leanAt("f", 1.37, { "camber.f": 4.1 }).out / DEG).toBeCloseTo(3, 1); expect(axleMost("f", 3.2) / axleMost("f", bestOf("f"))).toBeCloseTo(1, 4);
  });
});

test("外倾角：线条图都在画面以内；装歪朝里倒，车身歪了倒得少，抬起倒得多", () => {
  const see = project(VIEW), wide = VIEW.half[0] / VIEW.half[1], [set, roll, rise] = ACTS.map((a) => points(a).lean);
  for (const { id } of ACTS) for (const { at: line } of strokes(id).filter((s) => s.as)) for (const p of line) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(1); expect(Math.abs(x)).toBeLessThan(wide); }
  // 图注说灰线竖直，画出来就得竖直
  const [low, high] = [see([1, 0, LINE.z]), see([1, LINE.top, LINE.z])]; expect(high[0]).toBeCloseTo(low[0], 9);
  expect(roll!).toBeLessThan(set!); expect(rise!).toBeGreaterThan(set!);
});
