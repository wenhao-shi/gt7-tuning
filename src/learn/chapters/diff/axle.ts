import { TYRE } from "../../model/reference.ts";

/** 整块打滑时，轮子比路面快一成。实验室的假设 */
export const SPIN = 0.1;
/** 刷毛往前后拉歪，比往旁边拉歪硬几倍，也就是 k_x ÷ k。往旁边错开 tan 8° 才整块打滑，往前错开一成就够了 */
export const STIFFER = Math.tan(TYRE.full) / SPIN;

/** [diff/gap] 两个后轮转得一样快时，内侧的 朝前 ÷ 侧向 比外侧大多少 */
export const gap = (T: number, R: number, alpha: number, stiffer = STIFFER) => (stiffer * T) / (R * Math.tan(alpha));

/** [diff/apart] 两个后轮焊在一起，一共推 P，内侧比外侧多推多少。use 是侧偏角已经用掉侧向力的几成 */
export function welded(P: number, most: { in: number; out: number }, apart: number, use: number) {
  // 力的方向是 y 时，朝前的那一份：先按圆扣掉它，剩下的再按侧偏角打折 [tyre/side]
  const ahead = (most: number, y: number) => (most * y * use) / Math.hypot(1, y * use);
  // 内侧的方向总比外侧大 apart。外侧的方向越大，两个一共推得越多，对半找
  let lo = -1e4, hi = 1e4;
  for (let i = 0; i < 60; i++) { const y = (lo + hi) / 2; if (ahead(most.in, y + apart) + ahead(most.out, y) < P) lo = y; else hi = y; }
  return ahead(most.in, lo + apart) - ahead(most.out, lo);
}

/** 离合片扛得住就锁着；扛不住就打滑，停在扛得住的最大值 */
export const clutch = (want: number, hold: number) => Math.min(Math.max(want, -hold), hold);
