import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { bolt, box, lathe, merge, once, rod } from "../kit/geometry.ts";
import { glow, M } from "../kit/materials.ts";
import type { PartView, RigProps } from "../view.ts";
import { brake } from "./part.ts";
import { brakeShape, DISC_X } from "./shape.ts";

/*
 * 从车的左侧看：左边是车头。踏板推平衡杆，杆的两头各顶一个主缸，一个管前轮，一个管后轮。
 * 推在哪里就决定两边各分到多少：离哪头近，哪头就多。这正是赛车上调制动平衡的办法。
 */
/** 制动盘、主缸离台面中心多远：主缸挤在两个盘之间，台架才宽而矮，放得大 */
const DX = 0.335, X = 0.165, DISC_Y = 0.225, BAR_Y = 0.5, CYL = 0.125;
/** 箭头长度：每 N 多少 m */
const PER_N = 1 / 65000;
/** 踏板的箭头另用一把尺子，只表示推在哪里、推得多重 */
const PEDAL = 1 / 160000;
const kn = (n: number) => `${(n / 1000).toFixed(1)} kN`;

const stand = once(() => merge([
  box([0, 0.0125, 0], [1.16, 0.025, 0.24], 0.008),
  // 立柱托住制动盘中心和两个主缸
  ...[-1, 1].flatMap((s) => [
    box([s * DX, 0.13, -0.095], [0.05, 0.22, 0.03], 0.008), rod([s * DX, DISC_Y, -0.1], [s * DX, DISC_Y, 0.012], 0.028, 0.028, 32),
    box([s * X, BAR_Y / 2, -0.095], [0.04, BAR_Y - 0.03, 0.03], 0.008),
    box([s * X, BAR_Y - CYL + 0.03, -0.055], [0.05, 0.05, 0.08], 0.006), bolt([s * 0.54, 0.025, 0.08], [0, 1, 0], 0.008),
  ]),
]));
/** 主缸，原点在推杆顶端 */
const cylinder = once(() => merge([
  rod([0, 0, 0], [0, -0.05, 0], 0.006, 0.006, 16),
  lathe([[-0.15, 0.0001], [-0.15, 0.016], [-0.145, 0.021], [-0.05, 0.021], [-0.045, 0.024], [-0.036, 0.024], [-0.034, 0.008]], 32),
]));
/** 油管：主缸底部到卡钳 */
const hoses = once(() => merge([-1, 1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
  [[X, BAR_Y - 0.148, 0], [X + 0.012, BAR_Y - 0.172, 0.03], [X + 0.05, BAR_Y - 0.13, 0.05], [DX, DISC_Y + 0.215, 0.05], [DX + 0.15, DISC_Y + 0.145, 0.035], [DX + 0.17, DISC_Y + 0.055, 0.015]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z))), 40, 0.005, 10))));
const beam = once(() => merge([
  rod([-X, BAR_Y, 0], [X, BAR_Y, 0], 0.0095, 0.0095, 24), ...[-1, 1].map((s) => rod([s * X, BAR_Y, -0.016], [s * X, BAR_Y, 0.016], 0.0165, 0.0165, 28)),
]));
/** 踏板推杆抱住平衡杆的那一节 */
const fork = once(() => merge([rod([-0.013, 0, 0], [0.013, 0, 0], 0.0185, 0.0185, 32), rod([0, 0.012, 0], [0, 0.045, 0], 0.008, 0.008, 16)]));
const model = brake();

function Rig({ axle, setting, color, read }: RigProps<"brake">) {
  const m = M(), share = model.model(axle, setting), pivot = X * (1 - 2 * share);
  const paint = useMemo(() => glow(color), [color]);
  useEffect(() => () => paint.dispose(), [paint]);
  const v = useMemo(() => [0, 1, 2].map(() => new THREE.Vector3()), []);
  // 读数的 x 是合计，force 是前轴那一份
  const part = [() => read().force, () => read().x - read().force];
  return (
    // 台架的左边是车头，转半圈正对镜头
    <group rotation={[0, Math.PI, 0]}>
      <mesh geometry={stand()} material={m.painted} castShadow receiveShadow />
      <mesh geometry={hoses()} material={m.rubber} castShadow />
      <mesh geometry={beam()} material={m.steel} castShadow />
      <mesh geometry={fork()} material={paint} position={[pivot, BAR_Y, 0]} castShadow />
      <ForceArrow color={color} length={() => -read().x * PEDAL} tip={() => v[2].set(pivot, BAR_Y + 0.045, 0)} />
      {[-1, 1].map((s, i) => (
        <group key={s}>
          <mesh geometry={cylinder()} material={m.forged} position={[s * X, BAR_Y - 0.002, 0]} castShadow receiveShadow />
          {/* 盘面朝向镜头 */}
          <group position={[s * DX, DISC_Y, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[1, 1, -s]}>
            <group position={[-DISC_X, 0, 0]}>
              <mesh geometry={brakeShape.disc()} material={m.disc} castShadow receiveShadow />
              <mesh geometry={brakeShape.bell()} material={m.cast} castShadow />
              <mesh geometry={brakeShape.caliper()} material={paint} castShadow />
            </group>
          </group>
          {/* 地面往后拉住车轮的力，画在盘的正前面 */}
          <group position={[s * DX - 0.17, 0.045, 0.1]} rotation={[0, 0, -Math.PI / 2]}>
            <ForceArrow color={color} length={() => part[i]() * PER_N} tip={() => v[i].set(0, part[i]() * PER_N + 0.045, 0)} />
          </group>
        </group>
      ))}
    </group>
  );
}
export const brakeView = (): PartView<"brake"> => ({
  Rig, magnified: false,
  camera: { from: [-0.3, 0.85, -2.75], at: [0, 0.37, 0] },
  place: { a: [0, 0.74, 0], b: [0, 0, 0] },
  beside: { a: [0.62, 0, 0], b: [-0.62, 0, 0] }, flat: 1.8,
  tag: { a: [0.42, 0.52, 0], b: [0.42, 0.52, 0] },
  room: [[0, 0.7, 0]],
  // 台架转过半圈，所以前轴在 +x
  labels: [
    { text: ({ force }) => `前 ${kn(force)}`, at: [DX, DISC_Y, -0.08] }, { text: ({ x, force }) => `后 ${kn(x - force)}`, at: [-DX, DISC_Y, -0.08] },
    { text: "踏板", at: ({ x }) => [0.13, BAR_Y + 0.07 + x * PEDAL, 0] },
  ],
});
