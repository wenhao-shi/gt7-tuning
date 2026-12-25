import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { C, M, merge, once, rod, box, lathe } from "../../../parts/shape.ts";
import { ForceArrow } from "../../../parts/view.ts";
import type { P3 } from "../../three/camera.ts";
import { Scene } from "../../three/Scene.tsx";
import { APART, AXLE, BEVEL, bigOf, callout, CROWN, ENGINE, LOW, PAIRS, PER_N, route, shiftOf, UP, viewOf, WALL, WHEEL_R, WHEEL_X } from "./bench.ts";
import { RW, TEETH } from "./model.ts";

/** 停手以后再转几毫秒就停，不一直占着显卡 */
const KEEP = 5000;
/** 转动放慢几倍 */
const SLOW = 100;
const SHAFT = 0.0085;

/** 齿轮，轴沿 z，一个齿正对 turn。齿高、齿根厚和“齿为什么这么大”那幅图一样，按真的比例 */
function cog(r: number, n: number, wide: number, turn: number): THREE.BufferGeometry {
  const s = new THREE.Shape(), tall = (2.25 * 2 * r) / n;
  for (let i = 0; i < n; i++) for (const [k, d] of [[-0.3, -0.55], [-0.13, 0.45], [0.13, 0.45], [0.3, -0.55]] as const) {
    const a = turn + ((i + k) / n) * Math.PI * 2, q = r + d * tall;
    if (i || k !== -0.3) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  s.holes.push(new THREE.Path().absarc(0, 0, SHAFT, 0, Math.PI * 2, true));
  return new THREE.ExtrudeGeometry(s, { depth: wide, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -wide / 2);
}
/** 小齿轮的齿朝下，大齿轮的齿缝朝上，正好咬上。大齿轮的齿数取整 */
const gears = once(() => PAIRS.map((p) => { const n = Math.round(TEETH * p.ratio); return { n, a: cog(p.a, TEETH, p.wide, -Math.PI / 2), b: cog(p.b, n, p.wide, Math.PI / 2 + Math.PI / n) }; }));
/** 锁住齿轮的环，两边各有几个凸爪。三个环，每个管左右两个挡 */
const ring = once(() => merge([rod([0, 0, -0.0045], [0, 0, 0.0045], 0.021, 0.021, 32), ...[-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, i) => box([0.0155, 0, s * 0.0055], [0.006, 0.006, 0.006], 0.001).rotateZ((i / 6) * Math.PI * 2)))]));
const RINGS = [0, 2, 4].map((k) => { const p = PAIRS[k]!, q = PAIRS[k + 1]!; return { k, z: (p.z + p.wide / 2 + q.z - q.wide / 2) / 2 }; });
const frame = once(() => merge([
  ...[-1, 1].map((s) => box([0, 0, s * WALL], [0.034, APART + 0.05, 0.007], 0.002)),
  box([0, LOW - WHEEL_R - 0.013, (AXLE + 0.12 - WALL - 0.02) / 2], [0.24, 0.012, AXLE + 0.12 + WALL + 0.02], 0.003),
]));
const inShaft = once(() => merge([rod([0, 0, ENGINE], [0, 0, WALL], SHAFT), rod([0, 0, ENGINE - 0.006], [0, 0, ENGINE + 0.006], 0.03, 0.03, 40)]));
/** 输出轴一直连到最后一级齿轮的小锥齿轮 */
const outShaft = once(() => merge([rod([0, 0, -WALL], [0, 0, AXLE - CROWN - 0.012], SHAFT), rod([0, 0, AXLE - CROWN - 0.014], [0, 0, AXLE - CROWN * 0.62], BEVEL, BEVEL * 0.55, 24), ...Array.from({ length: 10 }, (_, i) => box([0, BEVEL * 0.86, AXLE - CROWN * 0.86], [0.004, 0.006, 0.014], 0.0008).rotateZ((i / 10) * Math.PI * 2)), rod([0, 0, WALL + 0.008], [0, 0, WALL + 0.018], 0.014, 0.014, 24)]));
/** 大锥齿轮、半轴和后轮在同一根轴上 */
const crown = once(() => merge([rod([-0.016, 0, 0], [-0.004, 0, 0], CROWN, CROWN * 0.8, 48), rod([WHEEL_X, 0, 0], [0.004, 0, 0], 0.011, 0.011, 24), ...Array.from({ length: 5 }, (_, i) => box([-0.002, CROWN * 0.45, 0], [0.005, CROWN * 0.5, 0.007], 0.001).rotateX((i / 5) * Math.PI * 2)), ...Array.from({ length: 32 }, (_, i) => box([-0.008, CROWN * 0.95, 0], [0.007, 0.01, 0.0045], 0.0008).rotateX((i / 32) * Math.PI * 2))]));
const tyre = once(() => lathe([[-0.03, 0.062], [-0.03, WHEEL_R - 0.01], [-0.022, WHEEL_R], [0.022, WHEEL_R], [0.03, WHEEL_R - 0.01], [0.03, 0.062], [-0.03, 0.062]], 64).rotateZ(-Math.PI / 2));
const spokes = once(() => merge(Array.from({ length: 5 }, (_, i) => box([0.02, 0.036, 0], [0.012, 0.056, 0.014], 0.003).rotateX((i / 5) * Math.PI * 2))));
const paint = once(() => ({
  on: new THREE.MeshStandardMaterial({ color: C.b, emissive: C.b, emissiveIntensity: 0.42, roughness: 0.5, metalness: 0 }),
  idle: new THREE.MeshStandardMaterial({ color: "#5B6373", roughness: 0.55, metalness: 0.5 }), line: new THREE.LineBasicMaterial({ color: "#8E97A8", depthTest: false, transparent: true }),
  path: new THREE.MeshBasicMaterial({ color: C.text, depthTest: false, transparent: true }), trail: new THREE.MeshBasicMaterial({ color: "#C9D3E6", depthTest: false, transparent: true, opacity: 0.4 }),
}));
const dart = once(() => new THREE.ConeGeometry(0.0052, 0.014, 14)), DARTS = 14;

/** 跟着三维位置走的一个名字，是网页文字 */
function Label({ at, children }: { at: P3; children: string }) {
  const { gl, camera, size } = useThree(), el = useRef<HTMLSpanElement | null>(null), p = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => { const span = document.createElement("span"); span.className = "tag3d"; span.textContent = children; gl.domElement.parentElement!.append(span); el.current = span; return () => span.remove(); }, [gl, children]);
  useFrame(() => { if (!el.current) return; p.set(...at).project(camera); el.current.style.translate = `calc(${((p.x + 1) / 2) * size.width}px - 50%) calc(${((1 - p.y) / 2) * size.height}px - 50%)`; });
  return null;
}

function One({ v, gear, rpm, push, tall }: { v: number; gear: number; rpm: number; push: number; tall: boolean }) {
  const invalidate = useThree((s) => s.invalidate), until = useRef(0), m = M(), p = paint(), k = gear - 1, all = gears(), big = bigOf(tall), pair = PAIRS[k]!;
  const input = useRef<THREE.Group>(null), output = useRef<THREE.Group>(null), axle = useRef<THREE.Group>(null), bigIn = useRef<THREE.Mesh>(null), bigOut = useRef<THREE.Mesh>(null), loose = useRef<(THREE.Mesh | null)[]>([]), darts = useRef<THREE.InstancedMesh>(null), turn = useRef(0), roll = useRef(0), out = useRef(0), go = useRef(0);
  useEffect(() => { until.current = performance.now() + KEEP; invalidate(); }, [v, tall, invalidate]);
  const { curve, trail } = useMemo(() => { const curve = new THREE.CurvePath<THREE.Vector3>(), at = route(k).map((q) => new THREE.Vector3(...q)); at.slice(1).forEach((q, i) => curve.add(new THREE.LineCurve3(at[i]!, q))); return { curve, trail: at.slice(1).map((q, i) => new THREE.TubeGeometry(new THREE.LineCurve3(at[i]!, q), 1, 0.0016, 8)) }; }, [k]);
  const lines = useMemo(() => callout(k, tall).map((at) => new THREE.BufferGeometry().setFromPoints(at.map((q) => new THREE.Vector3(...q)))), [k, tall]);
  useEffect(() => () => trail.forEach((t) => t.dispose()), [trail]); useEffect(() => () => lines.forEach((t) => t.dispose()), [lines]);
  const tmp = useMemo(() => new THREE.Object3D(), []), Y = useMemo(() => new THREE.Vector3(0, 1, 0), []), tip = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const live = performance.now() < until.current && !matchMedia("(prefers-reduced-motion: reduce)").matches, step = live ? Math.min(dt, 0.05) / SLOW : 0, spin = (rpm / 60) * Math.PI * 2 * step;
    turn.current += spin; out.current -= (spin * TEETH) / all[k]!.n; roll.current -= (v / 3.6 / RW) * step; go.current += step * SLOW * 0.16;
    input.current?.rotation.set(0, 0, turn.current); output.current?.rotation.set(0, 0, out.current); axle.current?.rotation.set(roll.current, 0, 0);
    // 没挂上的大齿轮也被小齿轮带着转，只是在输出轴上空转
    all.forEach((g, i) => loose.current[i]?.rotation.set(0, 0, (-turn.current * TEETH) / g.n));
    bigIn.current?.rotation.set(0, 0, turn.current); bigOut.current?.rotation.set(0, 0, (-turn.current * TEETH) / all[k]!.n);
    for (let n = 0; n < DARTS; n++) { const u = ((n + go.current * 4) / DARTS) % 1; curve.getPointAt(u, tmp.position); tmp.quaternion.setFromUnitVectors(Y, curve.getTangentAt(u)); tmp.scale.setScalar(Math.min(1, 14 * u, 14 * (1 - u))); tmp.updateMatrix(); darts.current?.setMatrixAt(n, tmp.matrix); }
    if (darts.current) darts.current.instanceMatrix.needsUpdate = true;
    if (live) invalidate();
  });
  const s = big.scale, mid = shiftOf(k) * s;
  return (
    <>
      <mesh geometry={frame()} material={m.painted} />
      <group position={[0, UP, 0]} ref={input}><mesh geometry={inShaft()} material={m.forged} />{all.map((g, i) => <mesh key={i} geometry={g.a} material={i === k ? p.on : p.idle} position={[0, 0, PAIRS[i]!.z]} />)}</group>
      <group position={[0, LOW, 0]}>
        <group ref={output}><mesh geometry={outShaft()} material={m.forged} />{RINGS.map(({ k: a, z }) => { const on = k === a || k === a + 1; return <mesh key={a} geometry={ring()} material={on ? m.zinc : m.cast} position={[0, 0, z + (k === a ? -0.0045 : k === a + 1 ? 0.0045 : 0)]} />; })}</group>
        {all.map((g, i) => <mesh key={i} ref={(o) => { loose.current[i] = o; }} geometry={g.b} material={i === k ? p.on : p.idle} position={[0, 0, PAIRS[i]!.z]} />)}
        <group ref={axle} position={[0, 0, AXLE]}><mesh geometry={crown()} material={m.forged} /><group position={[WHEEL_X, 0, 0]}><mesh geometry={tyre()} material={m.painted} /><mesh geometry={spokes()} material={m.forged} /></group></group>
      </group>
      {/* 同一对齿轮，转过来正对镜头，放大 */}
      <group position={big.at}><group position={[0, mid, 0]} rotation={[0, Math.PI / 2, 0]} scale={[s, s, (s * 0.02) / pair.wide]}>
        <mesh ref={bigIn} geometry={all[k]!.a} material={p.on} position={[0, UP, 0]} /><mesh ref={bigOut} geometry={all[k]!.b} material={p.on} position={[0, LOW, 0]} />
      </group></group>
      {lines.map((g, i) => <primitive key={`${k}${tall}${i}`} object={new THREE.Line(g, p.line)} />)}
      {trail.map((t, i) => <mesh key={i} geometry={t} material={p.trail} renderOrder={3} />)}
      <instancedMesh ref={darts} args={[dart(), p.path, DARTS]} frustumCulled={false} renderOrder={4} />
      {/* 推力：后轮把车往前推，箭头朝车头 */}
      <group position={[WHEEL_X + 0.05, LOW - WHEEL_R + 0.004, AXLE]} rotation={[-Math.PI / 2, 0, 0]} ><ForceArrow color={C.text} length={() => push * PER_N} tip={() => tip.set(0, push * PER_N + 0.045, 0)} /></group>
      <Label at={[0, UP + 0.044, ENGINE]}>发动机</Label><Label at={[0, LOW + WHEEL_R + 0.022, AXLE]}>后轮</Label>
    </>
  );
}
/** 照强度算出来的尺寸画的变速箱，接着最后一级齿轮和一个后轮。红的一对正在传力，旁边是同一对，转过来放大 */
export default function Bench(p: { v: number; gear: number; rpm: number; push: number; tall: boolean }) {
  return <Scene label={`变速箱接着后轮，车速每小时 ${p.v} 公里，${p.gear} 挡在传力`} view={useMemo(() => viewOf(p.tall), [p.tall])}><One {...p} /></Scene>;
}
