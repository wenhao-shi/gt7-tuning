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
  /** 上下压缩的刚度 N/m 和阻尼 N·s/m */
  verticalRate: number;
  verticalDamping: number;
}
export function tyreModel(t: TyreSpec): TyreModel {
  // 载荷翻倍，抓地力不到翻倍
  const grip = (fz: number) => (fz <= 0 ? 0 : Math.max(t.mu0 * (1 - t.sensitivity * (fz / t.fz0 - 1)), 0.4) * fz);
  return {
    // 目前纵向和侧向相同，也不管车轮倾斜多少
    gripX: grip, gripY: grip,
    // 刷子模型反过来写：用量 = 1 −（1 − 侧偏角 ÷ 完全滑动时的侧偏角）³
    slip: (use) => {
      const angle = t.slipPeak * (1 - Math.cbrt(1 - Math.min(Math.abs(use), 1)));
      return use < 0 ? -angle : angle;
    },
    grab: (angle) => 1 - (1 - Math.min(angle / t.slipPeak, 1)) ** 3,
    slipRatio: t.slipRatio, verticalRate: t.verticalRate, verticalDamping: t.verticalDamping,
  };
}
