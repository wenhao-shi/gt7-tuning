import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type P3 = [number, number, number];
type Geo = THREE.BufferGeometry;
const V = (p: P3) => new THREE.Vector3(...p);
const Y = new THREE.Vector3(0, 1, 0);

/** 几何体只建一次，所有车辆共用 */
export function once<T>(make: () => T): () => T {
  let v: T | undefined;
  return () => (v ??= make());
}

export function merge(parts: Geo[]): Geo {
  return mergeGeometries(parts.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    n.deleteAttribute("uv");
    return n;
  }))!;
}

/** 把沿 +y 建好的零件摆到 p，并指向 q */
export function aim(g: Geo, p: P3, q: P3): Geo {
  const d = V(q).sub(V(p)).normalize();
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d)).translate(...p);
}
const dist = (p: P3, q: P3) => V(p).distanceTo(V(q));

/** 两点之间的圆杆，可带锥度 */
export function rod(p: P3, q: P3, r1: number, r2 = r1, seg = 20): Geo {
  const h = dist(p, q);
  return aim(new THREE.CylinderGeometry(r2, r1, h, seg).translate(0, h / 2, 0), p, q);
}
export const ball = (p: P3, r: number): Geo => new THREE.SphereGeometry(r, 24, 16).translate(...p);
export const box = (p: P3, size: P3, r = 0.004): Geo =>
  new RoundedBoxGeometry(...size, 2, Math.min(r, Math.min(...size) / 2.01)).translate(...p);

/** 六角螺栓：垫片 + 六角头。p 为安装面，dir 指向外侧 */
export function bolt(p: P3, dir: P3, size = 0.008): Geo {
  const at = (k: number): P3 => [p[0] + dir[0] * k, p[1] + dir[1] * k, p[2] + dir[2] * k];
  return merge([
    rod(p, at(size * 0.25), size * 1.5, size * 1.5, 20),
    rod(at(size * 0.25), at(size * 1.2), size, size * 0.96, 6),
  ]);
}

/** 旋转体：profile 为 [沿轴位置, 半径]，轴向 +y */
export function lathe(profile: [number, number][], seg = 48, crease = 0.6): Geo {
  const g = new THREE.LatheGeometry(profile.map(([y, r]) => new THREE.Vector2(r, y)), seg);
  g.deleteAttribute("uv");
  return toCreasedNormals(g, crease);
}

/** 波纹防尘套 */
export function bellows(p: P3, q: P3, r1: number, r2: number, folds: number): Geo {
  const h = dist(p, q), pts: [number, number][] = [];
  for (let i = 0; i <= folds * 2; i++) {
    const k = i / (folds * 2), r = r1 + (r2 - r1) * k;
    pts.push([k * h, i % 2 ? r : r * 0.78]);
  }
  return aim(lathe(pts, 32, 0.2), p, q);
}

/** 轮廓在 x-z 平面、厚度沿 y 的锻件，带倒角 */
export function forged(outline: [number, number][], depth: number, holes: [number, number][][] = []): Geo {
  const bevel = depth * 0.24;
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z)));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, z))));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 16,
  });
  return g.translate(0, 0, -(depth - bevel * 2) / 2).rotateX(Math.PI / 2);
}

/** 左右（或前后）各做一份 */
export const both = <T,>(f: (s: 1 | -1) => T[]): T[] => [...f(1), ...f(-1)];
/** 沿 z 的销轴：杆身贯穿，两头是螺栓头和螺母 */
export const pin = (x: number, y: number, z: number, half: number, r: number): Geo[] => [
  rod([x, y, z - half], [x, y, z + half], r, r, 16),
  bolt([x, y, z + half], [0, 0, 1], r * 1.5), bolt([x, y, z - half], [0, 0, -1], r * 1.5),
];
/** 沿 z 的套管（空心），给衬套留出位置 */
export const sleeve = (x: number, y: number, z: number, half: number, r0: number, r1: number): Geo =>
  lathe([[-half, r0], [-half, r1 - 0.002], [-half + 0.002, r1], [half - 0.002, r1], [half, r1 - 0.002], [half, r0], [-half, r0]], 32)
    .rotateX(Math.PI / 2).translate(x, y, z);
