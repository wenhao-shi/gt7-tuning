import { TIRE } from "./car.ts";

/** 单胎最大侧向力。载荷翻倍，抓地力不到翻倍。 */
export function tireCapacity(fz: number): number {
  if (fz <= 0) return 0;
  const mu = TIRE.mu0 * (1 - TIRE.sensitivity * (fz / TIRE.fz0 - 1));
  return Math.max(mu, 0.4) * fz;
}

/** 刷子模型：侧偏角 → 已用抓地比例，-1..1 */
export function slipToUsage(alpha: number): number {
  const x = Math.min(Math.abs(alpha) / TIRE.slipPeak, 1);
  return Math.sign(alpha) * (1 - (1 - x) ** 3);
}
