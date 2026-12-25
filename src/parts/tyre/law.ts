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
  /** 完全打滑时的滑移率：车轮比路面快或慢的比例 */
  slipRatio: number;
}
/** 目前只有受力规律，三维外形和试验台待做 */
export const tyre = (t: TyreSpec): TyreModel => ({
  // 载荷翻倍，抓地力不到翻倍
  capacity: (fz) => (fz <= 0 ? 0 : Math.max(t.mu0 * (1 - t.sensitivity * (fz / t.fz0 - 1)), 0.4) * fz),
  // 刷子模型反过来写：用量 = 1 −（1 − 侧偏角 ÷ 完全滑动时的侧偏角）³
  slip: (use) => {
    const angle = t.slipPeak * (1 - Math.cbrt(1 - Math.min(Math.abs(use), 1)));
    return use < 0 ? -angle : angle;
  },
  grab: (angle) => 1 - (1 - Math.min(angle / t.slipPeak, 1)) ** 3,
  slipRatio: t.slipRatio,
});
