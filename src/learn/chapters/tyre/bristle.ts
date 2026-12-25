import { TYRE } from "../../model/reference.ts";

const FULL = Math.tan(TYRE.full);

/** [tyre/any] 毛根往后错开 sx、往旁边错开 sy：朝前、朝侧面各出多少力，都是最大值的几成。slide 是在滑的占几成 */
export function pull(sx: number, sy: number) {
  const s = Math.hypot(sx, sy), t = Math.min(s / FULL, 1), use = 1 - (1 - t) ** 3;
  return s === 0 ? { x: 0, y: 0, slide: 0, use: 0 } : { x: (use * sx) / s, y: (use * sy) / s, slide: t, use };
}

/** 侧偏角是 alpha、又要朝前出 fx 成的力：轮子得多转多少，侧面能出几成。对半找 */
export function both(alpha: number, fx: number) {
  const at = (sx: number) => pull(sx, (1 - sx) * Math.tan(alpha)); // [tyre/slip]
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(m).x < fx) lo = m; else hi = m; }
  return { sx: hi, ...at(hi) };
}

/** 实验室在圆里面用的办法：先按圆扣掉朝前的，剩下的再按侧偏角打折 */
export const shortcut = (alpha: number, fx: number) => Math.sqrt(1 - fx ** 2) * (1 - (1 - Math.min(alpha / TYRE.full, 1)) ** 3);
