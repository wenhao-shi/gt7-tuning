import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GT3 } from "../../library/index.ts";
import { arbState } from "../../parts/index.ts";
import { ball, barShape, box, buildSpring, C, M, merge, once, rod, tyreShape } from "../../parts/shape.ts";
import { ForceArrow } from "../../parts/view.ts";
import { BAR_ARM, REF, STEPS } from "../car.ts";
import type { Act } from "../figures/acts.ts";
import { Scene, useEase, type View } from "./Scene.tsx";

/*
 * 防倾杆在车上怎么受力。坐在车身上看：车身不动，车轮相对它上下走。
 * 杆的形状、管和胳膊各变形多少，都是实验室那一套；摆臂只画了下面一根，位置大致对，杠杆比是真的。
 */
const SPEC = GT3.arb.f.value, HALF = REF.track / 2, RATIO = BAR_ARM / HALF;
/** 画面里车轮上下走多远 m。真车只有它的几分之一 */
const TRAVEL = 0.105;
const BAR = { y: 0.43, z: SPEC.arm }, PIVOT = 0.27, HUB = 0.66, LINK = SPEC.length / 2, ARM_Y = 0.17;
const HANG = 0.45, TOP = 0.66;

/** 车身：都放在杆的后面，不挡住它。托着防倾杆的横梁、挂摆臂的两根纵梁、从后面伸过来的弹簧上座 */
const BACK = 0.36, body = once(() => merge([
  box([0, BAR.y - 0.062, BAR.z + 0.05], [0.92, 0.034, 0.26], 0.006), box([0, TOP + 0.02, BACK], [HANG * 2 + 0.16, 0.04, 0.05], 0.008),
  ...[-1, 1].flatMap((s) => [box([s * PIVOT, ARM_Y, 0.1], [0.05, 0.05, 0.56], 0.006), box([s * PIVOT, (ARM_Y + TOP) / 2, BACK], [0.04, TOP - ARM_Y, 0.04], 0.005)]),
]));
const seat = once(() => merge([box([HANG, TOP + 0.02, BACK / 2], [0.1, 0.034, BACK + 0.1], 0.008)]));
const lower = once(() => merge([rod([0, 0, -0.15], [HUB - PIVOT, 0, 0], 0.014), rod([0, 0, 0.17], [HUB - PIVOT, 0, 0], 0.014), rod([LINK - PIVOT, 0, -0.03], [LINK - PIVOT, 0, 0.03], 0.012), rod([HANG - PIVOT, 0, -0.085], [HANG - PIVOT, 0, 0.085], 0.012), ball([HUB - PIVOT, 0, 0], 0.024)]));
const upright = once(() => merge([rod([HUB, ARM_Y, 0], [HUB, 0.33, 0], 0.017), rod([HUB, 0.33, 0], [HALF - 0.02, 0.33, 0], 0.03)]));
const link = once(() => merge([rod([0, 0, 0], [0, 1, 0], 0.0075)]));

function Parts({ act }: { act: Act }) {
  const invalidate = useThree((s) => s.invalidate), ease = useEase(), m = M(), bar = barShape(SPEC);
  const goal = { heave: act === "heave" ? 1 : 0, roll: act === "roll" || act === "blade" ? 1 : 0, step: act === "blade" ? STEPS.f : 1 };
  const now = useRef({ heave: 0, roll: 0, step: 1 }), drawn = useRef(NaN), side = useRef<Record<string, (THREE.Object3D | null)[]>>({ wheel: [], arm: [], link: [], root: [], tip: [] });
  const keep = (name: string, i: number) => (o: THREE.Object3D | null) => { side.current[name]![i] = o; };
  const paint = useMemo(() => ({ tube: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), blade: new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }) }), []);
  const tube = useMemo(() => bar.buildTube(C.b), [bar]), springs = useMemo(() => [0, 1].map(() => buildSpring(GT3.spring.value, 220e3)), []);
  // 转胳膊时要重做形状：每四分之一档做一次，看起来就是连续的
  const blades = useRef<ReturnType<typeof bar.buildBlade>[]>([]), blade = useRef<(THREE.Mesh | null)[]>([]);
  const tips = useMemo(() => [new THREE.Vector3(), new THREE.Vector3()], []), push = useRef(0);
  useEffect(() => () => { tube.g.dispose(); springs.forEach((s) => s.g.dispose()); blades.current.forEach((b) => b.g.dispose()); paint.tube.dispose(); paint.blade.dispose(); }, [tube, springs, paint]);
  useEffect(() => invalidate(), [act, invalidate]);
  useFrame((_, dt) => {
    const n = now.current;
    n.heave = ease(n.heave, goal.heave, dt); n.roll = ease(n.roll, goal.roll, dt); n.step = ease(n.step, goal.step, dt);
    const step = Math.round(n.step * 4) / 4;
    if (step !== drawn.current) { blades.current.forEach((b) => b.g.dispose()); blades.current = [0, 1].map(() => bar.buildBlade(step)); blade.current.forEach((o, i) => { if (o) o.geometry = blades.current[i]!.g; }); drawn.current = step; }
    const go = [-1, 1].map((s) => (n.heave + s * n.roll) * TRAVEL), turn = go.map((z) => Math.asin((z * RATIO) / SPEC.arm));
    // 两边一起转的部分不让杆变形，只有相差的部分才拧管子、弯胳膊
    const both = (turn[0]! + turn[1]!) / 2, half = (turn[1]! - turn[0]!) / 2, share = arbState(SPEC, step, 1e-3).tubeShare;
    const root = [both - half * share, both + half * share], bend = [-half * (1 - share), half * (1 - share)];
    push.current = Math.max(0, n.roll);
    tube.twist(root[0]!, root[1]!);
    [-1, 1].forEach((s, i) => {
      const z = go[i]!, { wheel, arm, link, root: r, tip } = side.current, a = Math.asin(z / (HUB - PIVOT));
      blades.current[i]!.bend(bend[i]!); r![i]!.rotation.x = root[i]!; bar.tipMatrix(bend[i]!, tip![i]!.matrix); tip![i]!.matrixWorldNeedsUpdate = true;
      wheel![i]!.position.y = z; arm![i]!.rotation.z = a;
      // 弹簧下端跟着摆臂
      springs[i]!.set(TOP - ARM_Y - (HANG - PIVOT) * Math.sin(a) - 0.02); const l = link![i]!, foot = ARM_Y + (LINK - PIVOT) * Math.sin(a);
      tips[i]!.set(s * LINK, BAR.y + SPEC.arm * Math.sin(turn[i]!), BAR.z - SPEC.arm * Math.cos(turn[i]!));
      l.position.set(LINK, foot, 0); l.scale.y = tips[i]!.y - foot;
    });
  }, -1);
  return (
    <>
      <mesh geometry={body()} material={m.painted} />
      <group position={[0, BAR.y, BAR.z]}>
        <mesh geometry={tube.g} material={paint.tube} />
        {bar.mounts.map((p) => <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} />)}
        {[-1, 1].map((s, i) => <group key={s} scale={[s, 1, 1]}><group ref={keep("root", i)} position={[LINK, 0, 0]}>
          <mesh ref={(o) => { blade.current[i] = o; if (o && blades.current[i]) o.geometry = blades.current[i]!.g; }} material={paint.blade} /><mesh geometry={bar.hub()} material={m.forged} />
          <group ref={keep("tip", i)} matrixAutoUpdate={false}><mesh geometry={bar.eye()} material={m.forged} /></group>
        </group></group>)}
      </group>
      {[-1, 1].map((s, i) => (
        <group key={s} scale={[s, 1, 1]}>
          <group ref={keep("wheel", i)}><mesh geometry={upright()} material={m.cast} /><group position={[HALF, 0.33, 0]}><mesh geometry={tyreShape.tire()} material={m.rubber} /><mesh geometry={tyreShape.rim()} material={m.steel} /><mesh geometry={tyreShape.mark()} material={m.mark} /></group></group>
          <group ref={keep("arm", i)} position={[PIVOT, ARM_Y, 0]}><mesh geometry={lower()} material={m.forged} /></group>
          <group ref={keep("link", i)}><mesh geometry={link()} material={m.steel} /></group>
          {/* 凑近看胳膊时，弹簧正好挡在前面，先拿掉 */}
          <group visible={act !== "blade"}><mesh geometry={seat()} material={m.painted} /><mesh geometry={springs[i]!.g} material={m.spring} position={[HANG, TOP, 0]} rotation-x={Math.PI} /></group>
        </group>
      ))}
      {/* 杆对两边连杆的力：抬起的一边往下压，落下的一边往上拉 */}
      {[0, 1].map((i) => <ForceArrow key={i} color={C.text} tip={() => tips[i]!} length={() => (act === "roll" || act === "blade" ? push.current * (i ? -0.2 : 0.2) : 0)} />)}
    </>
  );
}

/** 前三步看整根轴；转胳膊那一步凑近看一头 */
const WIDE: View = { from: [0.45, 0.85, -1.9], at: [0.06, 0.38, 0], half: [1.17, 0.5] }, CLOSE: View = { from: [-0.9, 0.9, -0.6], at: [0.5, 0.43, 0.1], half: [0.32, 0.18] };
export default function Mechanism({ act, label }: { act: Act; label: string }) {
  return <Scene label={label} view={act === "blade" ? CLOSE : WIDE}><Parts act={act} /></Scene>;
}
