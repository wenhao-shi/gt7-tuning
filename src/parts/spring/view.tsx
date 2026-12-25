import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { lathe, merge, once, rod } from "../kit/geometry.ts";
import { M } from "../kit/materials.ts";
import { C } from "../kit/palette.ts";
import type { PartView, RigProps } from "../view.ts";
import type { SpringSpec } from "./law.ts";
import { buildSpring } from "./shape.ts";

/** 试验台上弹簧的自由长度 m */
export const FREE_LENGTH = 0.34;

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

export function springView(spec: SpringSpec): PartView<"spring"> {
  function Rig({ setting, color, read }: RigProps<"spring">) {
    const spring = useMemo(() => buildSpring(spec, setting * 1000), [setting]);
    useEffect(() => () => spring.g.dispose(), [spring]);
    const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.15 }), [color]);
    useEffect(() => () => mat.dispose(), [mat]);
    const plate = useRef<THREE.Mesh>(null), at = useMemo(() => new THREE.Vector3(), []);
    const length = () => Math.max(FREE_LENGTH - read().x, spec.turns * spring.wire);
    useFrame(() => {
      const len = length();
      spring.set(len);
      plate.current?.position.setY(SEAT + len);
    });
    const m = M();
    return (
      <>
        <mesh geometry={springStand()} material={m.painted} castShadow receiveShadow />
        <mesh position={[0, SEAT, 0]} geometry={spring.g} material={mat} castShadow receiveShadow />
        <mesh ref={plate} geometry={springPlate()} material={m.forged} castShadow receiveShadow />
        {/* 自由长度的参考线，看压缩了多少 */}
        <mesh position={[0, SEAT + FREE_LENGTH, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.078, 0.0012, 8, 64]} /><meshBasicMaterial color={C.steel} />
        </mesh>
        {[0.075, -0.075].map((x) => (
          <ForceArrow key={x} color={color} length={() => -read().force / 80000} tip={() => at.set(x, SEAT + length() + 0.02, 0)} />
        ))}
      </>
    );
  }
  return {
    Rig, magnified: false,
    camera: { from: [0.35, 0.62, 1.45], at: [0, 0.21, 0] },
    place: { a: [-0.2, 0, 0], b: [0.2, 0, 0] },
    tag: { a: [0, -0.045, 0.12], b: [0, -0.045, 0.12] },
  };
}
