import { assess, type CarModel } from "../../../engine/index.ts";
import { GT3 } from "../../../library/index.ts";
import { tyre } from "../../../parts/index.ts";
import { balance, limits, used, type SimpleCar, type Terms } from "../../model/car.ts";
import { at, carOf, CAUSES, engine, ladder, type Answer, type At, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { RADIUS, REF } from "../../model/reference.ts";
import air from "../air/index.ts";
import arb, { STEPS, STOCK, SWING, withBars, type Bars } from "../arb/index.ts";
import camber from "../camber/index.ts";
import diff, { halves, rearAxle } from "../diff/index.ts";
import links from "../links/index.ts";
import spring from "../spring/index.ts";
import toe from "../toe/index.ts";
import push from "../tyre/index.ts";

/** 实验室的完整计算，弯中 */
export const full = (b: Bars, car = REF) => engine(withBars(b, car));
/** 没见过的那辆车：一辆高一点、窄一点、重一点、车头更重的轿跑 */
export const COUPE: SimpleCar = { ...REF, mass: 1600, frontWeight: 0.54, cgHeight: 0.5, track: 1.6 };
/** 重心高到这里，防倾杆就不灵了 */
export const TALL: SimpleCar = { ...COUPE, cgHeight: 0.62 };
/** 完整模型里，两根轴差不多同时用满 */
export const level = (b: Bars) => Math.abs(full(b).balance) <= 0.0025;
/** 前杆最硬、后杆最软：和 SWING 正好是两头 */
export const HARD: Bars = { f: STEPS.f, r: 1 };

/* ---------- 一本账 ---------- */
/** 两根轴各在几个 g 用满。整车的极限是先用满的那根轴的，另一根由平衡推出来 */
export const ends = ({ balance: B, limit }: Pick<Answer, "balance" | "limit">) => (B >= 0 ? { f: limit, r: limit * (1 + B) } : { f: limit / (1 + B), r: limit });
/** 一件一件打开，每一步两根轴的极限各变几成 */
export function ledger(where: At = at()) {
  const { from, steps } = ladder(where);
  let last = ends(from);
  return steps.map((s) => { const now = ends(s), row = { id: s.id, by: s.by, f: now.f / last.f - 1, r: now.r / last.r - 1 }; last = now; return row; });
}

/** 八件事都换进来以后的小模型，按各章的先后 */
export const TERMS = [arb.model!, spring.model!, links.model!, camber.model!, push.model!, diff.model!, air.model!, toe.model!];
export const grown = (b: Bars, car = REF) => balance(limits(grow(TERMS, withBars(b, car))));

type E = (a: "f" | "r", n: number) => number;
/** 一根轴此刻最多能出多少侧向力 */
const most = (m: Terms, a: "f" | "r", n: number) => m.demand(a, n) / used(m, n)[a];
/** [again/tilt] 里的 e：n 每多一成，这根轴能出的力掉几成，要出的力多涨几成。凡是随 n 变的都算在内：左右不均、要推多少、空气压多少 */
export function fades(m: Terms, a: "f" | "r", n: number) {
  const h = 1e-3, rate = (f: (n: number) => number) => (f(n * (1 + h)) - f(n * (1 - h))) / (2 * h * f(n));
  return rate((x) => m.demand(a, x)) - 1 - rate((x) => most(m, a, x));
}
/** 从 n 走到 to，e 平均是多少。1+e 是“用掉几成”随 n 涨得多快，所以量两头就够了 */
export const mean = (m: Terms, a: "f" | "r", n: number, to: number) => Math.abs(to / n - 1) < 1e-6 ? fades(m, a, n) : Math.log(used(m, to)[a] / used(m, n)[a]) / Math.log(to / n) - 1;
/** 一章一章换进来：每一步由 [again/tilt] 估出来的变化，和小模型真的变化（is）。
 *  e 有三种取法。kept：还用换进来以前的；says：换进来以后，在原来的极限上算；along：沿着极限真正走过的那一段取平均 */
export function rough(where: At = at()) {
  let m = grow(TERMS.slice(0, 1), where), at0 = limits(m);
  return TERMS.slice(1).map((t, i) => {
    const next = grow(TERMS.slice(0, i + 2), where), now = limits(next);
    const x = (a: "f" | "r", e: E) => { const n = at0[a], c = most(next, a, n) / most(m, a, n) - 1, d = next.demand(a, n) / m.demand(a, n) - 1; return (c - d) / (1 + e(a, n)); };
    const by = (e: E) => x("r", e) - x("f", e), row = { covers: t.covers, kept: by((a, n) => fades(m, a, n)), says: by((a, n) => fades(next, a, n)), along: by((a, n) => mean(next, a, n, now[a])), is: balance(now) - balance(at0) };
    m = next; at0 = now; return row;
  });
}

/* ---------- 先后 ---------- */
/** 先打开 on，再打开 id，这一步平衡动多少 */
export const stepAfter = (id: CauseId, on: readonly CauseId[], where = at()) => engine(where, [...on, id]).balance - engine(where, on).balance;
/** 两件事一起动的，比各自单独动的加起来多多少 */
export const extra = (x: CauseId, y: CauseId, on: readonly CauseId[] = [], where = at()) => stepAfter(x, [...on, y], where) - stepAfter(x, on, where);
const subsets = (ids: readonly CauseId[]) => Array.from({ length: 2 ** ids.length }, (_, i) => ids.filter((_, k) => (i >> k) & 1));
/** 八件事开和关的全部组合 */
export const SETS = subsets(CAUSES);
const without = (...ids: CauseId[]) => subsets(CAUSES.filter((c) => !ids.includes(c)));
/** 不管先后怎么排，这一步最小和最大各是多少。这一步只看前面打开了哪些，不看它们自己的先后，所以不必真的排队 */
export function span(id: CauseId, where = at()) { const all = without(id).map((on) => stepAfter(id, on, where)); return { id, lo: Math.min(...all), hi: Math.max(...all) }; }
/** 这两件事互相牵几点：别的六件事开和关的各种情况取平均，和最小、最大 */
export function pull(x: CauseId, y: CauseId, where = at()) { const all = without(x, y).map((on) => extra(x, y, on, where)); return { mean: all.reduce((s, v) => s + v, 0) / all.length, lo: Math.min(...all), hi: Math.max(...all) }; }

/** 只有推车和差速器时，前轴用满那一刻 [diff/apart] 的两项各是多少 N。before 是载荷先由哪几章算细 */
export function tug(before: (typeof TERMS)[number][]) {
  const where = at(), base = grow([arb.model!, ...before], where), n = limits(grow([arb.model!, ...before, push.model!], where)).f;
  return halves(rearAxle(base, where)(n, "f"), RADIUS);
}
export const LOADS = { squash: spring.model!, links: links.model! };

/** 八件事分成三组。同一个改动（从 STOCK 到 SWING），每组让平衡多动或者少动多少 */
export const GROUPS: { name: string; ids: CauseId[] }[] = [{ name: "分载荷和外倾的四件", ids: ["links", "squash", "lean", "camber"] }, { name: "推车和差速器", ids: ["push", "diff"] }, { name: "下压力和束角", ids: ["air", "toe"] }];
export function grouped(car = REF, order = GROUPS) {
  const move = (on: readonly CauseId[]) => engine(withBars(SWING, car), on).balance - engine(withBars(STOCK, car), on).balance, on: CauseId[] = [], from = move([]);
  let last = from;
  const by = order.map(({ name, ids }) => { on.push(...ids); const now = move(on), row = { name, by: now - last }; last = now; return row; });
  return { from, by, to: last };
}

/* ---------- 假设换一换 ---------- */
const stock = carOf(at()), DEG = Math.PI / 180;
const rubber = (o: Partial<typeof GT3.tyre.value>) => (c: CarModel): CarModel => ({ ...c, tyre: tyre({ ...GT3.tyre.value, ...o }).model("f", { camber: 0, toe: 0 }) });
/** 没有实测的几个数，换到合理范围的一头 */
export const DOUBTS: { name: string; change: (c: CarModel) => CarModel }[] = [
  { name: "实验室", change: (c) => c },
  { name: "轮胎斜 5° 就用满", change: rubber({ slipPeak: 5 * DEG }) },
  { name: "轮胎斜 9° 才用满", change: rubber({ slipPeak: 9 * DEG }) },
  { name: "倒 1.5° 最好，多抓 10%", change: rubber({ camberBest: 1.5 * DEG, camberGain: 0.1 }) },
  { name: "下压力少两成", change: (c) => ({ ...c, aero: { ...c.aero, areas: (f, r) => { const a = c.aero.areas(f, r); return { ...a, f: 0.8 * a.f, r: 0.8 * a.r }; } } }) },
  { name: "前后侧倾中心一样高", change: (c) => { const h = (c.axle.f.rollCenter + c.axle.r.rollCenter) / 2; return { ...c, axle: { f: { ...c.axle.f, rollCenter: h }, r: { ...c.axle.r, rollCenter: h } } }; } },
];
/** 换了一个假设的车：现在的平衡，和两根杆从一头调到另一头平衡动多少 */
export function doubted({ change }: (typeof DOUBTS)[number]) {
  const of = (c: CarModel) => assess(change(c), 1, RADIUS).balance, bars = (f: number, r: number) => of(carOf(withBars({ f, r })));
  return { balance: of(stock), swing: bars(HARD.f, HARD.r) - bars(1, STEPS.r) };
}
