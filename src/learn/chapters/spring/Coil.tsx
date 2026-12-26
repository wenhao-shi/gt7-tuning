import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { buildSpring, C, lathe, M, merge, once, rod } from "../../../parts/shape.ts";
import { ForceArrow } from "../../../parts/view.ts";
import type { Scrub } from "../../kit/scrub.ts";
import type { P3 } from "../../three/camera.ts";
import { Label } from "../../three/Label.tsx";
import { Scene } from "../../three/Scene.tsx";
import { ARROW, DASHES, FACE, GOAL, LOW, motionAt, RADIUS, RATE, SPEC, TALL, viewAt, WHOLE_UNTIL, wire, WIRE } from "./coil.ts";

/* 弹簧是盘起来的扭杆。整根弹簧就是实验室那一根；取出来的一圈，形状在 coil.ts 里算 */
const HALF = 48, RAD = 72, MARK = Math.round((FACE / (2 * Math.PI)) * RAD) + RAD;
/** 减振器的筒和活塞杆，上下两个弹簧座 */
const strut = once(() => merge([rod([0, -0.03, 0], [0, TALL * 0.62, 0], 0.0285), rod([0, TALL * 0.62, 0], [0, TALL + 0.05, 0], 0.011)]));
const seat = once(() => lathe([[-0.012, 0.029], [-0.012, 0.054], [0, 0.054], [0, 0.029], [-0.012, 0.029]], 48));

/** 拉直以后，没拧时的那条线：蓝色虚线 */
const before = once(() => merge(DASHES.map(([a, b]) => rod(a, b, 0.0011))));

function Whole({ at }: { at: Scrub }) {
  const m = M(), spring = useMemo(() => { const s = buildSpring(SPEC, RATE); s.set(TALL); return s; }, []), all = useRef<THREE.Group>(null), tip = useMemo(() => [new THREE.Vector3(0.062, TALL + 0.026, 0), new THREE.Vector3(-0.062, TALL + 0.026, 0), new THREE.Vector3(0, -0.032, 0)], []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), []);
  useEffect(() => () => { spring.g.dispose(); paint.dispose(); }, [spring, paint]);
  useFrame(() => { all.current!.visible = at.t < WHOLE_UNTIL; }, -1);
  return (
    <group ref={all} position={[0, LOW, 0]}>
      <mesh geometry={strut()} material={m.painted} /><mesh geometry={seat()} material={m.forged} /><mesh position={[0, TALL + 0.012, 0]} geometry={seat()} material={m.forged} /><mesh geometry={spring.g} material={paint} />
      {[0, 1].map((i) => <ForceArrow key={i} color={C.text} length={() => -0.05} tip={() => tip[i]!} />)}<ForceArrow color={C.text} length={() => 0.05} tip={() => tip[2]!} />
    </group>
  );
}
/** 尺寸线和字母，只在停稳的那一屏出现，路过的时候没有 */
const Size = ({ from, to }: { from: P3; to: P3 }) => <Line points={[from, to]} color={C.text} lineWidth={2} depthTest={false} renderOrder={3} />;
function Names({ at }: { at: Scrub }) {
  const seen = (t: number) => (Math.abs(t - Math.round(t)) < 0.1 ? Math.max(0, Math.round(t)) : -1), [i, setI] = useState(() => seen(at.t));
  useEffect(() => at.on((t) => setI(seen(t))), [at]);
  if (i < 0) return null;
  const turn = (TALL - 2 * WIRE) / SPEC.active;
  if (i === 0) { const x = RADIUS + 0.035, a = LOW + WIRE, b = LOW + TALL - WIRE, y = LOW - 0.1; return (
    <><Size from={[x, a, 0]} to={[x, b, 0]} /><Label lit s="spring/Z" at={[x + 0.045, 0, 0]}>{`Z = ${SPEC.active} 圈`}</Label>
      <Size from={[-RADIUS, y, 0.06]} to={[RADIUS, y, 0.06]} /><Label lit s="spring/Dm" at={[RADIUS + 0.03, y, 0.06]}>Dₛ</Label>
      <Size from={[-RADIUS - 0.012, turn * 0.5 - WIRE / 2, 0.02]} to={[-RADIUS - 0.012, turn * 0.5 + WIRE / 2, 0.02]} /><Label lit s="spring/dw" at={[-RADIUS - 0.03, turn * 0.5, 0.02]}>d</Label>
      <Label lit s="spring/Fs" at={[0.095, LOW + TALL + 0.055, 0]}>Fₛ</Label><Label lit s="spring/Fs" at={[0.035, LOW - 0.06, 0]}>Fₛ</Label></>); }
  const { at: p, tips } = wire(GOAL[i === 1 ? "ring" : "bar"]), root = [p[0]!, p.at(-1)!], mid = (k: 0 | 1, u: number): P3 => [0, 1, 2].map((j) => root[k]![j]! + (tips[k][j]! - root[k]![j]!) * u) as P3, by = (q: P3, x: number, y: number): P3 => [q[0] + x, q[1] + y, q[2]];
  return i === 1 ? <><Label lit s="spring/Dm" at={by(mid(1, 0.5), 0.014, 0.008)}>Dₛ/2</Label><Label lit s="spring/Fs" at={by(tips[1], -0.01, -0.03)}>Fₛ</Label><Label lit s="spring/Fs" at={by(tips[0], -0.01, 0.03)}>Fₛ</Label></>
    : <><Label lit s="spring/Dm" at={by(mid(0, 0.5), -0.034, -0.012)}>Dₛ/2</Label><Label lit s="spring/Fs" at={by(tips[1], 0.014, -0.03)}>Fₛ</Label><Label lit s="spring/Fs" at={by(tips[0], -0.018, 0.048)}>Fₛ</Label></>;
}

/** 一段钢丝：形状每帧重算，截面始终是圆的。浅色的线原来沿着钢丝，拧了就绕过去。线要细，拧才看得清，所以一圈分得密 */
function Turn({ at: read }: { at: Scrub }) {
  const m = M(), was = useRef<THREE.Mesh>(null), all = useRef<THREE.Group>(null), arms = useRef<(THREE.Mesh | null)[]>([]), tips = useMemo(() => [new THREE.Vector3(), new THREE.Vector3()], []);
  const { g, paint, arm } = useMemo(() => {
    const n = 2 * HALF + 1, col = new Float32Array(n * RAD * 3), red = new THREE.Color(C.b), light = new THREE.Color(C.text), idx: number[] = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < RAD; j++) {
      ((j - MARK + RAD) % 24 < 3 ? light : red).toArray(col, (i * RAD + j) * 3);
      if (i < n - 1) { const k = (j + 1) % RAD, a = i * RAD, b = a + RAD; idx.push(a + j, a + k, b + j, a + k, b + k, b + j); }
    }
    // 两头封上
    const end = (n - 1) * RAD; for (let j = 1; j < RAD - 1; j++) idx.push(0, j + 1, j, end, end + j, end + j + 1);
    const g = new THREE.BufferGeometry(), slot = () => new THREE.BufferAttribute(new Float32Array(n * RAD * 3), 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("position", slot()); g.setAttribute("normal", slot()); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    // 自己发的光也跟着顶点的颜色走，不然浅色的线会被染红
    const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: "#ffffff", emissiveIntensity: 0.42 });
    paint.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= vColor.rgb;"); };
    return { g, paint, arm: new THREE.CylinderGeometry(0.0032, 0.0032, 1, 16).translate(0, 0.5, 0) };
  }, []);
  useEffect(() => () => { g.dispose(); paint.dispose(); arm.dispose(); }, [g, paint, arm]);
  useFrame(() => {
    all.current!.visible = read.t >= WHOLE_UNTIL;
    const s = motionAt(read.t), w = wire(s, HALF);
    if (was.current) was.current.visible = s.curl < 0.004;
    const pos = g.attributes.position as THREE.BufferAttribute, nor = g.attributes.normal as THREE.BufferAttribute;
    w.at.forEach((p, i) => { const a = w.inward[i]!, b = w.side[i]!; for (let j = 0; j < RAD; j++) {
      const q = (j / RAD) * Math.PI * 2, c = Math.cos(q), d = Math.sin(q), v = [0, 1, 2].map((k) => a[k]! * c + b[k]! * d) as [number, number, number];
      nor.setXYZ(i * RAD + j, ...v); pos.setXYZ(i * RAD + j, p[0] + (v[0] * WIRE) / 2, p[1] + (v[1] * WIRE) / 2, p[2] + (v[2] * WIRE) / 2);
    } });
    pos.needsUpdate = nor.needsUpdate = true; g.computeBoundingSphere();
    [w.at[0]!, w.at.at(-1)!].forEach((from, k) => {
      const o = arms.current[k], tip = tips[k]!.set(...w.tips[k]!), start = new THREE.Vector3(...from), way = tip.clone().sub(start);
      if (o) { o.position.copy(start); o.scale.y = way.length(); o.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP, way.normalize()); }
    });
  }, -1);
  return (
    <group ref={all}>
      <mesh geometry={g} material={paint} />{[0, 1].map((k) => <mesh key={k} ref={(o) => { arms.current[k] = o; }} geometry={arm} material={m.steel} />)}
      <mesh ref={was} geometry={before()} visible={false}><meshBasicMaterial color={C.a} /></mesh>
      {/* 箭头的头是固定大小的，这里凑得近，缩小一些 */}
      <group scale={0.4}>{[0, 1].map((k) => <Push key={k} tip={tips[k]!} up={k === 1} />)}</group>
    </group>
  );
}
function Push({ tip, up }: { tip: THREE.Vector3; up: boolean }) {
  const at = useMemo(() => new THREE.Vector3(), []), long = (ARROW / 0.4) * (up ? 1 : -1);
  return <ForceArrow color={C.text} length={() => long} tip={() => at.copy(tip).multiplyScalar(1 / 0.4)} />;
}
function Parts({ at }: { at: Scrub }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { invalidate(); return at.on(() => invalidate()); }, [at, invalidate]);
  return <><Whole at={at} /><Turn at={at} /><Names at={at} /></>;
}
export default function Coil({ at, label }: { at: Scrub; label: string }) {
  return <Scene label={label} view={() => viewAt(at.t)}><Parts at={at} /></Scene>;
}
