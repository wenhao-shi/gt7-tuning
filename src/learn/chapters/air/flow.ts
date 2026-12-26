import type { P3, View } from "../../three/camera.ts";
import { ring, type Stroke } from "../../three/strokes.ts";
import { FLOOR } from "./floor.ts";

/*
 * 图“空气从哪里把车往下压”里的位置和流线。只有数，三维画面和线条图都从这里取。z 朝后，y 朝上，单位 m。
 * 尾翼的流线：把翼片的中线切成小段，每段放一个小涡，强弱由“空气不穿过翼片”解出来（二维、没有摩擦）。
 * 底板下面的流线：每两条线之间的流量一样，所以缝变窄，线就挤在一起。
 */
export type Act = "where" | "wing" | "tilt" | "floor" | "shape";
export const ACTS: { id: Act; name: string; label: string }[] = [
  { id: "where", name: "在哪里", label: "整辆车，前唇和尾翼是红的，前后两根轴各有一个向下的箭头" },
  { id: "wing", name: "尾翼", label: "尾翼的侧面，空气从前面水平地来，离开时往上走" },
  { id: "tilt", name: "翘起来", label: "尾翼后缘抬高以后，空气被推得更往上" },
  { id: "floor", name: "车底", label: "车头下面，空气挤进前唇和路面之间的窄缝" },
  { id: "shape", name: "形状", label: "斜着看尾翼：两端各有一块立板，两根支架从上面吊住翼片" },
];
type P2 = [number, number];
/** 一条流线，和每隔同样时间空气走到哪里 */
export interface Line { at: P2[]; dots: P2[] }

/* ---------- 尾翼：形状照 parts/wing/shape.ts 的翼型，测试核对 ---------- */
const CHORD = 0.34, HOLD = 0.36, SET = Math.tan((7 * Math.PI) / 180);
/** 翼型：u 从前缘 0 到后缘 1，返回 [z, 上表面, 下表面] */
export function section(u: number): [number, number, number] {
  const half = 0.62 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u ** 2 + 0.2843 * u ** 3 - 0.1015 * u ** 4) * CHORD, z = (u - HOLD) * CHORD, mid = -0.3 * u * (1 - u) * CHORD * (0.55 + 0.45 * u) + z * SET;
  return [z, mid + half, mid - half];
}
const TOP = section(HOLD)[1];
/** 尾翼的设定是百分之几时，后缘多翘起多少 rad。示意，和实验室画的一样 */
export const tiltOf = (percent: number) => ((percent - 100) * 0.25 * Math.PI) / 180;
const turned = ([z, y]: P2, a: number): P2 => [z * Math.cos(a) - y * Math.sin(a), z * Math.sin(a) + y * Math.cos(a)];
const middle = (u: number, a: number): P2 => { const [z, top, low] = section(u); return turned([z, (top + low) / 2 - TOP], a); };

/** 尾翼周围每一处的空气速度，远处是 1。小涡放在每小段的四分之一处，在四分之三处要求空气贴着翼片走 */
export function around(percent: number) {
  const a = tiltOf(percent), n = 24, ends = Array.from({ length: n + 1 }, (_, i) => middle(i / n, a));
  const spot = (i: number, k: number): P2 => [ends[i]![0] + (ends[i + 1]![0] - ends[i]![0]) * k, ends[i]![1] + (ends[i + 1]![1] - ends[i]![1]) * k];
  const from = Array.from({ length: n }, (_, i) => spot(i, 0.25));
  // 一个强弱是 1 的小涡在 (z, y) 带起的速度。中心附近压住，不让它变成无穷大
  const swirl = ([z0, y0]: P2, z: number, y: number): P2 => { const dz = z - z0, dy = y - y0, r2 = 2 * Math.PI * (dz * dz + dy * dy + 1e-7); return [-dy / r2, dz / r2]; };
  const rows = Array.from({ length: n }, (_, i) => {
    const [z, y] = spot(i, 0.75), dz = ends[i + 1]![0] - ends[i]![0], dy = ends[i + 1]![1] - ends[i]![1], across = ([vz, vy]: P2) => -vz * dy + vy * dz;
    return [...from.map((f) => across(swirl(f, z, y))), dy];
  });
  for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) { if (r === c) continue; const k = rows[r]![c]! / rows[c]![c]!; for (let j = c; j <= n; j++) rows[r]![j]! -= k * rows[c]![j]!; }
  const force = rows.map((row, i) => row[n]! / row[i]!);
  return (z: number, y: number): P2 => { let vz = 1, vy = 0; from.forEach((f, i) => { const [a, b] = swirl(f, z, y); vz += force[i]! * a; vy += force[i]! * b; }); return [vz, vy]; };
}
/** 从多高的地方来，正好撞在翼片上。比它低的从下面走，比它高的从上面走 */
function parting(v: ReturnType<typeof around>, a: number) {
  let lo = -0.2, hi = 0.4;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2; let z = -0.62, y = mid;
    while (z < 0.02) { const [p, q] = v(z, y); z += p * 0.004; y += q * 0.004; }
    if (y > middle(HOLD + 0.02 / CHORD, a)[1]) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
}
/** 四条从下面走，四条从上面走。离翼片最近的两条，留出翼片自己的厚度 */
const SEEDS = [-0.23, -0.17, -0.11, -0.05, 0.035, 0.095, 0.155, 0.215];
export const UNDER = 3, OVER = 4;
const known = new Map<number, Line[]>();
export function foilLines(percent: number): Line[] {
  const old = known.get(percent); if (old) return old;
  const v = around(percent), dt = 0.01, split = parting(v, tiltOf(percent));
  const lines = SEEDS.map((y0): Line => {
    let z = -0.62, y = split + y0; const at: P2[] = [[z, y]], dots: P2[] = [];
    for (let i = 1; z < 0.66 && i < 400; i++) { const [a, b] = v(z, y), [c, d] = v(z + (a * dt) / 2, y + (b * dt) / 2); z += c * dt; y += d * dt; at.push([z, y]); if (i % 10 === 0) dots.push([z, y]); }
    return { at, dots };
  });
  known.set(percent, lines); return lines;
}

/* ---------- 车底 ---------- */
/** 前唇下表面离地多高、最前面在哪里；和整车里装的位置一样，测试核对 */
export const LIP = { y: 0.036, z: -2.4 };
/** 会从车底流过的那股空气有多厚：远处和出口一样高，到前唇下面挤成一条缝 */
const thick = (z: number) => { const x = Math.min(1, Math.max(0, (z - (LIP.z - 0.55)) / 0.5)), s = x * x * (3 - 2 * x); return FLOOR.exit + (LIP.y - FLOOR.exit) * s; };
export function floorLines(): Line[] {
  const flow = [0.17, 0.39, 0.61, 0.83];
  return flow.map((k) => {
    const at: P2[] = [], dots: P2[] = []; let clock = 0, next = 0.12;
    for (let z = LIP.z - 0.75; z < LIP.z + 1.45; z += 0.01) { at.push([z, k * thick(z)]); clock += (0.01 * thick(z)) / FLOOR.exit; if (clock >= next) { dots.push([z, k * thick(z)]); next += 0.12; } }
    return { at, dots };
  });
}

/* ---------- 摆放和镜头 ---------- */
/** 尾翼夹持线在整车里的位置，测试核对 */
export const WING_AT: P2 = [2.11, 1.2195];
/** 流线画在哪个竖直面上：尾翼的端头，前唇的外侧 */
export const PLANE = { wing: -0.935, floor: -1.06 };
/** 翼片两端比夹持的地方低一点 */
export const DROOP = -0.0227;
export const percentOf = (act: Act) => (act === "tilt" ? 140 : 100);
export const viewOf = (act: Act): View => act === "where" ? { from: [-2, 0.5, -0.8], at: [0, 0.68, -0.05], half: [2.95, 1.42] }
  : act === "shape" ? { from: [-1.05, 0.62, -1.5], at: [0, WING_AT[1] - 0.06, WING_AT[0] - 0.02], half: [1.12, 0.5] }
  : act === "floor" ? { from: [-2, 0.05, 0], at: [PLANE.floor, 0.36, LIP.z + 0.4], half: [0.95, 0.42] } : { from: [-2, 0, 0], at: [PLANE.wing, WING_AT[1] + 0.02, WING_AT[0] + 0.02], half: [0.72, 0.31] };
/** 这一步里流线在三维里的位置 */
export function placed(act: Act): { at: P3[]; dots: P3[] }[] {
  if (act === "where" || act === "shape") return [];
  const put = act === "floor" ? ([z, y]: P2): P3 => [PLANE.floor, y, z] : ([z, y]: P2): P3 => [PLANE.wing, WING_AT[1] + DROOP + y, WING_AT[0] + z];
  return (act === "floor" ? floorLines() : foilLines(percentOf(act))).map(({ at, dots }) => ({ at: at.map(put), dots: dots.map(put) }));
}
/** 向下的两个箭头：前后两根轴各被压多少，1 m 代表多少 N */
export const PUSH = { newton: 9000, y: { f: 0.9, r: 1.08 } };

const US = Array.from({ length: 21 }, (_, i) => i / 20);
/** 设定是百分之几时，翼片侧面的一圈，和流线画在同一个竖直面上 */
export function outline(percent: number): P3[] {
  const a = tiltOf(percent), put = (z: number, y: number): P3 => { const [p, q] = turned([z, y - TOP], a); return [PLANE.wing, WING_AT[1] + DROOP + q, WING_AT[0] + p]; };
  return [...US.map((u) => put(section(u)[0], section(u)[1])), ...[...US].reverse().map((u) => put(section(u)[0], section(u)[2]))];
}
/** 画面上的名字：写在哪里、写什么、是哪个字母 */
export const NAMES: Record<Act, { at: P3; say: string; s?: string; lit?: boolean }[]> = {
  where: [{ at: [-1, -0.2, -2.35], say: "前唇", lit: true }, { at: [-0.95, 1.64, 2.3], say: "尾翼", lit: true }, { at: [-1, -0.12, 0], say: "底板在车底下", lit: true }, { at: [0, 1.62, -1.37], say: "压前轴", s: "air/Zf" }, { at: [0, 1.86, 1.26], say: "压后轴", s: "air/Zr" }],
  wing: [{ at: [PLANE.wing, 1.54, 2.32], say: "上面慢，压强高", s: "air/P", lit: true }, { at: [PLANE.wing, 0.94, 2.52], say: "下面快，压强低", s: "air/P", lit: true }, { at: [PLANE.wing, 1.54, 1.68], say: "空气从这边来 →" }],
  tilt: [{ at: [PLANE.wing, 0.94, 2.52], say: "下面的先到后缘", s: "air/w", lit: true }, { at: [PLANE.wing, 1.6, 1.68], say: "空气从这边来 →" }],
  floor: [{ at: [PLANE.floor, 0.27, LIP.z - 0.29], say: "空气从这边来 →" }, { at: [PLANE.floor, -0.075, LIP.z + 0.45], say: "窄缝里快，压强低", s: "air/P", lit: true }, { at: [PLANE.floor, 0.1, LIP.z - 0.07], say: "前唇", lit: true }],
  shape: [{ at: [-0.92, 1.42, 2.1], say: "立板", lit: true }, { at: [0, 1.68, 1.9], say: "从上面吊着的支架", lit: true }],
};
export function strokes(act: Act, wheels: { x: number; z: Record<"f" | "r", number>; r: number }, push: Record<"f" | "r", number>): Stroke[] {
  const flow = placed(act).map(({ at }): Stroke => ({ at: at.filter((_, i) => i % 4 === 0), size: 0.004 }));
  if (act === "wing" || act === "tilt") {
    return [...flow, ...(act === "tilt" ? [{ at: outline(100), as: "was" as const, size: 0.005 }] : []), { at: outline(percentOf(act)), as: "part", size: 0.006 }];
  }
  if (act === "shape") {
    const [z, y] = [WING_AT[1], WING_AT[0]].reverse() as P2;
    return [
      { at: [[-0.92, y, z - 0.12], [0.92, y, z - 0.12], [0.92, y + 0.03, z + 0.21], [-0.92, y + 0.03, z + 0.21], [-0.92, y, z - 0.12]], as: "part", size: 0.01 },
      ...[-1, 1].map((s): Stroke => ({ at: [[s * 0.925, y - 0.12, z - 0.15], [s * 0.925, y - 0.1, z + 0.22], [s * 0.925, y + 0.11, z + 0.25], [s * 0.925, y + 0.05, z - 0.14], [s * 0.925, y - 0.12, z - 0.15]], as: "part", size: 0.01 })),
      ...[-1, 1].map((s): Stroke => ({ at: [[s * 0.4, y - 0.32, z - 0.33], [s * 0.4, y - 0.06, z - 0.285], [s * 0.4, y + 0.088, z - 0.14], [s * 0.4, y + 0.014, z - 0.012]], size: 0.014 })),
    ];
  }
  const lip = Array.from({ length: 25 }, (_, i): P3 => { const t = i / 12 - 1; return [t * 0.985, LIP.y, LIP.z + 0.3 * Math.abs(t) ** 3.2]; });
  if (act === "floor") return [...flow, { at: [[-1.1, 0, LIP.z - 1], [-1.1, 0, LIP.z + 1.6]] }, { at: [[-0.985, LIP.y, LIP.z + 0.3], [-0.93, LIP.y, LIP.z + 0.54]], as: "part", size: 0.01 }, { at: lip, as: "part", size: 0.01 }];
  return [
    ...(["f", "r"] as const).flatMap((a) => [-1, 1].map((s): Stroke => ({ at: ring([s * wheels.x, wheels.r, wheels.z[a]], wheels.r) }))),
    { at: [[-0.9, 0.09, 1.7], [-0.9, 0.06, -1.9], [0.9, 0.06, -1.9], [0.9, 0.09, 1.7], [-0.9, 0.09, 1.7]] },
    { at: [[0, 0.45, -2.25], [0, 0.77, -1.37], [0, 0.9, -0.6], [0, 1.2, 0.1], [0, 1.2, 0.7], [0, 0.95, 1.5], [0, 0.8, 2.2]] },
    { at: lip, as: "part", size: 0.03 }, { at: [[-0.92, WING_AT[1], WING_AT[0]], [0.92, WING_AT[1], WING_AT[0]]], as: "part", size: 0.05 },
    ...(["f", "r"] as const).map((a): Stroke => ({ at: [[0, PUSH.y[a] + push[a] / PUSH.newton, wheels.z[a]], [0, PUSH.y[a], wheels.z[a]]], as: "force", size: 0.02 })),
  ];
}
