import type { TyreModel } from "../../engine/index.ts";

/** 找最佳倾斜时看的范围和步长 rad */
const DEG = Math.PI / 180, STEP = 0.1;
export const LEANS = { from: -4, to: 8 };
const leans = Array.from({ length: Math.round((LEANS.to - LEANS.from) / STEP) + 1 }, (_, i) => (LEANS.from + i * STEP) * DEG);
/** 离最好不到 0.5% 都算最佳 */
const NEAR = 0.995;

/** 这个载荷下，车轮斜到哪里过弯抓地最好。抓地根本不看倾斜时没有 range，at 是 0（直立） */
export function bestLean({ gripY }: Pick<TyreModel, "gripY">, load: number): { grip: number; at: number; range?: [number, number] } {
  const grips = leans.map((l) => gripY(load, l)), grip = Math.max(...grips);
  if (Math.min(...grips) > grip * (1 - 1e-6)) return { grip, at: 0 };
  const good = leans.filter((_, i) => grips[i] >= grip * NEAR);
  return { grip, at: leans[grips.indexOf(grip)], range: [good[0], good.at(-1)!] };
}
/** 直线上出纵向力，最好时有多大 N */
export const bestAlong = ({ gripX }: Pick<TyreModel, "gripX">, load: number) => Math.max(...leans.map((l) => gripX(load, l)));
