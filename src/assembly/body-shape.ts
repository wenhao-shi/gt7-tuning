import * as THREE from "three";
import { NECK_FOOT, once, SPLITTER, type P3 } from "../parts/shape.ts";
import { AXLE_Z, WHEEL_R } from "./linkage.ts";
import { DEFAULT_SETUP } from "../library/index.ts";

/*
 * 原创的溜背 GT 车身，不对应任何真车。单位 m，车头朝 −z。
 * 每个截面由几条沿车长变化的曲线定出（车盖、翼子板、最宽处、门槛、底板），再连成一整片。
 */
type Keys = readonly (readonly [z: number, value: number])[];
type P2 = [number, number];
const { f: F, r: R } = AXLE_Z;
const RIDE = { f: DEFAULT_SETUP["ride.f"] / 1000, r: DEFAULT_SETUP["ride.r"] / 1000 };

/** 过每个关键点的光滑曲线，不会冲过头（单调三次插值） */
function curve(k: Keys) {
  const slope = k.slice(1).map(([z, v], i) => (v - k[i][1]) / (z - k[i][0]));
  const m = k.map((_, i) => {
    const a = slope[i - 1], b = slope[i];
    return a === undefined ? b : b === undefined ? a : a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (z: number) => {
    if (z <= k[0][0]) return k[0][1];
    const i = k.findIndex((p) => p[0] >= z) - 1;
    if (i < 0) return k[k.length - 1][1];
    const h = k[i + 1][0] - k[i][0], t = (z - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * k[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
const NOSE = -2.27, TAIL = 2.2;
/** 车盖正中的高度 */
const deck = curve([[NOSE, 0.43], [-2.18, 0.53], [-1.95, 0.645], [F, 0.77], [-0.95, 0.84], [-0.4, 0.9], [0.4, 0.93], [R, 0.95], [1.7, 0.92], [2, 0.86], [TAIL, 0.77]]);
/** 翼子板最高处的高度和离中线多远 */
const crest = curve([[NOSE, 0.42], [-2.18, 0.545], [-1.95, 0.7], [F - 0.05, 0.875], [-0.9, 0.845], [-0.4, 0.8], [0.2, 0.81], [0.75, 0.89], [R, 0.965], [1.65, 0.945], [2, 0.87], [TAIL, 0.765]]);
const crestX = curve([[NOSE, 0.5], [-2.15, 0.66], [-1.9, 0.755], [F, 0.8], [-0.6, 0.77], [0.2, 0.765], [R, 0.83], [1.75, 0.8], [TAIL, 0.7]]);
/** 最宽处的半宽和高度 */
const wide = curve([[NOSE, 0.62], [-2.15, 0.82], [-1.9, 0.945], [F, 1.025], [-0.85, 0.965], [-0.3, 0.925], [0.3, 0.93], [0.8, 0.995], [R, 1.05], [1.75, 1.01], [2.05, 0.93], [TAIL, 0.85]]);
const wideY = curve([[NOSE, 0.33], [-1.9, 0.47], [F, 0.58], [-0.5, 0.52], [0.3, 0.53], [R, 0.63], [TAIL, 0.58]]);
const sill = curve([[NOSE, 0.6], [-2.15, 0.8], [-1.9, 0.92], [F, 0.985], [-0.6, 0.955], [0.3, 0.95], [R, 1], [1.8, 0.95], [TAIL, 0.82]]);
/** 底板：在两根轴的正上方正好是默认车高，车尾往上翘成扩散器 */
const floor = curve([[NOSE, RIDE.f - 0.012], [F, RIDE.f], [R, RIDE.r], [1.75, RIDE.r + 0.06], [TAIL, 0.32]]);
const roof = curve([[-0.78, 0.845], [-0.55, 0.955], [-0.25, 1.105], [0.05, 1.195], [0.33, 1.225], [0.65, 1.207], [1, 1.145], [1.35, 1.055], [1.7, 0.965], [1.98, 0.87]]);
const roofX = curve([[-0.78, 0.5], [-0.25, 0.53], [0.3, 0.53], [0.9, 0.5], [1.4, 0.42], [1.98, 0.3]]);
const beltX = curve([[-0.78, 0.6], [-0.45, 0.69], [0.1, 0.735], [0.7, 0.735], [1.2, 0.69], [1.6, 0.6], [1.98, 0.42]]);

const STEPS = 12;
/** 过 b、c 两点的一段圆滑线，a、d 是前后邻点 */
const spline = (a: P2, b: P2, c: P2, d: P2, t: number): P2 => {
  const one = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
  return [one(0), one(1)];
};
/** 从中线到边缘的半个截面。before、after 是两头之外的点，决定两头的走向 */
function section(before: P2, p: P2[], after: P2): P2[] {
  const all = [before, ...p, after], out: P2[] = [];
  for (let i = 1; i < all.length - 2; i++) for (let j = 0; j < STEPS; j++) out.push(spline(all[i - 1], all[i], all[i + 1], all[i + 2], j / STEPS));
  return [...out, p[p.length - 1]];
}
function hullAt(z: number): P2[] {
  const top = deck(z), c = crest(z), x = crestX(z), w = wide(z), y = wideY(z), s = sill(z), f = floor(z), dip = Math.min(top, c) - 0.012;
  const shoulder: P2 = [x * 0.5, (top + dip) / 2 - 0.004];
  return section([-shoulder[0], shoulder[1]], [[0, top], shoulder, [x * 0.97, c], [w * 0.985, (c + y) / 2 + 0.055], [w, y], [s, f + 0.09], [s - 0.09, f], [0, f]], [0.09 - s, f]);
}
/** 上表面在 x 处的高度 */
function deckY(z: number, x: number): number {
  const s = hullAt(z), i = Math.max(1, s.findIndex((p) => p[0] >= x)), [a, b] = [s[i - 1], s[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1);
}
function cabinAt(z: number): P2[] {
  const top = roof(z), x = roofX(z), belt = beltX(z), y = Math.min(top - 0.004, deckY(z, belt) - 0.012);
  return section([-x * 0.62, top - 0.012], [[0, top], [x * 0.62, top - 0.012], [x, top - (top - y) * 0.18 - 0.012], [(x + belt) / 2 + 0.022, (top + y) / 2 - 0.01], [belt, y]], [belt + 0.03, y - 0.1]);
}

/** 把一串截面连成一片。closed 时首尾相接，两头封上 */
function skin(z0: number, z1: number, n: number, at: (z: number) => P2[], closed: boolean): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  let w = 0;
  for (let i = 0; i <= n; i++) {
    const z = z0 + ((z1 - z0) * i) / n, h = at(z), left = h.slice(1, closed ? -1 : undefined).reverse().map(([x, y]): P2 => [-x, y]), row = [...left, ...h];
    w = row.length;
    for (const [x, y] of row) pos.push(x, y, z);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < (closed ? w : w - 1); j++) {
    const k = (j + 1) % w, a = i * w, b = a + w;
    idx.push(a + j, b + j, a + k, a + k, b + j, b + k);
  }
  if (closed) for (const end of [0, n]) {
    const row = end * w, mid = pos.length / 3;
    let y = 0;
    for (let j = 0; j < w; j++) y += pos[(row + j) * 3 + 1] / w;
    pos.push(0, y, end ? z1 + 0.035 : z0 - 0.035);
    for (let j = 0; j < w; j++) { const a = row + j, b = row + ((j + 1) % w); idx.push(a, ...(end ? [mid, b] : [b, mid])); }
  }
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** 轮拱：离轮心这么近、又比 x 更靠外的地方不画车身，车轮不会和玻璃穿插 */
export const ARCH = { r: 0.415, x: 0.62, y: WHEEL_R };
/** 一整片车身、座舱、后视镜，原点和整车相同，高度是默认车高 */
export const hull = once(() => skin(NOSE, TAIL, 170, hullAt, true));
export const cabin = once(() => skin(-0.78, 1.98, 90, cabinAt, false));
export const mirrors = once(() => [-1, 1].flatMap((s) => [
  new THREE.SphereGeometry(1, 32, 20).scale(0.1, 0.052, 0.062).translate(s * 0.94, 0.95, -0.36),
  // 支架从车门上沿长出来，根部埋进车身
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.74, deckY(-0.33, 0.74) - 0.015, -0.33], [0.79, 0.875, -0.34], [0.89, 0.94, -0.36]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z))), 20, 0.018, 12),
]));

/** 前唇、尾翼的原点装在哪里：前唇贴着底板伸出车头，鹅颈的底脚落在车尾盖上 */
const FOOT_Z = 1.78;
export const AERO_AT: Record<"front" | "rear", P3> = {
  front: [0, floor(NOSE) - SPLITTER.thick, NOSE - 0.13],
  rear: [0, deckY(FOOT_Z, NECK_FOOT[0]) - NECK_FOOT[1], FOOT_Z - NECK_FOOT[2]],
};
/** 底板的外缘，绕一圈。讲车高时画成线 */
export const floorLine = once(() => {
  const zs = Array.from({ length: 41 }, (_, i) => F - 0.5 + ((R - F + 0.7) * i) / 40);
  const side = (s: number) => zs.map((z) => new THREE.Vector3(s * (sill(z) - 0.09), floor(z), z));
  return [...side(1), ...side(-1).reverse()];
});
/** 门槛下沿的线，两根轮拱之间，左右各一条：玻璃侧面几乎看不见，讲空力时用这条线交代车身到哪里为止。和玻璃一起画，不然会被折射出第二条 */
export const sillLines = once(() => [-1, 1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => {
  const z = F + ARCH.r + 0.03 + ((R - F - 2 * ARCH.r - 0.06) * i) / 20;
  return new THREE.Vector3(s * (sill(z) + 0.004), floor(z) + 0.06, z);
})), 60, 0.006, 6)));
