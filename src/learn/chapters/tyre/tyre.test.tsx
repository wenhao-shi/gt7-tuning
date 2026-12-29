import type { ReactNode } from "react";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { G, tyresOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { radian } from "../../kit/format.ts";
import { balance, limits, type Terms } from "../../model/car.ts";
import { at, CAUSES, carOf, carWith, engine, type At } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { RADIUS, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import { useLearn } from "../../state.ts";
import { checkChapter, drawAt, integral, mixed } from "../../testing.tsx";
import arb, { EVERY } from "../arb/index.ts";
import camber from "../camber/index.ts";
import links from "../links/index.ts";
import spring from "../spring/index.ts";
import { both, pull } from "./bristle.ts";
import { coastEdge, coasting, edge, ends, need, spare, wheels } from "./drive.ts";
import { atExit, atSteady, exitMoment, exits, medium, rearNow, why } from "./exit.ts";
import { honest, planar } from "./honest.ts";
import { sideLeft, slipFor, term, termFor } from "./model.ts";
import { reach } from "./reach.ts";
import { after, apart, byAngle, EASED, full, small, softer, stages, top } from "./numbers.ts";
import { INNER_MOST, TENTH } from "./inner.ts";
import { PUSH_MAX, start } from "./start.ts";
import { cruise as steadyAt, next, onCircle, pressed, trials } from "./trials.ts";
import { Bristles, Knobs, Pitch, Product, Rear, Round, Scrub, Soft, Throttle, ThrottleReads } from "./figures.tsx";

checkChapter("tyre", {
  said: {
    coast: "0.17 g", inner: "1860 N", innerMost: "2975 N", half: "87%", tenth: "1297 N", tenthShare: "44%", apart: "2%", apart80: "6%", area: "1.15 m²", p10: "1025 N", p13: "2053 N", times: "2.0",
    nTenth: "1.347", nr0: "1.432", nr1: "1.353", nf: "1.349", P: "3175 N", frontPart: "40%", each: "1588 N", lostIn: "458 N", lostOut: "168 N",
    lost: "626 N", uneven: "389 N", B1: "+0.4%", real1: "+0.4%", by: "−5.8", step: "−4.6", honestR: "1.368", honestB: "+1.3%", honestA: "7°", P5: "2245 N", by5: "−2.9", by9: "−6.4", fwd: "+17.3%", softB: "+0.6",
    gain: "0.18 g", naive: "0.07 g", gain2: "0.11 g", coastB: "−4.6%", exitTimes: "1.7", exitLoss: "2.2", exitOuter: "73%", exitSaved: "68%", mid: "−19.0%",
    yaw: "−8.2",
    exitShare: "51%",
    stockIn: "+4.6%", stockMid: "−2.5%", bestIn: "+10.5%", bestMid: "+2.1%", bestOut: "−14.5%", lockIn: "+4.6%", lockMid: "−2.5%", lockOut: "−13.7%", wingIn: "+9.7%", wingMid: "+1.0%", wingOut: "−14.7%",
  },
  given: ["GT7", "GT3", "1 m", "1.0 g", "1.3 g", "8°", "5°", "9°", "90°", "5%", "95%", "0.2 g", "1 个点", "不推车时是 0", "从 0 到 1", "停着是 0", "0 是两头一起用满"],
  done: { tyre: { push: 1297, alpha: 8, n: 1.345, ax: 0.175, nx: 1.28 } },
});

const before = (where: At) => limits(grow([arb.model], where)), cruise = tyresOf(carWith(at(), ["push", "slant"])), moment = (n: number, a = 0) => cruise({ curvature: 1 / RADIUS, curvatureRate: 0, v2: n * G * RADIUS, ax: a * G });
describe("轮胎：刷毛和圆", () => {
  test("把往两个方向歪的刷毛一根根加起来，就是写出来的式子；不管朝哪边，最大都一样", () => {
    const full = Math.tan(TYRE.full);
    for (const size of [0.02, 0.07, 0.12, 0.2]) for (const way of [0, 0.4, 1, 1.5]) {
      const sx = size * Math.sin(way), sy = size * Math.cos(way), t = size / full, p = pull(sx, sy);
      const one = (part: number) => integral((u) => { const want = 6 * t * u, most = 6 * u * (1 - u); return Math.min(want, most) * (part / size); }, 0, 1);
      expect(p.x).toBeCloseTo(one(sx), 5); expect(p.y).toBeCloseTo(one(sy), 5); if (size >= full) expect(Math.hypot(p.x, p.y)).toBeCloseTo(1, 10);
    }
  });
  test("不推车时回到第一页的曲线，只差 tan α 和 α 那一点", () => { for (let d = 0; d <= 10; d += 0.5) expect(Math.abs(both(radian(d), 0).y - slipUse(TYRE, radian(d)))).toBeLessThan(0.005); });
  test("推一半还剩 87%；推得不多时推力加倍亏四倍，越靠近圆边越不止", () => {
    expect(sideLeft(1, 0.5)).toBeCloseTo(Math.sqrt(0.75), 12); const lost = (x: number) => 1 - sideLeft(1, x);
    expect(lost(0.1) / lost(0.05)).toBeCloseTo(4, 1); let last = 4; for (const x of [0.1, 0.2, 0.3, 0.4, 0.45, 0.5]) { const times = lost(2 * x) / lost(x); expect(times).toBeGreaterThan(last); last = times; } expect(last).toBeGreaterThan(7); for (const x of [0.1, 0.3, 0.5]) expect(Math.abs(x ** 2 / 2 / lost(x) - 1)).toBeLessThan(0.08);
  });
  test("实验室在圆里面的捷径：碰到圆边一样，里面差得不多，八成推力时差得多", () => {
    for (const fx of [0, 0.3, 0.6]) expect(both(radian(12), fx).y).toBeCloseTo(sideLeft(1, fx), 6);
    expect(apart(full().each / full().most.ri)).toBeLessThan(0.02); expect(apart(0.8)).toBeGreaterThan(0.05);
  });
});

describe("轮胎：匀速要推多少", () => {
  test("推力、侧偏角都和引擎一样", () => {
    for (const n of [0.4, 0.8, 1, 1.2, 1.3, 1.34]) { const { fx, slip } = moment(n).now, w = wheels(n); expect(Math.abs((fx[2] + fx[3]) / w.P - 1)).toBeLessThan(0.001); expect(Math.abs(slip.f / w.alf - 1)).toBeLessThan(0.002); expect(Math.abs(slip.r / w.alr - 1)).toBeLessThan(0.002); expect(fx[2]).toBeCloseTo(fx[3], 6); }
  });
  test("越接近极限涨得越陡", () => { let last = 0; for (let n = 0.4; n < 1.34; n += 0.05) { const slope = wheels(n + 0.01).P - wheels(n).P; expect(slope).toBeGreaterThan(last); last = slope; } });
  test("换进小模型以后和引擎差不到 0.1 个点：全部防倾杆、三个弯、下压力、车高、几种车", () => {
    const near = (where: At) => expect(Math.abs(balance(limits(grow([arb.model, term], where))) - engine(where, ["push", "slant"]).balance)).toBeLessThanOrEqual(term.within);
    for (const radius of [20, 55, 130]) {
      for (const b of EVERY) near(at({ "arb.f": b.f, "arb.r": b.r }, REF, radius));
      for (const f of [60, 140]) for (const r of [60, 140]) near(at({ "aero.f": f, "aero.r": r }, REF, radius));
      for (const f of [40, 90]) for (const r of [60, 120]) near(at({ "ride.f": f, "ride.r": r }, REF, radius));
      for (const mass of [1200, 1640]) for (const cgHeight of [0.38, 0.5]) for (const frontWeight of [0.44, 0.54]) near(at({}, { ...REF, mass, cgHeight, frontWeight }, radius));
    }
  });
  test("轮子倒着时按椭圆扣：外倾的全部范围、三个弯都和引擎对得上，按圆就对不上；没有说往前能推多少，就是原来的圆", () => {
    const parts = [arb.model!, spring.model!, links.model!, camber.model!], circle = { ...term, replace: (m: Terms, where: At) => term.replace({ ...m, along: undefined }, where) };
    let round = 0;
    for (const radius of [20, 55, 130]) for (const f of [0, 3, 6]) for (const r of [0, 2.5, 6]) {
      const where = at({ "camber.f": f, "camber.r": r }, REF, radius), real = engine(where, ["squash", "lean", "links", "camber", "push", "slant"]).balance, off = (t: typeof term) => Math.abs(balance(limits(grow([...parts, t], where))) - real);
      expect(off(term)).toBeLessThan(0.001); round = Math.max(round, off(circle));
    }
    expect(round).toBeGreaterThan(0.005);
    const where = at(), plain = grow([arb.model!], where), same = term.replace(plain, where), told = term.replace({ ...plain, along: plain.grip }, where);
    for (const N of [0, 500, 3000, 6000]) expect(told.grip!("r", "out", N, 1.2)).toBe(same.grip!("r", "out", N, 1.2));
  });
  test("不管哪个次序，推车都是最大的一项，也总是往转向过度走", () => {
    const n = CAUSES.length, all = 1 << n, B = Array.from({ length: all }, (_, set) => engine(at(), CAUSES.filter((_, i) => (set >> i) & 1)).balance), me = CAUSES.indexOf("push");
    let orders = 0, beaten = 0;
    for (let set = 0; set < all; set++) if (!((set >> me) & 1)) expect(B[set | (1 << me)]!).toBeLessThan(B[set]!);
    const walk = (set: number, mine: number, other: number) => { if (set === all - 1) { orders++; if (other >= mine) beaten++; return; } for (let i = 0; i < n; i++) if (!((set >> i) & 1)) { const d = Math.abs(B[set | (1 << i)]! - B[set]!); if (i === me) walk(set | (1 << i), d, other); else walk(set | (1 << i), mine, Math.max(other, d)); } };
    walk(0, 0, 0); expect([orders, beaten]).toEqual([362880, 0]);
  });
});

describe("轮胎：省略的角度", () => {
  test("老实算的那一份，自己守恒：所有力每秒做的功加起来是零", () => {
    const lr = WHEELBASE * REF.frontWeight, lf = WHEELBASE - lr;
    for (const n of [0.8, 1.2, 1.35]) for (const deg of [3, 5, 7]) {
      const { th, st, Ff, across, air, P } = planar(n, radian(deg), RADIUS), ahead = Math.cos(th), Fy = (across * lf) / WHEELBASE;
      // 每个力乘上它作用的那一点的速度，速度以重心为 1
      const front = -Math.sin(th) + lf / RADIUS, rear = -Math.sin(th) - lr / RADIUS, work = P * ahead + Fy * rear - Ff * Math.sin(st) * ahead + Ff * Math.cos(st) * front - air;
      expect(Math.abs(work) / P).toBeLessThan(0.001);
    }
  });
  test("三个弯里都只差一两个点，都是我们把推车算重了，方向不变", () => {
    for (const radius of [20, 55, 130]) { const where = at({}, REF, radius), h = honest(radius), mine = balance(small(term, where)), true_ = h.r / h.f - 1; expect(true_).toBeGreaterThan(mine); expect(true_ - mine).toBeLessThan(0.018); expect(true_).toBeLessThan(balance(before(where)) - 0.025); expect(h.angle).toBeLessThan(8); }
  });
  test("全部滑动的角度从 5° 到 9°，推车总是往转向过度走，角度越小要推得越少", () => {
    let last = 0; for (const deg of [5, 6, 7, 8, 9]) { const by = balance(small(termFor(radian(deg)))) - balance(before(at())); expect(by).toBeLessThan(last); last = by; }
  });
});

describe("轮胎：放回整车", () => {
  test("后轴亏在哪里：内侧亏得多，前轮的账占四成，比左右压得不均还多", () => {
    const f = full(); expect(f.inner).toBeGreaterThan(2 * f.outer); expect(f.front / f.P).toBeGreaterThan(0.35);
    expect(f.inner + f.outer).toBeGreaterThan(2 * grip(TYRE, REF.mass * G * (1 - REF.frontWeight) / 2) - f.most.ri - f.most.ro); expect(slipFor(1)).toBe(TYRE.full);
  });
  test("加速和拐弯的两条线：斜到底时和引擎差不到千分之八；按最合适的角度，后轴的线高一点点，最多 0.027 g；先几乎贴着，后来后轴掉得快", () => {
    const find = (a: number, axle: "f" | "r") => { let lo = 0.5, hi = 1.6; for (let i = 0; i < 25; i++) { const n = (lo + hi) / 2; if (moment(n, a).slide(axle) < 1) lo = n; else hi = n; } return lo; };
    for (const a of [0, 0.1, 0.17, 0.3, 0.45]) for (const axle of ["f", "r"] as const) expect(Math.abs(edge(a, axle) / find(a, axle) - 1)).toBeLessThan(0.008);
    for (let a = 0; a < 0.51; a += 0.05) { const now = ends(a); expect(now.f).toBeCloseTo(edge(a, "f"), 8); expect(now.r).toBeGreaterThan(edge(a, "r")); expect(now.r - edge(a, "r")).toBeLessThan(0.027); }
    expect(ends(0).r / edge(0, "r") - 1).toBeLessThan(0.005);
    for (const a of [0, 0.05, 0.1, 0.15, 0.2]) expect(Math.abs(ends(a).f - ends(a).r)).toBeLessThan(0.0131); expect(ends(0).f).toBeLessThan(ends(0).r);
    for (const a of [0.2, 0.25, 0.3, 0.4, 0.5]) expect(ends(a).r).toBeLessThan(ends(a).f); for (const a of [0.2, 0.3, 0.4]) expect(ends(a).r - ends(a + 0.1).r).toBeGreaterThan(1.6 * (ends(a).f - ends(a + 0.1).f));
    // 先让出的最值钱
    let last = Infinity; for (let i = 1; i <= 5; i++) { const more = spare(top() * (1 - 0.05 * i)) - spare(top() * (1 - 0.05 * (i - 1))); expect(more).toBeLessThan(last); last = more; }
    expect(spare(EASED())).toBeGreaterThan(2 * (top() - EASED()));
  });
  test("四个轮子分着推：圆一样大时，不管推多少，两根轴加起来最多亏一半，推得越狠省得越多", () => {
    const lost = (x: number) => 1 - sideLeft(1, x); let last = 0.5; for (const x of [0.2, 0.4, 0.6, 0.8, 0.95]) { const part = (2 * lost(x / 2)) / lost(x); expect(part).toBeLessThan(last); last = part; } expect(last).toBeLessThan(0.35);
  });
  test("出弯和匀速用同一套计算比：加速度真的没变；少掉的侧向力比推力涨得快，不到平方；拿掉加速省得最多", () => {
    const e = atExit(), s = atSteady(), { ax, at: moment } = exitMoment(), m = moment(e.v2), times = e.total / s.total, lost = e.lost / s.lost;
    expect(e.speedUp / REF.mass).toBeCloseTo(ax, 9); expect(m.ax).toBe(ax); expect(tyresOf(carOf(at()))(m).slide("r")).toBeCloseTo(0.999, 6);
    // 按轮子一个个加：和引擎说后轴还剩多少对得上
    const t = tyresOf(carOf(at()))(m); expect(t.gripY[2] + t.gripY[3] - e.lost).toBeCloseTo(t.now.room.r, -1);
    expect(lost).toBeGreaterThan(times + 0.2); expect(lost).toBeLessThan(times ** 2 - 0.5);
    expect(e.push.out - s.push.out).toBeGreaterThan(2 * (e.push.in - s.push.in)); expect(e.most.in).toBeGreaterThan(1.1 * s.most.in);
    const calm = carOf(at()), still = { ...calm, aero: { ...calm.aero, areas: (f: number, r: number) => ({ ...calm.aero.areas(f, r), drag: 0 }) } };
    expect(rearNow({ ...m, ax: 0 }).lost).toBeLessThan(rearNow(m, still).lost / 2); expect(e.speedUp).toBeGreaterThan(e.scrub); expect(e.scrub).toBeGreaterThan(e.air);
  });
  test("出弯：三份推力加起来就是全部；拖拽是最大的原因；弹簧和防倾杆调到头也救不回来", () => {
    const e = atExit(), w = why(); expect(e.speedUp + e.scrub + e.air).toBeCloseTo(e.total, 0);
    for (const id of ["pedal", "airDrag", "yaw", "diff", "downforce"] as const) expect(Math.abs(w.slipDrag)).toBeGreaterThan(Math.abs(w[id]));
    const best = exits({ "spring.f": 380, "spring.r": 160, "arb.f": 6, "arb.r": 1 }); for (const x of best) expect(x).toBeLessThan(-0.09);
    for (const s of [{ "arb.f": 1 }, { "arb.r": 7 }, { "spring.f": 160 }, { "spring.r": 280 }]) exits({ ...DEFAULT_SETUP, ...s }).forEach((x, i) => expect(x).toBeLessThan(best[i]!));
  });
  test("中速弯：弹簧和防倾杆让出弯好多少，入弯就至少推头多少；加速灵敏度只动出弯；后下压力三段都动", () => {
    const was = medium(), by = (s: Parameters<typeof medium>[0]) => { const x = medium(s); return { entry: x.entry - was.entry, mid: x.mid - was.mid, exit: x.exit - was.exit }; };
    const hard = by({ "spring.f": 380, "spring.r": 160, "arb.f": 6, "arb.r": 1 }), lock = by({ "diff.accel": 5 }), wing = by({ "aero.r": 140 });
    expect(hard.entry).toBeGreaterThan(hard.exit); expect(lock.exit).toBeGreaterThan(hard.exit); expect(Math.abs(lock.entry)).toBeLessThan(0.001); expect(Math.abs(lock.mid)).toBeLessThan(0.001); expect(solve({ ...DEFAULT_SETUP, "diff.accel": 5 }).table[0]!.cells.mid.balance).toBeLessThan(solve(DEFAULT_SETUP).table[0]!.cells.mid.balance - 0.02); expect(wing.entry).toBeGreaterThan(0.03);
  });
  test("差速器松一点、后轮压重一点，三个弯的出弯都往回走", () => { const was = exits(); for (const s of [{ "diff.accel": 5 }, { "aero.r": 140 }]) exits(s).forEach((x, i) => expect(x).toBeGreaterThan(was[i]! + 0.015)); });
  test("换成前轮推，平衡往转向不足走；抓地变大，平衡只动一点", () => {
    expect(balance(small(termFor(TYRE.full, "f")))).toBeGreaterThan(balance(before(at())) + 0.05);
    for (const mu0 of [1.4, 1.6]) { const where = at({}, { ...REF, tyre: { ...TYRE, mu0 } }); expect(Math.abs(balance(small(term, where)) - balance(small()))).toBeLessThan(0.01); }
  });
  test("整脚松油门：后轮几乎没有多得，前轮多得多，平衡翻到转向过度", () => {
    const w = wheels(1.3, coasting(1.3)); expect(Math.abs(w.P)).toBeLessThan(1); expect(coastEdge("r") - edge(0, "r")).toBeLessThan(0.03); expect(coastEdge("r")).toBeGreaterThan(edge(0, "r")); expect(coastEdge("f") - edge(0, "f")).toBeGreaterThan(0.05); expect(coastEdge("r")).toBeLessThan(coastEdge("f"));
  });
});

/** 滑块能到的每一格，那句话说了什么，就拿模型核对什么 */
describe("轮胎：跟着滑块走的那句话", () => {
  const range = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => +(from + i * by).toFixed(4)), two = (s: string) => expect(s.split("。").length).toBeLessThanOrEqual(3), whole = (x: number) => `${(x * 100).toFixed(0)}%`;
  test("起点是正文说的那几个数", () => { expect(start.nx).toBeCloseTo(EASED(), 2); expect(PUSH_MAX).toBe(2975); expect(INNER_MOST - PUSH_MAX).toBeLessThan(1); expect(radian(start.alpha)).toBeCloseTo(TYRE.full, 9); expect(TENTH).toBeCloseTo(1297, 0); });
  test("circle：到没到圆边、推了几成、侧面还剩几成、车尾怎样，每一格都对", () => {
    let last = 0;
    for (const alpha of range(0, 9, 0.3)) for (const push of [...range(0, PUSH_MAX, 25)]) {
      const s = trials.circle.tell({ ...start, alpha, push }), x = Math.min(1, push / INNER_MOST), f = both(radian(alpha), x), left = Math.sqrt(1 - x * x), at = onCircle({ alpha, push }); two(s);
      expect(f.x ** 2 + f.y ** 2).toBeLessThan(1 + 1e-9);
      expect(s.includes("没到圆边")).toBe(f.use <= 0.995);
      if (f.use <= 0.995) { expect(s).toContain(`用掉 ${whole(f.use)}`); expect(f.y).toBeLessThan(at.left + 1e-9); expect(s.includes("余量不多")).toBe(f.use > 0.9); continue; }
      // 碰到圆边，现在出的就是最多能出的
      expect(f.x ** 2 + f.y ** 2).toBeGreaterThan(0.989);
      if (push) expect(s).toContain(`还剩 ${whole(left)}`);
      if (s.includes("白送")) expect(1 - left).toBeLessThan(0.03);
      if (s.includes("越来越快")) { const more = (d: number) => Math.sqrt(1 - (x + d) ** 2); expect(left - more(0.05)).toBeGreaterThan(more(-0.05) - left); }
      if (s.includes("一大截")) expect(left).toBeLessThan(0.65 + 1e-9);
      last = Math.max(last, x);
    }
    expect(last).toBe(1);
    // 设定的名字
    const at = (name: string) => onCircle({ ...start, ...trials.circle.presets.find((p) => p.name === name)!.set }); expect(at("推一点").left).toBeGreaterThan(0.97); expect(at("侧面少一成").left).toBeCloseTo(0.9, 3); expect(at("全拿去推").left).toBeLessThan(0.001); expect(at("斜得少").edge).toBe(false);
  });
  test("steady：几倍、后轴少几成、还剩多少余量，每一格都对；三份加起来就是要推的", () => {
    const was = wheels(start.n).P;
    for (const n of range(0.4, 1.345, 0.005)) {
      const s = trials.steady.tell({ ...start, n }), w = wheels(n), c = steadyAt(n), room = Math.sqrt(w.most.ri ** 2 - (w.P / 2) ** 2) + Math.sqrt(w.most.ro ** 2 - (w.P / 2) ** 2), lost = 1 - room / (w.most.ri + w.most.ro); two(s);
      expect(w.air + w.front + w.rear).toBeCloseTo(w.P, 6); expect(c.lost).toBeCloseTo(lost, 9); expect(Math.max(w.useF, w.useR)).toBeLessThan(1);
      if (Math.abs(n - start.n) > 1e-9) { expect(s).toContain(` ${+(w.P / was).toFixed(1)} 倍`); expect([s.includes("横向多"), s.includes("横向少")]).toEqual([n > start.n, n < start.n]); }
      expect(s.includes("快用满")).toBe(Math.max(w.useF, w.useR) > 0.98); if (s.includes("快用满")) expect(Math.min(w.useF, w.useR)).toBeGreaterThan(0.95);
      if (s.includes("还有余量")) expect(w.useR).toBeLessThanOrEqual(0.9); if (s.includes("不到 1%")) expect(lost).toBeLessThan(0.01); else if (s.includes("侧面因此")) expect(s).toContain(whole(lost));
    }
  });
  /** 不用 reach：把后轮斜的角度一小格一小格试过去，看侧面最多能出多少，车走不走得成 */
  const tried = (n: number, a: number) => {
    const w = wheels(n, a), push = (al: number) => w.air + w.front + w.speedUp + w.Fr * Math.sin(al), left = (c: number, x: number) => (x > c ? NaN : Math.sqrt(c * c - x * x)); let most = 0;
    for (let i = 1; i <= 800; i++) { const al = (TYRE.full * i) / 800, x = push(al) / 2, give = (left(w.most.ri, x) + left(w.most.ro, x)) * (1 - (1 - al / TYRE.full) ** 3); if (give > most) most = give; }
    return { front: w.Ff / (w.most.fi + w.most.fo), rear: w.Fr / most, spin: push(0) / 2 / w.most.ri };
  };
  test("能出的：和一个角度一个角度试出来的一样；用不满的时候，车真有一个站得住的角度，推力就是读数写的", () => {
    for (const nx of range(0.8, 1.4, 0.05)) for (const ax of range(0, 0.5, 0.05)) {
      const now = need(nx, ax), by = tried(nx, ax), w = wheels(nx, ax); expect(now.front).toBeCloseTo(by.front, 9); expect(now.spin).toBeCloseTo(by.spin, 9); if (now.rear < 1.5) expect(Math.abs(now.rear / by.rear - 1)).toBeLessThan(1e-4);
      const held = (sideLeft(w.most.ri, w.P / 2) + sideLeft(w.most.ro, w.P / 2)) * w.use; if (now.rear < 0.999) expect(Math.abs(held / w.Fr - 1)).toBeLessThan(0.001); else if (now.rear > 1.001) expect(held).toBeLessThan(w.Fr);
    }
    // 斜到底算出来不够、其实够的那一处；内侧后轮连推力都给不出的那一处
    expect(wheels(1, 0.5).useR).toBeGreaterThan(1.07); expect(need(1, 0.5).rear).toBeLessThan(0.99); expect(need(1.28, 0.5).spin).toBeGreaterThan(1.12);
  });
  test("reach：不用出力就是 0，用满正好是 1，一个圆接不住推力就是空转；推力不随角度变时，回到直角三角形", () => {
    const base = { side: { f: 3, r: 4 }, front: 6, circles: [5], push: () => 3 }; expect(reach(base).front).toBe(0.5); expect(reach(base).rear).toBeCloseTo(1, 9); expect(reach(base).spin).toBeCloseTo(0.6, 9);
    expect(reach({ ...base, side: { f: 0, r: 0 }, push: () => 5 })).toEqual({ front: 0, rear: 0, spin: 1 }); expect(reach({ ...base, push: () => 5.1 })).toMatchObject({ rear: Infinity }); expect(reach({ ...base, front: 0 }).front).toBe(Infinity);
    expect(reach({ ...base, circles: [2, 8], push: () => 5 }).spin).toBeCloseTo(1.25, 9); expect(reach({ ...base, circles: [0, 8], push: () => 0 }).spin).toBe(0);
  });
  test("throttle：哪根轴不够用、差多少、空不空转、该收油门还是少拐一点，每一格都对", () => {
    const seen = new Set<string>(), said = new Set<string>();
    for (const nx of range(0.8, 1.4, 0.01)) {
      const stop = { f: spare(nx, "front"), r: spare(nx) }, calm = need(nx, 0), fits = Math.max(calm.front, calm.rear) <= 1;
      for (const ax of range(0, 0.5, 0.01)) {
        const s = trials.throttle.tell({ ...start, nx, ax }), { front, rear, spin } = need(nx, ax), most = Math.max(front, rear, spin), over = most > 1, spins = spin > 1; two(s); seen.add(pressed({ nx, ax }).state);
        expect(s.includes("都还有余量")).toBe(most <= 0.985); expect(s.includes("要出的，比能出的")).toBe(over && !spins); expect(s.includes("空转")).toBe(spins);
        if (over && !spins) { expect(s.startsWith("后轴")).toBe(rear >= front); expect(s.includes("车尾")).toBe(rear >= front); expect(s.includes("车头")).toBe(rear < front); if (most > 1.01 && most <= 2) expect(s).toContain(`多 ${whole(most - 1)}，`); expect(s.includes("多一倍还不止")).toBe(most > 2); }
        if (s.includes("再加一点油门")) { const on = need(nx, ax + 0.005); expect(Math.max(on.front, on.rear, on.spin)).toBeLessThan(1); }
        if (s.includes("差不多用满")) { said.add(s.slice(0, 3)); expect(s.includes("两根轴都差不多")).toBe(Math.min(front, rear) > 0.985); expect(s.includes("先是车尾")).toBe(stop.r <= stop.f); if (!s.startsWith("两根")) expect(s.startsWith("后轴")).toBe(rear > front); expect(Math.min(stop.f, stop.r) - ax).toBeLessThan(0.1); }
        // 收油门有没有用
        if (over) expect(s.includes("收一点油门")).toBe(fits);
        // 内侧后轮连推力都给不出时，后轴的侧面一定也不够，不会说成还有余量
        if (spins) expect(rear).toBe(Infinity);
      }
    }
    expect([...seen].sort()).toEqual(["full", "over", "spare"]); expect([...said].sort()).toEqual(["两根轴", "前轴差", "后轴差"]);
    // 先走的是哪一头：油门一点点加上去，和试出来的一样
    for (const nx of [1.25, 1.28, 1.3, 1.305, 1.32]) { let a = 0; for (;;) { const by = tried(nx, a); if (Math.max(by.front, by.rear) > 1) { expect([nx, next({ nx })]).toEqual([nx, by.rear > by.front ? "r" : "f"]); break; } a += 0.0005; } }
    const at = (name: string) => pressed({ ...start, ...trials.throttle.presets.find((p) => p.name === name)!.set }), told = (name: string) => trials.throttle.tell({ ...start, ...trials.throttle.presets.find((p) => p.name === name)!.set });
    expect(at("原始 匀速").state).toBe("spare"); expect(told("刚好用满")).toBe("两根轴都差不多用满了。再加油门，先是车尾往外甩。"); expect(told("给多了")).toBe("后轴要出的，比能出的多 17%，车尾往外甩。收一点油门，或者再回一点方向。"); expect([at("方向太满").state, at("方向太满").end]).toEqual(["over", "f"]); expect(told("再回点方向")).toBe("后轴差不多用满了。再加油门，先是车尾往外甩。");
  });
  test("throttle：图和读数跟那句话说的是同一件事；设定都停在滑块的格子上", () => {
    for (const { set } of trials.throttle.presets) for (const x of [set.ax! / 0.005, (set.nx! - 0.8) / 0.005]) expect(Math.abs(x - Math.round(x))).toBeLessThan(1e-9);
    const shown = (hands: { nx: number; ax: number }) => { const s = useLearn.getInitialState(), was = s.hands; s.hands = { ...was, tyre: { ...start, ...hands } }; try { return [renderToStaticMarkup(<Throttle />), renderToStaticMarkup(<ThrottleReads />)] as const; } finally { s.hands = was; } };
    for (const nx of range(0.8, 1.4, 0.1)) for (const ax of range(0, 0.5, 0.05)) { const { front, rear, spin } = need(nx, ax), over = Math.max(front, rear, spin) > 1, [fig, reads] = shown({ nx, ax }); expect([nx, ax, reads.split("—").length - 1]).toEqual([nx, ax, over ? 2 : 0]); expect([nx, ax, fig.includes("推不出来")]).toEqual([nx, ax, spin > 1]); expect(fig.includes("内侧轮空转")).toBe(spin > 1); expect(fig.includes("还在线上")).toBe(!over); expect(/Infinity|NaN/.test(fig + reads)).toBe(false); expect(fig.split('"bar over"').length - 1).toBe(+(front > 1) + +(rear > 1)); }
  });
});

describe("轮胎：图", () => {
  test("几屏共用的图：换屏的时候，两屏的字不会叠在一起", () => { for (const [name, el, n] of [["bristles", <Bristles />, 3], ["round", <Round />, 2], ["scrub", <Scrub />, 3], ["rear", <Rear />, 3], ["soft", <Soft />, 2], ["knobs", <Knobs />, 2]] as [string, ReactNode, number][]) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("每个字母都标在讲它的那一屏", () => {
    const seen = (el: ReactNode, t: number) => { const out = new Set<string>(), open: boolean[] = []; for (const [tag, close, attrs = ""] of drawAt(el, t).matchAll(/<(\/?)g((?:\s[^>]*)?)>/g)) { if (close) open.pop(); else if (!tag.endsWith("/>")) { open.push((open.at(-1) ?? true) && !/visibility="hidden"/.test(attrs) && !/\sopacity="0(\.0\d*)?"/.test(attrs)); const s = attrs.match(/data-s="tyre\/(\w+)"/)?.[1]; if (s && open.at(-1)) out.add(s); } } return [...out]; };
    for (const [el, t, want] of [[<Bristles />, 1, ["al", "sx", "sy", "sig"]], [<Bristles />, 2, ["t", "Fx", "Fy"]], [<Round />, 0, ["mu", "Fx", "Fy"]], [<Round />, 1, ["Fx", "Fy"]], [<Scrub />, 0, ["al", "F", "Fd"]], [<Scrub />, 1, ["v", "Fa", "ra", "Ad"]], [<Scrub />, 2, ["Ff", "Fr", "alf", "alr", "P", "Fa"]], [<Rear />, 0, ["Fi", "Fo", "P"]], [<Rear />, 1, ["nf", "nr"]], [<Soft />, 0, ["as"]], [<Soft />, 1, ["B"]], [<Pitch />, 0, ["ax", "h", "m", "Dx", "L"]], [<Product />, 0, ["Ff", "alf"]]] as [ReactNode, number, string[]][]) expect(seen(el, t)).toEqual(expect.arrayContaining(want));
  });
  test("放大的圆里，推 1 份和 2 份，亏的正好差四倍左右；面积图说的“两倍半”", () => {
    const x = Math.sqrt(1 - 0.81), lost = (p: number) => 1 - sideLeft(1, p); expect(Math.abs(lost(x) / lost(x / 2) - 4)).toBeLessThan(0.25);
    const a = wheels(1), b = wheels(1.3); expect(b.front / a.front).toBeGreaterThan(2.4); expect(b.front / a.front).toBeLessThan(2.6); expect(b.rear / a.rear).toBeGreaterThan(2.2); expect((b.Ff / a.Ff) * (Math.sin(b.alf) / Math.sin(a.alf))).toBeCloseTo(b.front / a.front, 9);
  });
  test("别的图里的数和正文是同一个：角度越大越偏甩尾；软胎几乎不动；弹簧那条线三段都往上，差速器只有出弯", () => {
    for (const d of [5, 6, 7, 8]) expect(byAngle(d + 1)).toBeLessThan(byAngle(d)); expect(Math.abs(balance(softer()) - balance(after()))).toBeLessThan(0.01);
    const { stock, best, lock, wing } = stages(); for (const w of ["entry", "mid", "exit"] as const) { expect(best[w]).toBeGreaterThan(stock[w]); expect(wing[w]).toBeGreaterThan(stock[w]); } expect(Math.abs(lock.entry - stock.entry)).toBeLessThan(0.001); expect(lock.exit).toBeGreaterThan(stock.exit + 0.04);
  });
});
