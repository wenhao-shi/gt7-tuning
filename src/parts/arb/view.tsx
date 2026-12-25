import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Axle } from "../../engine/index.ts";
import { ForceArrow } from "../kit/force.tsx";
import { bolt, box, merge, once, rod } from "../kit/geometry.ts";
import { glow as neon, M } from "../kit/materials.ts";
import type { PartView, RigProps } from "../view.ts";
import type { ArbSpec } from "./law.ts";
import { barShape } from "./shape.ts";

/**
 * 防倾杆本体：扭力管、夹头、刀片。原点在杆轴中点。
 * angles 每帧返回左右两端的总转角；整车和单件试验台用的是同一个组件。
 */
export function Bar({ spec, step, color, angles, ghost = false, glow = false }: {
  spec: ArbSpec; step: number; color: string; angles: () => [number, number]; ghost?: boolean; /** 正在讲它 */ glow?: boolean;
}) {
  const bar = barShape(spec);
  const tube = useMemo(() => bar.buildTube(color), [bar, color]);
  const blades = useMemo(() => [bar.buildBlade(step), bar.buildBlade(step)], [bar, step]);
  const mat = useMemo(() => {
    // 管身的颜色在顶点上：白线要保持白色，所以管身只给一点底光
    if (glow) return { tube: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, emissive: color, emissiveIntensity: 0.45, envMapIntensity: 0.8 }), blade: neon(color) };
    // 哑光漆：高光太强会和白线混淆
    const base = { roughness: 0.72, metalness: 0, envMapIntensity: 0.55, transparent: ghost, opacity: ghost ? 0.5 : 1 };
    return { tube: new THREE.MeshStandardMaterial({ ...base, vertexColors: true }), blade: new THREE.MeshStandardMaterial({ ...base, color }) };
  }, [color, ghost, glow]);
  useEffect(() => () => tube.g.dispose(), [tube]);
  useEffect(() => () => blades.forEach((b) => b.g.dispose()), [blades]);
  useEffect(() => () => { mat.tube.dispose(); mat.blade.dispose(); }, [mat]);
  const roots = useRef<(THREE.Group | null)[]>([]), tips = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    const parts = angles().map((a) => bar.split(step, a));
    tube.twist(parts[0].root, parts[1].root);
    parts.forEach((p, i) => {
      blades[i].bend(p.bend);
      if (roots.current[i]) roots.current[i]!.rotation.x = p.root;
      const t = tips.current[i];
      if (t) bar.tipMatrix(p.bend, t.matrix);
    });
  });
  const m = M(), shade = !ghost;
  return (
    <>
      <mesh geometry={tube.g} material={mat.tube} castShadow={shade} receiveShadow={shade} />
      {[-1, 1].map((s, i) => (
        <group key={s} scale={[s, 1, 1]}>
          <group ref={(o) => { roots.current[i] = o; }} position={[spec.length / 2, 0, 0]}>
            <mesh geometry={blades[i].g} material={mat.blade} castShadow={shade} receiveShadow={shade} />
            {!ghost && <mesh geometry={bar.hub()} material={m.forged} castShadow receiveShadow />}
            <group ref={(o) => { tips.current[i] = o; }} matrixAutoUpdate={false}>
              {!ghost && <mesh geometry={bar.eye()} material={m.forged} castShadow />}
            </group>
          </group>
        </group>
      ))}
      {!ghost && bar.mounts.map((p) => (
        <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} castShadow receiveShadow />
      ))}
    </>
  );
}

/** 台面到杆轴的高度 */
const RIG_Y = 0.37;

/** 台架：底板和两个支座，托住防倾杆的卡箍 */
const stand = (mount: number) => once(() => merge([
  box([0, 0.015, 0], [1.02, 0.03, 0.2], 0.008),
  ...[-1, 1].flatMap((s) => [
    box([s * mount, 0.175, 0], [0.05, 0.302, 0.07], 0.008), box([s * mount, 0.318, 0], [0.07, 0.016, 0.158], 0.004),
    rod([s * mount, 0.05, 0.085], [s * mount, 0.26, 0.03], 0.011), rod([s * mount, 0.05, -0.085], [s * mount, 0.26, -0.03], 0.011),
    ...[-1, 1].map((k) => bolt([s * 0.46, 0.03, k * 0.07], [0, 1, 0], 0.009)),
  ]),
]));

export function arbView(spec: Record<Axle, ArbSpec>): PartView<"arb"> {
  const base = stand(spec.f.mount);
  function Rig({ axle, setting, color, read, magnify }: RigProps<"arb">) {
    const s = spec[axle], m = M();
    /** 端头转角按画面倍数放大，限制在不翻转的范围内 */
    const angle = () => Math.asin(THREE.MathUtils.clamp((read().x * magnify) / s.arm, -0.8, 0.8));
    const tips = useMemo(() => [new THREE.Vector3(), new THREE.Vector3()], []);
    const tip = (i: number) => () => {
      const a = angle() * (i ? 1 : -1);
      return tips[i].set((i ? 1 : -1) * (s.length / 2), RIG_Y + s.arm * Math.sin(a) + (a > 0 ? -0.018 : 0.018), -s.arm * Math.cos(a));
    };
    return (
      <>
        <mesh geometry={base()} material={m.painted} castShadow receiveShadow />
        <group position={[0, RIG_Y, 0]}>
          <Bar glow spec={s} step={setting} color={color} angles={() => { const a = angle(); return [-a, a]; }} />
        </group>
        {[0, 1].map((i) => <ForceArrow key={i} color={color} tip={tip(i)} length={() => ((i ? 1 : -1) * read().force) / 9000} />)}
      </>
    );
  }
  return {
    Rig, magnified: true,
    camera: { from: [1.15, 1.05, -1.95], at: [0, 0.3, 0.02] },
    place: { a: [0, 0, 0.34], b: [0, 0, -0.26] },
    tag: { a: [0, RIG_Y + 0.13, 0], b: [0, -0.06, -0.14] },
  };
}
