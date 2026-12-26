import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HALF } from "../../../assembly/index.ts";
import { bodyParts, cornerParts, newFrames, solveFrames, springLength } from "../../../assembly/view.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { buildSpring, C, M, merge, once, tyreShape } from "../../../parts/shape.ts";
import type { Scrub } from "../../kit/scrub.ts";
import { Scene } from "../../three/Scene.tsx";
import { liftAt, trace, viewAt } from "./view3d.ts";

/* 右前轮和它的悬挂，零件和位置都是实验室车上的那一份。坐在车身上看，所以车身不动、车轮上下走 */
const RED = new Set(["下叉臂", "上叉臂"]), parts = once(() => cornerParts("f")), frame = once(() => bodyParts.filter((p) => p.name.endsWith(" f")));
/** 两个球头走过的圆弧 */
const arcs = once(() => merge((["low", "high"] as const).map((w) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trace(w).map(([x, y]) => new THREE.Vector3(x, y, 0.045))), 40, 0.006, 10); g.deleteAttribute("uv"); return g; })));

function Parts({ at }: { at: Scrub }) {
  const invalidate = useThree((s) => s.invalidate), m = M(), frames = useMemo(newFrames, []), path = useRef<THREE.Mesh>(null), all = useRef<THREE.Group>(null), spring = useMemo(() => buildSpring(GT3.spring.value, DEFAULT_SETUP["spring.f"] * 1000), []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), []), line = useMemo(() => new THREE.MeshBasicMaterial({ color: C.text }), []);
  useEffect(() => () => { spring.g.dispose(); paint.dispose(); line.dispose(); }, [spring, paint, line]);
  useEffect(() => { invalidate(); return at.on(() => invalidate()); }, [at, invalidate]);
  useFrame(() => {
    const up = liftAt(at.t); path.current!.visible = at.t > 0.5 && at.t < 1.5;
    // 求解时车轮踩在地上、车身下沉；整个往上挪回来，就成了车身不动、车轮抬起
    solveFrames("f", 0, 0, frames, -up); all.current!.position.y = up; spring.set(springLength("f", frames));
    all.current!.traverse((o) => { o.matrixWorldNeedsUpdate = true; });
  }, -1);
  const share = (o: THREE.Object3D | null, id: keyof typeof frames) => { if (o) o.matrix = frames[id] as THREE.Matrix4; };
  return (
    <>
      <group ref={all}>
        {parts().map((p) => <mesh key={p.name} ref={(o) => share(o, p.frame)} matrixAutoUpdate={false} frustumCulled={false} geometry={p.geo()} material={RED.has(p.name) ? paint : m[p.mat]} />)}
        <mesh ref={(o) => share(o, "spring")} matrixAutoUpdate={false} frustumCulled={false} geometry={spring.g} material={m.spring} />
        <group ref={(o) => share(o, "body")} matrixAutoUpdate={false}>{frame().map((p) => <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} />)}</group>
        <group ref={(o) => share(o, "knuckle")} matrixAutoUpdate={false}><group position={[HALF, 0.33, 0]}><mesh geometry={tyreShape.tire()} material={m.rubber} /><mesh geometry={tyreShape.rim()} material={m.steel} /><mesh geometry={tyreShape.mark()} material={m.mark} /></group></group>
      </group>
      <mesh ref={path} geometry={arcs()} material={line} />
    </>
  );
}
/** 动作和镜头都跟着读到的地方走 */
export default function Arms({ at, label }: { at: Scrub; label: string }) {
  return <Scene label={label} view={() => viewAt(at.t)}><Parts at={at} /></Scene>;
}
