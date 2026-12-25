import { useMemo } from "react";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { bolt, box, merge, once, rod } from "../kit/geometry.ts";
import { Label } from "../kit/label.tsx";
import { M } from "../kit/materials.ts";
import type { PartView, RigProps } from "../view.ts";
import { wingModel, type WingSpec } from "./law.ts";
import { dragAt } from "./part.ts";
import { NECK_FOOT, SPLITTER, splitterReach, wingShape, wingTilt } from "./shape.ts";

/** 整个台架按一半大小画，两套才能并排放下 */
const SIZE = 0.5;
/** 尾翼夹持线、前唇板底离台面多高（放大前） */
const WING_Y = 0.62, LIP_Y = 0.16;
const G = 9.81;
/** 箭头长度：每 N 多少 m。下压力和阻力用同一把尺子 */
const PER_N = 1 / 13000;

const stands = {
  r: once(() => {
    const foot = WING_Y + NECK_FOOT[1] - 0.001;
    return merge([
      box([0, 0.02, -0.12], [1.5, 0.04, 0.8], 0.012),
      ...[-1, 1].flatMap((s) => [
        box([s * NECK_FOOT[0], foot / 2, NECK_FOOT[2]], [0.07, foot, 0.13], 0.01),
        rod([s * NECK_FOOT[0], 0.03, 0.12], [s * NECK_FOOT[0], foot - 0.05, NECK_FOOT[2] + 0.04], 0.014),
        ...[-0.44, 0.2].map((z) => bolt([s * 0.68, 0.04, z], [0, 1, 0], 0.012)),
      ]),
    ]);
  }),
  /** 代替车头的一块，前唇从它下面伸出来 */
  f: once(() => merge([
    box([0, 0.02, 0.34], [1.5, 0.04, 0.7], 0.012),
    ...[-1, 1].map((s) => box([s * 0.6, LIP_Y / 2, 0.42], [0.1, LIP_Y, 0.16], 0.01)),
    box([0, LIP_Y + SPLITTER.thick + 0.115, 0.36], [1.7, 0.23, 0.44], 0.05),
  ])),
};

export function wingView(spec: WingSpec): PartView<"wing"> {
  function Rig({ axle, setting: { front, rear }, color, read }: RigProps<"wing">) {
    const m = M(), percent = axle === "f" ? front : rear, shape = wingShape[axle === "f" ? "front" : "rear"];
    const areas = useMemo(() => wingModel(spec, { front, rear }), [front, rear]);
    const drag = () => dragAt(areas, read().x), kg = (n: number) => `${(n / G).toFixed(0)} kg`;
    const v = useMemo(() => ({ down: new THREE.Vector3(), back: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() }), []);
    // 受力点：尾翼在夹持线，前唇在伸出来的那一截
    const y = (axle === "f" ? LIP_Y + SPLITTER.thick : WING_Y + 0.03) * SIZE, z = axle === "f" ? 0.06 * SIZE : 0.02;
    const back = axle === "f" ? { y: 0.17, z: 0.32 } : { y: WING_Y * SIZE, z: 0.16 };
    return (
      <>
        <group scale={SIZE}>
          <mesh geometry={stands[axle]()} material={m.painted} castShadow receiveShadow />
          <group position={[0, axle === "f" ? LIP_Y : WING_Y, axle === "f" ? -splitterReach(percent) : 0]}>
            <group rotation-x={axle === "r" ? wingTilt(percent) : 0}>
              {shape.moving.map((g, i) => (
                <mesh key={i} geometry={g()} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.45} metalness={0.15} /></mesh>
              ))}
              <mesh geometry={shape.edge()}><meshBasicMaterial color={color} /></mesh>
            </group>
            {shape.fixed.map((g, i) => <mesh key={i} geometry={g()} material={m.forged} castShadow receiveShadow />)}
          </group>
        </group>
        <ForceArrow color={color} length={() => -read().force * PER_N} tip={() => v.down.set(0, y, z)} />
        <Label text={() => `下压 ${kg(read().force)}`} at={() => v.a.set(0, y + read().force * PER_N + 0.1, z)} />
        <group position={[0, back.y, back.z]} rotation={[Math.PI / 2, 0, 0]}>
          <ForceArrow color={color} length={() => drag() * PER_N} tip={() => v.back.set(0, drag() * PER_N + 0.045, 0)} />
        </group>
        <Label text={() => `整车阻力 ${kg(drag())}`} at={() => v.b.set(0, back.y + 0.06, back.z + drag() * PER_N + 0.12)} />
      </>
    );
  }
  return {
    Rig, magnified: false,
    // 从侧前方看：翼片的角度、前唇的伸出量和往后的阻力都看得见。镜头在车头一侧，所以 +x 在画面左边
    camera: { from: [-1.85, 1.15, -1.85], at: [0, 0.27, 0] },
    place: { a: [0.4, 0, -0.4], b: [-0.4, 0, 0.4] },
    tag: { a: [-0.26, -0.02, -0.3], b: [-0.26, -0.02, -0.3] },
  };
}
