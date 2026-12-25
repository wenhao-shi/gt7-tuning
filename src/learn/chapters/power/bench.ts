import type { P3, View } from "../../three/camera.ts";
import type { Stroke } from "../../three/strokes.ts";
import { FULL, torqueAt, type Tune } from "./engine.ts";

/** 两台发动机放在哪里：宽屏一前一后错开，窄屏上下排 */
export const PLACE: Record<"wide" | "tall", { a: P3; b: P3 }> = { wide: { a: [0.42, 0, -0.62], b: [-0.42, 0, 0.62] }, tall: { a: [0, 0.86, 0], b: [0, 0, 0] } };
export const benchView = (wide: boolean): View => (wide ? { from: [-2.4, 1.15, -1.35], at: [0, 0.33, 0], half: [1.52, 0.52] } : { from: [-2.4, 1.15, -1.35], at: [0, 0.78, 0], half: [0.78, 0.92] });

const box = ([x, y, z]: P3, [w, h, d]: P3): P3[][] => {
  const c = (a: number, b: number, e: number): P3 => [x + (a * w) / 2, y + (b * h) / 2, z + (e * d) / 2], at = (b: number) => [c(-1, b, -1), c(1, b, -1), c(1, b, 1), c(-1, b, 1), c(-1, b, -1)];
  return [at(-1), at(1), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, e]) => [c(a!, -1, e!), c(a!, 1, e!)])];
};
/** 圆，轴沿 z，再绕竖直轴转 turn */
const round = ([x, y, z]: P3, r: number, turn = 0): P3[] => Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * Math.PI * 2, u = r * Math.cos(a); return [x + u * Math.cos(turn), y + r * Math.sin(a), z - u * Math.sin(turn)]; });
/** 测功台的线条版：缸体、测功机、放大的限制器、扭矩的箭头。尺寸照着 parts/engine/view.tsx */
export function benchStrokes(rpm: number, tune: Tune, wide: boolean): Stroke[] {
  const at = PLACE[wide ? "wide" : "tall"];
  return ([[at.a, FULL, "was"], [at.b, tune, "part"]] as const).flatMap(([[ox, oy, oz], t, as]): Stroke[] => {
    const put = (list: P3[]): P3[] => list.map(([x, y, z]) => [x + ox, y + oy, z + oz]), big: P3 = [-0.18, 0.225, -0.5];
    return [
      ...box([0, 0.0175, 0], [0.66, 0.035, 1.3]).slice(0, 2).map((l) => ({ at: put(l) })), ...box([0, 0.36, 0], [0.29, 0.44, 0.45]).map((l) => ({ at: put(l) })),
      ...box([0, 0.642, 0], [0.225, 0.06, 0.41]).map((l) => ({ at: put(l), as })), { at: put(round([0, 0.335, 0.46], 0.128)) }, { at: put([[0, 0.335, 0.46], [-0.27, 0.335, 0.46]]), size: 0.03 },
      { at: put(round(big, 0.162, 1.05)), as }, { at: put(round(big, 0.087 * Math.sqrt(t.restrictor / 100), 1.05)), as },
      { at: put([[-0.27, 0.315 - torqueAt(rpm, t) / 2600, 0.46], [-0.27, 0.315, 0.46]]), as, size: 0.02 },
    ];
  });
}
