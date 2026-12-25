import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { bolt, box, merge, once, rod } from "../kit/geometry.ts";
import { glow, M } from "../kit/materials.ts";
import type { Reading } from "../types.ts";
import type { PartView, RigProps } from "../view.ts";
import { ballast, type BallastSpec } from "./part.ts";
import { pan, PLATE, SCALE, silhouette, slab, wheel } from "./shape.ts";

/** 秤的托板离台面多高。下面的箭头是秤把车托住的力 */
const PAN_Y = 0.35;
/** 箭头长度：每 kg 多少 m */
const PER_KG = 1 / 3800;
/** 最多几块钢板 */
const MOST = 10;
const TIP = new THREE.Vector3(0, PAN_Y - 0.02, 0);
/** 前后两根轴各承重多少 kg。读数的 x 是放上去的 kg，force 是前轴占比 */
const loads = (mass: number, { x, force }: Reading) => [(mass + x) * force, (mass + x) * (1 - force)];
const base = once(() => merge([box([0, 0.0125, 0], [1.02, 0.025, 0.26], 0.008), ...[-0.47, 0.47].map((x) => bolt([x, 0.025, 0.09], [0, 1, 0], 0.008))]));

export function ballastView(spec: BallastSpec): PartView<"ballast"> {
  const part = ballast(spec);
  function Rig({ axle, setting, color, force = color, read }: RigProps<"ballast">) {
    const m = M(), car = setting.car!, half = car.wheelbase / 2, x = part.model(axle, setting).at * SCALE;
    const body = useMemo(() => silhouette(half), [half]);
    useEffect(() => () => body.dispose(), [body]);
    const plates = useRef<THREE.InstancedMesh>(null), at = useMemo(() => new THREE.Matrix4(), []);
    const paint = useMemo(() => glow(color), [color]);
    useEffect(() => () => paint.dispose(), [paint]);
    useFrame(() => {
      const p = plates.current;
      if (!p) return;
      const kg = read().x, n = Math.ceil(kg / PLATE.kg - 1e-6);
      p.count = Math.min(n, MOST);
      // 最上面一块可能不满，画薄一些
      for (let i = 0; i < p.count; i++) p.setMatrixAt(i, at.makeScale(1, PLATE.h * Math.min(1, kg / PLATE.kg - i), 1).setPosition(0, i * PLATE.h, 0));
      p.instanceMatrix.needsUpdate = true;
    });
    const floor = PAN_Y + 0.2 * SCALE;
    return (
      // 台架的左边是车头，转半圈正对镜头
      <group rotation={[0, Math.PI, 0]}>
        <mesh geometry={base()} material={m.painted} castShadow receiveShadow />
        {/* 导柱让托板只能上下动 */}
        {[-1, 1].map((s, i) => (
          <group key={s} position={[s * half * SCALE, 0, 0]}>
            {[-0.065, 0.065].map((d) => <mesh key={d} geometry={post()} material={m.steel} position={[d, 0, -0.06]} castShadow />)}
            <group position={[0, PAN_Y, 0]}>
              <mesh geometry={pan()} material={m.forged} castShadow receiveShadow />
              <mesh geometry={wheel()} material={m.rubber} castShadow />
            </group>
            <ForceArrow color={force} length={() => loads(car.mass, read())[i] * PER_KG} tip={() => TIP} />
          </group>
        ))}
        <mesh geometry={body} position={[0, PAN_Y, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#59616F" metalness={0.4} roughness={0.5} />
        </mesh>
        <instancedMesh ref={plates} args={[slab(), paint, MOST]} position={[x, floor, 0.09]} frustumCulled={false} />
        {/* 两根轴的正中，位置 0 */}
        <mesh geometry={middle()} material={m.zinc} position={[0, floor - 0.012, 0.075]} />
      </group>
    );
  }
  return {
    Rig, magnified: false,
    camera: { from: [-0.7, 0.75, -3], at: [0, 0.37, 0] },
    place: { a: [0, 0.74, 0], b: [0, 0, 0] },
    beside: { a: [0.6, 0, 0], b: [-0.6, 0, 0] }, flat: 1.7,
    tag: { a: [0, 0.2, 0], b: [0, 0.2, 0] },
    // 台架转过半圈，所以前轴在 +x
    labels: ({ setting: { car } }) => [1, -1].map((s, i) => ({
      text: (now) => `${i ? "后" : "前"} ${loads(car!.mass, now)[i].toFixed(0)} kg`, at: [s * (car!.wheelbase / 2) * SCALE, 0.02, -0.14],
    })),
  };
}
const post = once(() => rod([0, 0.02, 0], [0, PAN_Y - 0.01, 0], 0.006, 0.006, 16));
const middle = once(() => box([0, 0, 0], [0.005, 0.03, 0.05], 0.001));
