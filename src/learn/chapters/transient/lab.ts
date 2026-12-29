import { assess, rates, tyresOf, type Axle, type CarModel } from "../../../engine/index.ts";
import { DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { at, CAUSES, carWith } from "../../model/gap.ts";
import { G, RADIUS, WHEELBASE } from "../../model/reference.ts";
import { critical, grips, joint, matrix, roots, speedAt, type Pair } from "./model.ts";

/* 同样的方程，换上完整计算的侧偏角 */

/** 整车的车头、车尾各要几个 g，前后轴各斜多少。两头不一样，差的那一份就是车头越转越快。求斜率时车速不能动，所以 v 单独给。
 *  由它得到的“硬度”不只是轮胎的：差速器拧车身的那一份也在里面，所以离合片从打滑变成锁住的地方，前后两个数会跳一下（默认车、中速弯，在极限的 89%） */
export const slipsAt = (car: CarModel, v: number) => {
  const tyres = tyresOf(car), { mass } = rates(car), wf = mass.f / (mass.f + mass.r);
  return (front: number, rear: number): Pair => tyres({ curvature: ((wf * front + (1 - wf) * rear) * G) / v ** 2, curvatureRate: ((front - rear) * G) / WHEELBASE / v ** 2, v2: v ** 2, ax: 0 }).now.slip;
};
const BY = 2e-3;
export interface Edge { balance: number; limit: number; /** 到几个 g 开始不再自己回来 */ edge: number | null; /** 离极限还差几成 */ lost: number }

/** 整车：平衡、极限，还有从几个 g 开始不再自己回来 */
export function edgeOf(car: CarModel, radius = RADIUS): Edge {
  const { balance, limit } = assess(car, 1, radius), tyres = tyresOf(car);
  const slope = (n: number) => { const v2 = n * G * radius, s = (x: number) => tyres({ curvature: (x * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip; return grips(s, n, BY); };
  const lost = (n: number) => critical(slope(n)) < speedAt(n, radius);
  let edge: number | null = null;
  for (let n = limit * 0.7; n < limit - 2 * BY; n += 0.005) if (lost(n)) { let lo = n - 0.005, hi = n; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; if (lost(m)) hi = m; else lo = m; } edge = hi; break; }
  return { balance, limit, edge, lost: edge === null ? 0 : 1 - edge / limit };
}
/** 开到极限的几成时，一点点偏差每秒长多快 1/s。负的就是在回来 */
export const growth = (car: CarModel, radius: number, part: number) => { const n = assess(car, 1, radius).limit * part, v = speedAt(n, radius); return roots(matrix(joint(slipsAt(car, v), n, BY), v))[0].re; };

const known = new Map<string, Edge>();
export function edgeWith(setup: Partial<Setup> = {}, radius = RADIUS): Edge {
  const key = JSON.stringify([setup, radius]);
  let e = known.get(key);
  if (!e) known.set(key, (e = edgeOf(buildCar({ ...DEFAULT_SETUP, ...setup }), radius)));
  return e;
}

/** 前后侧倾刚度按同一个倍数一加一减，直到平衡正好是 balance。只用来把两辆车放到同样的平衡上比 */
export function tuned(car: CarModel, balance: number, radius = RADIUS): CarModel {
  const lean = (x: number): CarModel => { const one = (a: Axle, k: number) => ({ ...car.axle[a], bar: (y: number) => k * car.axle[a].bar(y), spring: (y: number) => k * car.axle[a].spring(y) }); return { ...car, axle: { f: one("f", Math.exp(x)), r: one("r", Math.exp(-x)) } }; };
  let lo = -1, hi = 1;
  for (let i = 0; i < 13; i++) { const m = (lo + hi) / 2; if (assess(lean(m), 1, radius).balance < balance) lo = m; else hi = m; }
  return lean((lo + hi) / 2);
}
/** 前弹簧放到最软，别的不动。快弯里它更快，却有一段不再自己回来：后面几屏都拿它当例子 */
export const EASY: Partial<Setup> = { "spring.f": 160 };
/** 比小模型只多轮子斜着的两件事：后轮还要推车，车头和车轮斜着。平衡调到和 balance 一样 */
export const pushOnly = (balance: number, radius = RADIUS) => edgeOf(tuned(carWith(at({}, undefined, radius), CAUSES.filter((c) => c === "push" || c === "slant")), balance, radius), radius);
