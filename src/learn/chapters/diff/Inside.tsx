import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { box, C, lathe, M, merge, once, rod } from "../../../parts/shape.ts";
import { ForceArrow } from "../../../parts/view.ts";
import { Scene, useEase } from "../../three/Scene.tsx";
import { ARROW, faceX, GOAL, PIN, PIN_AT, PLATE, plateAt, RING, ringShift, SIDE, SPIDER, viewOf, type Act } from "./inside.ts";

/* 差速器里面。齿轮、坡道、离合片按 inside.ts 的尺寸画 */
/** 壳体：装下所有东西的筒，跟着大齿轮转。朝着我们的一半切掉，切口封平 */
const shell = once(() => {
  const x = PLATE.last + PLATE.thick, wall = 0.004, r = RING.r1 + 0.002, from = 1.1, long = 3, hole = PLATE.r0 + 0.001;
  const edge: [number, number][] = [[-x - wall, hole], [-x - wall, r + wall], [x + wall, r + wall], [x + wall, hole], [x, hole], [x, r], [-x, r], [-x, hole], [-x - wall, hole]];
  const round = new THREE.LatheGeometry(edge.map(([x, r]) => new THREE.Vector2(r, x)), 60, from, long); round.deleteAttribute("uv");
  const cap = (at: number) => new THREE.ShapeGeometry(new THREE.Shape(edge.map(([x, r]) => new THREE.Vector2(x, r)))).rotateX(at + Math.PI / 2);
  return merge([toCreasedNormals(round, 0.6).rotateZ(-Math.PI / 2), cap(from), cap(from + long)]);
});
/** 锥齿轮：尖端在原点，轴沿 +x。far 是大端离原点多远，r 是大端的节圆半径 */
const bevel = (far: number, r: number, teeth: number) => {
  const tilt = Math.atan2(r, far), from = 0.62, long = Math.hypot(far, r) * (1 - from), mid = (1 + from) / 2, wide = (Math.PI * r * mid * 0.92) / teeth;
  return merge([
    lathe([[far * from, 0.0001], [far * from, r * from - 0.0012], [far, r - 0.0012], [far + 0.004, r - 0.006], [far + 0.004, 0.0001]], 40).rotateZ(-Math.PI / 2),
    ...Array.from({ length: teeth }, (_, i) => box([0, 0, 0], [long, 0.0042, wide], 0.0008).rotateZ(tilt).translate(far * mid, r * mid, 0).rotateX((i / teeth) * Math.PI * 2)),
  ]);
};
const side = once(() => bevel(SPIDER, SIDE, 16)), spider = once(() => bevel(SIDE, SPIDER, 10).rotateZ(Math.PI / 2));
/** 半轴：里头的齿轮套、外头的法兰，法兰上一道浅色的线用来看转没转 */
const shaft = once(() => merge([rod([SPIDER, 0, 0], [PLATE.last + 0.01, 0, 0], PLATE.r0 - 0.001, PLATE.r0 - 0.001, 32), rod([PLATE.last, 0, 0], [0.18, 0, 0], 0.0145, 0.0145, 28), rod([0.172, 0, 0], [0.186, 0, 0], 0.044, 0.044, 48)]));
const mark = once(() => merge([box([0.1865, 0.022, 0], [0.0015, 0.04, 0.006], 0.0005), box([0.179, 0.044, 0], [0.014, 0.0015, 0.008], 0.0005), box([0.125, 0.0145, 0], [0.03, 0.0012, 0.004], 0.0004)]));
const plate = PLATE.r1.map((r) => once(() => lathe([[0, PLATE.r0], [0, r], [PLATE.thick, r], [PLATE.thick, PLATE.r0], [0, PLATE.r0]], 56).rotateZ(-Math.PI / 2)));
const cross = once(() => merge([rod([0, -0.046, 0], [0, 0.046, 0], PIN, PIN, 28), rod([0, 0, -0.046], [0, 0, 0.046], PIN, PIN, 28)]));
/** 压盘：一个厚圈，朝里的一面开四个 V 形口，十字轴的四个头卡在里面 */
const pressure = once(() => {
  const n = 480, at: number[] = [];
  const corner = (i: number, r: number, front: boolean) => { const q = (i / n) * Math.PI * 2, near = Math.round(q / (Math.PI / 2)) * (Math.PI / 2); return [front ? faceX(r * Math.sin(q - near)) : RING.back, r * Math.cos(q), r * Math.sin(q)]; };
  const loop = [[RING.r0, true], [RING.r1, true], [RING.r1, false], [RING.r0, false]] as const;
  for (let i = 0; i < n; i++) loop.forEach(([r, front], k) => { const [r2, front2] = loop[(k + 1) % 4]!, a = corner(i, r, front), b = corner(i, r2, front2), c = corner(i + 1, r2, front2), d = corner(i + 1, r, front); at.push(...a, ...c, ...b, ...a, ...d, ...c); });
  return toCreasedNormals(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(at, 3)), 0.5);
});

function Parts({ act }: { act: Act }) {
  const invalidate = useThree((s) => s.invalidate), ease = useEase(), m = M(), now = useRef({ squeeze: 0, pin: 0, turn: 0 }), goal = GOAL[act];
  const red = useMemo(() => new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42, side: THREE.DoubleSide }), []);
  const grey = useMemo(() => { const g = M().painted.clone(); g.side = THREE.DoubleSide; return g; }, []);
  const shafts = useRef<(THREE.Group | null)[]>([]), rings = useRef<(THREE.Object3D | null)[]>([]), stacks = useRef<(THREE.Group | null)[]>([]), pins = useRef<THREE.Group>(null), spiders = useRef<(THREE.Object3D | null)[]>([]);
  const out = useMemo(() => [new THREE.Vector3(), new THREE.Vector3()], []), push = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => () => { red.dispose(); grey.dispose(); }, [red, grey]);
  useEffect(() => invalidate(), [act, invalidate]);
  const hot = act === "ramp" || act === "coast", way = act === "coast" ? 1 : -1, long = act === "coast" ? ARROW.out.coast : ARROW.out.ramp;
  useFrame((_, dt) => {
    // 转动要慢，才看得出两边方向相反
    const n = now.current = { squeeze: ease(now.current.squeeze, goal.squeeze, dt), pin: ease(now.current.pin, goal.pin, dt), turn: ease(now.current.turn, goal.turn, dt / 4) };
    [0, 1].forEach((i) => {
      const s = i ? 1 : -1;
      shafts.current[i]?.rotation.set(s * n.turn + n.pin, 0, 0); if (rings.current[i]) rings.current[i]!.position.x = ringShift(n.squeeze);
      stacks.current[i]?.children.forEach((o, k) => { o.position.x = plateAt(k, n.squeeze); });
      out[i]!.set(0.052 + ringShift(n.squeeze) + long, 0, RING.r1 + 0.004);
    });
    if (pins.current) pins.current.rotation.x = n.pin;
    // 小齿轮和半轴的齿轮咬着：半轴转 1 圈，它转 16/10 圈
    spiders.current.forEach((o) => { if (o) o.rotation.y = -n.turn * 1.6; });
    push.set(0, -PIN_AT * Math.sin(n.pin) + way * 0.034, RING.r1 + 0.004);
  }, -1);
  return (
    <>
      <mesh geometry={shell()} material={grey} />
      <group ref={pins}><mesh geometry={cross()} material={hot ? m.zinc : m.steel} />{[0, 1, 2, 3].map((k) => <group key={k} rotation-x={(k * Math.PI) / 2}><mesh ref={(o) => { spiders.current[k] = o; }} geometry={spider()} material={act === "gears" ? red : m.forged} /></group>)}</group>
      {[-1, 1].map((s, i) => (
        <group key={s} scale={[s, 1, 1]}>
          <group ref={(o) => { shafts.current[i] = o; }}><mesh geometry={shaft()} material={m.cast} /><mesh geometry={side()} material={act === "gears" ? red : m.forged} /><mesh geometry={mark()}><meshBasicMaterial color={C.text} /></mesh></group>
          <group ref={(o) => { stacks.current[i] = o; }} visible={act !== "gears"}>{Array.from({ length: PLATE.count }, (_, k) => <mesh key={k} geometry={plate[k % 2]!()} material={act === "plates" && k % 2 === 0 ? red : k % 2 ? m.steel : m.cast} />)}</group>
          <group ref={(o) => { rings.current[i] = o; }} visible={hot}><mesh geometry={pressure()} material={red} /></group>
        </group>
      ))}
      {/* 十字轴挤坡道，坡道把两个压盘往外推。箭头的头大小固定，凑得近就缩小 */}
      {hot && <group scale={0.3}><Push tip={push} length={way * 0.05} />{[0, 1].map((i) => <group key={i} rotation-z={i ? -Math.PI / 2 : Math.PI / 2}><Push tip={out[i]!} length={long / 0.3 - 0.045} along /></group>)}</group>}
    </>
  );
}
/** along：在转过 90° 的一组里，沿 x 的位置要换到 y 上 */
function Push({ tip, length, along = false }: { tip: THREE.Vector3; length: number; along?: boolean }) {
  const at = useMemo(() => new THREE.Vector3(), []);
  return <ForceArrow color={C.text} length={() => length} tip={() => (along ? at.set(0, tip.x, tip.z) : at.copy(tip)).multiplyScalar(1 / 0.3)} />;
}
export default function Inside({ act, label }: { act: Act; label: string }) {
  return <Scene label={label} view={viewOf(act)}><Parts act={act} /></Scene>;
}
