import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { bolt, box, lathe, merge, once, rod, type P3 } from "../kit/geometry.ts";
import { glow, M } from "../kit/materials.ts";
import type { Reading } from "../types.ts";
import type { PartView, RigProps } from "../view.ts";
import type { EngineSpec } from "./law.ts";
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
const PLATE = 2.9;
/** 它立在哪里、转多少才正对镜头 */
const BIG: P3 = [-0.18, 0.225, -0.5], TURN = 1.05;
/** 功率除以转速就是扭矩 */
const torque = ({ x, force }: Reading) => (x > 0 ? force / ((x * Math.PI) / 30) : 0);

const stand = once(() => merge([
  box([0, 0.0175, 0], [0.66, 0.035, 1.3], 0.01),
  ...[-1, 1].flatMap((s) => [box([s * 0.225, 0.13, 0], [0.05, 0.2, 0.08], 0.008), ...[-0.34, 0.58].map((z) => bolt([s * 0.29, 0.035, z], [0, 1, 0], 0.01))]),
  box([0, 0.12, BRAKE_Z], [0.16, 0.2, 0.12], 0.012), box([BIG[0], 0.05, BIG[2]], [0.07, 0.04, 0.024], 0.004),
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

export function engineView(_spec: EngineSpec): PartView<"engine"> {
  function Rig({ setting: { restrictor }, color, read }: RigProps<"engine">) {
    const m = M(), spin = useRef<THREE.Group>(null), tip = useMemo(() => new THREE.Vector3(-ARM, CRANK - 0.02, BRAKE_Z), []);
    const paint = useMemo(() => glow(color, { side: THREE.DoubleSide, emissiveIntensity: 0.1 }), [color]);
    useEffect(() => () => paint.dispose(), [paint]);
    const plate = useMemo(() => restrictorPlate(restrictor), [restrictor]);
    useEffect(() => () => plate.dispose(), [plate]);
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
        <mesh geometry={plate} material={paint} position={BIG} rotation={[0, TURN, 0]} scale={PLATE} />
        <ForceArrow color={color} tip={() => tip} length={() => torque(read()) * PER_NM} />
      </>
    );
  }
  return {
    Rig, magnified: false,
    // 镜头在车头左前方，+x 在画面左边
    camera: { from: [-2.4, 1.15, -1.35], at: [0, 0.36, 0.05] },
    place: { a: [0, 0.82, 0], b: [0, 0, 0] },
    beside: { a: [0.38, 0, -0.66], b: [-0.38, 0, 0.66] }, flat: 1.6,
    tag: { a: [0, 0.62, -0.42], b: [0, 0.62, -0.42] },
    labels: ({ setting }) => [
      { text: `进气孔 ${setting.restrictor}%`, at: [BIG[0] - 0.06, 0.02, BIG[2] - 0.03] },
      { text: (now) => `扭矩 ${torque(now).toFixed(0)} N·m`, at: [-ARM, CRANK + 0.07, BRAKE_Z + 0.08] },
    ],
  };
}
