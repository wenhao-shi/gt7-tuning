import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HALF, LOWER, UPPER } from "../../../assembly/index.ts";
import { bodyParts, cornerParts, newFrames, solveFrames, springLength } from "../../../assembly/view.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { buildSpring, C, M, merge, once, rod, tyreShape } from "../../../parts/shape.ts";
import { Scene, useEase } from "../../three/Scene.tsx";
import { DROP, viewOf, type Act } from "./view3d.ts";

/* 右前轮和它的悬挂，零件和位置都是实验室车上的那一份。车轮踩在地上，车身上下走 */
const COLLAR = "弹簧下座", STOP = "缓冲块", parts = once(() => cornerParts("f")), frame = once(() => bodyParts.filter((p) => p.name.endsWith(" f")));
/** 默认车高时弹簧多长 m。压着的重量不变，所以车身降了它还是这么长 */
const LONG = once(() => springLength("f", solveFrames("f", 0, 0, newFrames())));

/** 车身降低以前，两根摆臂的四条腿在哪里：蓝色虚线 */
const DASH = 9, before = once(() => merge([LOWER, UPPER].flatMap(({ out, inner, spread }) => [-1, 1].flatMap((s) => Array.from({ length: DASH }, (_, i) => {
  const at = (t: number): [number, number, number] => [inner[0] + (out[0] - inner[0]) * t, inner[1] + (out[1] - inner[1]) * t, s * spread * (1 - t)];
  return rod(at((i + 0.18) / DASH), at((i + 0.82) / DASH), 0.0032);
})))));

function Parts({ act }: { act: Act }) {
  const invalidate = useThree((s) => s.invalidate), ease = useEase(), m = M(), frames = useMemo(newFrames, []), down = useRef(DROP[act]), all = useRef<THREE.Group>(null), spring = useMemo(() => buildSpring(GT3.spring.value, DEFAULT_SETUP["spring.f"] * 1000), []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), []), collar = useMemo(() => new THREE.Matrix4(), []), shift = useMemo(() => new THREE.Matrix4(), []);
  const was = useMemo(() => new THREE.MeshBasicMaterial({ color: C.a, depthTest: false }), []), glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#aab2c0", roughness: 0.5, transparent: true, opacity: 0.16, depthWrite: false }), []), red = act === "stop" ? STOP : COLLAR;
  useEffect(() => () => { spring.g.dispose(); paint.dispose(); glass.dispose(); was.dispose(); }, [spring, paint, glass, was]);
  useEffect(() => invalidate(), [act, invalidate]);
  useFrame((_, dt) => {
    // 数很小，放大一千倍再缓动，免得一步就当作走完
    down.current = ease(down.current * 1000, DROP[act] * 1000, dt) / 1000;
    solveFrames("f", 0, 0, frames, -down.current);
    // 减振器短了多少，座圈就得往下拧多少，弹簧才还是原来的长度
    shift.makeTranslation(0, springLength("f", frames) - LONG(), 0); collar.copy(frames.damper).multiply(shift); frames.spring.multiply(shift); spring.set(LONG());
    all.current!.traverse((o) => { o.matrixWorldNeedsUpdate = true; });
  }, -1);
  const share = (o: THREE.Object3D | null, at: THREE.Matrix4) => { if (o) o.matrix = at; };
  return (
    <><mesh visible={act === "low"} renderOrder={1} geometry={before()} material={was} />
    <group ref={all}>
      {parts().map((p) => <mesh key={p.name} ref={(o) => share(o, p.name === COLLAR ? collar : (frames[p.frame] as THREE.Matrix4))} matrixAutoUpdate={false} frustumCulled={false} geometry={p.geo()} material={p.name === red ? paint : m[p.mat]} />)}
      <mesh ref={(o) => share(o, frames.spring)} matrixAutoUpdate={false} frustumCulled={false} geometry={spring.g} material={act === "stop" ? glass : m.spring} />
      <group ref={(o) => share(o, frames.body)} matrixAutoUpdate={false}>{frame().map((p) => <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} />)}</group>
      <group ref={(o) => share(o, frames.knuckle)} matrixAutoUpdate={false}><group position={[HALF, 0.33, 0]}><mesh geometry={tyreShape.tire()} material={m.rubber} /><mesh geometry={tyreShape.rim()} material={m.steel} /><mesh geometry={tyreShape.mark()} material={m.mark} /></group></group>
    </group></>
  );
}
export default function Corner({ act, label }: { act: Act; label: string }) {
  return <Scene label={label} view={viewOf(act)}><Parts act={act} /></Scene>;
}
