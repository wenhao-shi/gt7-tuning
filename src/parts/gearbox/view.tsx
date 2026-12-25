import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { box, lathe, merge, once, rod } from "../kit/geometry.ts";
import { clear, glow, M } from "../kit/materials.ts";
import { C } from "../kit/palette.ts";
import type { PartView, RigProps } from "../view.ts";
import { gearing, type GearboxSpec } from "./law.ts";
import { CRANK_Y, gearboxShape } from "./shape.ts";

/** 画面上的转动放慢几倍：发动机每秒转一百多圈，照实画只会看到一团 */
const SLOW = 100;
/** 输入轴、输出轴离箱体中线多高，两轴相距 GAP */
const IN = 0.04, OUT = -0.032, GAP = IN - OUT;
/** 六对齿轮沿轴的位置（车头方向为负）、齿宽 */
const FIRST = -0.115, PITCH = 0.053, WIDE = 0.02;
/** 后轮离箱体多远、画面上的半径 */
const WHEEL_Z = 0.5, WHEEL_R = 0.115;
/** 台上那对放大的齿轮：正对镜头，两个齿轮谁大谁小一眼看得出。放大几倍、中心在哪里 */
const BIG = 2, BIG_AT = [0.02, 0.455, 0.52] as const;
/** 1 N 画多长 m */
const PER_N = 1 / 62000;

/** 放大哪一挡：改得最多的那一挡，两套台架选出来的总是同一挡。都没改就看正挂着的 */
function shownGear(ratios: readonly number[], other: readonly number[] | undefined, now: number): number {
  let at = now, most = 1e-6;
  ratios.forEach((r, i) => { const d = Math.abs(Math.log(r / (other?.[i] ?? r))); if (d > most) { most = d; at = i; } });
  return at;
}

/** 齿轮，轴向 z。两个相配的齿轮半径之比就是齿比 */
function gear(r: number): THREE.BufferGeometry {
  const n = Math.max(9, Math.round(r / 0.0016)), s = new THREE.Shape(), tooth = 0.0019;
  for (let i = 0; i < n; i++) for (const [k, d] of [[0, -tooth], [0.3, -tooth], [0.42, tooth * 0.8], [0.88, tooth * 0.8]] as const) {
    const a = ((i + k) / n) * Math.PI * 2, x = Math.cos(a) * (r + d), y = Math.sin(a) * (r + d);
    if (i || k) s.lineTo(x, y); else s.moveTo(x, y);
  }
  s.holes.push(new THREE.Path().absarc(0, 0, 0.0085, 0, Math.PI * 2, true));
  if (r > 0.03) for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, m = (r + 0.011) / 2; s.holes.push(new THREE.Path().absarc(Math.cos(a) * m, Math.sin(a) * m, (r - 0.016) * 0.26, 0, Math.PI * 2, true)); }
  return new THREE.ExtrudeGeometry(s, { depth: WIDE, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -WIDE / 2);
}
const stand = once(() => merge([
  box([0, 0.012, 0.12], [0.3, 0.024, 1.02], 0.008), rod([0, 0.02, 0.13], [0, 0.2, 0.13], 0.026),
  box([0, 0.1, -0.297], [0.12, 0.17, 0.02], 0.005), box([-0.075, 0.13, WHEEL_Z], [0.016, 0.24, 0.05], 0.005),
]));
const wheel = once(() => lathe([[-0.05, 0.05], [-0.05, WHEEL_R - 0.012], [-0.04, WHEEL_R], [0.04, WHEEL_R], [0.05, WHEEL_R - 0.012], [0.05, 0.05], [-0.05, 0.05]], 64).rotateZ(-Math.PI / 2));
const spokes = once(() => merge([rod([-0.055, 0, 0], [0.056, 0, 0], 0.018), ...Array.from({ length: 5 }, (_, i) => box([0.03, 0.032, 0], [0.014, 0.056, 0.014], 0.003).rotateX((i / 5) * Math.PI * 2))]));
/** 轴端的白线，用来看转得快慢 */
const mark = once(() => box([0, 0, 0], [0.0035, 0.026, 0.002], 0.0006));

export function gearboxView(spec: GearboxSpec): PartView<"gearbox"> {
  function Rig({ setting, other, color, force = color, read }: RigProps<"gearbox">) {
    const m = M(), mat = useMemo(() => glow(color), [color]), key = setting.ratios.join();
    useEffect(() => () => mat.dispose(), [mat]);
    const law = useMemo(() => gearing(spec, setting), [setting]);
    const pairs = useMemo(() => key.split(",").map(Number).map((ratio) => { const r = GAP / (1 + ratio); return { ratio, a: gear(r), b: gear(GAP - r) }; }), [key]);
    useEffect(() => () => pairs.forEach((p) => { p.a.dispose(); p.b.dispose(); }), [pairs]);
    const input = useRef<THREE.Group>(null), output = useRef<THREE.Group>(null), tyre = useRef<THREE.Group>(null), free = useRef<(THREE.Mesh | null)[]>([]), teeth = useRef<(THREE.Mesh | null)[]>([]), bigIn = useRef<THREE.Mesh>(null), bigOut = useRef<THREE.Mesh>(null), turn = useRef(0), roll = useRef(0), tip = useMemo(() => new THREE.Vector3(), []);
    useFrame((_, dt) => {
      const { x } = read(), { gear: n, rpm } = law.gearAt(x), step = Math.min(dt, 0.05) / SLOW;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { turn.current += (rpm / 60) * Math.PI * 2 * step; roll.current += (x / spec.wheelRadius) * step; }
      input.current?.rotation.set(0, 0, turn.current);
      output.current?.rotation.set(0, 0, -turn.current / setting.ratios[n - 1]);
      const k = shownGear(setting.ratios, other?.ratios, n - 1), one = bigIn.current, two = bigOut.current;
      if (one && two) { one.geometry = pairs[k].a; two.geometry = pairs[k].b; one.rotation.z = turn.current; two.rotation.z = -turn.current / pairs[k].ratio; }
      tyre.current?.rotation.set(-roll.current * 4, 0, 0);
      pairs.forEach(({ ratio }, i) => {
        const on = i === n - 1 ? mat : m.steel, a = teeth.current[i], b = free.current[i];
        if (a) a.material = on;
        // 没挂上的齿轮也跟着输入轴转，只是在输出轴上空转
        if (b) { b.material = on; b.rotation.z = -turn.current / ratio; }
      });
    });
    const len = () => Math.min(Math.max(read().force, 0) * PER_N, 0.42);
    return (
      <>
        <mesh geometry={stand()} material={m.painted} />
        <mesh geometry={gearboxShape.case()} material={clear()} renderOrder={2} /><mesh geometry={gearboxShape.rubber()} material={m.rubber} />
        <group position={[0, CRANK_Y + IN, 0]} ref={input}>
          <mesh geometry={inShaft()} material={m.forged} /><mesh geometry={mark()} position={[0, 0, -0.327]}><meshBasicMaterial color={C.text} /></mesh>
          {pairs.map((p, i) => <mesh key={i} ref={(o) => { teeth.current[i] = o; }} geometry={p.a} material={m.steel} position={[0, 0, FIRST + i * PITCH]} />)}
        </group>
        <group position={[0, CRANK_Y + OUT, 0]}>
          <group ref={output}><mesh geometry={outShaft()} material={m.forged} /></group>
          {pairs.map((p, i) => <mesh key={i} ref={(o) => { free.current[i] = o; }} geometry={p.b} material={m.steel} position={[0, 0, FIRST + i * PITCH]} />)}
        </group>
        <group position={[0, WHEEL_R + 0.026, WHEEL_Z]} ref={tyre}><mesh geometry={wheel()} material={m.painted} /><mesh geometry={spokes()} material={m.forged} /></group>
        <group position={BIG_AT} rotation={[0, Math.PI / 2, 0]} scale={BIG}>
          <mesh ref={bigIn} geometry={pairs[0].a} material={m.mark} position={[0, IN, 0]} /><mesh ref={bigOut} geometry={pairs[0].b} material={mat} position={[0, OUT, 0]} />
        </group>
        {/* 推力：后轮把车往前推，箭头朝车头 */}
        <group position={[0.12, 0.05, WHEEL_Z]} rotation={[-Math.PI / 2, 0, 0]}><ForceArrow color={force} length={len} tip={() => tip.set(0, len() + 0.045, 0)} /></group>
      </>
    );
  }
  return {
    Rig, magnified: false,
    camera: { from: [2.2, 1.2, 0.35], at: [0, 0.5, 0.1] },
    place: { a: [-0.1, 0.58, 0], b: [0.1, 0, 0] },
    beside: { a: [0, 0, 0.56], b: [0, 0, -0.56] }, flat: 1.6,
    tag: { a: [0, 0.57, 0.31], b: [0, 0.57, 0.31] },
    labels({ setting, other }) {
      const law = gearing(spec, setting);
      return [{ text: ({ x }) => { const k = shownGear(setting.ratios, other?.ratios, law.gearAt(x).gear - 1); return `${k + 1} 挡 ${setting.ratios[k].toFixed(2)}`; }, at: [0, 0.57, 0] }];
    },
    caveat: `后轮上方是放大的一对齿轮：上面的接发动机，下面发亮的接后轮。亮的越大，推得越狠。齿轮转动放慢 ${SLOW} 倍`,
  };
}
const inShaft = once(() => rod([0, 0, -0.325], [0, 0, 0.17], 0.0085));
const outShaft = once(() => rod([0, 0, -0.14], [0, 0, 0.4], 0.0085));
