import type { TyreModel } from "../../engine/index.ts";

export interface TyreSpec {
  /** 参考载荷下的峰值摩擦系数 */
  mu0: number;
  /** 参考载荷 N */
  fz0: number;
  /** 负荷敏感度：载荷每增加一个参考载荷，摩擦系数下降的比例 */
  sensitivity: number;
  /** 完全滑动时的侧偏角 rad（刷子模型） */
  slipPeak: number;
}
/** 目前只有受力规律，三维外形和试验台待做 */
export const tyre = (t: TyreSpec): TyreModel => ({
  // 载荷翻倍，抓地力不到翻倍
  capacity: (fz) => (fz <= 0 ? 0 : Math.max(t.mu0 * (1 - t.sensitivity * (fz / t.fz0 - 1)), 0.4) * fz),
  usage: (slip) => Math.sign(slip) * (1 - (1 - Math.min(Math.abs(slip) / t.slipPeak, 1)) ** 3),
});
