import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { align, HALF } from "../../../assembly/index.ts";
import { bodyParts, cornerParts, newFrames, solveFrames, springLength } from "../../../assembly/view.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { buildSpring, C, M, once, tyreShape } from "../../../parts/shape.ts";
import type { Scrub } from "../../kit/scrub.ts";
import { Scene } from "../../three/Scene.tsx";
import { DEG } from "./model.ts";
import { LINE, points, poseAt, VIEW } from "./upright.ts";

/* 右前轮和它的悬挂，零件和位置都是实验室车上的那一份。只点亮上摆臂：调外倾角改的就是它的长度 */
const parts = once(() => cornerParts("f")), frame = once(() => bodyParts.filter((p) => p.name.endsWith(" f")));

function Parts({ at: read }: { at: Scrub }) {
  const invalidate = useThree((s) => s.invalidate), m = M(), frames = useMemo(newFrames, []), all = useRef<THREE.Group>(null), plumb = useRef<THREE.Mesh>(null), axis = useRef<THREE.Mesh>(null);
  const spring = useMemo(() => buildSpring(GT3.spring.value, DEFAULT_SETUP["spring.f"] * 1000), []);
  const paint = useMemo(() => ({ red: new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), way: new THREE.MeshBasicMaterial({ color: "#7d869a" }), aim: new THREE.MeshBasicMaterial({ color: C.text }) }), []);
  useEffect(() => () => { spring.g.dispose(); for (const x of Object.values(paint)) x.dispose(); }, [spring, paint]);
  useEffect(() => read.on(() => invalidate()), [read, invalidate]);
  useFrame(() => {
    const p = poseAt(read.t);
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
/** 姿态跟着读到的地方走，不自己播放 */
export default function Upright({ at, label }: { at: Scrub; label: string }) {
  return <Scene label={label} view={VIEW}><Parts at={at} /></Scene>;
}
