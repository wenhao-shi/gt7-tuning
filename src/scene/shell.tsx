import { useMemo } from "react";
import * as THREE from "three";
import { AXLE_Z, WHEEL_R } from "../physics/linkage.ts";
import { C } from "./palette.ts";

/** 放样截面：[z, 半宽, 底, 顶]。车头朝 -z，原点在重心正下方。 */
type Station = [number, number, number, number];
const BODY: Station[] = [
  [-2.3, 0.72, 0.1, 0.4], [-2.12, 0.93, 0.09, 0.58], [-1.37, 1.02, 0.09, 0.84],
  [-0.6, 0.96, 0.1, 0.88], [0.4, 0.95, 0.1, 0.9], [1.26, 1.02, 0.11, 0.95],
  [1.9, 0.98, 0.18, 0.95], [2.2, 0.86, 0.3, 0.88],
];
const CABIN: Station[] = [
  [-0.45, 0.68, 0.85, 0.88], [0.05, 0.66, 0.86, 1.12], [0.45, 0.6, 0.87, 1.22],
  [0.95, 0.57, 0.89, 1.2], [1.55, 0.52, 0.91, 1.04], [1.85, 0.46, 0.91, 0.95],
];
const SIDES = 28;
/** 轮拱半径，以及从多宽的位置开始挖空 */
const ARCH = 0.41, ARCH_X = 0.6;

/** 轮拱范围内不画车身，车轮不会和车身线条穿插 */
function cutArches(material: { onBeforeCompile: THREE.Material["onBeforeCompile"] }) {
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vShell;\nvoid main() {\n vShell = position;");
    const near = Object.values(AXLE_Z).map((z) => `length(vShell.yz - vec2(${WHEEL_R.toFixed(3)}, ${z.toFixed(3)})) < ${ARCH.toFixed(3)}`);
    s.fragmentShader = s.fragmentShader.replace("void main() {",
      `varying vec3 vShell;\nvoid main() {\n if (abs(vShell.x) > ${ARCH_X.toFixed(3)} && (${near.join(" || ")})) discard;`);
  };
}

/** 轮拱边线：贴着车身侧面的一段圆弧 */
function archLines(): number[] {
  const body = resample(BODY, 80), out: number[] = [];
  for (const zc of Object.values(AXLE_Z)) for (const side of [-1, 1]) {
    let last: number[] | null = null;
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2, y = WHEEL_R + Math.sin(a) * ARCH, z = zc + Math.cos(a) * ARCH;
      const k = Math.max(1, body.findIndex((s) => s[0] >= z)), p = body[k - 1], q = body[k];
      const t = (z - p[0]) / (q[0] - p[0]), [w, lo, hi] = [1, 2, 3].map((n) => p[n] + (q[n] - p[n]) * t);
      // 截面是 (x/w)^4 + (y/h)^4 = 1
      const v = Math.abs((y - (lo + hi) / 2) / ((hi - lo) / 2));
      const here = v < 1 ? [side * w * (1 - v ** 4) ** 0.25, y, z] : null;
      if (last && here) out.push(...last, ...here);
      last = here;
    }
  }
  return out;
}

function resample(stations: Station[], n: number): Station[] {
  const curve = (k: number) =>
    new THREE.CatmullRomCurve3(stations.map((s) => new THREE.Vector3(s[0], s[k], 0)));
  const [w, lo, hi] = [curve(1), curve(2), curve(3)];
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const p = w.getPoint(t);
    return [p.x, p.y, lo.getPoint(t).y, hi.getPoint(t).y];
  });
}

function ring([z, w, lo, hi]: Station): THREE.Vector3[] {
  const cy = (lo + hi) / 2, h = (hi - lo) / 2, e = 0.5;
  return Array.from({ length: SIDES }, (_, i) => {
    const a = (i / SIDES) * Math.PI * 2;
    const cs = Math.cos(a), sn = Math.sin(a);
    return new THREE.Vector3(
      Math.sign(cs) * Math.abs(cs) ** e * w, cy + Math.sign(sn) * Math.abs(sn) ** e * h, z,
    );
  });
}

function loft(stations: Station[], n: number) {
  const rings = resample(stations, n).map(ring);
  const pos: number[] = [], idx: number[] = [], lines: number[] = [];
  rings.forEach((r) => r.forEach((p) => pos.push(p.x, p.y, p.z)));
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < SIDES; j++) {
      const k = (j + 1) % SIDES, a = i * SIDES, b = a + SIDES;
      idx.push(a + j, b + j, a + k, a + k, b + j, b + k);
    }
  const seg = (p: THREE.Vector3, q: THREE.Vector3) => lines.push(p.x, p.y, p.z, q.x, q.y, q.z);
  rings.forEach((r) => r.forEach((p, j) => seg(p, r[(j + 1) % SIDES])));
  for (let j = 0; j < SIDES; j += 7)
    for (let i = 0; i < n - 1; i++) seg(rings[i][j], rings[i + 1][j]);
  return { pos, idx, lines };
}

/** 前唇和尾翼，都是薄板 */
function aeroKit() {
  const pos: number[] = [], idx: number[] = [], lines: number[] = [];
  const slab = (x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) => {
    const g = new THREE.BoxGeometry(w, h, d).rotateX(tilt).translate(x, y, z), at = pos.length / 3;
    pos.push(...g.attributes.position.array); idx.push(...Array.from(g.index!.array, (i) => i + at));
    lines.push(...new THREE.EdgesGeometry(g).attributes.position.array);
  };
  slab(0, 0.085, -2.2, 1.86, 0.012, 0.36);
  slab(0, 1.2, 2.2, 1.8, 0.022, 0.32, -0.16);
  for (const s of [-1, 1]) { slab(s * 0.9, 1.17, 2.2, 0.012, 0.17, 0.36); slab(s * 0.36, 1.06, 2.1, 0.014, 0.3, 0.12, 0.3); }
  return { pos, idx, lines };
}

function build() {
  const parts = [loft(BODY, 19), loft(CABIN, 11)];
  const aero = aeroKit();
  const surface = [...parts, aero].map((p) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p.pos, 3));
    g.setIndex(p.idx);
    g.computeVertexNormals();
    return g;
  });
  const lines = new THREE.BufferGeometry();
  lines.setAttribute("position",
    new THREE.Float32BufferAttribute([...parts, aero].flatMap((p) => p.lines), 3));
  const arches = new THREE.BufferGeometry();
  arches.setAttribute("position", new THREE.Float32BufferAttribute(archLines(), 3));
  return { surface, lines, arches };
}
let cache: ReturnType<typeof build> | undefined;

const cut = (m: THREE.Material | null) => { if (m) cutArches(m); };

/** 用风洞模型式的截面线勾出车身，内部零件始终可见 */
export function Shell({ color = C.steel, lines = 0.55, fill = 0.07 }: {
  color?: string; lines?: number; fill?: number;
}) {
  const g = useMemo(() => (cache ??= build()), []);
  return (
    <group>
      {g.surface.map((s, i) => (
        <mesh key={i} geometry={s} renderOrder={2}>
          <meshStandardMaterial color={color} transparent opacity={fill} depthWrite={false}
            side={THREE.DoubleSide} roughness={0.6} ref={cut} />
        </mesh>
      ))}
      <lineSegments geometry={g.lines} renderOrder={3}>
        <lineBasicMaterial color={color} transparent opacity={lines} depthWrite={false} ref={cut} />
      </lineSegments>
      <lineSegments geometry={g.arches} renderOrder={3}>
        <lineBasicMaterial color={color} transparent opacity={Math.min(1, lines * 1.5)} depthWrite={false} />
      </lineSegments>
    </group>
  );
}
