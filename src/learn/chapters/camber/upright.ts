import { align, HALF, LOWER, solveCorner, UPPER } from "../../../assembly/index.ts";
import { path } from "../../kit/scrub.ts";
import type { P3, View } from "../../three/camera.ts";
import { ring, type Stroke } from "../../three/strokes.ts";
import { DEG } from "./model.ts";

/*
 * 图“让车轮倒的三件事”：右前轮和它的悬挂，从车后面看，车往左拐，所以这是外侧。只有数，三维画面和线条图都从这里取。
 */
export type Act = "set" | "roll" | "rise";
/** 画出来的角度比真的大，否则看不出来 */
export const ACTS: { id: Act; name: string; label: string; set: number; roll: number; up: number }[] = [
  { id: "set", name: "装歪", label: "停着时，上摆臂调短，车轮顶部朝车身里面倒", set: 6, roll: 0, up: 0 },
  { id: "roll", name: "车身歪", label: "过弯时车身往右边歪，带着车轮往外倒，剩下的朝里倾斜变少了", set: 6, roll: 5, up: 0 },
  { id: "rise", name: "车轮抬起", label: "车身不歪、只往下沉，车轮相对车身抬起，顶部朝里倒得更多", set: 6, roll: 0, up: 0.05 },
];
export const actOf = (act: Act) => ACTS.find((a) => a.id === act)!;
export interface Pose { set: number; roll: number; up: number }
/** 读到第 t 屏时的姿态：两屏之间按比例走 */
export const poseAt = (t: number): Pose => ({ set: path(t, ACTS.map((a) => a.set)), roll: path(t, ACTS.map((a) => a.roll)), up: path(t, ACTS.map((a) => a.up)) });
/** from 是方向，不是位置。高低取 0，也就是平着看，竖直的线在画面里才是竖直的 */
export const VIEW: View = { from: [-0.42, 0, 1.35], at: [0.62, 0.385, 0], half: [0.56, 0.43] };
/** 灰线和白线画在车轮后面，不会被轮胎挡住 */
export const LINE = { z: 0.36, top: 0.76 };

/** 这个姿态下，两个球头、两个车身端、接地点在哪里，车轮朝里倒多少 rad */
export function points({ set, roll, up }: Pose) {
  const c = solveCorner(roll * DEG, -up, align(set * DEG, 0).upper), cos = Math.cos(c.camber), sin = Math.sin(c.camber);
  const at = (px: number, py: number, z = 0): P3 => { const dx = px - LOWER.out[0], dy = py - LOWER.out[1]; return [c.ball[0] + dx * cos - dy * sin, c.ball[1] + dx * sin + dy * cos, z]; };
  const body = ([x, y]: readonly [number, number]): readonly [number, number] => { const a = roll * DEG, h = y - 0.08; return [x * Math.cos(a) + h * Math.sin(a), 0.08 - x * Math.sin(a) + h * Math.cos(a) - up]; };
  return { at, lean: c.camber, low: at(...LOWER.out), high: at(...UPPER.out), lowIn: body(LOWER.inner), highIn: body(UPPER.inner) };
}
/** 同一样东西的线条版 */
export function strokes(act: Act): Stroke[] {
  const p = points(actOf(act)), arm = (inner: readonly [number, number], spread: number, ball: P3, as?: "part"): Stroke => ({ at: [[inner[0], inner[1], -spread], ball, [inner[0], inner[1], spread]], as, size: 0.026 });
  const tyre = (d: number): P3[] => ring([0, 0.33, 0], 0.33).map(([, y, z]) => p.at(HALF + d, y, z)), foot = p.at(HALF, 0, LINE.z);
  return [{ at: tyre(-0.14) }, { at: tyre(0.14) }, { at: [p.low, p.high], size: 0.03 }, arm(p.lowIn, LOWER.spread, p.low), arm(p.highIn, UPPER.spread, p.high, "part"), { at: [foot, [foot[0], LINE.top, LINE.z]], size: 0.006 }, { at: [foot, p.at(HALF, LINE.top, LINE.z)], size: 0.01 }];
}
