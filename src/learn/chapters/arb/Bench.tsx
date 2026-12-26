import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { barShape, box, C, M, merge, once } from "../../../parts/shape.ts";
import { ForceArrow } from "../../../parts/view.ts";
import { Label } from "../../three/Label.tsx";
import { Scene, useEase } from "../../three/Scene.tsx";
import { ARM, armAt, armLine, BENCH_VIEW, bent, dial, dialCentre, PUSH, REACH, RULER } from "./bench.ts";
import { bladeAngle } from "../../../parts/index.ts";
import { SPEC } from "./mechanism.ts";
import { STOCK } from "./model.ts";

/** 台架：一根横梁，两个支座托住卡箍 */
const stand = once(() => merge([box([0, -0.19, 0], [0.86, 0.03, 0.14], 0.006), ...[-1, 1].map((s) => box([s * SPEC.mount, -0.11, 0], [0.06, 0.13, 0.09], 0.006))]));
const WAS = bent(STOCK.f), ORIGINAL = armAt(1, WAS.root, WAS.bend), TOP = Math.sin(WAS.root) * ARM;

/** 尖端旁边的一段尺子，从 from 到 to */
const Piece = ({ from, to, z, color, grab }: { from: number; to: number; z: number; color: string; grab?: (o: THREE.Mesh | null) => void }) => (
  <mesh ref={grab} position={[REACH, (from + to) / 2, z]} scale={[1, to - from, 1]}><boxGeometry args={[0.004, 1, 0.011]} /><meshBasicMaterial color={color} /></mesh>
);

function Bar({ step }: { step: number }) {
  const invalidate = useThree((s) => s.invalidate), ease = useEase(), m = M(), bar = barShape(SPEC), now = useRef(step), drawn = useRef(NaN);
  const roots = useRef<(THREE.Group | null)[]>([]), tips = useRef<(THREE.Group | null)[]>([]), meshes = useRef<(THREE.Mesh | null)[]>([]), blades = useRef<ReturnType<typeof bar.buildBlade>[]>([]), piece = useRef<THREE.Mesh | null>(null);
  const paint = useMemo(() => ({ tube: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), blade: new THREE.MeshStandardMaterial({ color: C.b, roughness: 0.5, emissive: C.b, emissiveIntensity: 0.42 }) }), []);
  const tube = useMemo(() => bar.buildTube(C.steel), [bar]), ends = useMemo(() => [new THREE.Vector3(), new THREE.Vector3()], []);
  useEffect(() => () => { tube.g.dispose(); blades.current.forEach((b) => b.g.dispose()); paint.tube.dispose(); paint.blade.dispose(); }, [tube, paint]);
  useEffect(() => invalidate(), [step, invalidate]);
  useFrame((_, dt) => {
    now.current = ease(now.current, step, dt);
    // 转胳膊要重做形状：每四分之一档做一次，看起来就是连续的
    const s = Math.round(now.current * 4) / 4;
    if (s === drawn.current) return;
    drawn.current = s;
    blades.current.forEach((b) => b.g.dispose()); blades.current = [0, 1].map(() => bar.buildBlade(s)); meshes.current.forEach((o, i) => { if (o) o.geometry = blades.current[i]!.g; });
    const { root, bend } = bent(s);
    tube.twist(-root, root);
    [-1, 1].forEach((k, i) => {
      blades.current[i]!.bend(k * bend); roots.current[i]!.rotation.x = k * root; bar.tipMatrix(k * bend, tips.current[i]!.matrix); tips.current[i]!.matrixWorldNeedsUpdate = true;
      const [, y, z] = armAt(k as 1 | -1, root, bend).at(-1)!; ends[i]!.set(k * REACH, y - k * 0.018, z);
    });
    const top = ends[1]!.y + 0.018; piece.current!.scale.y = top - TOP; piece.current!.position.y = (top + TOP) / 2;
  }, -1);
  const { root, bend } = bent(step), top = armLine(root, bend).at(-1)![0], was = ORIGINAL.at(-1)![1];
  return (
    <>
      <mesh geometry={stand()} material={m.painted} />
      <mesh geometry={tube.g} material={paint.tube} />
      {bar.mounts.map((p) => <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} />)}
      {[-1, 1].map((s, i) => <group key={s} scale={[s, 1, 1]}><group ref={(o) => { roots.current[i] = o; }} position={[REACH, 0, 0]}>
        <mesh ref={(o) => { meshes.current[i] = o; if (o && blades.current[i]) o.geometry = blades.current[i]!.g; }} material={paint.blade} /><mesh geometry={bar.hub()} material={m.forged} />
        <group ref={(o) => { tips.current[i] = o; }} matrixAutoUpdate={false}><mesh geometry={bar.eye()} material={m.forged} /></group>
      </group></group>)}
      {/* 原始档位的胳膊；没受力时、只有管子拧时，尖端在哪里 */}
      <Line points={ORIGINAL} color={C.a} lineWidth={3} dashed dashSize={0.016} gapSize={0.01} depthTest={false} renderOrder={2} />
      <Line points={[[REACH, 0, 0], [REACH, 0, RULER - 0.03]]} color={C.dim} lineWidth={1} />
      <Line points={[[REACH, 0, 0], [REACH, TOP, -Math.cos(root) * ARM], [REACH, TOP, RULER - 0.03]]} color={C.dim} lineWidth={1} />
      <Piece from={0} to={TOP - 0.002} z={RULER} color={C.steel} />
      <Piece grab={(o) => { piece.current = o; }} from={TOP} to={top} z={RULER} color={C.b} />
      <Piece from={TOP} to={was} z={RULER - 0.02} color={C.a} />
      {/* 滑块拖的就是这个角：0° 是平放，90° 是立直 */}
      <Line points={[dialCentre(step), dial(step, 0, 0.09)]} color={C.text} lineWidth={1.5} dashed dashSize={0.006} gapSize={0.005} depthTest={false} renderOrder={3} />
      <Line points={[dialCentre(step), dial(step, 1, 0.09)]} color={C.text} lineWidth={2} depthTest={false} renderOrder={3} />
      {step > 1 && <Line points={Array.from({ length: 17 }, (_, i) => dial(step, i / 16))} color={C.text} lineWidth={2} depthTest={false} renderOrder={3} />}
      <Label lit s="arb/th" at={dial(step, 0.5, 0.125)}>{`θ = ${Math.round((bladeAngle(SPEC, step) * 180) / Math.PI)}°`}</Label>
      <Label at={[REACH, TOP / 2, RULER - 0.1]}>管子拧的</Label><Label lit at={[REACH, Math.max(top, was) - 0.012, RULER - 0.1]}>胳膊弯的</Label>
      {[-1, 1].map((k, i) => <ForceArrow key={k} color={C.text} tip={() => ends[i]!} length={() => k * PUSH} />)}
    </>
  );
}
/** 试验台：两端受一样大的力。灰的是管子，红的是现在的胳膊，蓝虚线是原始档位的胳膊 */
export default function Bench({ step }: { step: number }) {
  return <Scene label={`防倾杆两端受 1 kN，胳膊在第 ${step} 档，和原始的第 ${STOCK.f} 档叠在一起`} view={BENCH_VIEW}><Bar step={step} /></Scene>;
}
