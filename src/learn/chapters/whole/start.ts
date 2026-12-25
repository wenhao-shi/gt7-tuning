import { balance, limits, plain } from "../../model/car.ts";
import { REF } from "../../model/reference.ts";

/** 读者手上的数。前一个实验的结果就是后一个的起点，后面几页也接着用 */
export interface Hands {
  /** 车速 km/h（turning） */
  speed: number;
  /** 侧偏角，度；这个轮子压着多少 N（slip） */
  alpha: number; load: number;
  /** 前轴左右差多少 N（load） */
  delta: number;
  /** 前轴分走几成；几个 g（ends）。lam 为空时，从 load 的结果算起点 */
  lam: number | null; n: number;
}
export const start: Hands = { speed: 60, alpha: 1, load: 3500, delta: 600, lam: null, n: 1 };

/** 两根轴同时用满时的 λ */
export function neutralShare(car = REF) {
  let lo = 0.3, hi = 0.8;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (balance(limits(plain(car, m))) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
/** ends 的起点：load 里前轴的 Δ，占 1 g 时一共要搬的几成 */
export const firstShare = (s: Hands) => Math.round((s.delta / plain(REF, 0).moved(1)) * 100) / 100;
export const shareNow = (s: Hands) => s.lam ?? Math.min(0.8, Math.max(0.3, firstShare(s)));
/** 读者自己调出来的 λ；没做过那个实验就用标准答案 */
export const target = (s: Hands, passed: Record<string, boolean>) => (passed["whole/ends"] && s.lam ? s.lam : neutralShare());
