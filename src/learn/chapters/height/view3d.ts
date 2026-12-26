import { HALF, LOWER, solveCorner, UPPER } from "../../../assembly/index.ts";
import { path } from "../../kit/scrub.ts";
import type { P3, View } from "../../three/camera.ts";
import { ring, type Stroke } from "../../three/strokes.ts";
import { STEP } from "./model.ts";

/*
 * 图“车高滑块动的是哪里”：右前轮和它的悬挂，从车里往外看。只有数，三维画面和线条图都从这里取。
 */
export type Act = "low" | "stop";
export const ACTS: { id: Act; name: string; label: string }[] = [
  { id: "low", name: "座圈", label: "弹簧的下端坐在一个红色的座圈上。座圈拧下去，车身跟着降低，两根摆臂的车身端也低了，车轮没有动" },
  { id: "stop", name: "缓冲块", label: "车身降低以后，活塞杆上红色的缓冲块离减振器筒更近" },
];
/** 这一步车身降了多少 m */
export const DROP: Record<Act, number> = { low: STEP / 1000, stop: STEP / 1000 };
const WHOLE: View = { from: [-0.62, 0.36, 1.25], at: [0.6, 0.4, 0], half: [0.54, 0.42] }, TOP: View = { from: [-0.5, 0.16, 1.25], at: [0.54, 0.55, 0], half: [0.27, 0.21] };
export const viewOf = (act: Act) => ({ low: WHOLE, stop: TOP })[act];

/** 读到第 t 屏时车身降了多少 m、镜头在哪里。读到第一屏时才降下来 */
export const downAt = (t: number) => path(t, ACTS.map((a) => DROP[a.id]), 0);
export function viewAt(t: number): View { const u = Math.min(1, Math.max(0, t)), mix = (a: number[], b: number[]) => a.map((x, i) => x + (b[i]! - x) * u); return { from: mix(WHOLE.from, TOP.from) as P3, at: mix(WHOLE.at, TOP.at) as P3, half: mix(WHOLE.half, TOP.half) as [number, number] }; }

/** 同一样东西的线条版 */
export function strokes(act: Act): Stroke[] {
  const down = DROP[act], { ball: [x, y], camber } = solveCorner(0, -down), c = Math.cos(camber), s = Math.sin(camber), at = (px: number, py: number): P3 => { const dx = px - LOWER.out[0], dy = py - LOWER.out[1]; return [x + dx * c - dy * s, y + dx * s + dy * c, 0]; };
  const arm = (inner: readonly [number, number], spread: number, ball: P3): Stroke => ({ at: [[inner[0], inner[1] - down, -spread], ball, [inner[0], inner[1] - down, spread]], size: 0.026 });
  const low: P3 = [0.62, 0.21, 0], top: P3 = [0.505, 0.745 - down, 0], along = (k: number): P3 => [low[0] + (top[0] - low[0]) * k, low[1] + (top[1] - low[1]) * k, 0], seat = along(0.31 - down * 1.4);
  return [
    ...[-0.14, 0.14].map((d) => ({ at: ring([HALF + d, 0.33, 0], 0.33) })), { at: [low, top], size: 0.04 }, { at: [seat, along(0.9)], size: 0.1 },
    { at: [[seat[0] - 0.055, seat[1] - 0.012, 0], [seat[0] + 0.055, seat[1] + 0.012, 0]], as: "part", size: 0.02 },
    ...(act === "low" ? [LOWER, UPPER].map(({ inner, out, spread }): Stroke => ({ at: [[inner[0], inner[1], -spread], [out[0], out[1], 0], [inner[0], inner[1], spread]], as: "was", size: 0.006 })) : []),
    arm(LOWER.inner, LOWER.spread, at(...LOWER.out)), arm(UPPER.inner, UPPER.spread, at(...UPPER.out)),
  ];
}
