import * as THREE from "three";
import { ball, bolt, both, box, merge, once, rod } from "../kit/geometry.ts";

/** 胶垫落在多高的横梁上 m。坐标和整车一致：y 从地面量起，z 从后轴量起 */
const MOUNT_Y = 0.187;
/** 差速器：主减速器壳、散热后盖、两侧输出法兰 */
const shell = once(() => merge([
  ball([0, 0, 0], 0.1).applyMatrix4(new THREE.Matrix4().makeScale(0.94, 0.9, 1)).translate(0, 0.33, 0.004),
  rod([-0.14, 0.33, 0], [0.14, 0.33, 0], 0.05, 0.05, 40),
  rod([0, 0.33, -0.065], [0, 0.33, -0.18], 0.066, 0.036, 36),
  rod([0, 0.33, 0.07], [0, 0.33, 0.1], 0.086, 0.083, 40),
  ...Array.from({ length: 7 }, (_, i) => box([0, 0.33 + (i - 3) * 0.019, 0.108], [i % 6 ? 0.13 : 0.1, 0.0045, 0.03], 0.002)),
  ...both((s) => [rod([s * 0.138, 0.33, 0], [s * 0.1625, 0.33, 0], 0.044, 0.044, 36), box([s * 0.07, 0.236, -0.05], [0.034, 0.075, 0.04], 0.008)]),
  // 后吊耳落在后横梁上
  box([0, 0.232, 0.16], [0.05, 0.03, 0.13], 0.008), box([0, 0.206, 0.214], [0.05, 0.05, 0.036], 0.006),
]));
const rubber = once(() => merge([
  ...both((s) => [rod([s * 0.07, MOUNT_Y - 0.004, -0.05], [s * 0.07, 0.2, -0.05], 0.021, 0.021, 28)]),
]));
const bolts = once(() => merge([
  ...Array.from({ length: 10 }, (_, i) => {
    const a = ((i + 0.5) / 10) * Math.PI * 2;
    return bolt([Math.cos(a) * 0.076, 0.33 + Math.sin(a) * 0.076, 0.0995], [0, 0, 1], 0.005);
  }),
]));
/** 差速器的全部形状，整车和试验台共用 */
export const diffShape = { case: shell, rubber, bolts };
