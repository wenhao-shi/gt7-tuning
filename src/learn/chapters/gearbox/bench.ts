import type { P3, View } from "../../three/camera.ts";
import type { Stroke } from "../../three/strokes.ts";
import { RATIOS } from "./model.ts";

export const BOX_VIEW: View = { from: [2.2, 1.15, 0.35], at: [0, 0.35, 0.1], half: [0.66, 0.4] };
/** 圆，轴沿 z */
const round = ([x, y, z]: P3, r: number): P3[] => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [x + r * Math.cos(a), y + r * Math.sin(a), z]; });
/** 台架的线条版：箱壳、两根轴、六对齿轮、后轮和推力。尺寸照着 parts/gearbox/view.tsx */
export function boxStrokes(gear: number, push: number): Stroke[] {
  const IN = 0.375, OUT = 0.303, gap = IN - OUT, len = Math.min(push / 62000, 0.42);
  return [
    { at: round([0, 0.335, -0.31], 0.148) }, { at: round([0, 0.335, -0.13], 0.092) }, { at: round([0, 0.335, 0.2], 0.084) }, { at: [[0, IN, -0.4], [0, IN, 0.17]], size: 0.017 }, { at: [[0, OUT, -0.14], [0, OUT, 0.4]], size: 0.017 },
    ...RATIOS.flatMap((i, k): Stroke[] => { const z = -0.115 + k * 0.053, r = gap / (1 + i), as = k + 1 === gear ? "part" : undefined; return [{ at: round([0, IN, z], r), as }, { at: round([0, OUT, z], gap - r), as }]; }),
    { at: Array.from({ length: 33 }, (_, i): P3 => { const a = (i / 32) * Math.PI * 2; return [0.05, 0.141 + 0.115 * Math.sin(a), 0.5 + 0.115 * Math.cos(a)]; }) },
    { at: [[0.12, 0.05, 0.5], [0.12, 0.05, 0.5 - len]], as: "force", size: 0.02 },
  ];
}
