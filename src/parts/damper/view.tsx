import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Axle } from "../../engine/index.ts";
import { ForceArrow } from "../kit/force.tsx";
import { box, merge, once, rod } from "../kit/geometry.ts";
import { clear, glow, M } from "../kit/materials.ts";
import type { PartView, RigProps } from "../view.ts";
import { SLOW } from "./part.ts";
import { damperShape, type DamperSeats } from "./shape.ts";

/** 台面到下销的高度 m */
const LOW = 0.07;
/** 两侧导柱离中线多远，以及横梁移动的上下限 m */
const POST = 0.078, REACH = 0.055;
/** 1 N 画多长 m，箭头最长多少 */
const PER_N = 1 / 26000, LONGEST = 0.2;

/** 台架：底座、夹住下销的两块耳板、两根导柱 */
const stand = (len: number) => once(() => merge([
  box([0, 0.012, 0], [0.2, 0.024, 0.13], 0.006),
  ...[-1, 1].flatMap((s) => [
    box([0, 0.055, s * 0.043], [0.05, 0.07, 0.008], 0.003),
    rod([s * POST, 0.02, 0], [s * POST, LOW + len + 0.08, 0], 0.006),
  ]),
]));
/** 横梁：抓住活塞杆的上端，沿导柱上下 */
const head = once(() => merge([
  box([0, 0.014, 0], [2 * POST + 0.036, 0.026, 0.05], 0.006),
  ...[-1, 1].map((s) => rod([s * POST, -0.012, 0], [s * POST, 0.04, 0], 0.012)),
]));

/* 油怎么过活塞：压缩走外圈的孔，回弹走里圈的孔 */
const OUTER = 0.0158, INNER = 0.0118, BORE = 0.0205, THICK = 0.012, DROPS = 84;
/** 阻尼越大孔越小。只表示“大还是小”，不是按尺寸算的 */
const holeOf = (percent: number) => 0.0026 * Math.sqrt(45 / percent);
function piston(bump: number, rebound: number) {
  const disc = new THREE.Shape().absarc(0, 0, BORE, 0, Math.PI * 2, false);
  const holes = (at: number, r: number, from: number) => { for (let i = 0; i < 4; i++) { const a = from + (i * Math.PI) / 2; disc.holes.push(new THREE.Path().absarc(Math.cos(a) * at, Math.sin(a) * at, r, 0, Math.PI * 2, true)); } };
  holes(OUTER, Math.min(holeOf(bump), 0.0042), 0); holes(INNER, Math.min(holeOf(rebound), 0.0042), Math.PI / 4);
  return new THREE.ExtrudeGeometry(disc, { depth: THICK, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(0, -THICK / 2, 0);
}
const drop = once(() => new THREE.SphereGeometry(0.0023, 8, 6));

export function damperView(seats: DamperSeats, length: Record<Axle, number>): PartView<"damper"> {
  const shape = damperShape(seats), base = { f: stand(length.f), r: stand(length.r) };
  /** 筒里装油的那一段，从下销量起 */
  const oil = { f: [0.045, seats.perch.f + 0.082], r: [0.17, seats.perch.r + 0.132] } as const;
  /** 杆的下端，从塔顶量起，也就是活塞的位置 */
  const foot = { f: -0.4, r: -0.33 };

  function Rig({ axle, setting, color, read }: RigProps<"damper">) {
    const m = M(), mat = useMemo(() => glow(color), [color]), plate = useMemo(() => piston(setting.bump, setting.rebound), [setting.bump, setting.rebound]);
    useEffect(() => () => mat.dispose(), [mat]);
    useEffect(() => () => plate.dispose(), [plate]);
    const moving = useRef<THREE.Group>(null), drops = useRef<THREE.InstancedMesh>(null), tip = useMemo(() => new THREE.Vector3(), []);
    const tmp = useMemo(() => new THREE.Matrix4(), []), len = length[axle], [lo, hi] = oil[axle];
    const seeds = useMemo(() => Array.from({ length: DROPS }, (_, i) => {
      const lane = (i % 4) * (Math.PI / 2);
      return { y: lo + ((i * 0.618034) % 1) * (hi - lo), r: 0.006 + 0.013 * ((i * 0.7548) % 1), lane };
    }), [lo, hi]);
    const top = () => LOW + len - THREE.MathUtils.clamp(read().place ?? 0, -REACH, REACH);
    const last = useRef(1);
    useFrame(() => {
      const y = top();
      moving.current?.position.setY(y);
      const p = y - LOW + foot[axle], x = read().x;
      if (x) last.current = Math.sign(x);
      // 油几乎不动，是活塞从油里穿过去：靠近活塞的油滴挤进此刻打开的那一圈孔
      seeds.forEach((s, i) => {
        const near = Math.exp(-(((s.y - p) / 0.013) ** 2)), into = last.current > 0 ? OUTER : INNER, a = s.lane + (last.current > 0 ? 0 : Math.PI / 4);
        const r = s.r + (into - s.r) * near;
        drops.current?.setMatrixAt(i, tmp.makeTranslation(Math.cos(a) * r, LOW + s.y, Math.sin(a) * r));
      });
      if (drops.current) drops.current.instanceMatrix.needsUpdate = true;
    });
    return (
      <>
        <mesh geometry={base[axle]()} material={m.painted} />
        <group position={[0, LOW, 0]}>
          <mesh geometry={shape.body[axle]()} material={clear()} renderOrder={2} />
          <mesh geometry={shape.pin[axle]()} material={m.zinc} />
          {axle === "f" ? <mesh geometry={shape.bush()} material={m.rubber} /> : <mesh geometry={shape.fork()} material={m.forged} />}
        </group>
        <instancedMesh ref={drops} args={[drop(), undefined, DROPS]} frustumCulled={false}><meshBasicMaterial color="#C9D3E6" /></instancedMesh>
        <group ref={moving}>
          <mesh geometry={shape.rod[axle]()} material={mat} />
          <mesh position={[0, foot[axle], 0]} geometry={plate} material={mat} />
          <mesh geometry={shape.stop()} material={m.rubber} />
          <mesh geometry={shape.nut()} material={m.zinc} />
          <mesh geometry={head()} material={m.forged} />
        </group>
        {/* 看不见：给最长的箭头留出位置，取景时会算进去 */}
        <mesh position={[0, LOW + len + 0.24, 0]} visible={false}><boxGeometry args={[0.01, 0.01, 0.01]} /></mesh>
        {/* 压缩时往下压，回弹时往上拉。都从横梁的外侧施力 */}
        <ForceArrow color={color} length={() => -THREE.MathUtils.clamp(read().force * PER_N, 0, LONGEST)} tip={() => tip.set(0, top() + 0.034, 0)} />
        <Pull color={color} read={read} top={top} />
      </>
    );
  }
  return {
    Rig, magnified: false,
    camera: { from: [0.35, 0.72, 1.75], at: [0, 0.42, 0] },
    place: { a: [-0.13, 0, 0], b: [0.13, 0, 0] },
    tag: { a: [0, -0.06, 0.08], b: [0, -0.06, 0.08] },
    caveat: `手动加载时动作放慢 ${SLOW} 倍。活塞上的孔只表示谁大谁小，不是真实尺寸`,
  };
}

/** 往上拉的箭头：尾巴在横梁上，尖端朝上 */
function Pull({ color, read, top }: Pick<RigProps<"damper">, "color" | "read"> & { top: () => number }) {
  const at = useMemo(() => new THREE.Vector3(), []), len = () => THREE.MathUtils.clamp(-read().force * PER_N, 0, LONGEST);
  return <ForceArrow color={color} length={len} tip={() => at.set(0, top() + 0.034 + 0.045 + len(), 0)} />;
}
