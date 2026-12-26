import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { align, AXLE_Z, HALF, WHEELS } from "../../../assembly/index.ts";
import { bodyParts, cornerParts, newFrames, solveFrames } from "../../../assembly/view.ts";
import { DEG } from "../../../engine/index.ts";
import { C, M, once, tyreShape } from "../../../parts/shape.ts";
import type { Scrub } from "../../kit/scrub.ts";
import { Label } from "../../three/Label.tsx";
import { Scene } from "../../three/Scene.tsx";
import { ROD_VIEW, shownAt, stepOf } from "./rod.ts";

/*
 * 后悬挂的零件和位置都是实验室车上的那一份，只点亮束角拉杆。上摆臂正好盖在拉杆上面，画成半透明；减振器和弹簧和束角无关，不画。
 * 外倾角是零，免得从上面看不清车轮朝哪边。转多少跟着读到的地方走，不自己播放
 */
const parts = once(() => cornerParts("r").filter((p) => !["damper", "damperTop"].includes(p.frame))), frame = once(() => bodyParts.filter((p) => p.z === AXLE_Z.r));

function Rear({ at }: { at: Scrub }) {
  const invalidate = useThree((s) => s.invalidate), m = M(), [frames] = useState(newFrames), last = useRef(NaN), [act, setAct] = useState(() => stepOf(at.t).id);
  /** 跟着拉杆和车轮动的零件，和它们各自跟着哪一块 */
  const moving = useRef(new Map<THREE.Object3D, string>()), aims = useRef(new Set<THREE.Object3D>()), keep = (name: string) => (o: THREE.Object3D | null) => { if (!o) return; moving.current.set(o, name); last.current = NaN; return () => void moving.current.delete(o); };
  useEffect(() => { invalidate(); return at.on((t) => { setAct(stepOf(t).id); invalidate(); }); }, [at, invalidate]);
  useFrame(() => {
    const toe = shownAt(at.t); if (toe === last.current) return; last.current = toe;
    solveFrames("r", 0, 0, frames, 0, align(0, toe * DEG));
    for (const [o, name] of moving.current) { o.matrix.copy(frames[name as "knuckle"]); o.matrixWorldNeedsUpdate = true; }
    for (const o of aims.current) o.rotation.y = toe * DEG;
  }, -1);
  const paint = useMemo(() => ({
    rod: new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), ghost: new THREE.MeshStandardMaterial({ color: "#9BA3B1", transparent: true, opacity: 0.2, depthWrite: false }),
    way: new THREE.MeshBasicMaterial({ color: "#98a1b3" }), aim: new THREE.MeshBasicMaterial({ color: C.text }),
  }), []);
  useEffect(() => () => Object.values(paint).forEach((x) => x.dispose()), [paint]);
  return (
    <>
      <group position-z={AXLE_Z.r}>
        {frame().map((p) => <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} />)}
        {WHEELS.slice(2).map(({ side }) => <group key={side} scale={[side, 1, 1]}>
          {parts().map((p) => <mesh key={p.name} ref={keep(p.frame)} matrixAutoUpdate={false} frustumCulled={false} geometry={p.geo()} material={p.part === "tieRod" ? paint.rod : p.frame === "upper" ? paint.ghost : m[p.mat]} />)}
          <group ref={keep("knuckle")} matrixAutoUpdate={false}><group position={[HALF, 0.33, 0]}><mesh geometry={tyreShape.tire()} material={m.rubber} /><mesh geometry={tyreShape.rim()} material={m.steel} /></group></group>
          <group position={[HALF, 0.69, 0]}>
            <mesh material={paint.way} position-z={-0.06}><boxGeometry args={[0.006, 0.004, 0.94]} /></mesh>
            <mesh ref={(o) => { if (!o) return; aims.current.add(o); last.current = NaN; return () => void aims.current.delete(o); }} material={paint.aim} position-y={0.006}><boxGeometry args={[0.012, 0.004, 0.8]} /></mesh>
          </group>
        </group>)}
      </group>
      <Label at={[0, 0.4, AXLE_Z.r - 0.52]}>↑ 车头</Label><Label at={[0, 0.4, AXLE_Z.r + 0.42]} lit>{{ where: "红色：束角拉杆", in: "拉杆拧短", out: "拉杆拧长" }[act]}</Label>
      {[-1, 1].map((s) => <Label key={s} s="toe/ep" at={[s * (HALF + (act === "out" ? 0.07 : -0.08)), 0.7, AXLE_Z.r - 0.56]} lit>{act === "where" ? "" : act === "in" ? "ε" : "−ε"}</Label>)}
    </>
  );
}
export default function Rod({ at }: { at: Scrub }) {
  return <Scene label="从上面看后悬挂。红色的拉杆缩短，两个后轮的前端朝里转；伸长，前端朝外转" view={ROD_VIEW}><Rear at={at} /></Scene>;
}
