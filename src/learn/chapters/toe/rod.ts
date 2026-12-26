import { align, AXLE_Z, HALF, TIE } from "../../../assembly/index.ts";
import { DEG } from "../../../engine/index.ts";
import { path } from "../../kit/scrub.ts";
import type { P3, View } from "../../three/camera.ts";
import type { Stroke } from "../../three/strokes.ts";

/* 后束角拉杆：多长、离转动轴线多远，都从实验室的连杆几何里来。钢管的粗细是假设的 */
const flat = align(0, 0).tie;
/** 拉杆缩短多少 m，车轮的前端朝里转 toe */
export const shorten = (toe: number) => flat - align(0, toe).tie;
export const ROD = { length: flat, arm: shorten(0.1 * DEG) / (0.1 * DEG), od: 0.016, wall: 0.002 };

export type Act = "where" | "in" | "out";
/** 画面里把 0.5° 放大几倍 */
export const TIMES = 16;
export const ACTS: { id: Act; name: string; toe: number; label: string }[] = [
  { id: "where", name: "在哪里", toe: 0, label: "从上往下看后悬挂，两根红色的拉杆在车轴前面，左右车轮平行" },
  { id: "in", name: "缩短", toe: 0.5, label: "拉杆缩短，两个后轮的前端都朝里转，这是内束" },
  { id: "out", name: "伸长", toe: -0.5, label: "拉杆伸长，两个后轮的前端都朝外转，这是外束" },
];
const actAt = (i: number) => ACTS[Math.min(ACTS.length - 1, Math.max(0, i))]!;
/** 停在第几屏时画面里转过多少度 */
export const shown = (act: Act) => ACTS.find((a) => a.id === act)!.toe * TIMES;
/** 读到第 t 屏时画面里转过多少度，中间是过渡 */
export const shownAt = (t: number) => path(t, ACTS.map((a) => a.toe * TIMES), 0);
export const stepOf = (i: number) => actAt(Math.round(i));
export const ROD_VIEW: View = { from: [0, 3, 0.06], at: [0, 0.3, AXLE_Z.r], half: [1.2, 0.56] };

/** 线条版：两个车轮的俯视轮廓、下摆臂、拉杆，和车走的方向 */
export function strokes(act: Act): Stroke[] {
  const a = shown(act) * DEG;
  return [-1, 1].flatMap((s): Stroke[] => {
    const turn = (x: number, z: number): P3 => [s * (HALF - x * Math.cos(a) + z * Math.sin(a)), 0.3, AXLE_Z.r + z * Math.cos(a) + x * Math.sin(a)];
    const tie = turn(HALF - TIE.outer[0], TIE.outer[2]);
    return [
      { at: [[-0.15, -0.33], [0.15, -0.33], [0.15, 0.33], [-0.15, 0.33], [-0.15, -0.33]].map(([x, z]) => turn(x!, z!)) },
      { at: [[s * 0.3, 0.17, AXLE_Z.r - 0.17], [s * 0.72, 0.17, AXLE_Z.r], [s * 0.3, 0.17, AXLE_Z.r + 0.17]] },
      { at: [[s * TIE.inner[0], TIE.inner[1], AXLE_Z.r + TIE.inner[2]], tie], as: "part", size: 0.025 },
    ];
  });
}
