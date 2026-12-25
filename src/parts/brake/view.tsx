import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { bolt, box, lathe, merge, once, rod } from "../kit/geometry.ts";
import { Label } from "../kit/label.tsx";
import { M } from "../kit/materials.ts";
import type { PartView, RigProps } from "../view.ts";
import { brake } from "./part.ts";
import { brakeShape, DISC_X } from "./shape.ts";

/*
 * 从车的左侧看：左边是车头。踏板推平衡杆，杆的两头各顶一个主缸，一个管前轮，一个管后轮。
 * 推在哪里就决定两边各分到多少：离哪头近，哪头就多。这正是赛车上调制动平衡的办法。
 */
const X = 0.215, DISC_Y = 0.24, BAR_Y = 0.63, CYL = 0.125;
/** 箭头长度：每 N 多少 m */
const PER_N = 1 / 65000;
const kn = (n: number) => `${(n / 1000).toFixed(1)} kN`;

const stand = once(() => merge([
  box([0, 0.0125, 0], [0.92, 0.025, 0.24], 0.008),
  // 立柱托住制动盘中心和两个主缸
  ...[-1, 1].flatMap((s) => [
    box([s * X, 0.37, -0.095], [0.05, 0.7, 0.03], 0.008), rod([s * X, DISC_Y, -0.1], [s * X, DISC_Y, 0.012], 0.028, 0.028, 32),
    box([s * X, BAR_Y - CYL + 0.03, -0.055], [0.05, 0.05, 0.08], 0.006), bolt([s * 0.42, 0.025, 0.08], [0, 1, 0], 0.008),
  ]),
  box([0, 0.7, -0.095], [0.48, 0.04, 0.03], 0.008),
]));
/** 主缸，原点在推杆顶端 */
const cylinder = once(() => merge([
  rod([0, 0, 0], [0, -0.05, 0], 0.006, 0.006, 16),
  lathe([[-0.15, 0.0001], [-0.15, 0.016], [-0.145, 0.021], [-0.05, 0.021], [-0.045, 0.024], [-0.036, 0.024], [-0.034, 0.008]], 32),
]));
/** 油管：主缸底部到卡钳 */
const hoses = once(() => merge([-1, 1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
  [[X, BAR_Y - 0.148, 0], [X + 0.02, BAR_Y - 0.17, 0.03], [X + 0.12, BAR_Y - 0.19, 0.045], [X + 0.175, DISC_Y + 0.12, 0.03], [X + 0.17, DISC_Y + 0.055, 0.015]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z))), 40, 0.005, 10))));
const beam = once(() => merge([
  rod([-X, BAR_Y, 0], [X, BAR_Y, 0], 0.0095, 0.0095, 24), ...[-1, 1].map((s) => rod([s * X, BAR_Y, -0.016], [s * X, BAR_Y, 0.016], 0.0165, 0.0165, 28)),
]));
/** 踏板推杆抱住平衡杆的那一节 */
const fork = once(() => merge([rod([-0.013, 0, 0], [0.013, 0, 0], 0.0185, 0.0185, 32), rod([0, 0.012, 0], [0, 0.045, 0], 0.008, 0.008, 16)]));
const model = brake();

function Rig({ axle, setting, color, read }: RigProps<"brake">) {
  const m = M(), share = model.model(axle, setting), pivot = X * (1 - 2 * share);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15 }), [color]);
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
      <ForceArrow color={color} length={() => -read().x * PER_N * 0.5} tip={() => v[2].set(pivot, BAR_Y + 0.045, 0)} />
      {[-1, 1].map((s, i) => (
        <group key={s}>
          <mesh geometry={cylinder()} material={m.forged} position={[s * X, BAR_Y - 0.002, 0]} castShadow receiveShadow />
          {/* 盘面朝向镜头 */}
          <group position={[s * X, DISC_Y, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[1, 1, -s]}>
            <group position={[-DISC_X, 0, 0]}>
              <mesh geometry={brakeShape.disc()} material={m.disc} castShadow receiveShadow />
              <mesh geometry={brakeShape.bell()} material={m.cast} castShadow />
              <mesh geometry={brakeShape.caliper()} material={paint} castShadow />
            </group>
          </group>
          {/* 地面往后拉住车轮的力，画在盘的正前面 */}
          <group position={[s * X - 0.13, 0.045, 0.1]} rotation={[0, 0, -Math.PI / 2]}>
            <ForceArrow color={color} length={() => part[i]() * PER_N} tip={() => v[i].set(0, part[i]() * PER_N + 0.045, 0)} />
          </group>
          <Label text={() => `${i ? "后" : "前"} ${kn(part[i]())}`} at={[s * X, DISC_Y, 0.08]} />
        </group>
      ))}
    </group>
  );
}
export const brakeView = (): PartView<"brake"> => ({
  Rig, magnified: false,
  camera: { from: [-0.15, 0.85, -2.75], at: [0, 0.37, 0] },
  place: { a: [0.53, 0, 0], b: [-0.53, 0, 0] },
  tag: { a: [0, -0.04, -0.16], b: [0, -0.04, -0.16] },
});
