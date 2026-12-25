import { DEFAULT_SETUP } from "../../../library/index.ts";
import { settingOf } from "../../../assembly/index.ts";
import type { P3, View } from "../../three/camera.ts";
import type { Stroke } from "../../three/strokes.ts";
import { STOCK } from "./model.ts";

/*
 * 图“减振器里面”：前减振器在台架上来回。只有数，三维画面、线条图和图下面的读数都从这里取，所以说的是同一刻。
 */
export type Act = "together" | "oil" | "fast";
export const ACTS: { id: Act; name: string; label: string }[] = [
  { id: "together", name: "装在一起", label: "弹簧套在减振器外面，两者一起被压短、拉长" },
  { id: "oil", name: "油过活塞", label: "活塞穿过油：压缩时油走外圈的孔，回弹时走里圈的孔" },
  { id: "fast", name: "快三倍", label: "活塞快到三倍，两个方向的力都变大，但是没有大到三倍" },
];
/** 活塞的速度 m/s，和真的一样快；来回各走多远 m */
const SPEED: Record<Act, number> = { together: 0.04, oil: 0.04, fast: 0.12 }, HALF = 0.028;
export const SETTING = settingOf("damper", DEFAULT_SETUP, "f");
/** 第 t 秒：往哪边走、走到哪里（压缩为正）、多大的力 */
export function moment(act: Act, t: number) {
  const stroke = (2 * HALF) / SPEED[act], n = Math.floor(t / stroke), share = t / stroke - n, down = n % 2 === 0, x = down ? SPEED[act] : -SPEED[act];
  return { down, x, place: (down ? 2 * share - 1 : 1 - 2 * share) * HALF, force: STOCK.axle.f.damper(x) };
}
/** 这个动作里，压缩或回弹时的力 N */
export const forceOf = (act: Act, down: boolean) => Math.abs(STOCK.axle.f.damper(down ? SPEED[act] : -SPEED[act]));
/** 不动的时候（线条图、减少动态效果）停在这一刻：正在压缩 */
export const STILL = 0.3;

/** 台面到下销、下销到塔顶、下销到弹簧下座、塔顶到弹簧上座 m。和整车上的一样 */
export const LOW = 0.07, LONG = 0.545, PERCH = 0.176, SEAT = 0.058;
/** 活塞在静止时的高度 */
export const PISTON = LOW + LONG - 0.4;
const WIDE: View = { from: [0.5, 0.42, 1.75], at: [0, 0.45, 0], half: [0.42, 0.47] }, CLOSE: View = { from: [0.35, 0.75, 1.6], at: [0, PISTON + 0.005, 0], half: [0.12, 0.078] };
export const viewOf = (act: Act) => (act === "oil" ? CLOSE : WIDE);

export function strokes(act: Act): Stroke[] {
  const top = LOW + LONG - moment(act, STILL).place, head = PISTON - moment(act, STILL).place, tube = 0.024, up = LOW + PERCH + 0.1;
  const coil: P3[] = Array.from({ length: 81 }, (_, i) => { const a = (i / 80) * 10 * 2 * Math.PI, y = LOW + PERCH + ((top - SEAT - LOW - PERCH) * i) / 80; return [0.043 * Math.cos(a), y, 0.043 * Math.sin(a)]; });
  return [
    { at: [[-0.1, 0.01, 0], [0.1, 0.01, 0]], size: 0.02 }, ...[-1, 1].map((s): Stroke => ({ at: [[s * 0.078, 0.02, 0], [s * 0.078, LOW + LONG + 0.08, 0]], size: 0.01 })), { at: [[-0.09, top + 0.014, 0], [0.09, top + 0.014, 0]], size: 0.022 },
    { at: [[-tube, LOW + 0.04, 0], [tube, LOW + 0.04, 0], [tube, up, 0], [-tube, up, 0], [-tube, LOW + 0.04, 0]], size: 0.004 },
    { at: [[0, top, 0], [0, head, 0]], as: "part", size: 0.012 }, { at: [[-0.02, head, 0], [0.02, head, 0]], as: "part", size: 0.012 },
    ...(act === "together" ? [{ at: coil, size: 0.01 }] : []),
  ];
}
