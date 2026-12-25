import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { bolt, box, merge, once, rod } from "../kit/geometry.ts";
import { glow, M } from "../kit/materials.ts";
import type { PartView, RigProps } from "../view.ts";
import { wingModel, type WingSpec } from "./law.ts";
import { dragAt } from "./part.ts";
import { NECK_FOOT, SPLITTER, splitterReach, wingShape, wingTilt } from "./shape.ts";

/** 整个台架按一半大小画，两套才能并排放下 */
const SIZE = 0.5;
/** 尾翼夹持线、前唇板底离台面多高（放大前） */
const WING_Y = 0.5, LIP_Y = 0.16;
const G = 9.81;
/** 箭头长度：每 N 多少 m。下压力和阻力用同一把尺子 */
const PER_N = 1 / 32000;
const kg = (n: number) => `${(n / G).toFixed(0)} kg`;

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

/** 受力点：尾翼在夹持线，前唇在伸出来的那一截。back 是阻力箭头的起点，放在靠镜头的一侧，不被零件挡住 */
const DOWN = { f: { y: (LIP_Y + SPLITTER.thick) * SIZE, z: 0.06 * SIZE }, r: { y: (WING_Y + 0.03) * SIZE, z: 0.02 } };
const BACK = { f: { x: -0.54, y: 0.16, z: 0.1 }, r: { x: -0.54, y: WING_Y * SIZE, z: 0 } };
/** 翼片很大，照常发光会把整块画面染上颜色，也看不出弧度 */
const DIM = { emissiveIntensity: 0.1, roughness: 0.4 };

export function wingView(spec: WingSpec): PartView<"wing"> {
  function Rig({ axle, setting: { front, rear }, color, read }: RigProps<"wing">) {
    const m = M(), percent = axle === "f" ? front : rear, shape = wingShape[axle === "f" ? "front" : "rear"];
    const areas = useMemo(() => wingModel(spec, { front, rear }), [front, rear]);
    const drag = () => dragAt(areas, read().x), { y, z } = DOWN[axle], back = BACK[axle];
    const v = useMemo(() => ({ down: new THREE.Vector3(), back: new THREE.Vector3() }), []);
    const paint = useMemo(() => glow(color, DIM), [color]);
    useEffect(() => () => paint.dispose(), [paint]);
    return (
      <>
        <group scale={SIZE}>
          <mesh geometry={stands[axle]()} material={m.painted} castShadow receiveShadow />
          <group position={[0, axle === "f" ? LIP_Y : WING_Y, axle === "f" ? -splitterReach(percent) : 0]}>
            <group rotation-x={axle === "r" ? wingTilt(percent) : 0}>
              {shape.moving.map((g, i) => (
                <mesh key={i} geometry={g()} material={paint} />
              ))}
              <mesh geometry={shape.edge()}><meshBasicMaterial color={color} /></mesh>
            </group>
            {shape.fixed.map((g, i) => <mesh key={i} geometry={g()} material={m.forged} castShadow receiveShadow />)}
          </group>
        </group>
        <ForceArrow color={color} length={() => -read().force * PER_N} tip={() => v.down.set(0, y, z)} />
        <group position={[back.x, back.y, back.z]} rotation={[Math.PI / 2, 0, 0]}>
          <ForceArrow color={color} length={() => drag() * PER_N} tip={() => v.back.set(0, drag() * PER_N + 0.045, 0)} />
        </group>
      </>
    );
  }
  return {
    Rig, magnified: false,
    // 从侧前方看：翼片的角度、前唇的伸出量和往后的阻力都看得见。镜头在车头一侧，所以 +x 在画面左边
    camera: { from: [-2, 0.95, -1.4], at: [0, 0.32, 0] },
    place: { a: [0, 0.62, 0], b: [0, 0, 0] },
    beside: { a: [0.3, 0, -0.43], b: [-0.3, 0, 0.43] }, flat: 1.5,
    tag: { a: [0.3, 0.36, -0.12], b: [0.3, 0.36, -0.12] },
    room: [[0, 0.5, 0], [-0.54, 0.25, 0.25]],
    labels({ axle, setting }) {
      const areas = wingModel(spec, setting), { y, z } = DOWN[axle], back = BACK[axle];
      return [
        { text: ({ force }) => `下压 ${kg(force)}`, /* 写在箭头旁边：写在顶上，车速高时会跑到另一套台架上 */ at: ({ force }) => [-0.19, y + 0.07 + force * PER_N * 0.5, z] },
        { text: ({ x }) => `整车阻力 ${kg(dragAt(areas, x))}`, at: ({ x }) => [back.x, back.y - 0.055, back.z + dragAt(areas, x) * PER_N * 0.5 + 0.06] },
      ];
    },
    caveat: "翼片翘起和前唇伸出的多少是示意",
  };
}
