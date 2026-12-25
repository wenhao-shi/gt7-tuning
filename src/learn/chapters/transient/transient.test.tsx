import { describe, expect, test } from "bun:test";
import { assess, tyresOf } from "../../../engine/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { limits, plain, balance } from "../../model/car.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import { checkChapter } from "../../testing.tsx";
import { EVERY } from "../arb/index.ts";
import { ARM, LUMP, YAW } from "../ballast/index.ts";
import { eigen } from "../damper/index.ts";
import { left } from "./checks.ts";
import { drive, ninety, reachIn, when } from "./drive.ts";
import { edgeWith, pushOnly } from "./lab.ts";
import { after, CALM, critical, grips, lag, matrix, need, roots, smallEdge, speedAt, step, topOf } from "./model.ts";
import { flick, HARD, LIMP } from "./numbers.ts";

checkChapter("transient", {
  said: { kap: "0.97", cF: "318", cR: "314", c: "315", tau: "88 ms", nine: "0.20 秒", nineFast: "0.41 秒", way: "6 m", wayFast: "23 m", rearNine: "0.34 秒", whole: "0.21 秒", ease: "1.4 秒", relax: "18%", odd: "878 km/h", top0: "1.395", top1: "1.377", bal: "−2.6%", askF: "54.3", askR: "41.1", askV: "76 km/h", car: "95 km/h", edge: "1.27 g", edgeLost: "7.7%", edgeFast: "1.20 g", vSlow: "93 km/h", vFast: "144 km/h", hold: "108 km/h", rest: "2.6", full6: "1.29 g", full10: "1.26 g", BS: "+2.8%", topS: "1.35 g", edgeS: "一直回得来", stiffBS: "+4.1%", stiffTopS: "1.34 g", stiffEdgeS: "一直回得来", BM: "−2.5%", topM: "1.46 g", edgeM: "1.40 g", stiffBM: "+0.3%", stiffTopM: "1.47 g", stiffEdgeM: "1.46 g", BF: "−6.8%", topF: "1.60 g", edgeF: "1.42 g", stiffBF: "−3.7%", stiffTopF: "1.62 g", stiffEdgeF: "1.51 g", lostM: "4.3%", lostF: "11.8%", lostSmall: "7.5%", lostPush: "3.9%", double95: "0.4 秒", double98: "0.26 秒", shareA: "77%", shareB: "42%", lateEnd: "1.16 g", asideGap: "5 cm", aside: "4.0 m", turnGap: "1.3%", slipIn: "1.7°", slipOut: "2.1°", soft: "D1 / D7", stiff: "D6 / D1", tStock: "247 ms", tSoft: "258 ms", tStiff: "233 ms", tFi: "322 ms", tFo: "205 ms", tRi: "228 ms", tRo: "281 ms", tDa: "250 ms", tDb: "244 ms", tYa: "213 ms", tYb: "281 ms", eSoft: "1.35 g", eStiff: "1.46 g", eFi: "1.41 g", eFo: "1.39 g", eRi: "1.40 g", eRo: "1.37 g" },
  given: ["当成 1，", "1 弧度", "100 km/h", "200 km/h", "从 100 加到", "0.51", "0.46", "55 m", "130 m", "20 m", "1.25 g", "1.30 g", "1.385 g", "1 个 g", "0.3 秒", "42 种", "+1.5%", "150%", "10%", "0.05 秒", "2.5°", "0.1 秒", "0.2 秒", "0.8 g", "0.5°", "15%", "GT7", "GT3", "8°", "6°", "10°", "0.12 到 0.45 m", "1°", "5%"],
  done: { transient: { speed: 200, lam: 0.46, n: 1.3, share: 0.515, radius: 130 } },
});

const V = 100 / 3.6, rad = Math.PI / 180, lams = Array.from({ length: 21 }, (_, i) => 0.4 + i * 0.01);
const at = (lam: number, n: number) => grips((x) => need(lam, x), n), first = (A: number[][]) => roots(A)[0].re;

describe("瞬态：方程", () => {
  test("一步一步走出来的，和解出来的一样：车头、车尾、第一下只有前轮", () => {
    const de = 0.01, dt = 1e-5; let f = de, r = 0;
    for (let i = 0; i * dt < 0.15; i++) { const w = (V * (de - f + r)) / WHEELBASE; f += (w - (CALM * f) / V) * dt; r += (w - (CALM * r) / V) * dt; }
    const s = step(V, 0.15), end = (V * de) / WHEELBASE;
    expect((V * (de - f + r)) / WHEELBASE / end).toBeCloseTo(s.turn, 3); expect((CALM * r) / (V * end)).toBeCloseTo(s.rear, 3); expect((CALM * f) / (V * end)).toBeCloseTo(s.front, 3);
    expect(step(V, 1e-6).rear).toBeLessThan(1e-8); expect(step(V, 1e-6).front).toBeGreaterThan(0.9 * (WHEELBASE * CALM) / V ** 2);
  });
  test("特征值的和、积，和直接解矩阵一样；κ 只把积放大缩小，不改正负", () => {
    for (const lam of lams) for (const n of [0.3, 0.9, 1.2, 1.3]) for (const v of [10, 27, 60]) {
      const c = at(lam, n), A = matrix(c, v), [a, b] = roots(A), known = eigen(A), product = a.im ? a.re ** 2 + a.im ** 2 : a.re * b.re;
      expect(a.re + b.re).toBeCloseTo(-(c.f + c.r) / v, 6); expect(product).toBeCloseTo((c.f * c.r) / v ** 2 + (c.r - c.f) / WHEELBASE, 5);
      expect(Math.max(...known.map((s) => s.re))).toBeCloseTo(a.re, 3);
      for (const k of [0.82, LUMP, 1.12]) { const [[p, q], [r, s]] = matrix(c, v, k) as [[number, number], [number, number]]; expect(p * s - q * r).toBeCloseTo(product / k, 5); }
    }
  });
  test("和教科书的写法是同一组特征值，用的是参考车真正的横摆惯量", () => {
    const c = at(0.46, 1.2), Cf = c.f * REF.mass * REF.frontWeight, Cr = c.r * REF.mass * (1 - REF.frontWeight), M = Cr * ARM.r - Cf * ARM.f;
    const book = eigen([[-(Cf + Cr) / (REF.mass * V), -1 + M / (REF.mass * V ** 2)], [M / YAW, -(Cf * ARM.f ** 2 + Cr * ARM.r ** 2) / (YAW * V)]].map((row, i) => row.map((x, j) => (i === j ? x : -x)))), mine = roots(matrix(c, V, LUMP));
    expect(book.map((s) => s.re).sort((a, b) => a - b)[1]).toBeCloseTo(mine[0].re, 4); expect(book.map((s) => s.re).sort((a, b) => a - b)[0]).toBeCloseTo(mine[1].re, 4);
    expect(-M).toBeCloseTo(((c.f - c.r) * REF.mass * ARM.f * ARM.r) / WHEELBASE, 3);
  });
  test("碰歪以后的样子，和一步一步走出来的一样", () => {
    for (const [lam, radius] of [[0.46, 130], [0.56, 55]] as const) {
      const v = speedAt(1.25, radius), A = matrix(at(lam, 1.25), v), dt = 1e-4; let f = 1, r = 1;
      for (let i = 0; i < 1e4; i++) { const [df, dr] = [A[0]![0]! * f + A[0]![1]! * r, A[1]![0]! * f + A[1]![1]! * r]; f += df * dt; r += dr * dt; }
      expect(after(A, { f: 1, r: 1 }, 1).r).toBeCloseTo(r, 2);
    }
  });
  test("临界车速就是第一个特征值过零的地方，也是方向不用再多打的地方", () => {
    const c = at(0.46, 1.3), v = critical(c), wheel = (n: number) => { const s = need(0.46, n); return (WHEELBASE * G * n) / v ** 2 + s.f - s.r; };
    expect(first(matrix(c, v))).toBeCloseTo(0, 6); expect(first(matrix(c, v * 1.05))).toBeGreaterThan(0); expect(first(matrix(c, v * 0.95))).toBeLessThan(0);
    expect((wheel(1.3001) - wheel(1.2999)) / 2e-4).toBeCloseTo(0, 5);
  });
  test("前轴更硬的车从不来回摆", () => { for (const lam of lams) for (const n of [0.5, 1, 1.2, 1.3]) for (const v of [10, 30, 70]) { const c = at(lam, n); if (c.f > c.r) expect(roots(matrix(c, v))[0].im).toBe(0); } });
});

describe("瞬态：回不回得来", () => {
  test("后轴先满，极限前一定有回不来的一段，弯越快越长；前轴先满，一直回得来", () => {
    for (const lam of lams) {
      const B = balance(limits(plain(REF, lam))); if (Math.abs(B) < 0.001) continue;
      const [a, b, c] = [20, 55, 130].map((r) => smallEdge(lam, r));
      if (B > 0) expect([a, b, c]).toEqual([null, null, null]); else { expect(a!).toBeLessThan(topOf(lam)); expect(b!).toBeLessThan(a!); expect(c!).toBeLessThan(b!); }
    }
  });
  test("整车也一样：42 种防倾杆，平衡负一个半点以上的，要退它的一倍半到两倍；明显为正的，一直回得来", () => {
    for (const radius of [20, 55, 130]) for (const b of EVERY) {
      const e = edgeWith({ "arb.f": b.f, "arb.r": b.r }, radius), times = -e.lost / e.balance;
      if (e.balance > 0.015) expect(e.edge).toBeNull(); else if (e.balance > -0.002) expect(e.lost).toBeLessThan(0.022);
      if (radius > 20 && e.balance < -0.015) { expect(times).toBeGreaterThan(1.4); expect(times).toBeLessThan(2.05); }
    }
  });
  test("差距几乎都来自后轮推车", () => { const all = edgeWith(), one = pushOnly(all.balance); expect(Math.abs(one.balance - all.balance)).toBeLessThan(0.001); expect(Math.abs(one.lost - all.lost)).toBeLessThan(0.007); });
  test("同样的 g，临界车速和弯没有关系；poke 的答案只在一小段里", () => {
    expect(Math.abs(left(0.46, 55, 3))).toBeLessThan(0.3); expect(left(0.46, 130, 3)).toBeGreaterThan(1.5);
    const good = Array.from({ length: 41 }, (_, i) => 0.4 + i * 0.005).filter((x) => Math.abs(left(x, 130, 3)) <= 0.05 && topOf(x) >= 1.385);
    expect(good[0]!).toBeGreaterThan(0.495); expect(good.at(-1)!).toBeLessThan(0.54);
  });
});

describe("瞬态：每样东西管多少", () => {
  test("τ 的公式和一步一步算的，轻轻打方向时差不到一成", () => { for (const kmh of [60, 100, 200]) { const v = kmh / 3.6, t = ninety(drive({ v, steer: 0.002, within: 1e-3, time: 4 })); expect(Math.abs(t / (Math.LN10 * lag(v)) - 1)).toBeLessThan(0.1); } });
  test("减振器推到任何一头，分法差很多，车头转动从来不差过 2%", () => {
    const was = flick(), sets = [10, 150].flatMap((a) => [10, 150].flatMap((b) => [10, 150].flatMap((c) => [10, 150].map((d) => ({ f: { bump: a, rebound: b }, r: { bump: c, rebound: d } })))));
    for (const valve of sets) { const now = flick({ valve }); for (const t of [0.05, 0.1, 0.2, 0.4, 0.8, 1.5]) expect(Math.abs(when(now, t).turn / when(was, t).turn - 1)).toBeLessThan(0.02); }
    expect(when(flick({ valve: { f: HARD, r: LIMP } }), 0.1).share - when(flick({ valve: { f: LIMP, r: HARD } }), 0.1).share).toBeGreaterThan(0.3);
  });
  test("前轮外束：同样的方向拐得少，同一个弯到得早；后轮内束也早。整车的侧偏角同意", () => {
    const way = (f: number, r: number) => ({ v: V, toe: { f: f * rad, r: r * rad } });
    for (const steer of [1, 2, 3]) expect(when(drive({ ...way(-0.5, 0), steer: steer * rad }), 1).turn).toBeLessThan(when(drive({ ...way(0.5, 0), steer: steer * rad }), 1).turn);
    for (const n of [0.5, 0.8, 1.1]) { const t = [-0.5, -0.25, 0, 0.25, 0.5].map((x) => [ninety(reachIn(n, way(x, 0))), ninety(reachIn(n, way(0, x)))]); for (let i = 1; i < 5; i++) { expect(t[i]![0]!).toBeGreaterThan(t[i - 1]![0]!); expect(t[i]![1]!).toBeLessThan(t[i - 1]![1]!); } }
    const slip = (f: number) => { const v2 = V ** 2; return tyresOf(buildCar({ ...DEFAULT_SETUP, "toe.f": f }))({ curvature: (0.8 * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip.f; };
    expect(slip(0.5)).toBeLessThan(slip(0)); expect(slip(0)).toBeLessThan(slip(-0.5));
  });
  test("前轮束角对临界点的作用很小，中速弯和快弯方向相反；后轮外束总是让它提前", () => {
    const edge = (key: "toe.f" | "toe.r", x: number, radius: number) => edgeWith({ [key]: x }, radius).edge!;
    expect(edge("toe.f", 0.5, 55)).toBeGreaterThan(edge("toe.f", -0.5, 55)); expect(edge("toe.f", 0.5, 130)).toBeLessThan(edge("toe.f", -0.5, 130));
    for (const radius of [55, 130]) { expect(Math.abs(edge("toe.f", 0.5, radius) - edge("toe.f", -0.5, radius))).toBeLessThan(0.02); expect(edge("toe.r", -0.5, radius)).toBeLessThan(edge("toe.r", 0.5, radius) - 0.02); }
  });
  test("减振器挪不动整车的平衡，也挪不动临界点", () => { const now = { "bump.f": 150, "rebound.f": 150, "bump.r": 10, "rebound.r": 10 }; expect(edgeWith(now)).toEqual(edgeWith()); expect(assess(buildCar({ ...DEFAULT_SETUP, ...now }), 1, 55).balance).toBe(edgeWith().balance); });
});
