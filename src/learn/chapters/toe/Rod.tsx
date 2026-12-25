import { useEffect, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { align, AXLE_Z, HALF, WHEELS } from "../../../assembly/index.ts";
import { bodyParts, cornerParts, newFrames, solveFrames } from "../../../assembly/view.ts";
import { DEG } from "../../../engine/index.ts";
import { C, M, once, tyreShape } from "../../../parts/shape.ts";
import { Scene, useEase } from "../../three/Scene.tsx";
import { ACTS, ROD_VIEW, shown, type Act } from "./rod.ts";

/*
 * 后悬挂的零件和位置都是实验室车上的那一份，只点亮束角拉杆。上摆臂正好盖在拉杆上面，画成半透明；减振器和弹簧和束角无关，不画。
 * 外倾角是零，免得从上面看不清车轮朝哪边
 */
const parts = once(() => cornerParts("r").filter((p) => !["damper", "damperTop"].includes(p.frame))), frame = once(() => bodyParts.filter((p) => p.z === AXLE_Z.r));

function Rear({ act }: { act: Act }) {
  const ease = useEase(), invalidate = useThree((s) => s.invalidate), goal = shown(act), [toe, setToe] = useState(goal), m = M();
  useEffect(() => invalidate(), [act, toe, invalidate]);
  useFrame((_, dt) => { if (toe !== goal) setToe(ease(toe, goal, dt)); });
  const frames = useMemo(() => solveFrames("r", 0, 0, newFrames(), 0, align(0, toe * DEG)), [toe]);
  const paint = useMemo(() => ({
    rod: new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), ghost: new THREE.MeshStandardMaterial({ color: "#9BA3B1", transparent: true, opacity: 0.2, depthWrite: false }),
    way: new THREE.MeshBasicMaterial({ color: "#98a1b3" }), aim: new THREE.MeshBasicMaterial({ color: C.text }),
  }), []);
  useEffect(() => () => Object.values(paint).forEach((x) => x.dispose()), [paint]);
  return (
    <group position-z={AXLE_Z.r}>
      {frame().map((p) => <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} />)}
      {WHEELS.slice(2).map(({ side }) => <group key={side} scale={[side, 1, 1]}>
        {parts().map((p) => <mesh key={p.name} matrix={frames[p.frame]} matrixAutoUpdate={false} frustumCulled={false} geometry={p.geo()} material={p.part === "tieRod" ? paint.rod : p.frame === "upper" ? paint.ghost : m[p.mat]} />)}
        <group matrix={frames.knuckle} matrixAutoUpdate={false}><group position={[HALF, 0.33, 0]}><mesh geometry={tyreShape.tire()} material={m.rubber} /><mesh geometry={tyreShape.rim()} material={m.steel} /></group></group>
        <group position={[HALF, 0.69, 0]}>
          <mesh material={paint.way} position-z={-0.06}><boxGeometry args={[0.006, 0.004, 0.94]} /></mesh>
          <mesh material={paint.aim} rotation-y={toe * DEG} position-y={0.006}><boxGeometry args={[0.012, 0.004, 0.8]} /></mesh>
        </group>
      </group>)}
    </group>
  );
}
export default function Rod({ act }: { act: Act }) {
  return <Scene label={ACTS.find((a) => a.id === act)!.label} view={ROD_VIEW}><Rear act={act} /></Scene>;
}
