import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TIRE } from "../physics/car.ts";
import { AXLE_Z, HALF } from "../physics/linkage.ts";
import { CORNERS, type Pose } from "./wheel.tsx";

/** 轮胎垂直载荷：箭头从地面向上，长度与载荷成正比 */
export function LoadArrows({ pose, color, shift = 0, thick = 0.02 }: {
  pose: Pose; color: string; shift?: number; thick?: number;
}) {
  const shafts = useRef<(THREE.Mesh | null)[]>([]);
  const heads = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(() => {
    pose.current.loads.forEach((n, i) => {
      const len = Math.max((n / TIRE.fz0) * 0.5, 0.001);
      shafts.current[i]?.scale.set(1, len, 1);
      shafts.current[i]?.position.setY(len / 2);
      heads.current[i]?.position.setY(len + thick * 2.5);
    });
  });
  return CORNERS.map(({ side, axle }, i) => (
    <group key={i} position={[side * (HALF + 0.3), 0.01, AXLE_Z[axle] + shift]}>
      <mesh ref={(n) => { shafts.current[i] = n; }}>
        <cylinderGeometry args={[thick, thick, 1, 16]} /><meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={(n) => { heads.current[i] = n; }}>
        <coneGeometry args={[thick * 2.5, thick * 5, 24]} /><meshBasicMaterial color={color} />
      </mesh>
    </group>
  ));
}
