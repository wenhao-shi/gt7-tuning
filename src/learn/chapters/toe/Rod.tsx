import { useEffect, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AXLE_Z, HALF, WHEELS } from "../../../assembly/index.ts";
import { Car, type CarPose } from "../../../assembly/view.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { C } from "../../../parts/shape.ts";
import { Scene, useEase } from "../../three/Scene.tsx";
import { ACTS, ROD_VIEW, shown, type Act } from "./rod.ts";

/* 整辆车都是实验室的，只点亮束角拉杆。外倾角设成零，免得从上面看不清车轮朝哪边 */
const still: CarPose = { stance: { roll: 0, pitch: 0, y: 0, heave: [0, 0, 0, 0], lean: [0, 0, 0, 0] }, steer: 0, s: 0 }, read = () => still;

function Rear({ act }: { act: Act }) {
  const ease = useEase(), invalidate = useThree((s) => s.invalidate), goal = shown(act), [toe, setToe] = useState(goal);
  useEffect(() => invalidate(), [act, toe, invalidate]);
  useFrame((_, dt) => { if (toe !== goal) setToe(ease(toe, goal, dt)); });
  const setup = useMemo(() => ({ ...DEFAULT_SETUP, "camber.f": 0, "camber.r": 0, "toe.f": 0, "toe.r": toe }), [toe]);
  const paint = useMemo(() => ({ way: new THREE.MeshBasicMaterial({ color: "#98a1b3" }), aim: new THREE.MeshBasicMaterial({ color: C.text }) }), []);
  useEffect(() => () => { paint.way.dispose(); paint.aim.dispose(); }, [paint]);
  return (
    <>
      <Car setup={setup} glows={["tieRod"]} hidden simple read={read} />
      {WHEELS.slice(2).map(({ side }) => <group key={side} position={[side * HALF, 0.69, AXLE_Z.r]}>
        <mesh material={paint.way} position-z={-0.06}><boxGeometry args={[0.006, 0.004, 0.94]} /></mesh>
        <mesh material={paint.aim} rotation-y={(side * toe * Math.PI) / 180} position-y={0.006}><boxGeometry args={[0.012, 0.004, 0.8]} /></mesh>
      </group>)}
    </>
  );
}
export default function Rod({ act }: { act: Act }) {
  return <Scene label={ACTS.find((a) => a.id === act)!.label} view={ROD_VIEW}><Rear act={act} /></Scene>;
}
