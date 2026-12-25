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
  /** 顶部朝弯内倒多少 rad 时，过弯抓地最大 */
  camberBest: number;
  /** 倒到那个角度，过弯抓地比直立时多几成 */
  camberGain: number;
  /** 上下压缩的刚度 N/m 和阻尼 N·s/m */
  verticalRate: number;
  verticalDamping: number;
}
export function tyreModel(t: TyreSpec): TyreModel {
  // 载荷翻倍，抓地力不到翻倍
  const grip = (fz: number) => (fz <= 0 ? 0 : Math.max(t.mu0 * (1 - t.sensitivity * (fz / t.fz0 - 1)), 0.4) * fz);
  // 直立时抓地就是 grip，朝弯内倒 camberBest 时多 camberGain；从最好的角度往两边，都按倾斜的平方变小。
  // 刹车和加速时车轮越直越好，偏开同样多，损失也同样多：接地面是同一块，斜着压就只用上半边
  const width = t.camberBest / Math.sqrt(t.camberGain), off = (lean: number) => 1 + (lean / width) ** 2;
  return {
    gripX: (load, lean) => grip(load) / off(lean),
    gripY: (load, lean) => (grip(load) * (1 + t.camberGain)) / off(lean - t.camberBest),
    // 刷子模型反过来写：用量 = 1 −（1 − 侧偏角 ÷ 完全滑动时的侧偏角）³
    slip: (use) => {
      const angle = t.slipPeak * (1 - Math.cbrt(1 - Math.min(Math.abs(use), 1)));
      return use < 0 ? -angle : angle;
    },
    grab: (angle) => { const rest = 1 - Math.min(angle / t.slipPeak, 1); return 1 - rest * rest * rest; },
    slipRatio: t.slipRatio, verticalRate: t.verticalRate, verticalDamping: t.verticalDamping,
  };
}
