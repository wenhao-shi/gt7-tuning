import { TYRE } from "../../model/reference.ts";
import { slipUse } from "../../model/tyre.ts";

/** 整块打滑时，轮子比路面快一成。实验室的假设 */
export const SPIN = 0.1;
/** 刷毛往前后拉歪，比往旁边拉歪硬几倍，也就是 k_x ÷ k。往旁边错开 tan 8° 才整块打滑，往前错开一成就够了 */
export const STIFFER = Math.tan(TYRE.full) / SPIN;

/** [diff/gap] 两个后轮转得一样快时，内侧的 朝前 ÷ 侧向 比外侧大多少 */
export const gap = (T: number, R: number, alpha: number, stiffer = STIFFER) => (stiffer * T) / (R * Math.tan(alpha));

/** [diff/apart] 两个后轮焊在一起，一共推 P，内侧比外侧多推多少。每个轮子用自己的侧偏角 slip；path 是轮距除以弯的半径，转得一样快时，内侧比外侧多往前错开这么多 */
export function welded(P: number, most: { in: number; out: number }, slip: { in: number; out: number }, path: number, stiffer = STIFFER, full = TYRE.full) {
  // 朝前比侧向，每往前错开 1 能有多大：毛往哪边歪得多，力就朝哪边 [diff/gap]
  const per = (al: number) => { const x = Math.max(Math.abs(al), 1e-6); return Math.max(slipUse({ ...TYRE, full }, x), 1e-9) / ((x * Math.tan(full)) / full); }, k = { in: per(slip.in), out: per(slip.out) };
  const ahead = (most: number, y: number) => (most * y) / Math.hypot(1, y), more = stiffer * path;
  // 外侧往前错开 x，内侧就是 x + more。x 越大，两个一共推得越多：差多少就按斜率改多少，改过头了就对半找
  let lo = -100, hi = 100, x = 0;
  for (let i = 0; i < 80; i++) {
    const y = { in: k.in * (x + more), out: k.out * x }, off = ahead(most.in, y.in) + ahead(most.out, y.out) - P;
    if (off > 0) hi = x; else lo = x;
    if (Math.abs(off) < 1e-7 || hi - lo < 1e-14) break;
    x -= off / ((most.in * k.in) / Math.hypot(1, y.in) ** 3 + (most.out * k.out) / Math.hypot(1, y.out) ** 3); if (!(x > lo && x < hi)) x = (lo + hi) / 2;
  }
  return ahead(most.in, k.in * (x + more)) - ahead(most.out, k.out * x);
}

/** 离合片扛得住就锁着；扛不住就打滑，停在扛得住的最大值 */
export const clutch = (want: number, hold: number) => Math.min(Math.max(want, -hold), hold);
