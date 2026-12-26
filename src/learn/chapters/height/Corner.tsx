import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HALF, LOWER, UPPER } from "../../../assembly/index.ts";
import { bodyParts, cornerParts, newFrames, solveFrames, springLength } from "../../../assembly/view.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { buildSpring, C, M, merge, once, rod, tyreShape } from "../../../parts/shape.ts";
import type { Scrub } from "../../kit/scrub.ts";
import { Scene } from "../../three/Scene.tsx";
import { downAt, viewAt } from "./view3d.ts";

/* 右前轮和它的悬挂，零件和位置都是实验室车上的那一份。车轮踩在地上，车身上下走 */
const COLLAR = "弹簧下座", STOP = "缓冲块", parts = once(() => cornerParts("f")), frame = once(() => bodyParts.filter((p) => p.name.endsWith(" f")));
/** 默认车高时弹簧多长 m。压着的重量不变，所以车身降了它还是这么长 */
const LONG = once(() => springLength("f", solveFrames("f", 0, 0, newFrames())));

/** 车身降低以前，两根摆臂的四条腿在哪里：蓝色虚线 */
const DASH = 9, before = once(() => merge([LOWER, UPPER].flatMap(({ out, inner, spread }) => [-1, 1].flatMap((s) => Array.from({ length: DASH }, (_, i) => {
  const at = (t: number): [number, number, number] => [inner[0] + (out[0] - inner[0]) * t, inner[1] + (out[1] - inner[1]) * t, s * spread * (1 - t)];
  return rod(at((i + 0.18) / DASH), at((i + 0.82) / DASH), 0.0032);
})))));

function Parts({ at }: { at: Scrub }) {
  const invalidate = useThree((s) => s.invalidate), m = M(), frames = useMemo(newFrames, []), all = useRef<THREE.Group>(null), ghost = useRef<THREE.Mesh>(null), coil = useRef<THREE.Mesh>(null), bits = useRef<Record<string, THREE.Mesh | null>>({}), spring = useMemo(() => buildSpring(GT3.spring.value, DEFAULT_SETUP["spring.f"] * 1000), []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), []), collar = useMemo(() => new THREE.Matrix4(), []), shift = useMemo(() => new THREE.Matrix4(), []);
  const was = useMemo(() => new THREE.MeshBasicMaterial({ color: C.a, depthTest: false }), []), glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#aab2c0", roughness: 0.5, transparent: true, opacity: 0.16, depthWrite: false }), []);
  useEffect(() => () => { spring.g.dispose(); paint.dispose(); glass.dispose(); was.dispose(); }, [spring, paint, glass, was]);
  useEffect(() => { invalidate(); return at.on(() => invalidate()); }, [at, invalidate]);
  useFrame(() => {
    const stop = at.t > 0.5;
    ghost.current!.visible = !stop; coil.current!.material = stop ? glass : m.spring; bits.current[COLLAR]!.material = stop ? m.forged : paint; bits.current[STOP]!.material = stop ? paint : m.rubber;
    solveFrames("f", 0, 0, frames, -downAt(at.t));
    // 减振器短了多少，座圈就得往下拧多少，弹簧才还是原来的长度
    shift.makeTranslation(0, springLength("f", frames) - LONG(), 0); collar.copy(frames.damper).multiply(shift); frames.spring.multiply(shift); spring.set(LONG());
    all.current!.traverse((o) => { o.matrixWorldNeedsUpdate = true; });
  }, -1);
  const share = (o: THREE.Object3D | null, at: THREE.Matrix4) => { if (o) o.matrix = at; };
  return (
    <><mesh ref={ghost} renderOrder={1} geometry={before()} material={was} />
    <group ref={all}>
      {parts().map((p) => <mesh key={p.name} ref={(o) => { bits.current[p.name] = o; share(o, p.name === COLLAR ? collar : (frames[p.frame] as THREE.Matrix4)); }} matrixAutoUpdate={false} frustumCulled={false} geometry={p.geo()} material={m[p.mat]} />)}
      <mesh ref={(o) => { coil.current = o; share(o, frames.spring); }} matrixAutoUpdate={false} frustumCulled={false} geometry={spring.g} material={m.spring} />
      <group ref={(o) => share(o, frames.body)} matrixAutoUpdate={false}>{frame().map((p) => <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} />)}</group>
      <group ref={(o) => share(o, frames.knuckle)} matrixAutoUpdate={false}><group position={[HALF, 0.33, 0]}><mesh geometry={tyreShape.tire()} material={m.rubber} /><mesh geometry={tyreShape.rim()} material={m.steel} /><mesh geometry={tyreShape.mark()} material={m.mark} /></group></group>
    </group></>
  );
}
/** 动作和镜头都跟着读到的地方走 */
export default function Corner({ at, label }: { at: Scrub; label: string }) {
  return <Scene label={label} view={() => viewAt(at.t)}><Parts at={at} /></Scene>;
}
