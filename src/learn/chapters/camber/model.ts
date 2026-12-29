import { assess, balanceTable, stanceOf, type Axle, type CarModel } from "../../../engine/index.ts";
import { align } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP, GT3, type Setup } from "../../../library/index.ts";
import { tyre } from "../../../parts/index.ts";
import type { Term } from "../../chapter.ts";
import { once } from "../../kit/format.ts";
import { balance, limits, type SimpleCar } from "../../model/car.ts";
import { at, carOf, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, REF } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import arb from "../arb/index.ts";
import links, { heightsOf, raisedBy, splitOf, tiltAt, weight } from "../links/index.ts";
import spring, { stiffnessOn, wheelRateOf } from "../spring/index.ts";
import { bestSet, leans, lost, times, timesLong, type Lean } from "./lean.ts";

export const DEG = Math.PI / 180;
/** 实验室假设的两个数 */
export const STOCK: Lean = { best: GT3.tyre.value.camberBest, more: GT3.tyre.value.camberGain };
/** 默认的外倾，度 */
export const SET: Record<Axle, number> = { f: DEFAULT_SETUP["camber.f"], r: DEFAULT_SETUP["camber.r"] };
export const RANGE = { min: 0, max: 6, step: 0.1 } as const;
const settingOf = (a: Axle, setup: Partial<Setup>) => ((setup[`camber.${a}`] ?? SET[a]) as number) * DEG;

/** 横向 n 个 g：车身歪多少，其中轮胎压扁的是多少，车轮因此少倒多少 rad。tilt 可以自己给 */
export function rollOf(a: Axle, n: number, setup: Partial<Setup> = {}, car: SimpleCar = REF, tilt = tiltAt(raisedBy(a, setup)), on?: readonly CauseId[]) {
  const { roll, moved } = splitOf(heightsOf(setup), setup, car, on), phi = n * roll, flat = (n * moved[a] * car.track) / stiffnessOn(a, setup, car.track, on).tyre;
  return { roll: phi, flat, lost: lost(phi, flat, tilt, car.track / 2) };
}
/** 横向 n 个 g：这根轴的外侧轮、内侧轮朝弯内倒多少 rad */
export const leanAt = (a: Axle, n: number, setup: Partial<Setup> = {}, car: SimpleCar = REF) => leans(settingOf(a, setup), rollOf(a, n, setup, car).lost);

/** 横向 n 个 g：里外两个轮子相对车身，顶部朝车身倒多少 rad。路面上看到的，加回车身歪的 */
export function againstBody(a: Axle, n: number, setup: Partial<Setup> = {}) { const { roll } = rollOf(a, n, setup), x = leanAt(a, n, setup); return { out: x.out + roll, in: -(x.in + roll) }; }

/** 这一章讲细了哪一项：每个轮子最多能出的侧向力，和最多能往前推的力，各乘上倾斜带来的倍数 */
export const termWith = (law: Lean): Term => ({
  covers: ["camber"], needs: ["squash", "lean", "links"], within: 0.0015,
  replace: (before, { setup, car }, on) => {
    const one = (a: Axle) => rollOf(a, 1, setup, car, undefined, on).lost, unit = { f: one("f"), r: one("r") };
    // 整根轴比停着时多压着多少（下压力，和过弯时从前轴搬到后轴的），两边弹簧一起多缩一点，两个车轮都往里多倒一点
    const soft = (a: Axle) => tiltAt(raisedBy(a, setup)) / (2 * stiffnessOn(a, setup, car.track, on).wheel), sunk = { f: soft("f"), r: soft("r") }, more = (a: Axle, W?: number) => (W === undefined ? 0 : (W - weight(a, car)) * sunk[a]);
    const lean = (a: Axle, side: "in" | "out", n: number, W?: number) => leans(settingOf(a, setup) + more(a, W), n * unit[a])[side], along = before.along ?? before.grip;
    return { grip: (a, side, N, n, W) => before.grip(a, side, N, n, W) * times(law, lean(a, side, n, W)), along: (a, side, N, n, W) => along(a, side, N, n, W) * timesLong(law, lean(a, side, n, W)) };
  },
});
export const term = termWith(STOCK);

/** 读到这一页为止的小模型 */
export function simple(setup: Partial<Setup> = {}, car: SimpleCar = REF, law = STOCK) {
  const ends = limits(grow([arb.model!, spring.model!, links.model!, termWith(law)], at(setup, car)));
  return { ...ends, balance: balance(ends), limit: Math.min(ends.f, ends.r) };
}
/** 开到极限是几个 g：轮子都立直的小模型，也就是上一章的结果 */
export const EDGE = (() => { const e = limits(grow([arb.model!, spring.model!, links.model!], at())); return Math.min(e.f, e.r); })();

/** 横向 n 个 g：两个轮子立直时最多能出多少侧向力 N */
export function most(a: Axle, n = EDGE, setup: Partial<Setup> = {}, car: SimpleCar = REF) {
  const W = car.mass * G * (a === "f" ? car.frontWeight : 1 - car.frontWeight), D = n * splitOf(heightsOf(setup), setup, car).moved[a];
  return { out: grip(car.tyre, W / 2 + D), in: grip(car.tyre, Math.max(W / 2 - D, 0)) };
}
/** 装 set 度外倾，这根轴一共最多能出多少 N */
export function axleMost(a: Axle, set: number, law = STOCK, n = EDGE) {
  const F = most(a, n), x = leanAt(a, n, { [`camber.${a}`]: set });
  return F.out * times(law, x.out) + F.in * times(law, x.in);
}
/** 式子给出的最好的外倾，度 */
export const bestOf = (a: Axle, best = STOCK.best, n = EDGE) => { const F = most(a, n); return bestSet(best, rollOf(a, n).lost, F.out, F.in) / DEG; };
/** 一格一格算出来，哪个外倾让这根轴最多，度。式子把除法当成平方，和它差一点点 */
export function topOf(law = STOCK, a: Axle = "f") {
  const key = `${a} ${law.best} ${law.more}`, seen = tops.get(key); if (seen !== undefined) return seen;
  let top = 0, high = 0; for (let i = 0; i <= 800; i++) { const now = axleMost(a, i / 100, law); if (now > high + 1e-9) { high = now; top = i / 100; } }
  tops.set(key, top); return top;
}
/** 拖滑块时一帧要问好几遍，找过的记下来 */
const tops = new Map<string, number>();
/** 只顾外侧轮时，外倾装多少度 */
export const outerOnly = (a: Axle = "f") => (STOCK.best + rollOf(a, EDGE).lost) / DEG;

/* ---------- 实验室的完整计算 ---------- */
const stock = carOf(at());
/** 只换两根轴的外倾（度）和轮胎的两个数 */
export const lab = (f: number, r: number, law = STOCK): CarModel => ({
  ...stock, axle: { f: { ...stock.axle.f, camber: f * DEG }, r: { ...stock.axle.r, camber: r * DEG } }, tyre: tyre({ ...GT3.tyre.value, camberBest: law.best, camberGain: law.more }).model("f", { camber: 0, toe: 0 }),
});
export const limitOf = (f: number, r: number, law = STOCK, radius = 55) => assess(lab(f, r, law), 1, radius).limit;
/** 极限最高的一对外倾，度，算到 0.1° */
export function search(law = STOCK, radius = 55) {
  let f = 3, r = 2, limit = limitOf(f, r, law, radius);
  for (const step of [0.5, 0.1]) for (let go = true; go; ) {
    go = false;
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
      const F = Math.round((f + i * step) * 10) / 10, R = Math.round((r + j * step) * 10) / 10;
      if (F < RANGE.min || R < RANGE.min || F > RANGE.max || R > RANGE.max) continue;
      const now = limitOf(F, R, law, radius); if (now > limit + 1e-7) { f = F; r = R; limit = now; go = true; }
    }
  }
  return { f, r, limit };
}
/** 中速弯入弯、弯中、出弯的平衡 */
export function phases(f: number, r: number) { const { cells } = balanceTable(lab(f, r), [CORNERS.find((c) => c.radius === 55)!])[0]!; return { entry: cells.entry.balance, mid: cells.mid.balance, exit: cells.exit.balance }; }

/** 假设的两个数取到合理范围的两头 */
const law = (best: number, more: number): Lean => ({ best: best * DEG, more });
export const LAWS = { mid: STOCK, low: law(1.5, 0.03), high: law(5, 0.03), flat: law(3, 0.001), steep: law(3, 0.1), worst: law(1.5, 0.1) };
export type LawId = keyof typeof LAWS;
/** 每一种假设下，完整计算找到的最好的一对外倾 */
export const found = Object.fromEntries(Object.entries(LAWS).map(([k, l]) => [k, once(() => search(l))])) as Record<LawId, () => ReturnType<typeof search>>;
/** 换成这一对外倾，最多能到的横向加速度比那种假设下最好的少几成 */
export const short = (k: LawId, f: number, r: number) => 1 - limitOf(f, r, LAWS[k]) / found[k]().limit;
/** 只动一头的五种设定，在三个阶段的平衡：a 原始，b 前 0°，c 前 5°，d 后 0°，e 后 5° */
export const PAIRS = { a: [SET.f, SET.r], b: [0, SET.r], c: [5, SET.r], d: [SET.f, 0], e: [SET.f, 5] } as const;
export const ROWS = Object.fromEntries(Object.entries(PAIRS).map(([k, [f, r]]) => [k, once(() => phases(f, r))])) as Record<keyof typeof PAIRS, () => ReturnType<typeof phases>>;

/* ---------- 换一个瞬心 ---------- */
/** 直线刹车 ax 个 g 时，前轮收进去多少 m */
export const dive = (ax = 1) => stanceOf({ ...stock, aero: { ...stock.aero, areas: () => ({ ...stock.aero.areas(0.06, 0.09), f: 0, r: 0 }) } })(1, -ax * G, 0).travel[0];
/** 1/x_O 要多大，前轴的外侧轮才一点都不少倒 */
export const cancel = () => { const { roll, flat } = rollOf("f", 1); return roll / ((REF.track / 2) * (roll - flat)); };
/** 1/x_O 换成 tilt 以后，前轮的几件事：极限时少倒多少、外侧轮要装多少、刹车 1 g 多倒多少、直线刹车亏几成。都用 rad */
export function design(tilt: number) {
  const { lost } = rollOf("f", EDGE, {}, REF, tilt), set = STOCK.best + lost, braking = tilt * dive();
  return { lost, set, braking, bump: tilt * 0.03 };
}
/** 外倾多 1°，上摆臂短多少 m */
export const perDegree = () => align(0, 0).upper - align(DEG, 0).upper;
