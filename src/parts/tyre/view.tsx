import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { bolt, box, lathe, merge, once } from "../kit/geometry.ts";
import { Label } from "../kit/label.tsx";
import { M } from "../kit/materials.ts";
import { C } from "../kit/palette.ts";
import type { PartView, RigProps } from "../view.ts";
import { bestLean } from "./best.ts";
import { tyreModel, type TyreSpec } from "./law.ts";
import { LEAN_SCALE, OUTER, SLIP_SCALE } from "./part.ts";
import { TREAD, TYRE_R, tyreShape } from "./shape.ts";

/** 台面高度，以及台面上拓印接地面的位置 */
const TOP = 0.05, PRINT_Z = 0.44;
const DEG = Math.PI / 180, ZERO = new THREE.Vector3();
const table = once(() => merge([
  box([0, TOP / 2, 0.08], [0.54, TOP, 1.06], 0.008),
  ...[-0.24, 0.24].flatMap((x) => [-0.42, 0.58].map((z) => bolt([x, TOP, z], [0, 1, 0], 0.008))),
]));

/**
 * 接地面：把胎面切成许多窄条，每条被压下去多少，就有多长（2√(2·半径·压缩)），合计等于载荷。
 * tilt 是胎面相对“压得最匀的倾斜”歪了多少。大小是真实比例，颜色越亮压得越重。
 */
const STRIPS = 40;
function buildPrint(spec: TyreSpec, load: number, color: string) {
  const g = new THREE.PlaneGeometry(1, 1, STRIPS, 1), pos = g.attributes.position as THREE.BufferAttribute, w = STRIPS + 1;
  const shade = new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3);
  g.setAttribute("color", shade);
  const mean = load / spec.verticalRate, hot = new THREE.Color(color), cold = new THREE.Color(color).lerp(new THREE.Color(C.ink), 0.75), c = new THREE.Color();
  const xs = Array.from({ length: w }, (_, i) => (i / STRIPS - 0.5) * 2 * TREAD);
  const set = (tilt: number) => {
    const at = (base: number, x: number) => Math.max(base - x * Math.tan(tilt), 0);
    // 一侧离地后，另一侧要压得更深，合计才不变
    let lo = 0, hi = mean + TREAD;
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (xs.reduce((n, x) => n + at(mid, x), 0) / w > mean) hi = mid; else lo = mid; }
    xs.forEach((x, i) => {
      const deep = at(hi, x), half = Math.sqrt(2 * TYRE_R * deep);
      c.copy(cold).lerp(hot, THREE.MathUtils.clamp(deep / mean / 1.6, 0, 1));
      for (const [k, s] of [[i, -1], [i + w, 1]] as const) { pos.setXYZ(k, x, 0, s * half); c.toArray(shade.array, k * 3); }
    });
    pos.needsUpdate = shade.needsUpdate = true;
  };
  return { g, set };
}
/** 胎面正中的一圈色带：从后面看，它就是车轮所在的平面 */
const stripe = once(() => lathe([[-0.007, TYRE_R], [-0.007, TYRE_R + 0.0012], [0.007, TYRE_R + 0.0012], [0.007, TYRE_R]], 96).rotateZ(-Math.PI / 2));
const line = once(() => new THREE.BoxGeometry(1, 1, 1));

export function tyreView(spec: TyreSpec): PartView<"tyre"> {
  function Tyre({ color }: { color: string }) {
    const m = M();
    return (
      <group position={[0, TYRE_R, 0]}>
        <mesh geometry={tyreShape.tire()} material={m.rubber} castShadow receiveShadow />
        {[tyreShape.mark(), stripe()].map((g, i) => <mesh key={i} geometry={g}><meshBasicMaterial color={color} /></mesh>)}
        <mesh geometry={tyreShape.rim()} material={m.steel} castShadow />
        <mesh geometry={tyreShape.lug()} material={m.zinc} />
      </group>
    );
  }
  /** 外倾角：从车后面看弯道外侧（右侧）的车轮，左边是弯里 */
  function Lean({ color, read }: RigProps<"tyre">) {
    const m = M(), even = useMemo(() => bestLean(tyreModel(spec), spec.fz0 * OUTER).at, []);
    const print = useMemo(() => buildPrint(spec, spec.fz0 * OUTER, color), [color]);
    useEffect(() => () => print.g.dispose(), [print]);
    const g = useRef<THREE.Group>(null);
    useFrame(() => {
      const lean = read().x, shown = lean * LEAN_SCALE;
      print.set(lean - even);
      // 斜过来后胎肩先着地，整个轮子抬高，正好还是压进台面一点
      g.current?.position.setY(TOP + TREAD * Math.sin(Math.abs(shown)) - 0.012);
      if (g.current) g.current.rotation.z = shown;
    });
    return (
      <>
        <group ref={g}>
          <Tyre color={color} />
          <mesh geometry={line()} position={[0, TYRE_R * 2 + 0.07, 0]} scale={[0.008, 0.14, 0.008]}><meshBasicMaterial color={color} /></mesh>
        </group>
        {/* 竖直的参考线 */}
        <mesh geometry={line()} position={[0, TOP + TYRE_R * 2 + 0.09, -0.01]} scale={[0.004, 0.18, 0.004]} material={m.steel} />
        <Label text={() => `车轮斜 ${(read().x / DEG).toFixed(1)}°`} at={[0, TOP + TYRE_R * 2 + 0.24, 0]} />
        <mesh geometry={print.g} position={[0, TOP + 0.002, PRINT_Z]}><meshBasicMaterial vertexColors side={THREE.DoubleSide} /></mesh>
        <Label text={() => "接地面"} at={[0, TOP, PRINT_Z + 0.15]} height={0.045} color={C.dim} />
        <group position={[-0.22, TOP + 0.03, 0.18]} rotation={[0, 0, Math.PI / 2]}>
          <ForceArrow color={color} length={() => read().force * 0.14} tip={() => ZERO} />
        </group>
      </>
    );
  }
  /** 束角：同一个车轮，台面上的直线是车前进的方向 */
  function Toe({ color, read }: RigProps<"tyre">) {
    const g = useRef<THREE.Group>(null), tip = useMemo(() => new THREE.Vector3(), []);
    useFrame(() => { if (g.current) g.current.rotation.y = read().x * SLIP_SCALE; });
    return (
      <>
        <mesh geometry={line()} position={[0, TOP, 0.08]} scale={[0.007, 0.004, 1.02]}><meshBasicMaterial color={C.dim} /></mesh>
        <group ref={g} position={[0, TOP, 0]}>
          <group position={[0, -0.01, 0]}><Tyre color={color} /></group>
          <mesh geometry={line()} position={[0, 0.003, 0.08]} scale={[0.01, 0.004, 0.98]}><meshBasicMaterial color={color} /></mesh>
        </group>
        <Label text={() => `斜着滚 ${(Math.abs(read().x) / DEG).toFixed(2)}°`} at={[0, TOP + TYRE_R * 2 + 0.1, 0]} />
        <group rotation={[0, 0, Math.PI / 2]}>
          <ForceArrow color={color} length={() => read().force / 14000}
            tip={() => { const f = read().force; return tip.set(TOP + 0.03, Math.sign(f) * (0.2 + Math.abs(f) / 14000), 0.2); }} />
        </group>
      </>
    );
  }
  function Rig(p: RigProps<"tyre">) {
    const m = M();
    return (
      // 从车后面看，所以把台架转过来：台架的 −z 是车头
      <group rotation={[0, Math.PI, 0]}>
        <mesh geometry={table()} material={m.painted} castShadow receiveShadow />
        {p.item === "toe" ? <Toe {...p} /> : <Lean {...p} />}
      </group>
    );
  }
  return {
    // 放大倍数由台架自己定，写在标签和表格里
    Rig, magnified: false,
    camera: { from: [0, 1.55, -3], at: [0, 0.34, -0.06] },
    place: { a: [0.36, 0, 0], b: [-0.36, 0, 0] },
    tag: { a: [0, 0, -0.72], b: [0, 0, -0.72] },
  };
}
