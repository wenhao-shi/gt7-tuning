import { describe, expect, test } from "bun:test";
import { assess, tyresOf } from "../../../engine/index.ts";
import { balance, limits } from "../../model/car.ts";
import { at, carWith, engine, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import { checkChapter, drawAt, integral, mixed } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import arb, { STEPS } from "../arb/index.ts";
import links from "../links/index.ts";
import spring from "../spring/index.ts";
import { Across, Angles, Arc, Back, Both, CarAxles, Design, Hill, Laps, Laws } from "./figures.tsx";
import { times, timesLong, type Lean } from "./lean.ts";
import { againstBody, axleMost, bestOf, cancel, DEG, design, EDGE, found, lab, leanAt, limitOf, most, outerOnly, perDegree, phases, RANGE, rollOf, search, SET, simple, STOCK, term, termWith, topOf } from "./model.ts";
import { LIMIT, start } from "./start.ts";
import { about, brakeLoss, each, EASY, FLAT, NEAR, OUTER, plateau, SAME, shifted, TOP, trials, under, versus } from "./trials.ts";
import { SKEW, strip } from "./tyre.tsx";
import { ACTS, LINE, points, strokes, VIEW } from "./upright.ts";

checkChapter("camber", { said: { setF: "3°", setR: "2.5°", perDeg: "6 mm", giving: "0.267", edge: "1.38", roll: "1.21°", lost: "1.04°", per: "0.85°", outF: "2.0°", inF: "4.0°", outR: "1.5°", inR: "3.5°", outer: "4.0°", best: "3°", bodyOut: "3.2°", bodyIn: "2.8°", thrust: "0.08°", more: "3%", third: "4.7%", skew: "0.8", sixLong: "11%", stockLong: "3%", bestF: "3.1°", bestR: "2.2°", within1: "0.5%", topF: "3.4°", was: "+2.3%", B: "+1.0%", by: "−1.3", gainF: "+1.0%", gainR: "−0.5%", fLow: "2.1°", fHigh: "4.6°", rough: "3.9%", pMid: "3.2° / 6.0°", pLow: "2.1° / 3.6°", pHigh: "4.6° / 6.0°", pFlat: "2.8° / 6.0°", pSteep: "3.8° / 4.3°", pWorst: "2.5° / 1.8°", zMid: "5.2%", zLow: "8.0%", zHigh: "3.1%", zFlat: "0.2%", zSteep: "14.0%", zWorst: "18.1%", sMid: "1.9%", sLow: "3.3%", sHigh: "0.9%", sFlat: "0.1%", sSteep: "2.6%", sWorst: "1.6%", xO: "3.2 m", xHalf: "1.6 m", xNone: "0.47 m", l0: "1.2°", lNow: "1.0°", lHalf: "0.9°", lNone: "0.0°", j0: "0.0°", jNow: "0.5°", jHalf: "1.1°", jNone: "3.7°", h0: "0 mm", hNow: "45 mm", hHalf: "91 mm", hNone: "309 mm", a1: "+13.0%", a2: "+10.6%", a3: "−10.4%", b1: "+13.0%", b2: "+14.0%", b3: "−7.4%", c1: "+16.4%", c2: "+12.2%", c3: "−10.3%", d1: "+11.3%", d2: "+9.8%", d3: "−9.9%", e1: "+11.2%", e2: "+6.7%", e3: "−14.2%", aL: "1.388", bL: "1.345", cL: "1.368", dL: "1.384", eL: "1.404" }, given: [
  "GT7", "GT3", "1°", "1 米", "15 cm", "6°", "3.5°", "3.0°", "30 mm", "前 3°", "后 2°", "5°", "0°", "都是 0", "立直是 0", "压匀时是 0", "前端是 0", "后端是 1", "不从 0 开始",
], done: { camber: { n: 1.37, front: 3.1 } } });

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
  test("假设取到范围两头：前轮照式子装；原始设定和前 3° 后 2° 都少 4% 左右以内，不装可能亏很多；慢弯的前轮要得少一点", () => {
    let zero = 0; const front = LAWS.map(() => [] as number[]);
    for (const [i, l] of LAWS.entries()) for (const R of [20, 55, 130]) {
      const top = search(l, R), short = (f: number, r: number) => 1 - limitOf(f, r, l, R) / top.limit;
      expect(short(SET.f, SET.r)).toBeLessThan(0.045); expect(short(3, 2)).toBeLessThan(0.045); front[i]!.push(top.f); if (R === 55) zero = Math.max(zero, short(0, 0));
    }
    for (const [slow, mid, fast] of front) for (const x of [mid!, fast!]) { expect(x - slow!).toBeGreaterThan(0); expect(x - slow!).toBeLessThan(0.65); }
    expect(zero).toBeGreaterThan(0.18);
  }, 60000);
  test("中速弯里，前轮最好的外倾，式子和完整计算差不到一度；后轮不照式子走", () => {
    for (const b of [1.5, 3, 5]) for (const m of [0.001, 0.03, 0.1]) { const top = search(law(b, m)); expect(Math.abs(top.f - bestOf("f", b * DEG))).toBeLessThan(0.8); }
    expect(found.mid().r).toBe(RANGE.max); expect(Object.values(found).filter((x) => x().r === RANGE.max).length).toBe(3); expect(Object.values(found).filter((x) => x().r > x().f).length).toBe(5);
  }, 60000);
  test("后轮多装，弯中变快，是差速器拦得少了：差速器放开，后轮装几度快慢都一样；慢弯里本来就几乎一样", () => {
    const open = (r: number, R: number) => { const c = lab(SET.f, r); return assess({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }, 1, R).limit; };
    for (const R of [20, 55, 130]) expect(Math.abs(open(5, R) / open(SET.r, R) - 1)).toBeLessThan(5e-4);
    expect(limitOf(SET.f, 5) / limitOf(SET.f, SET.r) - 1).toBeGreaterThan(0.01); expect(Math.abs(limitOf(SET.f, 5, STOCK, 20) / limitOf(SET.f, SET.r, STOCK, 20) - 1)).toBeLessThan(1e-3);
    const { load } = tyresOf(lab(SET.f, SET.r))({ curvature: 1 / 55, curvatureRate: 0, v2: 1.3 * G * 55, ax: 0 }); expect(load[2]).toBeGreaterThan(load[0]);
  });
  test("平衡中途掉头：从零加前外倾先少推头，过了山顶又推头；后外倾反过来", () => {
    for (const l of [STOCK, law(1.5, 0.03), law(3, 0.1)]) {
      const f = SETS.map((s) => balanceWith(l, s, SET.r)), r = SETS.map((s) => balanceWith(l, SET.f, s));
      expect(f[1]!).toBeLessThan(f[0]!); expect(f[4]!).toBeGreaterThan(f[3]!); expect(r[1]!).toBeGreaterThan(r[0]!); expect(r[4]!).toBeLessThan(r[3]!);
    }
  });
  test("GT7 那张表里的方向：前轮装多了入弯先坏；后轮装多了三个阶段都往甩尾走", () => {
    const now = phases(SET.f, SET.r), front = phases(5, SET.r), rear = phases(SET.f, 5);
    expect(front.entry - now.entry).toBeGreaterThan(0.02); expect(front.mid - now.mid).toBeGreaterThan(0); expect(front.mid - now.mid).toBeLessThan((front.entry - now.entry) / 2); expect(now.exit).toBeLessThan(0); expect(now.mid).toBeGreaterThan(0); for (const k of ["entry", "mid", "exit"] as const) expect(rear[k]).toBeLessThan(now[k]);
  });
  test("一起放软，最好的外倾前后都变大；只放软一头，软的那头变小、另一头变大", () => {
    // 开到极限时，左右两轮按各自歪的角度加起来最多的那个外倾
    const top = (a: "f" | "r", st: object) => { const F = most(a, EDGE, st); let best = 0, high = 0; for (let i = 100; i <= 500; i++) { const x = leanAt(a, EDGE, { ...st, [`camber.${a}`]: i / 100 }), v = F.out * times(STOCK, x.out) + F.in * times(STOCK, x.in); if (v > high) { high = v; best = i / 100; } } return best; };
    const was = { f: top("f", {}), r: top("r", {}) }, move = (st: object) => AXLES.map((a) => Math.sign(+(top(a, st) - was[a]).toFixed(3)));
    for (const st of [{ "spring.f": 240, "spring.r": 130 }, { "spring.f": 160, "spring.r": 90 }, { "arb.f": 1, "arb.r": 1 }]) expect(move(st)).toEqual([1, 1]);
    for (const st of [{ "spring.f": 200 }, { "spring.f": 160 }, { "arb.f": 1 }]) expect(move(st)).toEqual([-1, 1]);
    for (const st of [{ "spring.r": 130 }, { "arb.r": 1 }]) expect(move(st)).toEqual([1, -1]);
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
  test("停在滑块格子上的两个答案，和算出来的对得上", () => {
    expect([OUTER, TOP]).toEqual([4, 3.1]); expect(leanAt("f", LIMIT, { "camber.f": OUTER }).out / DEG).toBeCloseTo(3, 1); expect(axleMost("f", TOP) / axleMost("f", bestOf("f"))).toBeCloseTo(1, 4);
  });
});

test("外倾角：线条图都在画面以内；装歪朝里倒，车身歪了倒得少，抬起倒得多", () => {
  const see = project(VIEW), wide = VIEW.half[0] / VIEW.half[1], [set, roll, rise] = ACTS.map((a) => points(a).lean);
  for (const { id } of ACTS) for (const { at: line } of strokes(id).filter((s) => s.as)) for (const p of line) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(1); expect(Math.abs(x)).toBeLessThan(wide); }
  // 图注说灰线竖直，画出来就得竖直
  const [low, high] = [see([1, 0, LINE.z]), see([1, LINE.top, LINE.z])]; expect(high[0]).toBeCloseTo(low[0], 9);
  expect(roll!).toBeLessThan(set!); expect(rise!).toBeGreaterThan(set!);
});

const TENTHS = Array.from({ length: 61 }, (_, i) => i / 10), whole = (n: number, set: number) => { const F = most("f", n), x = leanAt("f", n, { "camber.f": set }), one = (f: number, c: number) => f * ((1 + STOCK.more) / (1 + STOCK.more * (1 - c / STOCK.best) ** 2)); return one(F.out, x.out) + one(F.in, x.in); };
/** 滑块能到的每一处，那句话说了什么，就拿模型核对什么 */
describe("外倾角：跟着滑块走的那句话", () => {
  const two = (s: string) => { expect(s.endsWith("。")).toBe(true); expect(s.split("。").length).toBe(3); }, number = (s: string, word: string) => Number(s.match(new RegExp(`${word}大约 ([\\d.]+)%`))?.[1]);
  test("lean：外侧轮朝哪边、剩几度；前轴比原来多抓还是少抓；离极限远不远", () => {
    for (let n = 0; n <= LIMIT + 1e-9; n += n < 1.3 ? 0.05 : 0.01) for (const front of TENTHS) {
      const s = trials.lean.tell({ ...start, n, front }), where = [n, front, s];
      if (n === 0) { two(s); const x = brakeLoss(front); if (front === 0) expect(s).toContain("都立直"); else { expect(s).toContain(`朝车身倒 ${front.toFixed(1)}°`); if (x < SAME) expect(s).toContain("几乎不少抓"); else expect(Math.abs(number(s, "少抓") / 100 - x)).toBeLessThan(0.0051); } continue; }
      two(s); const out = leanAt("f", n, { "camber.f": front }).out / DEG;
      if (s.includes("最喜欢")) expect([where, Math.abs(out - 3) < 0.1]).toEqual([where, true]); else if (s.includes("正好立直")) expect(Math.abs(out)).toBeLessThan(0.05); else expect([where, s.includes(`朝弯${out > 0 ? "内只剩" : "外倒了"} ${Math.abs(out).toFixed(1)}°`)]).toEqual([where, true]);
      // 车身一歪，外侧轮总是比停着时站起来一点
      expect(out).toBeLessThan(front);
      const F = most("f", n), by = whole(n, front) / (front === SET.f ? F.out + F.in : whole(n, SET.f)) - 1; expect(versus(front, n, front === SET.f ? undefined : SET.f)).toBeCloseTo(by, 9);
      expect([where, s.includes("最多能抓的") ? (s.includes("时多大约") || s.includes("来多大约") ? "多" : "少") : "同"]).toEqual([where, Math.abs(by) <= SAME ? "同" : by > 0 ? "多" : "少"]);
      if (Math.abs(by) > SAME) { expect(Math.abs(number(s, "[多少]") / 100 - Math.abs(by))).toBeLessThan(0.0051); expect([s.includes("离极限还远"), s.includes("更肯转"), s.includes("更早往外推")]).toEqual([EASY > n, !(EASY > n) && by > 0, !(EASY > n) && by < 0]); }
      else { const e = each(front, n, front === SET.f ? undefined : SET.f); expect(s.includes("一个赚、一个亏")).toBe(e.out * e.in < 0); if (!s.includes("一个赚")) expect([where, Math.max(Math.abs(e.out), Math.abs(e.in)) < 0.02]).toEqual([where, true]); }
    }
  });
  test("开得越快，外侧轮越直，内侧轮越往弯外倒；后来的每一档都是", () => {
    for (const front of [0, 3, 6]) for (let n = 0.1; n <= LIMIT; n += 0.1) { const a = leanAt("f", n - 0.1, { "camber.f": front }), b = leanAt("f", n, { "camber.f": front }); expect(b.out).toBeLessThan(a.out); expect(b.in).toBeLessThan(a.in); }
  });
  test("axle：在山顶的哪一边，弯里少抓多少，直着刹车少抓多少", () => {
    const high = Math.max(...Array.from({ length: 801 }, (_, i) => whole(EDGE, i / 100))), kinds = new Set<string>();
    for (const front of TENTHS) {
      const s = trials.axle.tell({ ...start, front }), lost = 1 - whole(EDGE, front) / high, right = front > topOf(), brake = brakeLoss(front); expect(under(front)).toBeCloseTo(lost, 9);
      const kind = s.includes("平平的山顶上") ? "顶" : s.startsWith("离山顶还差一点") ? "差一点" : s.startsWith("刚过") ? "刚过" : s.startsWith("装少了") ? "少" : "多"; kinds.add(kind);
      expect([front, kind]).toEqual([front, lost < FLAT ? "顶" : lost < NEAR ? (right ? "刚过" : "差一点") : right ? "多" : "少"]);
      if (kind !== "顶") expect(s).toContain(`少抓${about(lost)}`); if (brake < SAME) expect(s).toContain("几乎不少抓"); else expect(s).toContain(`前轮少抓${about(brake)}`);
      const x = leanAt("f", EDGE, { "camber.f": front }), at = leanAt("f", EDGE, { "camber.f": topOf() });
      if (kind === "少") expect(x.out).toBeLessThan(at.out - 0.5 * DEG); if (kind === "多") { expect(x.in).toBeLessThan(at.in - 0.5 * DEG); expect(versus(front, EDGE, SET.f)).toBeLessThan(0); }
      expect(s.startsWith("原始")).toBe(front === SET.f); two(s);
    }
    expect([...kinds].sort()).toEqual(["刚过", "多", "少", "差一点", "顶"].sort()); expect(under(SET.f)).toBeLessThan(FLAT);
    const { from, to } = plateau(); expect(under(from - 0.05)).toBeGreaterThan(FLAT); expect(under(to + 0.05)).toBeGreaterThan(FLAT); expect(from).toBeLessThan(TOP); expect(to).toBeGreaterThan(topOf());
  });
  test("other：山顶挪没挪、还装 3° 少抓多少；多出几成只让山顶挪半度左右", () => {
    for (let best = 1.5; best <= 5; best += 0.5) for (let more = 0; more <= 10; more++) {
      const s = trials.other.tell({ ...start, best, more }), l = { best: best * DEG, more: more / 100 }; two(s);
      if (!more) { for (const x of [0, 3, 6]) expect(axleMost("f", x, l)).toBeCloseTo(axleMost("f", 0, l), 6); continue; }
      const top = topOf(l), lost = 1 - axleMost("f", SET.f, l) / axleMost("f", top, l); expect(shifted({ best, more })).toEqual({ top, lost }); expect(Math.abs(topOf({ ...l, more: 0.01 }) - top)).toBeLessThan(0.7);
      if (best === start.best && more === start.more) expect(s).toContain("3.4°"); else { expect(s.includes("几乎没挪")).toBe(Math.abs(top - topOf()) < 0.2); if (!s.includes("几乎没挪")) expect(s).toContain(`挪到 ${top.toFixed(1)}°`); }
      expect(s.includes("还在山顶上")).toBe(lost < FLAT); if (lost >= FLAT) expect(s).toContain(`少抓${about(lost)}`);
    }
  });
});

describe("外倾角：定义图", () => {
  const ALL = { Angles: [<Angles />, 3], Back: [<Back />, 1], Arc: [<Arc />, 2], Across: [<Across />, 3], Hill: [<Hill />, 2], Both: [<Both />, 2], CarAxles: [<CarAxles />, 2], Laws: [<Laws />, 1], Design: [<Design />, 1], Laps: [<Laps />, 3] } as const;
  test("换屏时两屏的字不会同时出现", () => { for (const [name, [el, n]] of Object.entries(ALL)) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("相对车身：外侧轮多一点，内侧轮少一点，都是摆臂扳回来的那一份；加上车身歪的，就是相对路面", () => {
    for (const n of [0, 0.7, EDGE]) { const b = againstBody("f", n), g = leanAt("f", n), { roll, lost } = rollOf("f", n), set = SET.f * DEG; expect(b.out).toBeCloseTo(set + roll - lost, 12); expect(b.in).toBeCloseTo(set - roll + lost, 12); expect(b.out - roll).toBeCloseTo(g.out, 12); expect(-b.in - roll).toBeCloseTo(g.in, 12); }
    expect(Math.abs(againstBody("f", EDGE).out / DEG - SET.f)).toBeLessThan(0.25);
  });
  test("车轮画的方向：外侧轮往左倒是正，内侧轮往右倒；每个角的大小都是真的四倍", () => {
    const turns = (t: number) => [...drawAt(<Angles />, t).matchAll(/<rect class="patch"[^>]*rotate\((-?[\d.]+)/g)].map((x) => -Number(x[1]) / 4), now = leanAt("f", EDGE);
    expect(turns(0)).toEqual([-3, 3]); expect(turns(2)[0]).toBeCloseTo(now.in / DEG, 1); expect(turns(2)[1]).toBeCloseTo(now.out / DEG, 1); expect(turns(1)).toEqual(turns(2));
  });
  test("每条量角的弧，从哪条线到哪条线、往哪边转，都和算出来的一样", () => {
    const now = leanAt("f", EDGE), roll = rollOf("f", EDGE).roll / DEG, out = now.out / DEG, inn = now.in / DEG, set = SET.f, feet = [[150, 486], [360, 442], [570, 486]] as const;
    const arcs = [...drawAt(<Angles />, 2).matchAll(/class="arrow turn[^>]*><path d="M([^"]+)"/g)].map((m) => { const pts = m[1]!.split("L").map((x) => x.split(" ").map(Number)), ends = [pts[0]!, pts.at(-1)!], [x, y] = feet.find(([x]) => Math.abs(x - ends[0]![0]!) < 100)!; return ends.map((e) => Math.atan2(x - e[0]!, y - e[1]!) / DEG / 4); });
    const want = [[0, -set], [0, set], [0, -roll], [-roll, inn], [-roll, out], [0, inn], [-set, inn], [0, out], [set, out]]; expect(arcs.length).toBe(want.length);
    want.forEach((w, i) => w.forEach((x, k) => expect([i, Math.abs(arcs[i]![k]! - x) < 0.02]).toEqual([i, true])));
  });
  test("压偏的一条：外边多出的抵不上里边少掉的，差的正好是 sω²/3", () => {
    expect(strip(SKEW, 1) - 1).toBeLessThan(1 - strip(SKEW, -1)); expect(1 - integral((x) => strip(SKEW, x) / 2, -1, 1)).toBeCloseTo((TYRE.s * SKEW ** 2) / 3, 6);
    const N = TYRE.N0; for (const x of [-1, 0, 0.5, 1]) expect(strip(SKEW, x)).toBeCloseTo((grip(TYRE, N * (1 + SKEW * x))) / grip(TYRE, N), 9);
  });
});
