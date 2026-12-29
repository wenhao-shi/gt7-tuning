import { AIR_DENSITY, assess, downforce, G, stanceOf, type Axle, type CarModel } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import type { Term } from "../../chapter.ts";
import { once } from "../../kit/format.ts";
import { balance, limits } from "../../model/car.ts";
import { at, carOf, carWith } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G as g, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { axleGrip } from "../../model/tyre.ts";
import arb from "../arb/index.ts";

/** 前后下压力各是原始的百分之几 */
export type Wings = Record<Axle, number>;
export const STOCK: Wings = { f: DEFAULT_SETUP["aero.f"], r: DEFAULT_SETUP["aero.r"] };
export const RANGE = { min: 60, max: 140 };
export const nameOf = ({ f, r }: Wings) => `前 ${f}% / 后 ${r}%`;
const setupOf = (w: Wings) => ({ "aero.f": w.f, "aero.r": w.r });
export const withWings = (w: Wings, radius = RADIUS) => at(setupOf(w), REF, radius);

/** 停着时，每根轴压着的重量 N */
export const WEIGHT: Wings = { f: REF.mass * g * REF.frontWeight, r: REF.mass * g * (1 - REF.frontWeight) };
/** 每根轴被空气多压了多少 N。车越快，车身被压得越低，这里已经算进去 */
export const pressed = (w: Wings, kmh: number) => downforce(carOf(withWings(w)), kmh / 3.6);
/** [air/even] 后轴相对自己的重量多压的，是前轴的几倍 */
export const relative = (w: Wings, kmh = 200) => { const Z = pressed(w, kmh); return Z.r / WEIGHT.r / (Z.f / WEIGHT.f); };

/** 空气压得和车一样重时的车速 km/h。车越快压得越低，下压力面积跟着变，所以要一点点找 */
export function ceiling(w: Wings = STOCK) {
  let lo = 200, hi = 400;
  for (let i = 0; i < 40; i++) { const v = (lo + hi) / 2, Z = pressed(w, v); if (Z.f + Z.r < WEIGHT.f + WEIGHT.r) lo = v; else hi = v; }
  return lo;
}

/**
 * 轮子压得更重了，要出的侧向力没有变，所以只换 weight 这一项。车速由几个 g 和弯的半径决定。
 * 过弯时车头斜着，有 back 牛从前轴搬到后轴，车头抬起、车尾坐下，前后离地的高度变了，下压力也跟着往后挪
 */
export const term: Term = {
  covers: ["air"], within: 0.0055,
  replace: (before, where, on) => {
    // 下压力看离地多高，离地多高看弹簧和轮胎：它们没有打开，车身就不往下坐
    const car = on ? carWith(where, [...on, "push", "slant"]) : carOf(where), settle = stanceOf(car), { mass, cgHeight, wheelbase } = car.body;
    const press = (axle: Axle, n: number, back: number) => { const { downF, downR } = settle(n * G * where.radius, (back * wheelbase) / (mass * cgHeight), 0); return axle === "f" ? downF : downR; };
    return { weight: (axle: Axle, n: number, back = 0) => before.weight(axle, n) + press(axle, n, back) };
  },
};
/** 小模型加上下压力，还没有阻力 */
export function simple(w: Wings, radius = RADIUS, air = true) {
  const ends = limits(grow(air ? [arb.model, term] : [arb.model], withWings(w, radius)));
  return { balance: balance(ends), limit: Math.min(ends.f, ends.r) };
}

/** 在完整计算里关掉空气的一部分：下压力，或者阻力 */
export function without(car: CarModel, off: readonly ("down" | "drag")[]): CarModel {
  const areas: CarModel["aero"]["areas"] = (f, r) => { const a = car.aero.areas(f, r); return { f: off.includes("down") ? 0 : a.f, r: off.includes("down") ? 0 : a.r, drag: off.includes("drag") ? 0 : a.drag }; };
  return { ...car, aero: { ...car.aero, areas } };
}
const known = new Map<string, { balance: number; limit: number }>();
/** 实验室的完整计算，稳定过一个弯。off 是关掉空气的哪一部分 */
export function full(w: Wings, radius = RADIUS, off: readonly ("down" | "drag")[] = []) {
  const key = JSON.stringify([w, radius, off]); let x = known.get(key);
  if (!x) { const { balance, limit } = assess(without(carOf(withWings(w, radius)), off), 1, radius); known.set(key, (x = { balance, limit })); }
  return x;
}
/** 最高车速 km/h */
export const top = (w: Wings) => solve({ ...DEFAULT_SETUP, ...setupOf(w) }).straight.topSpeed * 3.6;

/** [air/radius] 每 1 g，这根轴因为空气多压了自己重量的几成。A 是下压力面积 */
export const perG = (A: number, W: number, radius: number) => (AIR_DENSITY * A * g * radius) / (2 * W);
/** 慢、中、快三个弯的半径，和实验室的一样 */
export const SLOW = 20, FAST = 130;
/** split 要同时成立的三件事：快弯里先滑的不是后轴；快弯的极限比原始高百分之二；最高车速 */
export const GOAL = { balance: 0, more: 1.02, top: 268 };
/** 原始那一档，快弯 */
const stockFast = once(() => full(STOCK, FAST));
export function standing(w: Wings) {
  const mid = full(w).balance, fast = full(w, FAST), was = stockFast(), speed = top(w), need = was.limit * GOAL.more;
  return { apart: fast.balance - mid, fast: fast.balance, limit: fast.limit, was: was.limit, need, top: speed, holds: { rear: fast.balance >= GOAL.balance, limit: fast.limit >= need, top: speed >= GOAL.top } };
}

const flat = (Z: Wings) => axleGrip(TYRE, WEIGHT.f + Z.f, 0) + axleGrip(TYRE, WEIGHT.r + Z.r, 0);
/** 左右压得一样时，整辆车的抓地是没有空气时的几倍 */
export const gripTimes = (Z: Wings) => flat(Z) / flat({ f: 0, r: 0 });
/** 整辆车压着的力是没有空气时的几倍 */
export const loadTimes = (Z: Wings) => 1 + (Z.f + Z.r) / (WEIGHT.f + WEIGHT.r);
/** 两根轴都多压自己重量的 zeta 那么多，小模型的极限是几个 g。air：只加压力；iron：加的是真的重量，也要跟着拐弯 */
export function limitWith(zeta: number, kind: "air" | "iron") {
  const where = at({}, kind === "iron" ? { ...REF, mass: REF.mass * (1 + zeta) } : REF), push: Term = { covers: [], within: 0, replace: (before) => ({ weight: (a, n) => before.weight(a, n) * (1 + zeta) }) };
  const ends = limits(grow(kind === "iron" ? [arb.model] : [arb.model, push], where)); return Math.min(ends.f, ends.r);
}
/** 每根轴加起来的下压力面积 m²，时速两百公里时 */
export const areaOf = (w: Wings = STOCK): Wings => { const Z = pressed(w, 200), q = 0.5 * AIR_DENSITY * (200 / 3.6) ** 2; return { f: Z.f / q, r: Z.r / q }; };
/** 横向 n 个 g 过半径 R 的弯，车速是多少 km/h */
export const speedAt = (n: number, radius: number) => Math.sqrt(n * g * radius) * 3.6;
