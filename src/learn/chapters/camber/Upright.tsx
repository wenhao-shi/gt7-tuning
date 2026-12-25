import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { align, HALF } from "../../../assembly/index.ts";
import { bodyParts, cornerParts, newFrames, solveFrames, springLength } from "../../../assembly/view.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { buildSpring, C, M, once, tyreShape } from "../../../parts/shape.ts";
import { Scene, useEase } from "../../three/Scene.tsx";
import { DEG } from "./model.ts";
import { actOf, LINE, points, VIEW, type Act, type Pose } from "./upright.ts";

/* 右前轮和它的悬挂，零件和位置都是实验室车上的那一份。只点亮上摆臂：调外倾角改的就是它的长度 */
const parts = once(() => cornerParts("f")), frame = once(() => bodyParts.filter((p) => p.name.endsWith(" f")));

function Parts({ act }: { act: Act }) {
  const invalidate = useThree((s) => s.invalidate), ease = useEase(), m = M(), frames = useMemo(newFrames, []), now = useRef<Pose>({ ...actOf(act) }), all = useRef<THREE.Group>(null), plumb = useRef<THREE.Mesh>(null), axis = useRef<THREE.Mesh>(null);
  const spring = useMemo(() => buildSpring(GT3.spring.value, DEFAULT_SETUP["spring.f"] * 1000), []);
  const paint = useMemo(() => ({ red: new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), way: new THREE.MeshBasicMaterial({ color: "#7d869a" }), aim: new THREE.MeshBasicMaterial({ color: C.text }) }), []);
  useEffect(() => () => { spring.g.dispose(); for (const x of Object.values(paint)) x.dispose(); }, [spring, paint]);
  useEffect(() => invalidate(), [act, invalidate]);
  useFrame((_, dt) => {
    const goal = actOf(act), p = now.current; p.set = ease(p.set, goal.set, dt); p.roll = ease(p.roll, goal.roll, dt); p.up = ease(p.up, goal.up, dt);
    solveFrames("f", p.roll * DEG, 0, frames, -p.up, align(p.set * DEG, 0)); spring.set(springLength("f", frames));
    const { at, lean } = points(p), foot = at(HALF, 0), mid = at(HALF, LINE.top / 2);
    plumb.current!.position.set(foot[0], LINE.top / 2, LINE.z); axis.current!.position.set(mid[0], mid[1], LINE.z); axis.current!.rotation.z = lean;
    all.current!.traverse((o) => { o.matrixWorldNeedsUpdate = true; });
  }, -1);
  const share = (o: THREE.Object3D | null, id: keyof typeof frames) => { if (o) o.matrix = frames[id] as THREE.Matrix4; };
  return (
    <>
      <group ref={all}>
        {parts().map((p) => <mesh key={p.name} ref={(o) => share(o, p.frame)} matrixAutoUpdate={false} frustumCulled={false} geometry={p.geo()} material={p.name === "上叉臂" ? paint.red : m[p.mat]} />)}
        <mesh ref={(o) => share(o, "spring")} matrixAutoUpdate={false} frustumCulled={false} geometry={spring.g} material={m.spring} />
        <group ref={(o) => share(o, "body")} matrixAutoUpdate={false}>{frame().map((p) => <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} />)}</group>
        <group ref={(o) => share(o, "knuckle")} matrixAutoUpdate={false}><group position={[HALF, 0.33, 0]}><mesh geometry={tyreShape.tire()} material={m.rubber} /><mesh geometry={tyreShape.rim()} material={m.steel} /><mesh geometry={tyreShape.mark()} material={m.mark} /></group></group>
      </group>
      <mesh ref={plumb} material={paint.way}><boxGeometry args={[0.004, LINE.top, 0.004]} /></mesh>
      <mesh ref={axis} material={paint.aim}><boxGeometry args={[0.008, LINE.top, 0.004]} /></mesh>
    </>
  );
}
export default function Upright({ act, label }: { act: Act; label: string }) {
  return <Scene label={label} view={VIEW}><Parts act={act} /></Scene>;
}
