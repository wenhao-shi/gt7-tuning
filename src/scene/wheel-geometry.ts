import * as THREE from "three";
import { box, lathe, merge, once, rod } from "./geometry.ts";
import { WHEEL_R } from "../physics/linkage.ts";

/*
 * 以下几何体的轴向为 x，+x 朝车外，原点在轮心。
 * 左侧车轮由父级做 x 镜像得到，所以不必另建一套。
 */
/** 轮毂安装面相对轮心的内移量 */
const HUB = -0.03;
const toX = (g: THREE.BufferGeometry) => g.rotateZ(-Math.PI / 2);

/** 光头胎：没有花纹，胎肩略圆 */
const tireGeo = once(() => {
  const half: [number, number][] = [
    [-0.13, 0.232], [-0.141, 0.243], [-0.147, 0.262], [-0.1485, 0.282], [-0.1465, 0.301],
    [-0.141, 0.315], [-0.131, 0.3245], [-0.118, 0.329], [-0.1, WHEEL_R],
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

const DISC_X = HUB - 0.035;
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

/** 跟着轮毂自转的零件，以及固定在转向节上的卡钳。坐标原点在轮心 */
export const wheelParts = { tire: tireGeo, mark: markGeo, rim: rimGeo, lug: lugGeo, disc: discGeo, bell: bellGeo, caliper: caliperGeo };
