import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { bolt, box, lathe, merge, once, rod } from "../kit/geometry.ts";
import { Label } from "../kit/label.tsx";
import { M } from "../kit/materials.ts";
import type { PartView, RigProps } from "../view.ts";
import type { EngineSpec } from "./law.ts";
import { chokedFrom } from "./part.ts";
import { CRANK, engineShape, INTAKE, restrictorPlate } from "./shape.ts";

/*
 * 发动机测功台：曲轴带着测功机的转子转，测功机的壳体被扭着走，一根臂顶住它。
 * 顶住要多大的力，就是扭矩；扭矩乘转速就是功率。
 */
const BRAKE_Z = 0.46, ARM = 0.27;
/** 箭头长度：每 N·m 多少 m */
const PER_NM = 1 / 2600;
/** 转得太快看不清，画面里的转速是真实的几分之一 */
const SLOW = 1 / 60;
/** 台前那块限制器放大几倍 */
const PLATE = 2.4;

const stand = once(() => merge([
  box([0, 0.0175, 0.12], [0.66, 0.035, 1.06], 0.01),
  ...[-1, 1].flatMap((s) => [box([s * 0.225, 0.13, 0], [0.05, 0.2, 0.08], 0.008), ...[-0.34, 0.58].map((z) => bolt([s * 0.29, 0.035, z], [0, 1, 0], 0.01))]),
  box([0, 0.12, BRAKE_Z], [0.16, 0.2, 0.12], 0.012), box([0, 0.055, -0.37], [0.07, 0.05, 0.024], 0.004),
]));
/** 测功机壳体和臂。臂指向 −x，也就是镜头这一侧 */
const dyno = once(() => merge([
  lathe([[-0.075, 0.05], [-0.075, 0.12], [-0.068, 0.128], [0.068, 0.128], [0.075, 0.12], [0.075, 0.0001]], 56).rotateX(Math.PI / 2).translate(0, CRANK, BRAKE_Z),
  ...Array.from({ length: 16 }, (_, i) => box([0, 0.129, 0], [0.008, 0.012, 0.12], 0.002).rotateZ((i / 16) * Math.PI * 2).translate(0, CRANK, BRAKE_Z)),
  box([-ARM / 2 - 0.04, CRANK, BRAKE_Z], [ARM - 0.05, 0.034, 0.03], 0.006), rod([-ARM, CRANK, BRAKE_Z - 0.02], [-ARM, CRANK, BRAKE_Z + 0.02], 0.02, 0.02, 28),
]));
const shaft = once(() => merge([
  rod([0, 0, 0.22], [0, 0, BRAKE_Z - 0.06], 0.024, 0.024, 28), rod([0, 0, 0.28], [0, 0, 0.3], 0.06, 0.06, 40),
  ...Array.from({ length: 6 }, (_, i) => bolt([Math.cos((i / 3) * Math.PI) * 0.044, Math.sin((i / 3) * Math.PI) * 0.044, 0.28], [0, 0, -1], 0.006)),
]));

export function engineView(spec: EngineSpec): PartView<"engine"> {
  function Rig({ setting: { output, restrictor }, color, read }: RigProps<"engine">) {
    const choked = useMemo(() => chokedFrom(spec, { output, restrictor }) ?? Infinity, [output, restrictor]);
    const m = M(), spin = useRef<THREE.Group>(null), tip = useMemo(() => new THREE.Vector3(-ARM, CRANK - 0.02, BRAKE_Z), []);
    const paint = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), [color]);
    useEffect(() => () => paint.dispose(), [paint]);
    const plate = useMemo(() => restrictorPlate(restrictor), [restrictor]);
    useEffect(() => () => plate.dispose(), [plate]);
    const torque = () => { const { x, force } = read(); return x > 0 ? force / ((x * Math.PI) / 30) : 0; };
    useFrame((_, dt) => { if (spin.current) spin.current.rotation.z -= Math.min(dt, 0.05) * ((read().x * Math.PI) / 30) * SLOW; });
    return (
      <>
        <mesh geometry={stand()} material={m.painted} castShadow receiveShadow />
        <mesh geometry={engineShape.block()} material={m.cast} castShadow receiveShadow />
        <mesh geometry={engineShape.cover()} material={paint} castShadow receiveShadow />
        <mesh geometry={engineShape.pulleys()} material={m.forged} castShadow />
        <mesh geometry={dyno()} material={m.forged} castShadow receiveShadow />
        <group ref={spin} position={[0, CRANK, 0]}><mesh geometry={shaft()} material={m.zinc} castShadow /></group>
        <mesh geometry={plate} material={paint} position={[INTAKE.at[0], INTAKE.at[1], INTAKE.at[2] - 0.006]} castShadow />
        {/* 同一块限制器放大了立在台前，看得见孔有多大 */}
        <mesh geometry={plate} material={paint} position={[0, 0.2, -0.38]} scale={PLATE} castShadow />
        <Label text={() => `进气孔 ${restrictor}%，${read().x < choked ? "空气够用" : "空气过不来"}`} at={[0, 0.035, -0.46]} height={0.05} />
        <ForceArrow color={color} tip={() => tip} length={() => torque() * PER_NM} />
        <Label text={() => `扭矩 ${torque().toFixed(0)} N·m`} at={[-ARM, CRANK + 0.09, BRAKE_Z]} height={0.05} />
        <Label text={() => `${(read().force / 1000).toFixed(0)} kW`} at={[0, 0.79, 0]} height={0.075} />
      </>
    );
  }
  return {
    Rig, magnified: false,
    // 镜头在车头左前方，+x 在画面左边
    camera: { from: [-1.45, 1.4, -2.35], at: [0, 0.36, 0.05] },
    place: { a: [0.46, 0, -0.27], b: [-0.46, 0, 0.27] },
    tag: { a: [0, -0.04, -0.48], b: [0, -0.04, -0.48] },
  };
}
