import * as THREE from "three";
import { box, merge, once, rod } from "../kit/geometry.ts";

/* 配重试验台：一辆车的侧影停在前后两个秤上。x 向右是车尾，原点在两根轴正中，按 SCALE 缩小 */
export const SCALE = 0.24;
/** 车轮半径 m（缩小前） */
const R = 0.33, DEPTH = 0.09;

/** 侧影：自创的溜背轮廓，挖出轮拱。half 是轴距的一半 m */
export function silhouette(half: number): THREE.BufferGeometry {
  const s = new THREE.Shape(), arch = R + 0.07;
  s.moveTo(-half - 0.86, 0.2).quadraticCurveTo(-half - 0.93, 0.42, -half - 0.8, 0.52).bezierCurveTo(-half - 0.4, 0.74, -half + 0.2, 0.84, -half + 0.62, 0.88)
    .bezierCurveTo(-half + 0.95, 1.12, -half + 1.25, 1.23, -half + 1.6, 1.22).bezierCurveTo(half - 0.45, 1.2, half + 0.1, 1.02, half + 0.62, 0.9)
    .lineTo(half + 0.84, 0.86).quadraticCurveTo(half + 0.92, 0.6, half + 0.82, 0.32).lineTo(half + arch, 0.2);
  s.absarc(half, R, arch, -0.32, Math.PI + 0.32, false);
  s.lineTo(-half + arch, 0.16);
  s.absarc(-half, R, arch, -0.32, Math.PI + 0.32, false);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: DEPTH / SCALE, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 28 })
    .translate(0, 0, -DEPTH / SCALE / 2).scale(SCALE, SCALE, SCALE);
}
/** 一个车轮，原点在接地点 */
export const wheel = once(() => merge([
  rod([0, R, -0.24], [0, R, 0.24], R, R, 56), ...[-1, 1].map((s) => rod([0, R, s * 0.235], [0, R, s * 0.25], 0.2, 0.19, 40)),
]).scale(SCALE, SCALE, SCALE));
/** 秤：车轮下面的托板，原点在上表面 */
export const pan = once(() => merge([box([0, -0.009, 0], [0.16, 0.018, 0.17], 0.005)]));

/** 配重：一叠钢板，高度和质量成正比，原点在底面正中。kg 为 0 时没有 */
export const PLATE = { kg: 20, h: 0.024 };
export const slab = once(() => box([0, 0.5, 0], [0.085, 0.92, 0.05], 0.004));
