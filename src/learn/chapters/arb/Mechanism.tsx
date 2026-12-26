import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GT3 } from "../../../library/index.ts";
import { ball, barShape, box, buildSpring, C, M, merge, once, rod, tyreShape } from "../../../parts/shape.ts";
import { ForceArrow } from "../../../parts/view.ts";
import type { Scrub } from "../../kit/scrub.ts";
import { Scene } from "../../three/Scene.tsx";
import { ARM_Y, BAR, HALF, HANG, HUB, LINK, motionAt, PIVOT, pose, SPEC, TOP, viewAt, WHEEL_Y } from "./mechanism.ts";

/* 防倾杆在车上怎么受力。杆的形状、管和胳膊各变形多少，都是实验室那一套；位置和动作在 mechanism.ts */
/** 车身：都放在杆的后面，不挡住它。托着防倾杆的横梁、挂摆臂的两根纵梁、从后面伸过来的弹簧上座 */
const BACK = 0.36, body = once(() => merge([
  box([0, BAR.y - 0.062, BAR.z + 0.05], [0.92, 0.034, 0.26], 0.006), box([0, TOP + 0.02, BACK], [HANG * 2 + 0.16, 0.04, 0.05], 0.008),
  ...[-1, 1].flatMap((s) => [box([s * PIVOT, ARM_Y, 0.1], [0.05, 0.05, 0.56], 0.006), box([s * PIVOT, (ARM_Y + TOP) / 2, BACK], [0.04, TOP - ARM_Y, 0.04], 0.005)]),
]));
const seat = once(() => merge([box([HANG, TOP + 0.02, BACK / 2], [0.1, 0.034, BACK + 0.1], 0.008)]));
const lower = once(() => merge([rod([0, 0, -0.15], [HUB - PIVOT, 0, 0], 0.014), rod([0, 0, 0.17], [HUB - PIVOT, 0, 0], 0.014), rod([LINK - PIVOT, 0, -0.03], [LINK - PIVOT, 0, 0.03], 0.012), rod([HANG - PIVOT, 0, -0.085], [HANG - PIVOT, 0, 0.085], 0.012), ball([HUB - PIVOT, 0, 0], 0.024)]));
const upright = once(() => merge([rod([HUB, ARM_Y, 0], [HUB, WHEEL_Y, 0], 0.017), rod([HUB, WHEEL_Y, 0], [HALF - 0.02, WHEEL_Y, 0], 0.03)]));
const link = once(() => merge([rod([0, 0, 0], [0, 1, 0], 0.0075)]));

function Parts({ at }: { at: Scrub }) {
  const invalidate = useThree((s) => s.invalidate), m = M(), bar = barShape(SPEC);
  const drawn = useRef(NaN), hidden = useRef<(THREE.Object3D | null)[]>([]), side = useRef<Record<string, (THREE.Object3D | null)[]>>({ wheel: [], arm: [], link: [], root: [], tip: [] });
  const keep = (name: string, i: number) => (o: THREE.Object3D | null) => { side.current[name]![i] = o; };
  const paint = useMemo(() => ({ tube: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }), blade: new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }) }), []);
  const tube = useMemo(() => bar.buildTube(C.b), [bar]), springs = useMemo(() => [0, 1].map(() => buildSpring(GT3.spring.value, 220e3)), []);
  // 转胳膊时要重做形状：每四分之一档做一次，看起来就是连续的
  const blades = useRef<ReturnType<typeof bar.buildBlade>[]>([]), blade = useRef<(THREE.Mesh | null)[]>([]);
  const tips = useMemo(() => [new THREE.Vector3(), new THREE.Vector3()], []), push = useRef([0, 0]);
  useEffect(() => () => { tube.g.dispose(); springs.forEach((s) => s.g.dispose()); blades.current.forEach((b) => b.g.dispose()); paint.tube.dispose(); paint.blade.dispose(); }, [tube, springs, paint]);
  useEffect(() => { invalidate(); return at.on(() => invalidate()); }, [at, invalidate]);
  useFrame(() => {
    const n = motionAt(at.t);
    const step = Math.round(n.step * 4) / 4;
    if (step !== drawn.current) { blades.current.forEach((b) => b.g.dispose()); blades.current = [0, 1].map(() => bar.buildBlade(step)); blade.current.forEach((o, i) => { if (o) o.geometry = blades.current[i]!.g; }); drawn.current = step; }
    const p = pose({ ...n, step }), { root, bend } = p;
    push.current = p.push;
    // 凑近看胳膊时，弹簧正好挡在前面，先拿掉
    for (const o of hidden.current) if (o) o.visible = at.t < 2.3;
    tube.twist(...root);
    [0, 1].forEach((i) => {
      const { wheel, arm, link, root: r, tip } = side.current, a = p.swing[i]!;
      blades.current[i]!.bend(bend[i]!); r![i]!.rotation.x = root[i]!; bar.tipMatrix(bend[i]!, tip![i]!.matrix); tip![i]!.matrixWorldNeedsUpdate = true;
      wheel![i]!.position.y = p.go[i]!; arm![i]!.rotation.z = a;
      // 弹簧下端跟着摆臂
      springs[i]!.set(TOP - ARM_Y - (HANG - PIVOT) * Math.sin(a) - 0.02); const l = link![i]!, foot = ARM_Y + (LINK - PIVOT) * Math.sin(a);
      tips[i]!.set(...p.tips[i]!);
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
          <group ref={keep("wheel", i)}><mesh geometry={upright()} material={m.cast} /><group position={[HALF, WHEEL_Y, 0]}><mesh geometry={tyreShape.tire()} material={m.rubber} /><mesh geometry={tyreShape.rim()} material={m.steel} /><mesh geometry={tyreShape.mark()} material={m.mark} /></group></group>
          <group ref={keep("arm", i)} position={[PIVOT, ARM_Y, 0]}><mesh geometry={lower()} material={m.forged} /></group>
          <group ref={keep("link", i)}><mesh geometry={link()} material={m.steel} /></group>
          <group ref={(o) => { hidden.current[i] = o; }}><mesh geometry={seat()} material={m.painted} /><mesh geometry={springs[i]!.g} material={m.spring} position={[HANG, TOP, 0]} rotation-x={Math.PI} /></group>
        </group>
      ))}
      {/* 杆对两边连杆的力：抬起的一边往下压，落下的一边往上拉 */}
      {[0, 1].map((i) => <ForceArrow key={i} color={C.text} tip={() => tips[i]!} length={() => push.current[i]!} />)}
    </>
  );
}

/** 动作和镜头都跟着读到的地方走，不自己播放 */
export default function Mechanism({ at, label }: { at: Scrub; label: string }) {
  return <Scene label={label} view={() => viewAt(at.t)}><Parts at={at} /></Scene>;
}
