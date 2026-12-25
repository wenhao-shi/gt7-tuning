import { neutralShare, REF, STOCK, type Bars } from "./car.ts";
import type { FigId } from "./equations.ts";
import { moved } from "./sim/car.ts";

/** 读者手上的数。三页共用，前一个实验的结果就是后一个的起点 */
export interface Learn {
  /** 车速 km/h（图 1.1） */
  speed: number;
  /** 侧偏角，度；这个轮子压着多少 N（实验 1.2） */
  alpha: number; load: number;
  /** 前轴左右差多少 N（实验 1.3） */
  delta: number;
  /** 前轴分走几成；几个 g（实验 1.5）。lam 为空时，从 1.3 的结果算起点 */
  lam: number | null; n: number;
  /** 前杆的档位（实验 2.3） */
  step: number;
  /** 两根杆（实验 2.4 起一直用它） */
  bars: Bars;
  /** 在 3.2 里用完整模型算过的档位 */
  tries: Bars[];
  /** 那辆轿跑的重心高 m（实验 3.3） */
  cg: number;
  /** 猜的是第几个；检查过了没有 */
  guess: Partial<Record<FigId, number>>;
  passed: Partial<Record<FigId, boolean>>;
}
export const START: Learn = { speed: 60, alpha: 1, load: 3500, delta: 600, lam: null, n: 1, step: 1, bars: STOCK, tries: [], cg: 0.5, guess: {}, passed: {} };

/** 1.5 的起点：1.3 里前轴的 Δ，占 1 g 时一共要搬的几成 */
export const firstShare = (s: Learn) => Math.round((s.delta / moved(REF, 1)) * 100) / 100;
export const shareNow = (s: Learn) => s.lam ?? Math.min(0.8, Math.max(0.3, firstShare(s)));
/** 读者在第一页调出来的 λ；没做过就用标准答案 */
export const target = (s: Learn) => (s.passed.ends && s.lam ? s.lam : neutralShare());
