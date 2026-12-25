import * as THREE from "three";
import { box, lathe, merge, once, rod } from "../kit/geometry.ts";
import { HUB, toX } from "../tyre/shape.ts";

/* 制动盘和卡钳。坐标系和车轮相同：轴向为 x，+x 朝车外，原点在轮心 */
/** 制动盘中面的位置 */
export const DISC_X = HUB - 0.035;
/** 打孔通风盘：两片摩擦盘夹着散热筋 */
const discGeo = once(() => {
  const plate = () => {
    const s = new THREE.Shape().absarc(0, 0, 0.176, 0, Math.PI * 2);
    s.holes.push(new THREE.Path().absarc(0, 0, 0.104, 0, Math.PI * 2, true));
    for (let i = 0; i < 14; i++)
      for (let k = 0; k < 4; k++) {
        const a = (i / 14) * Math.PI * 2 + k * 0.1, r = 0.115 + k * 0.016;
        s.holes.push(new THREE.Path().absarc(Math.cos(a) * r, Math.sin(a) * r, 0.0032, 0, Math.PI * 2, true));
      }
    return new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false, curveSegments: 40 }).rotateY(Math.PI / 2);
  };
  const vanes = Array.from({ length: 40 }, (_, i) =>
    new THREE.BoxGeometry(0.012, 0.066, 0.003).translate(DISC_X, 0.141, 0).rotateX((i / 40) * Math.PI * 2));
  return merge([plate().translate(DISC_X - 0.014, 0, 0), plate().translate(DISC_X + 0.006, 0, 0), ...vanes]);
});
const bellGeo = once(() => toX(lathe([
  [DISC_X - 0.006, 0.108], [DISC_X - 0.006, 0.09], [HUB - 0.014, 0.084], [HUB - 0.012, 0.03],
  [HUB - 0.009, 0.03], [HUB - 0.009, 0.088], [DISC_X + 0.004, 0.095], [DISC_X + 0.004, 0.108],
], 56)));

/** 卡钳：抱住制动盘的弧形缸体，中间露出刹车片 */
const caliperGeo = once(() => {
  const sector = (r0: number, r1: number, half: number) => {
    const s = new THREE.Shape();
    s.absarc(0, 0, r1, Math.PI - half, Math.PI + half);
    s.absarc(0, 0, r0, Math.PI + half, Math.PI - half, true);
    return s;
  };
  const slab = (s: THREE.Shape, depth: number, x: number) =>
    new THREE.ExtrudeGeometry(s, { depth, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 24 })
      .rotateY(Math.PI / 2).translate(x, 0, 0);
  const parts: THREE.BufferGeometry[] = [slab(sector(0.118, 0.19, 0.46), 0.02, DISC_X + 0.018), slab(sector(0.118, 0.19, 0.46), 0.022, DISC_X - 0.04)];
  for (const a of [-0.38, 0, 0.38])
    parts.push(box([0, 0, 0.192], [0.082, a ? 0.03 : 0.018, 0.013], 0.005).rotateX(-a).translate(DISC_X, 0, 0));
  for (const a of [-0.22, 0.22]) {
    const y = Math.sin(a) * 0.152, z = Math.cos(a) * 0.152;
    parts.push(rod([DISC_X - 0.04, y, z], [DISC_X - 0.054, y, z], 0.021, 0.018, 28));
    parts.push(rod([DISC_X + 0.036, y, z], [DISC_X + 0.045, y, z], 0.02, 0.018, 28));
  }
  return merge(parts);
});

export const brakeShape = { disc: discGeo, bell: bellGeo, caliper: caliperGeo };
