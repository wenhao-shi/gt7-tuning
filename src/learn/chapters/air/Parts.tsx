import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AXLE_Z, HALF } from "../../../assembly/index.ts";
import { AERO_AT, cabin, hull } from "../../../assembly/view.ts";
import { C, M, once, tyreShape, wingShape, wingTilt } from "../../../parts/shape.ts";
import { ForceArrow } from "../../../parts/view.ts";
import { Scene } from "../../three/Scene.tsx";
import { Label } from "../../three/Label.tsx";
import { NAMES, outline, percentOf, placed, PLANE, PUSH, viewOf, type Act } from "./flow.ts";
import { pressed, STOCK } from "./model.ts";

/* 前唇、尾翼和车身都是实验室那一套零件；流线和镜头在 flow.ts */
/** 翼片没有封口，看侧面时补上端面。轮廓直接取翼片自己最边上的一圈：每个四边形六个顶点，第一个就在这一圈上 */
const RING = 52, cap = once(() => {
  const p = wingShape.rear.moving[0]!().getAttribute("position"), at = Array.from({ length: RING }, (_, i) => new THREE.Vector2(p.getZ(6 * i), p.getY(6 * i)));
  return new THREE.ShapeGeometry(new THREE.Shape(at)).rotateY(-Math.PI / 2).translate(p.getX(0) - 0.001, 0, 0);
});
/** 整辆车离得远，箭头加粗几倍才看得清；长度不变 */
const force = pressed(STOCK, 200), BOLD = 2.6;

function Body({ act }: { act: Act }) {
  const invalidate = useThree((s) => s.invalidate), m = M(), close = act === "wing" || act === "tilt";
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: C.b, emissive: C.b, emissiveIntensity: 0.35, roughness: 0.5, side: THREE.DoubleSide }), []);
  const thin = useMemo(() => ({ line: new THREE.MeshBasicMaterial({ color: "#a9b1c1" }), dot: new THREE.MeshBasicMaterial({ color: C.text }), face: new THREE.MeshBasicMaterial({ color: C.b, side: THREE.DoubleSide }), body: new THREE.MeshStandardMaterial({ color: "#6a7180", metalness: 0.3, roughness: 0.5 }), tyre: new THREE.MeshStandardMaterial({ color: "#2b303a", roughness: 0.8 }), ground: new THREE.MeshBasicMaterial({ color: "#3c4352" }) }), []);
  const flow = useMemo(() => placed(act).map(({ at, dots }) => ({ line: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(at.filter((_, i) => i % 3 === 0).map((p) => new THREE.Vector3(...p))), 120, 0.0022, 6), dots })), [act]);
  /** 原来的角度：一圈蓝虚线，隔一段画一段 */
  const was = useMemo(() => { if (act !== "tilt") return []; const curve = new THREE.CatmullRomCurve3(outline(100).map((p) => new THREE.Vector3(p[0] - 0.004, p[1], p[2])), true), n = 26; return Array.from({ length: n }, (_, i) => new THREE.TubeGeometry(new THREE.LineCurve3(curve.getPointAt(i / n), curve.getPointAt((i + 0.6) / n)), 1, 0.0022, 6)); }, [act]);
  const blue = useMemo(() => new THREE.MeshBasicMaterial({ color: C.a }), []);
  const tips = useMemo(() => ({ f: new THREE.Vector3(0, PUSH.y.f, AXLE_Z.f).divideScalar(BOLD), r: new THREE.Vector3(0, PUSH.y.r, AXLE_Z.r).divideScalar(BOLD) }), []);
  useEffect(() => { invalidate(); return () => flow.forEach((f) => f.line.dispose()); was.forEach((g) => g.dispose()); }, [flow, was, invalidate]);
  useEffect(() => () => { paint.dispose(); blue.dispose(); Object.values(thin).forEach((x) => x.dispose()); }, [paint, thin, blue]);
  const all = (list: (() => THREE.BufferGeometry)[]) => list.map((g, i) => <mesh key={i} geometry={g()} material={paint} />);
  return (
    <>
      <mesh geometry={hull()} material={thin.body} /><mesh geometry={cabin()} material={thin.body} />
      {(["f", "r"] as const).flatMap((a) => [-1, 1].map((s) => <group key={a + s} scale={[s, 1, 1]} position={[s * HALF, 0.35, AXLE_Z[a]]}><mesh geometry={tyreShape.tire()} material={thin.tyre} /><mesh geometry={tyreShape.rim()} material={m.steel} /></group>))}
      <group position={AERO_AT.front}>{all(wingShape.front.moving)}</group>
      <group position={AERO_AT.rear}>
        {wingShape.rear.fixed.map((g, i) => <mesh key={i} geometry={g()} material={m.forged} />)}
        {/* 看侧面时拿掉两端的立板，不然看不见翼片的形状 */}
        <group rotation-x={wingTilt(percentOf(act))}>{all(close ? wingShape.rear.moving.slice(0, 1) : wingShape.rear.moving)}{close && <mesh geometry={cap()} material={thin.face} />}</group>
      </group>
      {act === "floor" && <mesh material={thin.ground} position={[PLANE.floor, -0.004, 0]}><boxGeometry args={[0.01, 0.008, 9]} /></mesh>}
      {flow.map(({ line, dots }, i) => <group key={i}><mesh geometry={line} material={thin.line} />{dots.map((p, k) => <mesh key={k} position={p} material={thin.dot}><sphereGeometry args={[0.0065, 12, 8]} /></mesh>)}</group>)}
      {was.map((g, i) => <mesh key={i} geometry={g} material={blue} />)}
      {NAMES[act].map(({ at, say, s, lit }) => <Label key={act + say} at={at} s={s} lit={lit}>{say}</Label>)}
      {act === "where" && <group scale={BOLD}>{(["f", "r"] as const).map((a) => <ForceArrow key={a} color={C.text} tip={() => tips[a]} length={() => -force[a] / PUSH.newton / BOLD} />)}</group>}
    </>
  );
}

export default function Parts({ act, label }: { act: Act; label: string }) {
  return <Scene label={label} view={viewOf(act)}><Body act={act} /></Scene>;
}
