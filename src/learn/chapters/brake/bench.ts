import type { P3, View } from "../../three/camera.ts";
import { ring, type Stroke } from "../../three/strokes.ts";
import { STOCK } from "./model.ts";

/** 踩这一脚，四个轮子合计多少制动力 N */
export const PUSH = 12e3;
/** 两套台架放在哪里：宽屏左右排，窄屏上下排 */
export const PLACE: Record<"wide" | "tall", { a: P3; b: P3 }> = { wide: { a: [0.64, 0, 0], b: [-0.64, 0, 0] }, tall: { a: [0, 0.76, 0], b: [0, 0, 0] } };
export const benchView = (wide: boolean): View => (wide ? { from: [-0.25, 0.7, -2.75], at: [0, 0.32, 0], half: [1.32, 0.42] } : { from: [-0.25, 0.7, -2.75], at: [0, 0.69, 0], half: [0.68, 0.82] });

/** 台架的线条版。左边是车头。尺寸照着 parts/brake/view.tsx */
export function benchStrokes(front: number, wide: boolean): Stroke[] {
  const at = PLACE[wide ? "wide" : "tall"], DX = 0.335, X = 0.165, BAR = 0.5;
  const disc = (x: number, r: number): P3[] => ring([0, 0.225, 0], r).map(([, y, z]) => [x + z, y, 0]);
  return ([[at.a, STOCK, "was"], [at.b, front, "part"]] as const).flatMap(([[ox, oy], f, as]): Stroke[] => {
    const put = (list: P3[]): P3[] => list.map(([x, y, z]) => [x + ox, y + oy, z]), foot = X * (2 * (f / 100) - 1), kn = PUSH / 65000;
    return [
      { at: put([[-0.58, 0.01, 0], [0.58, 0.01, 0]]) }, ...[1, -1].flatMap((s): Stroke[] => [{ at: put(disc(s * DX, 0.176)) }, { at: put(disc(s * DX, 0.104)) }, { at: put([[s * X, BAR, 0], [s * X, BAR - 0.15, 0]]), size: 0.03 }]),
      { at: put([[-X, BAR, 0], [X, BAR, 0]]), size: 0.02 }, { at: put([[foot, BAR + 0.12, 0], [foot, BAR, 0]]), as, size: 0.03 },
      ...([[1, f / 100], [-1, 1 - f / 100]] as const).map(([s, part]): Stroke => ({ at: put([[s * DX + 0.13, 0.045, -0.1], [s * DX + 0.13 - part * kn, 0.045, -0.1]]), as, size: 0.02 })),
    ];
  });
}
