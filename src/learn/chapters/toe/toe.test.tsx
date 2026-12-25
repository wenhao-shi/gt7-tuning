import { describe, expect, test } from "bun:test";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEG, G, tyresOf } from "../../../engine/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { balance, limits } from "../../model/car.ts";
import { at, CAUSES, carWith, engine } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF, TYRE } from "../../model/reference.ts";
import { checkChapter } from "../../testing.tsx";
import arb from "../arb/index.ts";
import tyre from "../tyre/index.ts";
import { back, KNOCK, turnIn } from "./back.ts";
import { checks } from "./checks.ts";
import { arm, term } from "./model.ts";
import { each, gain, lf, lr, most, rear, rearLimit, WEIGHT } from "./pair.ts";
import { ROD, shorten } from "./rod.ts";

checkChapter("toe", {
  said: {
    step: "+0.1", rodArm: "138 mm", hair: "0.024 mm", give: "0.006°", alone: "401 N", slow5: "0.9 km/h", side5: "9 m",
    nr: "1.43 g", peak: "0.86 g", best: "107 N", bestPart: "1.7%", hairN: "6 N", end: "0.02%", track: "0.85 m", slid: "3.0 mm", byArm: "+0.24", bySmall: "+0.13", byReal: "+0.13",
    aS: "+2.3%", aM: "−2.8%", aF: "−7.2%", bS: "+2.8%", bM: "−2.5%", bF: "−6.8%", cS: "+3.0%", cM: "−2.3%", cF: "−6.6%",
    arms: "6.3 kN·m", M0: "274 N·m", rise: "1.7%", riseM: "44%", l2: "108", b2: "−25", r2: "12", l5: "269", b5: "−155", r5: "29",
    mOut: "148", m0: "194", m2: "178", m5: "34", mOutLate: "92", m0Late: "274", m2Late: "394", m5Late: "457",
    tOut: "3359", t0: "3376", tIn: "3359", tOutLate: "3144", t0Late: "3327", tInLate: "3478",
  },
  given: ["GT7", "0.01°", "0.1°", "0.2°", "0.5°", "1°", "200 km/h", "15 cm", "16 mm", "2 mm"],
  done: { toe: { toe: 0.2, n: 0.86 } },
});

const sum = (x: { out: number; in: number }) => x.out + x.in, ALL = [-0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5], small = (setup: Partial<Setup>, car = REF) => balance(limits(grow([arb.model, tyre.model, term], at(setup, car))));

describe("束角：推导", () => {
  test("拉杆：全部范围里，长度的变化都是力臂乘束角", () => { for (const t of ALL) if (t) expect(shorten(t * DEG) / (ROD.arm * t * DEG)).toBeCloseTo(1, 1); });
  test("左右一样重、力和角度成正比：束角消掉", () => { const c = 1e5; for (const t of ALL) expect(c * (0.02 + t * DEG) + c * (0.02 - t * DEG)).toBeCloseTo(2 * c * 0.02, 6); });
  test("[gain] 和两个轮子各算一次比，只差 x³ 那一项", () => {
    for (const n of [0.3, 0.6, 0.86, 1, 1.2, 1.35]) for (const t of ALL) {
      const r = rear(n), x = (t * DEG) / TYRE.full; if (r.al < Math.abs(t * DEG) || r.al + Math.abs(t * DEG) > TYRE.full) continue;
      const g = gain(r.most, r.al, t * DEG); expect(sum(each(r.most, r.al, t * DEG)) - sum(each(r.most, r.al, 0))).toBeCloseTo(g.load + g.bend + x ** 3 * (r.most.out - r.most.in), 6);
    }
  });
  test("左右一样重时只亏；整根轴用满时几乎不变", () => {
    const m = most(WEIGHT.r, 0); for (const t of ALL) if (t) for (const al of [0.005, 0.02, 0.06]) expect(sum(each(m, al, t * DEG))).toBeLessThan(sum(each(m, al, 0)));
    const r = most(WEIGHT.r, 1800); for (const t of ALL) { const d = sum(each(r, TYRE.full, t * DEG)) / sum(r) - 1; expect(d).toBeLessThanOrEqual(0); expect(d).toBeGreaterThan(-0.0003); }
  });
  test("[peak] 逐点扫一遍，最多的地方就在后轴极限的六成", () => {
    for (const t of [0.1, 0.2, 0.3]) { let best = 0, where = 0; for (let n = 0.1; n < 1.43; n += 0.005) { const r = rear(n), x = sum(each(r.most, r.al, t * DEG)) - sum(each(r.most, r.al, 0)); if (x > best) { best = x; where = n; } } expect(Math.abs(where / rearLimit() - 0.6)).toBeLessThan(0.06); }
  });
  test("[arm] 逐个轮子取力矩，等于力臂变长半个轮距乘 sin ε", () => { const Fo = 5000, Fi = 3000, e = 0.4 * DEG, half = REF.track / 2; expect((Fo + Fi) * lr * Math.cos(e) + Fo * Math.sin(e) * half + Fi * Math.sin(e) * half).toBeCloseTo((Fo + Fi) * (lr * Math.cos(e) + arm(e)), 6); });
});

describe("束角：放回整车", () => {
  // 两根轴几乎同时用满、又是外束时，差得最多：前轴的侧偏角在最后一刻猛增，小模型当作已经到头
  test("全部束角、几种防倾杆、两辆车，和完整计算最多差 0.2 点；内束、原始防倾杆时差不到 0.01 点", () => {
    for (const car of [REF, { ...REF, mass: 1600, cgHeight: 0.5 }]) for (const bars of [{}, { "arb.f": 1, "arb.r": 7 }, { "arb.f": 6, "arb.r": 1 }]) for (const f of [-0.5, -0.2, 0, 0.2, 0.5]) for (const r of [-0.5, -0.2, 0, 0.2, 0.5]) {
      const setup = { ...bars, "toe.f": f, "toe.r": r }, d = Math.abs(small(setup, car) - engine(at(setup, car), ["push", "toe"]).balance);
      expect(d).toBeLessThanOrEqual(term.within); if (car === REF && !Object.keys(bars).length && f >= 0 && r >= 0) expect(d).toBeLessThan(1e-4);
    }
  });
  test("内束总是往转向不足走，每一格弯中都不到一个点", () => {
    const mid = (s: Partial<Setup>) => solve({ ...DEFAULT_SETUP, ...s }).table.map((r) => r.cells.mid.balance);
    for (const key of ["toe.f", "toe.r"] as const) { const [a, b, c] = [-0.5, 0, 0.5].map((v) => mid({ [key]: v })) as [number[], number[], number[]]; CORNERS.forEach((_, i) => { expect(b[i]!).toBeGreaterThan(a[i]!); expect(c[i]!).toBeGreaterThan(b[i]!); expect(c[i]! - a[i]!).toBeLessThan(0.01); }); }
  });
  test("没到极限时，后轮内束让后轴少斜一点：推导和引擎只差百分之十几，全部打开时方向也一样", () => {
    const slip = (on: typeof CAUSES, n: number, t: number) => tyresOf(carWith(at({ "toe.f": 0, "toe.r": t }), on))({ curvature: 1 / 55, curvatureRate: 0, v2: n * G * 55, ax: 0 }).now.slip.r;
    for (const n of [0.4, 0.6, 0.86, 1, 1.2]) {
      const r = rear(n); let lo = 0, hi = TYRE.full; for (let i = 0; i < 50; i++) { const al = (lo + hi) / 2; if (sum(each(r.most, al, 0.2 * DEG)) < n * WEIGHT.r) lo = al; else hi = al; }
      const ours = lo - r.al, real = slip(["push", "toe"], n, 0.2) - slip(["push", "toe"], n, 0); expect(ours).toBeLessThan(0); expect(ours / real).toBeGreaterThan(0.85); expect(ours / real).toBeLessThan(1.02); expect(slip(CAUSES, n, 0.2)).toBeLessThan(slip(CAUSES, n, 0));
    }
  });
});

describe("束角：被推歪，和刚打方向", () => {
  const M = (f: number, r: number, over: boolean, al = KNOCK) => back({ f: f * DEG, r: r * DEG }, over, al).M;
  test("没有空气、摩擦系数不随载荷变：两项恰好相等", () => { expect(WEIGHT.f * lf).toBeCloseTo(WEIGHT.r * lr, 6); });
  test("载荷搬完：后轮内束多回正，外束少回正，到 −0.5° 就反了。前轮反过来", () => {
    for (const al of [0.5, 1, 1.5, 2]) { expect(M(0, 0.2, true, al * DEG)).toBeGreaterThan(M(0, 0, true, al * DEG)); expect(M(0, -0.2, true, al * DEG)).toBeLessThan(M(0, 0, true, al * DEG)); expect(M(-0.2, 0, true, al * DEG)).toBeGreaterThan(M(0, 0, true, al * DEG)); expect(M(0.2, 0, true, al * DEG)).toBeLessThan(M(0, 0, true, al * DEG)); }
    expect(M(0, -0.5, true)).toBeLessThan(0);
  });
  test("载荷还没搬：后轮不管内束外束都少回正", () => { for (const t of ALL) if (t) expect(M(0, t, false)).toBeLessThan(M(0, 0, false)); });
  test("0.2° 以后不划算：再加 0.3°，多得的不到头 0.2° 的六成", () => { expect(M(0, 0.5, true) - M(0, 0.2, true)).toBeLessThan(0.6 * (M(0, 0.2, true) - M(0, 0, true))); });
  test("前轮外束：打多少方向、载荷搬没搬，力都不会更大", () => { for (const t of [-0.5, -0.3, -0.2, -0.1]) for (const s of [0.1, 0.2, 0.5, 1, 2, 4, 6, 8]) for (const over of [false, true]) expect(turnIn(s * DEG, t * DEG, over)).toBeLessThanOrEqual(turnIn(s * DEG, 0, over)); });
  test("填的那个数，和两个轮子各算一次只差百分之一", () => {
    const real = back({ f: 0, r: 0.2 * DEG }, true).F.r - back({ f: 0, r: 0 }, true).F.r, { answer } = checks.back; expect(Math.abs(answer / real - 1)).toBeLessThan(0.01); expect(mark(checks.back, Math.round(real)).ok).toBe(true); expect(checks.back.then!(83)).toEqual({ toe: 0.2 });
  });
});
