import * as THREE from "three";
import { lathe, merge, once, rod } from "../kit/geometry.ts";

/*
 * 轮胎和轮圈。轴向为 x，+x 朝车外，原点在轮心。
 * 左侧车轮由父级做 x 镜像得到，所以不必另建一套。
 */
/** 胎面中心的半径 m */
export const TYRE_R = 0.33;
/** 胎面从中心到胎肩的半宽 m */
export const TREAD = 0.118;
/** 轮毂安装面相对轮心的内移量 */
export const HUB = -0.03;
export const toX = (g: THREE.BufferGeometry) => g.rotateZ(-Math.PI / 2);

/** 光头胎：没有花纹，胎肩略圆 */
const tireGeo = once(() => {
  const half: [number, number][] = [
    [-0.13, 0.232], [-0.141, 0.243], [-0.147, 0.262], [-0.1485, 0.282], [-0.1465, 0.301],
    [-0.141, 0.315], [-0.131, 0.3245], [-0.118, 0.329], [-0.1, TYRE_R],
  ];
  return toX(lathe([...half, ...half.map(([x, r]): [number, number] => [-x, r]).reverse()], 96, 0.5));
});
/** 胎侧标线：每条轮胎四段，用来看出车轮转动和胎侧变形 */
const markGeo = once(() => merge([0, 1, 2, 3].map((i) => {
  const pts: [number, number][] = [[0.144, 0.26], [0.1492, 0.27], [0.1492, 0.287], [0.1445, 0.297]];
  const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), 14, (i / 4) * Math.PI * 2, 0.55);
  g.deleteAttribute("uv");
  return toX(g);
})));

/** 双五辐轮圈：辐条从轮毂向外缘张开，并略微外凸 */
const rimGeo = once(() => {
  const barrel = toX(lathe([
    [-0.138, 0.243], [-0.142, 0.24], [-0.142, 0.228], [-0.128, 0.226], [-0.1, 0.214], [0.03, 0.212],
    [0.105, 0.222], [0.13, 0.224], [0.138, 0.23], [0.144, 0.232], [0.144, 0.242], [0.138, 0.245],
    [0.13, 0.236], [0.1, 0.23], [0.02, 0.219], [-0.095, 0.221], [-0.125, 0.234], [-0.138, 0.243],
  ], 96, 0.45));
  const spokes: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(1, 1, 1, 3, 12, 3);
      const pos = g.attributes.position as THREE.BufferAttribute;
      const base = (i / 5) * Math.PI * 2;
      for (let k = 0; k < pos.count; k++) {
        const t = pos.getY(k) + 0.5;
        const r = 0.045 + t * 0.182;
        const width = 0.029 - 0.013 * t + 0.012 * Math.max(0, t - 0.82) / 0.18;
        const depth = 0.034 - 0.012 * t;
        const crown = 1 - 0.35 * (pos.getX(k) + 0.5);
        const a = base + s * (0.24 + 0.02 * t - 0.13 * (1 - t) ** 2 * -1);
        const face = HUB + 0.028 + 0.092 * Math.sin((t * Math.PI) / 2);
        const w = pos.getZ(k) * width * crown;
        pos.setXYZ(k, face + (pos.getX(k) - 0.5) * depth,
          Math.cos(a) * r - Math.sin(a) * w, Math.sin(a) * r + Math.cos(a) * w);
      }
      g.computeVertexNormals();
      spokes.push(g);
    }
  const hub = toX(lathe([[-0.0092, 0.03], [-0.0092, 0.074], [0.02, 0.078], [0.03, 0.07], [0.032, 0.046], [0.026, 0.036], [0.012, 0.03]], 48)).translate(HUB, 0, 0);
  return merge([barrel, ...spokes, hub]);
});
/** 中央锁止螺母：GT3 换胎只拧这一颗 */
const lugGeo = once(() => merge([
  rod([HUB + 0.01, 0, 0], [HUB + 0.03, 0, 0], 0.0315, 0.0365, 48), rod([HUB + 0.029, 0, 0], [HUB + 0.052, 0, 0], 0.034, 0.031, 12),
  rod([HUB + 0.05, 0, 0], [HUB + 0.058, 0, 0], 0.019, 0.017, 32),
]));

export const tyreShape = { tire: tireGeo, mark: markGeo, rim: rimGeo, lug: lugGeo };
