import { assess, type CarModel } from "../../../engine/index.ts";
import { GT3 } from "../../../library/index.ts";
import { tyre } from "../../../parts/index.ts";
import type { Term } from "../../chapter.ts";
import { balance, limits, used, type SimpleCar, type Terms } from "../../model/car.ts";
import { at, carOf, CAUSES, engine, ladder, steady, type Answer, type At, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, RADIUS, REF } from "../../model/reference.ts";
import air from "../air/index.ts";
import arb, { simple, STEPS, STOCK, SWING, withBars, type Bars } from "../arb/index.ts";
import camber from "../camber/index.ts";
import diff, { halves, holdOf, rearAxle } from "../diff/index.ts";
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

/** 九件事都换进来以后的小模型，按各章的先后 */
export const TERMS = [arb.model!, spring.model!, links.model!, camber.model!, ...push.model, diff.model!, air.model!, toe.model!];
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
/** 九件事开和关的全部组合 */
export const SETS = subsets(CAUSES);
const without = (...ids: CauseId[]) => subsets(CAUSES.filter((c) => !ids.includes(c)));
/** 不管先后怎么排，这一步最小和最大各是多少。这一步只看前面打开了哪些，不看它们自己的先后，所以不必真的排队 */
export function span(id: CauseId, where = at()) { const all = without(id).map((on) => stepAfter(id, on, where)); return { id, lo: Math.min(...all), hi: Math.max(...all) }; }
/** 这两件事互相牵几点：别的七件事开和关的各种情况取平均，和最小、最大 */
export function pull(x: CauseId, y: CauseId, where = at()) { const all = without(x, y).map((on) => extra(x, y, on, where)); return { mean: all.reduce((s, v) => s + v, 0) / all.length, lo: Math.min(...all), hi: Math.max(...all) }; }

/** 只有推车和差速器时，前轴用满那一刻 [diff/apart] 的两项各是多少 N。before 是载荷先由哪几章算细 */
export function tug(before: Term[]) {
  const where = at(), base = grow([arb.model!, ...before], where), n = limits(grow([arb.model!, ...before, ...push.model], where)).f;
  return halves(rearAxle(base, where)(n, "f"), RADIUS);
}
export const LOADS = { squash: spring.model!, links: links.model! };

export interface Rears {
  /** 差速器这一步让平衡、前轴的极限、后轴的极限各变多少 */
  step: number; f: number; r: number;
  /** 装上它以前和以后，两根轴各在几个 g 用满 */
  before: Record<"f" | "r", number>; after: Record<"f" | "r", number>;
  /** [diff/apart] 的两项 N，正是内侧多推；lean 是轮子斜着时再差的那一点；Pd 是加起来，内侧比外侧多推多少 */
  path: number; weight: number; lean: number; Pd: number;
  /** 内侧、外侧后轮各推多少 N */
  in: number; out: number;
}
const rears = new Map<string, Rears>();
/** 先打开 on 里的几件，再装上差速器：前轴快用满时，两个后轮各推多少，两根轴的极限各变几成。
 *  平衡和极限来自完整计算；推力的两项用小模型算，载荷的分法取自完整计算，因为各章的 Term 不能只打开半件 */
export function behind(on: readonly CauseId[]): Rears {
  const key = CAUSES.filter((c) => on.includes(c)).join(); let known = rears.get(key); if (known) return known;
  const where = at(), was = engine(where, on), now = engine(where, [...on, "diff"]), before = ends(was), after = ends(now), has = (id: CauseId) => on.includes(id);
  const moved = { step: now.balance - was.balance, f: after.f / before.f - 1, r: after.r / before.r - 1, before, after };
  if (!has("push")) { const most = holdOf(where)(0); known = { ...moved, path: most, weight: 0, lean: 0, Pd: most, in: most / 2, out: -most / 2 }; }
  else {
    let m: Terms = { ...grow([arb.model!, ...(has("air") ? [air.model!] : [])], where), share: () => was.share };
    if (has("lean")) m = { ...m, ...pick(spring.model!.replace(m, where), "moved") };
    if (has("camber")) m = { ...m, ...camber.model!.replace(m, where) };
    const { along } = m, x = rearAxle(m, where, { circle: (N, side, n) => m.grip("r", side, N, n), along: along && ((N, side, n) => along("r", side, N, n)) })(before.f, "f"), two = halves(x, RADIUS);
    known = { ...moved, ...two, lean: x.Pd - two.path - two.weight, Pd: x.Pd, in: (x.P + x.Pd) / 2, out: (x.P - x.Pd) / 2 };
  }
  rears.set(key, known); return known;
}
const pick = <T extends object, K extends keyof T>(x: T, k: K) => ({ [k]: x[k]! }) as Record<K, NonNullable<T[K]>>;

/** 九件事分成三组。同一个改动（从 STOCK 到 SWING），每组让平衡多动或者少动多少 */
export const GROUPS: { name: string; ids: CauseId[] }[] = [{ name: "分载荷和外倾的四件", ids: ["links", "squash", "lean", "camber"] }, { name: "推车、斜着和差速器", ids: ["push", "slant", "diff"] }, { name: "下压力和束角", ids: ["air", "toe"] }];
export function grouped(car = REF, order = GROUPS) {
  const move = (on: readonly CauseId[]) => engine(withBars(SWING, car), on).balance - engine(withBars(STOCK, car), on).balance, on: CauseId[] = [], from = move([]);
  let last = from;
  const by = order.map(({ name, ids }) => { on.push(...ids); const now = move(on), row = { name, by: now - last }; last = now; return row; });
  return { from, by, to: last };
}

/* ---------- 没见过的车 ---------- */
/** 开到 n 个 g，内侧前轮、内侧后轮还压着多少 N，两个里轻的那个 */
const lightest = (b: Bars, car: SimpleCar, n: Record<"f" | "r", number>) => { const own = carOf(withBars(b, car)), load = (g: number) => steady(own, RADIUS, g).load; return Math.min(load(n.f)[0], load(n.r)[2]); };
/** 同一个改动（从 STOCK 到 SWING）放到这辆车上：完整计算里两根轴的极限各变几成，平衡变多少；小模型说多少 */
export function swung(car = REF) {
  const was = full(STOCK, car), now = full(SWING, car), a = ends(was), b = ends(now);
  return { f: b.f / a.f - 1, r: b.r / a.r - 1, by: now.balance - was.balance, small: simple(SWING, car).balance - simple(STOCK, car).balance, /** 极限时每公斤车重要搬多少载荷 N */ moved: (was.limit * G * car.cgHeight) / car.track, /** 两根轴各自到头的时候，内侧轮最轻还压着多少 N；0 就是离了地 */ inner: Math.min(lightest(STOCK, car, a), lightest(SWING, car, b)) };
}
/** [again/worth] 右边的大小，和参考车比 */
export const worthTimes = (car: SimpleCar) => (car.mass / REF.mass) * ((car.cgHeight / car.track) / (REF.cgHeight / REF.track)) ** 2;
/** 轿跑的重心高 h 时，前杆在某一档，开到极限：前轴两个轮子各压着多少 N；内侧轮离地多高 m，没有离地是 0 */
export function frontWheels(h: number, step: number) {
  const car = { ...COUPE, cgHeight: h }, where = withBars({ f: step, r: STOCK.r }, car), c = carOf(where), { limit } = engine(where), { load: [inner, outer], zf, roll, travel } = steady(c, RADIUS, limit);
  // 轮子比停着时高了多少；比轮胎本来被压扁的还多，就是离了地
  const up = zf + (roll * car.track) / 2 + travel[0], flat = (car.mass * G * car.frontWeight) / 2 / c.tyre.verticalRate;
  return { inner, outer, gap: inner > 0 ? 0 : Math.max(0, up - flat) };
}
/** 前杆从最软到最硬，能让平衡动多少 */
export const reach = (h: number) => { const car = { ...COUPE, cgHeight: h }; return full({ f: STEPS.f, r: STOCK.r }, car).balance - full({ f: 1, r: STOCK.r }, car).balance; };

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
/** 换了一个假设的车：现在的平衡；两根杆各到一头时的平衡；从一头调到另一头动多少 */
export function doubted({ change }: (typeof DOUBTS)[number]) {
  const of = (c: CarModel) => assess(change(c), 1, RADIUS).balance, bars = (f: number, r: number) => of(carOf(withBars({ f, r })));
  const lo = bars(SWING.f, SWING.r), hi = bars(HARD.f, HARD.r);
  return { balance: of(stock), lo, hi, swing: hi - lo };
}
