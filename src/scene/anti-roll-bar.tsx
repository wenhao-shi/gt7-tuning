import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AXLE_Z, BAR, newFrames, solveBar, solveFrames, type AxleId } from "../physics/linkage.ts";
import { barEye, barHub, barMounts, buildBlade, buildTube, linkParts, splitAngle, tipMatrix } from "./bar-geometry.ts";
import { M } from "./materials.ts";
import { Sprung } from "./suspension.tsx";
import { CORNERS } from "./wheel.tsx";

type Roll = { current: number };

/**
 * 防倾杆本体：扭力管、夹头、刀片。原点在杆轴中点。
 * angles 每帧返回左右两端的总转角；整车和单件试验台用的是同一个组件。
 */
export function Bar({ axle, step, color, angles, ghost = false }: {
  axle: AxleId; step: number; color: string; angles: () => [number, number]; ghost?: boolean;
}) {
  const tube = useMemo(() => buildTube(axle, color), [axle, color]);
  const blades = useMemo(() => [buildBlade(axle, step), buildBlade(axle, step)], [axle, step]);
  const mat = useMemo(() => {
    // 哑光漆：高光太强会和白线混淆
    const base = { roughness: 0.72, metalness: 0, envMapIntensity: 0.55, transparent: ghost, opacity: ghost ? 0.5 : 1 };
    return { tube: new THREE.MeshStandardMaterial({ ...base, vertexColors: true }), blade: new THREE.MeshStandardMaterial({ ...base, color }) };
  }, [color, ghost]);
  useEffect(() => () => tube.g.dispose(), [tube]);
  useEffect(() => () => blades.forEach((b) => b.g.dispose()), [blades]);
  useEffect(() => () => { mat.tube.dispose(); mat.blade.dispose(); }, [mat]);
  const roots = useRef<(THREE.Group | null)[]>([]), tips = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    const parts = angles().map((a) => splitAngle(axle, step, a));
    tube.twist(parts[0].root, parts[1].root);
    parts.forEach((p, i) => {
      blades[i].bend(p.bend);
      if (roots.current[i]) roots.current[i]!.rotation.x = p.root;
      const t = tips.current[i];
      if (t) tipMatrix(p.bend, t.matrix);
    });
  });
  const m = M(), shade = !ghost;
  return (
    <>
      <mesh geometry={tube.g} material={mat.tube} castShadow={shade} receiveShadow={shade} />
      {[-1, 1].map((s, i) => (
        <group key={s} scale={[s, 1, 1]}>
          <group ref={(o) => { roots.current[i] = o; }} position={[BAR.reach, 0, 0]}>
            <mesh geometry={blades[i].g} material={mat.blade} castShadow={shade} receiveShadow={shade} />
            {!ghost && <mesh geometry={barHub(axle)} material={m.forged} castShadow receiveShadow />}
            <group ref={(o) => { tips.current[i] = o; }} matrixAutoUpdate={false}>
              {!ghost && <mesh geometry={barEye()} material={m.forged} castShadow />}
            </group>
          </group>
        </group>
      ))}
      {!ghost && barMounts.map((p) => (
        <mesh key={p.name} geometry={p.geo()} material={m[p.mat]} castShadow receiveShadow />
      ))}
    </>
  );
}

function DropLink({ side, axle, roll }: { side: number; axle: AxleId; roll: Roll }) {
  const m = M();
  const frames = useMemo(newFrames, []);
  useFrame(() => { solveFrames(axle, side * roll.current, 0, frames); });
  return (
    <group scale={[side, 1, 1]} position={[0, 0, AXLE_Z[axle]]}>
      {linkParts.map((p) => (
        <mesh key={p.name} name={p.name} geometry={p.geo()} material={m[p.mat]}
          ref={(o) => { if (o) o.matrix = frames[p.frame]; }} matrixAutoUpdate={false} castShadow receiveShadow />
      ))}
    </group>
  );
}

/** 原始设定的参照杆抬高这么多，与装在车上的杆错开 */
const REFERENCE_LIFT = 0.1;

/** 装在车上的防倾杆。reference 是半透明的原始设定参照，不是车上的零件 */
export function AntiRollBar({ axle, step, roll, color, reference = false }: {
  axle: AxleId; step: number; roll: Roll; color: string; reference?: boolean;
}) {
  return (
    <>
      <Sprung roll={roll}>
        <group position={[0, BAR.y + (reference ? REFERENCE_LIFT : 0), AXLE_Z[axle] + BAR.z]}>
          <Bar axle={axle} step={step} color={color} ghost={reference}
            angles={() => [solveBar(-roll.current), solveBar(roll.current)]} />
        </group>
      </Sprung>
      {!reference && CORNERS.filter((c) => c.axle === axle).map((c) => (
        <DropLink key={c.side} side={c.side} axle={axle} roll={roll} />
      ))}
    </>
  );
}
