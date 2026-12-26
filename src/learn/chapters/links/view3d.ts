import { HALF, LOWER, solveCorner, UPPER } from "../../../assembly/index.ts";
import { path } from "../../kit/scrub.ts";
import type { P3, View } from "../../three/camera.ts";
import { ring, type Stroke } from "../../three/strokes.ts";

/*
 * 图“两根摆臂”：右前轮和它的悬挂，坐在车身上从后面看。只有数，三维画面和线条图都从这里取。
 */
export type Act = "arms" | "up" | "top";
export const ACTS: { id: Act; name: string; label: string }[] = [
  { id: "arms", name: "两根摆臂", label: "上下两根摆臂，一头用销轴装在车身上，一头用球头装在转向节上" },
  { id: "up", name: "车轮抬起", label: "车轮抬起，两个球头各沿一段圆弧走，接地点往外挪了一点" },
  { id: "top", name: "从上面看", label: "从上面看，每根摆臂是一个 A 字，两条腿装在同一根轴上" },
];
/** 车轮抬起多少 m：车身不动，所以是车身相对地面降了多少 */
export const LIFT = 0.05;
export const GOAL: Record<Act, number> = { arms: 0, up: LIFT, top: 0 };
const WHEEL_Y = 0.33;

/** 车轮抬了 lift 时，下球头、上球头、接地点在哪里（坐在车身上看） */
export function points(lift: number): { low: P3; high: P3; foot: P3 } {
  const { ball: [x, y], camber } = solveCorner(0, -lift), c = Math.cos(camber), s = Math.sin(camber), at = (px: number, py: number): P3 => { const dx = px - LOWER.out[0], dy = py - LOWER.out[1]; return [x + dx * c - dy * s, y + dx * s + dy * c + lift, 0]; };
  return { low: at(...LOWER.out), high: at(...UPPER.out), foot: at(HALF, 0) };
}
/** 球头走过的一段弧 */
export const trace = (which: "low" | "high", n = 24): P3[] => Array.from({ length: n + 1 }, (_, i) => points(-LIFT * 1.3 + (i / n) * 2.6 * LIFT)[which]);

const SIDE: View = { from: [-0.62, 0.42, 1.25], at: [0.6, 0.4, 0], half: [0.62, 0.48] }, ABOVE: View = { from: [-0.12, 1.5, 0.16], at: [0.6, 0.3, 0], half: [0.6, 0.45] };
export const viewOf = (act: Act) => (act === "top" ? ABOVE : SIDE);
/** 读到第 t 屏时车轮抬了多高、镜头在哪里 */
export const liftAt = (t: number) => path(t, ACTS.map((a) => GOAL[a.id]));
export function viewAt(t: number): View { const u = Math.min(1, Math.max(0, t - 1)), mix = (a: number[], b: number[]) => a.map((x, i) => x + (b[i]! - x) * u); return { from: mix(SIDE.from, ABOVE.from) as P3, at: mix(SIDE.at, ABOVE.at) as P3, half: mix(SIDE.half, ABOVE.half) as [number, number] }; }

/** 同一样东西的线条版 */
export function strokes(act: Act): Stroke[] {
  const lift = GOAL[act], { low, high } = points(lift), arm = (inner: readonly [number, number], spread: number, ball: P3): Stroke => ({ at: [[inner[0], inner[1], -spread], ball, [inner[0], inner[1], spread]], as: "part", size: 0.026 });
  return [
    ...[-0.14, 0.14].map((d) => ({ at: ring([HALF + d, WHEEL_Y + lift, 0], WHEEL_Y) })), { at: [low, [low[0], WHEEL_Y + lift, 0], high], size: 0.03 }, { at: [[0.62, 0.21 + lift * 0.7, 0], [0.505, 0.745, 0]], size: 0.05 },
    arm(LOWER.inner, LOWER.spread, low), arm(UPPER.inner, UPPER.spread, high), ...(act === "up" ? (["low", "high"] as const).map((w): Stroke => ({ at: trace(w), as: "force", size: 0.006 })) : []),
  ];
}
