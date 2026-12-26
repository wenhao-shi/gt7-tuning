import { AIR_DENSITY } from "../../../engine/index.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { limits, plain } from "../../model/car.ts";
import { G, REF } from "../../model/reference.ts";
import { axleGrip } from "../../model/tyre.ts";
import { shareOf, STOCK } from "../arb/index.ts";
import { laden } from "../ballast/index.ts";
import { hardest, loadAt } from "../brake/index.ts";

/** 发动机最多 POWER，传到地面剩 EFF，也就是 WHEEL（W） */
export const POWER = GT3.engine.value.power, EFF = GT3.gearbox.value.efficiency, WHEEL = POWER * EFF;
/** 阻力面积 m²，和阻力除以车速的平方 */
export const AREA = GT3.wing.value.dragArea, K = 0.5 * AIR_DENSITY * AREA;
/** 刹车时减速几个 g：讲制动的那一章算出来的，前轴出 70% 时最多这么多 */
const BRAKE = hardest(DEFAULT_SETUP["brake.front"] / 100).d;

/** [power/ground] 车速 v（m/s）时，这么多功率在地面上推多少 N */
export const pushAt = (power: number, v: number) => power / v;

/** [power/top] 功率刚好全喂给空气时的车速 m/s */
export const topOf = (power: number) => Math.cbrt(power / K);

/** [power/time] 从 from 加到 to（m/s）要几秒，只算发动机和空气 */
export function gain(power: number, mass: number, from: number, to: number, steps = 400) {
  const top = topOf(power), dv = (to - from) / steps;
  if (to >= top) return Infinity;
  let t = 0;
  for (let i = 0; i < steps; i++) { const v = from + (i + 0.5) * dv; t += ((mass * v) / power / (1 - (v / top) ** 3)) * dv; }
  return t;
}

/** 横向 n 个 g、车速 v 时，两个后轮合起来最多还能往前推多少 N */
export function hookAt(n: number, v: number, car = REF) {
  const W = car.mass * G, Y = n * W * (1 - car.frontWeight), moved = ((1 - shareOf(STOCK)) * W * n * car.cgHeight) / car.track;
  let X = 0;
  // 推得越狠，后轴压得越重，又能推得更狠。来回代几次就不动了
  for (let i = 0; i < 30; i++) {
    const N = loadAt(-(X - K * v ** 2) / W, car).r; // 加速就是负的减速 [power/rear]
    X = Math.sqrt(Math.max(axleGrip(car.tyre, N, Math.min(moved, N / 2)) ** 2 - Y ** 2, 0)); // [brake/left]
  }
  return X;
}

/** 和 gain 一样，再加上后轮：接不住的时候，推力只有后轮接得住的那么多 */
export function gainOnTyres(power: number, mass: number, from: number, to: number, steps = 400) {
  const dv = (to - from) / steps;
  let t = 0;
  for (let i = 0; i < steps; i++) { const v = from + (i + 0.5) * dv; t += (mass * dv) / (Math.min(pushAt(power, v), hookAt(0, v)) - K * v ** 2); }
  return t;
}

/** [power/edge] 横向 n 个 g 时，车速过了多少 m/s，后轮才接得住全部功率。到 100 m/s 还接不住，就算没有 */
export function edgeAt(n: number, power = WHEEL, car = REF) {
  const slips = (v: number) => hookAt(n, v, car) < pushAt(power, v);
  // 从慢往快一格一格找。不能只看两头：横向很大时，车速再高，后轮又会接不住
  let hi = 1;
  while (slips(hi)) if (++hi > 100) return Infinity;
  let lo = hi - 1;
  for (let i = 0; i < 40; i++) { const v = (lo + hi) / 2; if (slips(v)) lo = v; else hi = v; }
  return hi;
}

/** 一段路：转 90° 的弯，再加一条直道，最后减回弯里的车速 */
export interface Leg { /** 弯的半径 m */ radius: number; /** 直道多长 m */ straight: number }
export interface Racer { power: number; /** 多带多少 kg，放在重心的位置 */ kg: number }

/** 弯里最多几个 g：先滑的那根轴说了算 [whole/limit] */
const known = new Map<number, number>();
export function cornerG(kg: number) {
  let n = known.get(kg);
  if (n === undefined) { const l = limits(plain(laden(REF, { kg, back: 0, height: REF.cgHeight }), shareOf(STOCK))); known.set(kg, (n = Math.min(l.f, l.r))); }
  return n;
}

/** 走完这一段，弯里和直道各花几秒 */
export function legTime({ power, kg }: Racer, { radius, straight }: Leg, steps = 300) {
  const mass = REF.mass + kg, v0 = Math.sqrt(cornerG(kg) * G * radius), car = { ...REF, mass }, hook = hookAt(0, 0, car);
  return { corner: ((Math.PI / 2) * radius) / v0, straight: dash(v0, straight, steps, (v) => (Math.min(pushAt(power, v), hook) - K * v ** 2) / mass, (v) => BRAKE * G + (K * v ** 2) / mass) };
}

/** 一条直道：两头车速都是 v0，前面按 up 加速，后面按 down 减速，在最晚的地方踩刹车 */
export function dash(v0: number, length: number, steps: number, up: (v: number) => number, down: (v: number) => number) {
  const ds = length / steps, go = [v0], stop = [v0];
  for (let i = 0; i < steps; i++) { go.push(Math.sqrt(go[i]! ** 2 + 2 * ds * up(go[i]!))); stop.push(Math.sqrt(stop[i]! ** 2 + 2 * ds * down(stop[i]!))); }
  const at = (i: number) => Math.min(go[i]!, stop[steps - i]!);
  let t = 0;
  for (let i = 0; i < steps; i++) t += (2 * ds) / (at(i) + at(i + 1));
  return t;
}

/** 每千瓦要推的公斤数多一成，两种办法：发动机少出，或者车加重 */
export const LESS = 1.1, KG = REF.mass * (LESS - 1);
export const WAYS = { power: { power: WHEEL / LESS, kg: 0 }, ballast: { power: WHEEL, kg: KG } } as const;

/** 两种办法比原来各多花几秒，弯里和直道分开 */
export function costOf(way: Racer, leg: Leg) {
  const now = legTime(way, leg), was = legTime({ power: WHEEL, kg: 0 }, leg);
  return { corner: now.corner - was.corner, straight: now.straight - was.straight, all: now.corner + now.straight - was.corner - was.straight };
}

/** 直道多长时，两种办法亏得一样多 m */
export function evenLength(radius: number, cost = (way: Racer, leg: Leg) => costOf(way, leg).all) {
  let lo = 50, hi = 3000;
  for (let i = 0; i < 14; i++) { const straight = (lo + hi) / 2, leg = { radius, straight }; if (cost(WAYS.power, leg) < cost(WAYS.ballast, leg)) lo = straight; else hi = straight; }
  return lo;
}

/** 这种路上，功率少 1% 和多带几公斤亏得一样多。游戏开的价比它贵（要多加）就减功率，比它便宜就加配重 */
export function kgPerPercent(leg: Leg) {
  const lost = costOf({ power: WHEEL * 0.95, kg: 0 }, leg).all;
  let lo = 0, hi = 400;
  for (let i = 0; i < 24; i++) { const kg = (lo + hi) / 2; if (costOf({ power: WHEEL, kg }, leg).all < lost) lo = kg; else hi = kg; }
  return lo / 5;
}
