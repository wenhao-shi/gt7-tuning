import { AIR_DENSITY, assess, downforce, G, type Axle, type CarModel } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import type { Term } from "../../chapter.ts";
import { balance, limits } from "../../model/car.ts";
import { at, carOf } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G as g, RADIUS, REF } from "../../model/reference.ts";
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

/** 轮子压得更重了，要出的侧向力没有变，所以只换 weight 这一项。车速由几个 g 和弯的半径决定 */
export const term: Term = {
  covers: ["air"], within: 0.0055,
  replace: (before, where) => {
    const car = carOf(where), press = (axle: Axle, n: number) => downforce(car, Math.sqrt(n * G * where.radius))[axle];
    return { weight: (axle, n) => before.weight(axle, n) + press(axle, n) };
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
/** split 要做到的三件事 */
export const GOAL = { apart: 0.01, top: 268 };
export function left(w: Wings): string {
  const mid = full(w).balance, fast = full(w, FAST), was = full(STOCK, FAST), apart = Math.abs(fast.balance - mid);
  if (apart > GOAL.apart) return `快弯和中速弯的平衡还差 ${(apart * 100).toFixed(1)} 个点。${fast.balance < mid ? "快弯更偏转向过度：后轴相对前轴压得还不够。" : "快弯更偏转向不足：后轴相对前轴压得太多了。"}`;
  if (fast.limit < was.limit) return `平衡稳住了，可是快弯的极限从 ${was.limit.toFixed(3)} 掉到了 ${fast.limit.toFixed(3)} g。只靠减，抓地就少了。`;
  if (top(w) < GOAL.top) return `平衡和极限都到了，可是最高车速只剩 ${top(w).toFixed(0)} km/h。阻力加得太多了。`;
  return "";
}
