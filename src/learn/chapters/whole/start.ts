import { balance, limits, plain } from "../../model/car.ts";
import { REF } from "../../model/reference.ts";
import { once } from "../../kit/format.ts";

/** 读者手上的数。后面几页也看得到 */
export interface Hands {
  /** 车速 km/h（turning） */
  speed: number;
  /** 侧偏角，度；这个轮子压着多少 N（slip） */
  alpha: number; load: number;
  /** 前轴左右各差多少 N（load） */
  delta: number;
  /** 前轴分走几成；几个 g（ends） */
  lam: number; n: number;
}
export const start: Hands = { speed: 60, alpha: 1, load: 3500, delta: 1000, lam: 0.625, n: 1.3 };

/** 两根轴同时用满时的 λ */
export function neutralShare(car = REF) {
  let lo = 0.3, hi = 0.8;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (balance(limits(plain(car, m))) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
/** 以前的版本会把 lam 存成空的，读到时当成一开始的样子 */
export const shareNow = (s: Hands) => s.lam ?? start.lam;
/** 算出来的平衡点。读者把滑块留在哪里都不影响它 */
export const target = once(() => neutralShare());
