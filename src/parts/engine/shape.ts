import * as THREE from "three";
import { box, lathe, merge, once, rod } from "../kit/geometry.ts";

/*
 * 发动机。x 朝右，−z 是车头，和整车一致。z 的原点在缸体正中，y 从车底的地面量起，
 * 所以装车时只要前后挪动，曲轴自然和变速箱输入轴同高。
 */
export const CRANK = 0.335;
const both = <T,>(f: (s: 1 | -1) => T[]): T[] => [...f(1), ...f(-1)];

const block = once(() => merge([
  box([0, 0.25, 0], [0.24, 0.09, 0.42], 0.018), box([0, 0.4, 0], [0.29, 0.24, 0.45], 0.014),
  ...both((s) => Array.from({ length: 5 }, (_, i) => box([s * 0.146, 0.4, -0.17 + i * 0.085], [0.014, 0.2, 0.014], 0.004))),
  box([0, 0.565, 0], [0.25, 0.1, 0.43], 0.012), box([0, 0.36, -0.232], [0.22, 0.3, 0.022], 0.008),
  // 进气歧管
  ...[0, 1, 2, 3].map((i) => rod([-0.118, 0.575, -0.16 + i * 0.105], [-0.232, 0.63, -0.16 + i * 0.105], 0.0185, 0.0185, 20)),
  rod([-0.238, 0.635, -0.22], [-0.238, 0.635, 0.2], 0.037, 0.037, 28),
  rod([-0.238, 0.635, -0.22], [-0.238, 0.635, -0.26], 0.028, 0.03, 28),
  // 支承臂
  ...both((s) => [box([s * 0.192, 0.27, 0], [0.12, 0.09, 0.07], 0.01)]),
]));
const cover = once(() => merge([
  box([0, 0.642, 0], [0.225, 0.06, 0.41], 0.016),
  ...[-0.05, 0.05].map((x) => box([x, 0.672, 0], [0.055, 0.012, 0.37], 0.005)),
]));
const pulleys = once(() => merge([
  lathe([[0, 0.0001], [0, 0.056], [0.004, 0.06], [0.009, 0.052], [0.014, 0.06], [0.018, 0.056], [0.02, 0.03], [0.02, 0.0001]], 40)
    .rotateX(-Math.PI / 2).translate(0, CRANK, -0.241),
  ...[-0.05, 0.05].map((x) => rod([x, 0.51, -0.241], [x, 0.51, -0.255], 0.036, 0.036, 36)),
]));

/** 进气口的中心、朝向 −z，和它的内半径 */
export const INTAKE = { at: [-0.238, 0.635, -0.26] as [number, number, number], r: 0.03 };
/**
 * 动力限制器：盖在进气口上的一块圆板，中间开孔。孔的面积占进气口的 percent %。
 * 真车的限制器就是这样一个孔；GT7 没说 1% 对应多大，这里按面积画，是示意
 */
export function restrictorPlate(percent: number): THREE.BufferGeometry {
  const s = new THREE.Shape().absarc(0, 0, 0.056, 0, Math.PI * 2);
  s.holes.push(new THREE.Path().absarc(0, 0, INTAKE.r * Math.sqrt(percent / 100), 0, Math.PI * 2, true));
  return new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 2, curveSegments: 40 });
}
export const engineShape = { block, cover, pulleys };
