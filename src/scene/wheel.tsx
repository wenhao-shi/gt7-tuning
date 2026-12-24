import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Frame } from "../physics/sim.ts";
import { AXLE_Z, HALF, newFrames, solveFrames, WHEEL_R } from "../physics/linkage.ts";
import { M } from "./materials.ts";
import { C } from "./palette.ts";
import { hubAxle } from "./parts.ts";
import { wheelParts as W } from "./wheel-geometry.ts";

export type Pose = { current: Frame };
/** 与 Frame.loads 同序：左前、右前、左后、右后 */
export const CORNERS = [
  { side: -1, axle: "f" }, { side: 1, axle: "f" }, { side: -1, axle: "r" }, { side: 1, axle: "r" },
] as const;

const mark = new THREE.Color("#1B1F26"), warn = new THREE.Color(C.warn);

/**
 * 一个车轮。knuckle 是转向节的坐标系，由悬挂求解给出；
 * 不传时（动态视图里没有画悬挂）车轮只按转向角转动。
 */
export function Wheel({ pose, index, rim, knuckle }: {
  pose: Pose; index: number; rim?: string; knuckle?: THREE.Matrix4;
}) {
  const { side, axle } = CORNERS[index];
  const spin = useRef<THREE.Group>(null);
  const own = useMemo(() => (knuckle ? null : newFrames()), [knuckle]);
  const mats = useMemo(() => ({
    tire: new THREE.MeshStandardMaterial({ color: mark, roughness: 0.82 }),
    rim: new THREE.MeshStandardMaterial({ color: rim ?? "#C4CAD6", metalness: rim ? 0.3 : 0.8, roughness: 0.3 }),
  }), [rim]);
  useEffect(() => () => { mats.tire.dispose(); mats.rim.dispose(); }, [mats]);
  useFrame(() => {
    const f = pose.current;
    if (own) solveFrames(axle, 0, axle === "f" ? side * f.steer : 0, own);
    spin.current?.rotation.set(-f.s / WHEEL_R, 0, 0);
    // 用到抓地极限的 92% 以上时变为琥珀色
    const u = axle === "f" ? f.usageF : f.usageR;
    mats.tire.color.copy(mark).lerp(warn, THREE.MathUtils.smoothstep(u, 0.9, 0.97));
  });
  const m = M();
  return (
    <group scale={[side, 1, 1]} position={[0, 0, AXLE_Z[axle]]}>
      <group ref={(o) => { if (o) o.matrix = knuckle ?? own!.knuckle; }} matrixAutoUpdate={false}>
        <group position={[HALF, WHEEL_R, 0]}>
          <mesh geometry={W.caliper()} material={m.caliper} castShadow />
          <group ref={spin}>
            <mesh geometry={W.tire()} material={mats.tire} castShadow receiveShadow />
            <mesh geometry={W.mark()} material={m.mark} />
            <mesh geometry={W.rim()} material={mats.rim} castShadow receiveShadow />
            <mesh geometry={W.lug()} material={m.zinc} />
            <mesh geometry={W.disc()} material={m.disc} castShadow receiveShadow />
            <mesh geometry={W.bell()} material={m.cast} receiveShadow />
            <mesh geometry={hubAxle()} material={m.steel} position={[-HALF, -WHEEL_R, 0]} />
          </group>
        </group>
      </group>
    </group>
  );
}
