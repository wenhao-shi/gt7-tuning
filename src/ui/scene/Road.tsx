import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildPath, roadHeight, type BumpCase, type TrackPath } from "../../engine/index.ts";
import { AXLE_Z, HALF } from "../../assembly/index.ts";
import { BUMPS, CORNERS } from "../../library/index.ts";
import { useLab } from "../lab.ts";
import { live } from "./live.ts";
import { halo, paint, Sheet } from "./paint.ts";

/** 弯道：两条白边线，弯里有一格格发光的路肩。平面坐标 (x, y) 画在三维的 (x, 0, −y) */
function corner(path: TrackPath) {
  const lines = new Sheet(), glow = new Sheet(), n = path.x.length, peak = Math.max(...path.curvature.map(Math.abs));
  /** 里程 s 处，往左偏 o 米的点 */
  const at = (s: number, o: number, y: number, u = 0, v = 0) => {
    const j = Math.min(n - 1, Math.max(0, Math.round(s / path.step))), c = Math.cos(path.heading[j]), k = Math.sin(path.heading[j]), r = s - j * path.step;
    return [path.x[j] - k * o + c * r, y, -(path.y[j] + c * o + k * r), u, v] as const;
  };
  const band = (sheet: Sheet, s0: number, s1: number, o0: number, o1: number, y: number, v0 = 0, v1 = 0) =>
    sheet.quad(at(s0, o0, y, -1, v0), at(s0, o1, y, 1, v0), at(s1, o0, y, -1, v1), at(s1, o1, y, 1, v1));
  const w = path.halfWidth, k = w + path.kerb, bend = (s: number) => Math.abs(path.curvature[Math.min(n - 1, Math.round(s / path.step))]) / peak;
  for (let s = 0; s + 1 <= path.length; s += 1) for (const q of [-1, 1]) {
    band(lines, s, s + 1, q * w - 0.025, q * w + 0.025, 0.004);
    band(glow, s, s + 1, q * (w + k) / 2 - 1.8, q * (w + k) / 2 + 1.8, 0.002, Math.min(1, bend(s) / 0.3), Math.min(1, bend(s + 1) / 0.3));
  }
  const L = 1.1, T = 0.055;
  for (let s = 0; s + L < path.length; s += L * 2) if (bend(s) > 0.12) for (const q of [-1, 1]) {
    const a = q * (w + 0.14), b = q * k;
    band(lines, s, s + L, a, a + q * T, 0.006); band(lines, s, s + L, b - q * T, b, 0.006);
    band(lines, s, s + T, a, b, 0.006); band(lines, s + L - T, s + L, a, b, 0.006);
  }
  return { lines: lines.build(), glow: glow.build() };
}

/** 颠簸路面：左右车轮各压着一条带子，带子随路面起伏，横条看得出高低和快慢。u 是里程，画在 −z 方向 */
function bumps({ road, length }: BumpCase, tall: number) {
  const lines = new Sheet(), glow = new Sheet(), top = new Sheet(), from = -8, to = length + 14;
  const HIGH = "height" in road ? road.height * 0.7 : 0.008, fine = road.kind === "rough" ? 0.1 : 0.05, T = 0.03;
  for (const [side, q] of [["left", -1], ["right", 1]] as const) {
    const y = (u: number) => tall * roadHeight(road, side, u), x0 = q * (HALF - 0.27), x1 = q * (HALF + 0.27), 
      // 抬起来的地方亮，平的地方暗，一眼看出哪里有颠簸
      up = (u: number) => 0.16 + 0.84 * Math.min(1, Math.abs(y(u)) / tall / HIGH), hump = (u: number) => up(u) * 0.8;
    for (let u = from; u < to; u += fine) {
      const a = y(u), b = y(u + fine), v = u + fine;
      top.quad([x0, a - 0.004, -u], [x1, a - 0.004, -u], [x0, b - 0.004, -v], [x1, b - 0.004, -v]);
      for (const x of [x0, x1]) {
        lines.quad([x - T / 2, a, -u, 0, up(u)], [x + T / 2, a, -u, 0, up(u)], [x - T / 2, b, -v, 0, up(v)], [x + T / 2, b, -v, 0, up(v)]);
        // 抬起来的侧面，让高低看得见
        top.quad([x, a - 0.004, -u], [x, -0.01, -u], [x, b - 0.004, -v], [x, -0.01, -v]);
      }
      const m = (x0 + x1) / 2;
      glow.quad([m - 0.9, 0.001, -u, -1, hump(u)], [m + 0.9, 0.001, -u, 1, hump(u)], [m - 0.9, 0.001, -v, -1, hump(v)], [m + 0.9, 0.001, -v, 1, hump(v)]);
    }
    for (let u = Math.ceil(from / 0.4) * 0.4; u < to; u += 0.4) lines.quad([x0, y(u), -u, 0, up(u) * 0.7], [x1, y(u), -u, 0, up(u) * 0.7], [x0, y(u + T), -u - T, 0, up(u) * 0.7], [x1, y(u + T), -u - T, 0, up(u) * 0.7]);
  }
  return { lines: lines.build(), glow: glow.build(), top: top.build() };
}
/** 亮度写在 uv.y 上的白线 */
const graded = new THREE.ShaderMaterial({
  side: THREE.DoubleSide, toneMapped: false,
  vertexShader: "varying float k; void main() { k = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: "varying float k; void main() { gl_FragColor = vec4(vec3(.88, .94, 1.) * k, 1.);\n#include <colorspace_fragment>\n}",
});
const black = new THREE.MeshBasicMaterial({ color: "#000", side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });

function Corner({ index }: { index: number }) {
  const g = useRef<THREE.Group>(null), path = buildPath(CORNERS[index]), geo = useMemo(() => corner(path), [path]);
  useEffect(() => () => { geo.lines.dispose(); geo.glow.dispose(); }, [geo]);
  useFrame(() => {
    if (live.now.mode !== "corner") return;
    // 车不动，路从车底下过去
    const f = live.now.b;
    g.current!.matrix.makeRotationY(f.heading - Math.PI / 2).setPosition(f.x, 0, -f.y).invert();
  });
  return (
    <group ref={g} matrixAutoUpdate={false}>
      <mesh geometry={geo.glow} material={halo} frustumCulled={false} /><mesh geometry={geo.lines} material={paint.white} frustumCulled={false} />
    </group>
  );
}
function Bumps({ index, tall }: { index: number; tall: number }) {
  const g = useRef<THREE.Group>(null), geo = useMemo(() => bumps(BUMPS[index], tall), [index, tall]);
  useEffect(() => () => { for (const x of Object.values(geo)) x.dispose(); }, [geo]);
  // 里程是前轮走到哪里
  useFrame(() => { g.current!.position.z = AXLE_Z.f + live.now.b.s; });
  return (
    <group ref={g}>
      <mesh geometry={geo.glow} material={halo} frustumCulled={false} /><mesh geometry={geo.top} material={black} frustumCulled={false} />
      <mesh geometry={geo.lines} material={graded} frustumCulled={false} />
    </group>
  );
}
export function Road({ tall }: { tall: number }) {
  const mode = useLab((s) => s.mode), at = useLab((s) => s.corner), bump = useLab((s) => s.bump);
  return mode === "corner" ? <Corner index={at} /> : <Bumps index={bump} tall={tall} />;
}
