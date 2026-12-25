import type { P3, View } from "../../three/camera.ts";
import type { Stroke } from "../../three/strokes.ts";
import { RATIOS, tooth } from "./model.ts";

/*
 * 图“箱子里面”的尺寸，三维画面和线条图共用。坐标 m：车头在 −z，画面里朝右；输入轴在上，输出轴在下。
 * 两轴相距和 1 挡的齿宽，取“齿为什么这么大”那一节算出来受得住的一组；别的挡让齿根的应力和 1 挡一样，所以越高的挡越窄。
 */
export const APART = 0.11, FIRST_WIDE = 0.036;
/** 输入轴、输出轴的高度 */
export const UP = APART / 2, LOW = -APART / 2;
const LIMIT = tooth(RATIOS[0]!, APART, FIRST_WIDE).stress;
/** 相邻两对之间空多少，放得下锁齿轮的环 */
const SPACE = 0.021;
/** 六对齿轮：小齿轮半径、大齿轮半径、齿宽、中心在哪里。1 挡最靠近车头 */
export const PAIRS = (() => {
  const all = RATIOS.map((ratio) => { const { r } = tooth(ratio, APART); return { ratio, a: r, b: APART - r, wide: (FIRST_WIDE * tooth(ratio, APART, FIRST_WIDE).stress) / LIMIT }; });
  const long = all.reduce((s, p) => s + p.wide, 0) + SPACE * (all.length - 1);
  let z = -long / 2;
  return all.map((p) => { const at = z + p.wide / 2; z += p.wide + SPACE; return { ...p, z: at }; });
})();
/** 箱子两头的板；发动机那根轴伸到哪里；最后一级齿轮和后轮在哪里，画面上的后轮有多大（比真的小） */
export const WALL = Math.abs(PAIRS[0]!.z) + PAIRS[0]!.wide / 2 + 0.016, ENGINE = -WALL - 0.05, AXLE = WALL + 0.115, WHEEL_R = 0.105, WHEEL_X = -0.075;
export const CROWN = 0.05, BEVEL = 0.0155;
/** 1 N 画多长 m */
export const PER_N = 1 / 78000;

/** 放大的那一对：中心、放大几倍。窄屏放在箱子上方，宽屏放在箱子前面 */
export interface Big { at: P3; scale: number }
export const bigOf = (tall: boolean): Big => (tall ? { at: [0, 0.29, 0.02], scale: 1.3 } : { at: [0, 0, ENGINE - 0.155], scale: 1.3 });
export const viewOf = (tall: boolean): View => (tall ? { from: [2.2, 0.32, 0.12], at: [0, 0.147, (AXLE + ENGINE) / 2 + 0.042], half: [0.27, 0.335] } : { from: [2.2, 0.32, 0.12], at: [0, -0.004, (AXLE + WHEEL_R + ENGINE - 0.275) / 2], half: [0.42, 0.199] });
/** 框住一对齿轮的长方形：半宽、半高 */
export const boxOf = (k: number, big?: Big): { at: P3; half: [number, number] } => {
  const p = PAIRS[k]!, tip = p.a / 6 + 0.004;
  return big ? { at: big.at, half: [(PAIRS[0]!.b + 0.014) * big.scale, (APART / 2 + (APART + 0.02) / 2 + 0.006) * big.scale] } : { at: [0, (UP + p.a + LOW - p.b) / 2, p.z], half: [p.wide / 2 + 0.005, (APART + p.a + p.b) / 2 + tip] };
};
/** 放大的一对画在框的正中间：两根轴各离中间多高 */
export const shiftOf = (k: number) => { const p = PAIRS[k]!; return (p.b - p.a) / 2; };
/** 两个框的边，和连着它们的两条线 */
export function callout(k: number, tall: boolean): P3[][] {
  const small = boxOf(k), big = boxOf(k, bigOf(tall)), frame = ({ at: [x, y, z], half: [w, h] }: typeof small): P3[] => [[x, y - h, z - w], [x, y + h, z - w], [x, y + h, z + w], [x, y - h, z + w], [x, y - h, z - w]];
  const corner = ({ at: [x, y, z], half: [w, h] }: typeof small, sy: number, sz: number): P3 => [x, y + sy * h, z + sz * w];
  return [frame(small), frame(big), ...(tall ? [-1, 1].map((s) => [corner(small, 1, s), corner(big, -1, s)]) : [-1, 1].map((s) => [corner(small, s, -1), corner(big, s, 1)]))];
}
/** 动力走的路：发动机的轴、正在用的一对、输出轴、最后一级齿轮 */
export const route = (k: number): P3[] => { const z = PAIRS[k]!.z; return [[0, UP, ENGINE], [0, UP, z], [0, LOW, z], [0, LOW, AXLE - CROWN * 0.5]]; };

/** 圆，轴沿 x，正对着看 */
const face = ([x, y, z]: P3, r: number): P3[] => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [x, y + r * Math.sin(a), z + r * Math.cos(a)]; });
/** 线条版：两根轴、六对齿轮（侧着看是一块一块的）、放大的一对、后轮和推力 */
export function boxStrokes(gear: number, push: number, tall: boolean): Stroke[] {
  const big = bigOf(tall), [, y, z] = big.at, k = gear - 1, now = PAIRS[k]!, mid = shiftOf(k) * big.scale;
  return [
    { at: face([WHEEL_X, LOW, AXLE], WHEEL_R), size: 0.012 }, { at: face([0, LOW, AXLE], CROWN) }, { at: [[0, UP, ENGINE], [0, UP, WALL]], size: 0.014 }, { at: [[0, LOW, -WALL], [0, LOW, AXLE - CROWN]], size: 0.014 },
    ...PAIRS.flatMap((p, i): Stroke[] => { const as = i === k ? "part" : undefined; return [{ at: [[0, UP - p.a, p.z], [0, UP + p.a, p.z]], size: p.wide, as }, { at: [[0, LOW - p.b, p.z], [0, LOW + p.b, p.z]], size: p.wide, as }]; }),
    { at: face([0, y + mid + UP * big.scale, z], now.a * big.scale), as: "part", size: 0.004 }, { at: face([0, y + mid + LOW * big.scale, z], now.b * big.scale), as: "part", size: 0.004 },
    ...callout(k, tall).map((at): Stroke => ({ at, size: 0.0015 })),
    { at: [[WHEEL_X, LOW - WHEEL_R - 0.002, AXLE], [WHEEL_X, LOW - WHEEL_R - 0.002, AXLE - push * PER_N - 0.045]], as: "force", size: 0.012 },
  ];
}
