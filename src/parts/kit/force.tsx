import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** 力的箭头：长度与力成正比，尖端落在受力点。length 每帧返回带方向的长度 m，正为向上 */
export function ForceArrow({ length, color, tip }: { length: () => number; color: string; tip: () => THREE.Vector3 }) {
  const g = useRef<THREE.Group>(null), shaft = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const v = length(), len = Math.abs(v);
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
