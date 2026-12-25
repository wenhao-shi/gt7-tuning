import type { P3 } from "./camera.ts";

export interface Stroke { at: P3[]; /** part 是正在讲的零件，was 是原来的，force 是力，不写就是别的东西 */ as?: "part" | "was" | "force"; /** 粗细 m */ size?: number }
/** 一个立着的圆，圆心在 at，轴沿 x */
export const ring = ([x, y, z]: P3, r: number): P3[] => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [x, y + r * Math.sin(a), z + r * Math.cos(a)]; });
