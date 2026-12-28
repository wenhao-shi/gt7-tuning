import { TYRE } from "../../model/reference.ts";
import { slipUse } from "../../model/tyre.ts";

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

/**
 * 同上，但是两个后轮的侧偏角 slip 各不一样。path 是轮距除以弯的半径：两个轮子转得一样快时，内侧比外侧多往前错开这么多。
 * 刷毛歪的方向由“往前错开多少 ÷ 往旁边错开多少”定，每个轮子用自己的侧偏角
 */
export function weldedEach(P: number, most: { in: number; out: number }, slip: { in: number; out: number }, path: number, stiffer = STIFFER, full = TYRE.full) {
  const use = (x: number) => Math.max(slipUse({ ...TYRE, full }, Math.abs(x)), 1e-9), side = { in: Math.max(Math.abs(slip.in)*Math.tan(full)/full, 1e-6), out: Math.max(Math.abs(slip.out)*Math.tan(full)/full, 1e-6) }, u = { in: use(slip.in), out: use(slip.out) };
  const k = { in: u.in / side.in, out: u.out / side.out }, far = stiffer * path;
  // 外侧往前错开 x（按往旁边错开折算好的），两个一共推多少，和它随 x 涨多快。只会越推越多，牛顿法加区间保护
  let lo = -100, hi = 100, x = 0;
  for (let i = 0; i < 80; i++) {
    const p = k.in * (x + far), q = k.out * x, P1 = 1 / Math.hypot(1, p), Q1 = 1 / Math.hypot(1, q), off = most.in * p * P1 + most.out * q * Q1 - P;
    if (off > 0) hi = x; else lo = x;
    if (Math.abs(off) < 1e-7 || hi - lo < 1e-14) break;
    x -= off / (most.in * k.in * P1 ** 3 + most.out * k.out * Q1 ** 3); if (!(x > lo && x < hi)) x = (lo + hi) / 2;
  }
  const p = k.in * (x + far), q = k.out * x; return (most.in * p) / Math.hypot(1, p) - (most.out * q) / Math.hypot(1, q);
}

/** 离合片扛得住就锁着；扛不住就打滑，停在扛得住的最大值 */
export const clutch = (want: number, hold: number) => Math.min(Math.max(want, -hold), hold);
