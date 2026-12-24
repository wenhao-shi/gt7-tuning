import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { benchPoint, FREE_LENGTH, itemRate, rateOf, stepOf } from "../bench.ts";
import { SPRING } from "../components/spring.ts";
import { BAR } from "../physics/linkage.ts";
import { EXAGGERATION, useLab } from "../store.ts";
import { Bar } from "./anti-roll-bar.tsx";
import { bolt, box, lathe, merge, once, rod } from "./geometry.ts";
import { M } from "./materials.ts";
import { C } from "./palette.ts";
import { buildSpring } from "./spring-geometry.ts";

type Which = "a" | "b";
const NAME = { a: "原始", b: "改后" };

/** 跟着零件走的读数，直接写 DOM */
function Tag({ which, at, title, detail, className = "" }: { which: Which; at: [number, number, number]; title: string; detail?: string; className?: string }) {
  const out = useRef<HTMLSpanElement>(null);
  useFrame(() => {
    const p = benchPoint(which);
    if (out.current) out.current.textContent = `${Math.abs(p.x * 1000).toFixed(1)} mm　${(Math.abs(p.force) / 1000).toFixed(2)} kN`;
  });
  return (
    <Html position={at} center zIndexRange={[5, 0]} style={{ pointerEvents: "none", whiteSpace: "nowrap" }}>
      <div className={`rounded border-l-2 bg-ink/85 px-2.5 py-1.5 text-xs ${className}`} style={{ borderColor: C[which] }}>
        <p className="font-semibold">{NAME[which]} {title}{detail && <span className="max-sm:hidden">　{detail}</span>}</p>
        <p className="font-num mt-0.5"><span ref={out} /></p>
      </div>
    </Html>
  );
}

/** 力的箭头：长度与力成正比，尖端落在受力点 */
function Force({ which, value, color, tip }: { which: Which; value: (f: number) => number; color: string; tip: () => THREE.Vector3 }) {
  const g = useRef<THREE.Group>(null), shaft = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const v = value(benchPoint(which).force), len = Math.abs(v);
    if (!g.current || !shaft.current) return;
    g.current.visible = len > 0.012;
    g.current.position.copy(tip());
    // 组的 -y 方向是箭头来处
    g.current.rotation.x = v > 0 ? 0 : Math.PI;
    shaft.current.scale.y = Math.max(len, 0.001);
    shaft.current.position.y = -0.045 - len / 2;
  });
  return (
    <group ref={g}>
      <mesh position={[0, -0.024, 0]}><coneGeometry args={[0.02, 0.045, 24]} /><meshBasicMaterial color={color} /></mesh>
      <mesh ref={shaft}><cylinderGeometry args={[0.0085, 0.0085, 1, 16]} /><meshBasicMaterial color={color} /></mesh>
    </group>
  );
}

/** 台架：底板和两个支座，托住防倾杆的卡箍 */
const arbStand = once(() => merge([
  box([0, 0.015, 0], [1.02, 0.03, 0.2], 0.008),
  ...[-1, 1].flatMap((s) => [
    box([s * BAR.mount, 0.175, 0], [0.05, 0.302, 0.07], 0.008), box([s * BAR.mount, 0.318, 0], [0.07, 0.016, 0.158], 0.004),
    rod([s * BAR.mount, 0.05, 0.085], [s * BAR.mount, 0.26, 0.03], 0.011), rod([s * BAR.mount, 0.05, -0.085], [s * BAR.mount, 0.26, -0.03], 0.011),
    ...[-1, 1].map((k) => bolt([s * 0.46, 0.03, k * 0.07], [0, 1, 0], 0.009)),
  ]),
]));

function ArbRig({ which, z }: { which: Which; z: number }) {
  const s = useLab((l) => l[which]), axle = useLab((l) => l.bench.axle);
  const m = M(), step = stepOf(s, axle);
  /** 端头转角按画面倍数放大，限制在不翻转的范围内 */
  const angle = () => Math.asin(THREE.MathUtils.clamp((benchPoint(which).x * EXAGGERATION) / BAR.arm, -0.8, 0.8));
  const tips = useMemo(() => [new THREE.Vector3(), new THREE.Vector3()], []);
  const tip = (i: number) => () => {
    const a = angle() * (i ? 1 : -1);
    return tips[i].set((i ? 1 : -1) * BAR.reach, BAR.y + BAR.arm * Math.sin(a) + (a > 0 ? -0.018 : 0.018), -BAR.arm * Math.cos(a));
  };
  return (
    <group position={[0, 0, z]}>
      <mesh geometry={arbStand()} material={m.painted} castShadow receiveShadow />
      <group position={[0, BAR.y, 0]}>
        <Bar axle={axle} step={step} color={C[which]} angles={() => { const a = angle(); return [-a, a]; }} />
      </group>
      {[0, 1].map((i) => <Force key={i} which={which} color={C[which]} tip={tip(i)} value={(f) => (i ? f : -f) / 9000} />)}
      <Tag which={which} at={which === "a" ? [0, BAR.y + 0.13, 0] : [0, -0.06, -0.14]} title={`D${step}　${(itemRate("arb", s, axle) / 1000).toFixed(0)} N/mm`} />
    </group>
  );
}

/** 弹簧压缩台：底座、导杆、可下压的上压板 */
const springStand = once(() => merge([
  lathe([[0, 0.0001], [0, 0.1], [0.004, 0.104], [0.022, 0.104], [0.026, 0.1], [0.026, 0.055], [0.032, 0.054], [0.032, 0.0001]], 56),
  lathe([[0.03, 0.0001], [0.03, 0.0285], [0.046, 0.027], [0.048, 0.0001]], 40), rod([0, 0.03, 0], [0, 0.46, 0], 0.012, 0.012, 28),
]));
const springPlate = once(() => merge([
  lathe([[0, 0.0135], [0, 0.056], [0.004, 0.06], [0.014, 0.06], [0.018, 0.056], [0.018, 0.03], [0.04, 0.026], [0.04, 0.0135], [0, 0.0135]], 48),
  lathe([[-0.014, 0.0135], [-0.014, 0.027], [0.001, 0.0285], [0.001, 0.0135]], 40),
]));
const SEAT = 0.032;

function SpringRig({ which, x }: { which: Which; x: number }) {
  const s = useLab((l) => l[which]), axle = useLab((l) => l.bench.axle), k = rateOf(s, axle);
  const spring = useMemo(() => buildSpring(k), [k]);
  useEffect(() => () => spring.g.dispose(), [spring]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: C[which], roughness: 0.42, metalness: 0.15 }), [which]);
  useEffect(() => () => mat.dispose(), [mat]);
  const plate = useRef<THREE.Mesh>(null), at = useMemo(() => new THREE.Vector3(), []);
  const length = () => Math.max(FREE_LENGTH - benchPoint(which).x, SPRING.turns * spring.wire);
  useFrame(() => {
    const len = length();
    spring.set(len);
    plate.current?.position.setY(SEAT + len);
  });
  const m = M();
  return (
    <group position={[x, 0, 0]}>
      <mesh geometry={springStand()} material={m.painted} castShadow receiveShadow />
      <mesh position={[0, SEAT, 0]} geometry={spring.g} material={mat} castShadow receiveShadow />
      <mesh ref={plate} geometry={springPlate()} material={m.forged} castShadow receiveShadow />
      {/* 自由长度的参考线，看压缩了多少 */}
      <mesh position={[0, SEAT + FREE_LENGTH, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.078, 0.0012, 8, 64]} /><meshBasicMaterial color={C.steel} />
      </mesh>
      <Force which={which} color={C[which]} value={(f) => -f / 80000} tip={() => at.set(0.075, SEAT + length() + 0.02, 0)} />
      <Force which={which} color={C[which]} value={(f) => -f / 80000} tip={() => at.set(-0.075, SEAT + length() + 0.02, 0)} />
      <Tag which={which} at={[0, -0.045, 0.12]} title={`${(k / 1000).toFixed(0)} N/mm`} detail={`钢丝 ${(spring.wire * 1000).toFixed(1)} mm`}
        className={which === "a" ? "max-sm:-translate-x-6" : "max-sm:translate-x-6"} />
    </group>
  );
}

/** 单件试验台：同一个零件的原始与改后并排受力 */
export function Bench() {
  const item = useLab((s) => s.item);
  return item === "arb"
    ? <><ArbRig which="a" z={0.34} /><ArbRig which="b" z={-0.26} /></>
    : <><SpringRig which="a" x={-0.2} /><SpringRig which="b" x={0.2} /></>;
}
