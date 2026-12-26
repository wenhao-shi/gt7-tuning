import { PEAK_TORQUE, type Tune } from "./engine.ts";

export interface Hands {
  /** 车速 140 km/h 时，发动机转到多少转（pull） */
  rpm: number;
  /** 功率减到原来的 %（top），后面的 edge 接着用 */
  cut: number;
  /** 车速 km/h，横向几个 g（edge） */
  v: number; n: number;
  /** 测功台：红色那台用哪种办法减到 70%，两台一起转到多少转（bench） */
  way: keyof Tune; dyno: number;
  /** 直道多长 m（trade） */
  straight: number;
}
export const start: Hands = { rpm: PEAK_TORQUE, cut: 100, v: 110, n: 1, way: "restrictor", dyno: 3000, straight: 1000 };
/** 横向最多拖到几个 g。再高一些，这一页的算法里前轴先不够用，后轮接得住多少就不算数了 */
export const N_MAX = 1.05;
/** 分界图上的白线画到横向几个 g：同一个道理，它再高一点点也还够用 */
export const LINE_TOP = 1.1;
/** 以前存下来的横向可能更高，拉回滑块能到的地方 */
export const tidy = (old: Hands): Hands => ({ ...old, n: Math.min(old.n, N_MAX) });
/** 测功台上，红色那台减到百分之几 */
export const TO = 70;
export const tuneOf = (way: keyof Tune): Tune => ({ output: 100, restrictor: 100, [way]: TO });
