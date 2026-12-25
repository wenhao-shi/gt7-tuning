import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ForceArrow } from "../kit/force.tsx";
import { box, lathe, merge, once, rod } from "../kit/geometry.ts";
import { clear, glow, M } from "../kit/materials.ts";
import { C } from "../kit/palette.ts";
import type { PartView, RigProps } from "../view.ts";
import { diffModel, type DiffSpec } from "./law.ts";
import { atLimit, split } from "./part.ts";
import { diffShape } from "./shape.ts";

/** 差速器的形状沿用整车坐标，轴心在 0.33 高；台架把它抬高一点 */
const AXIS = 0.33, RISE = 0.02, Y = AXIS + RISE;
/** 滚筒离中线多远、半径；力的标尺离中线多远 */
const DRUM = 0.27, DRUM_R = 0.085, GAUGE = 0.37;
/** 1 N·m 画多长 m */
const PER_NM = 1 / 11000;
/** 两个滚筒的转速，转/秒。只表示一快一慢 */
const SPIN = { slow: 0.12, fast: 0.3 };
/** 离合片：每侧几片、多厚；松开和压紧时片与片的间隙 m */
const PLATES = 7, PLATE = 0.0034, LOOSE = 0.0068, TIGHT = 0.0004;
/** 离合片能扛住这么多 N·m 时，画成完全压紧 */
const FULL = 3600;

const stand = once(() => merge([
  box([0, 0.012, 0.03], [0.86, 0.024, 0.34], 0.008),
  ...[-1, 1].flatMap((s) => [
    // 托住胶垫的立柱、滚筒的支座、标尺立柱
    rod([s * 0.07, 0.02, -0.05], [s * 0.07, 0.19 + RISE, -0.05], 0.024),
    box([s * (DRUM + 0.045), 0.17, 0], [0.018, 0.31, 0.05], 0.005), rod([s * (DRUM + 0.03), Y, 0], [s * (DRUM + 0.06), Y, 0], 0.03),
    box([s * GAUGE, Y / 2, 0], [0.012, Y - 0.02, 0.012], 0.003),
  ]),
  box([0, 0.1, 0.214], [0.05, 0.17 + RISE, 0.036], 0.006),
]));
/** 标尺：中间长的一格是 0，往上是往前推，往下是往后拖。每格 1000 N·m */
const scale = once(() => merge([-1, 1].flatMap((s) => [
  box([s * GAUGE, Y + 750 * PER_NM, -0.012], [0.003, 5500 * PER_NM, 0.003], 0.0008),
  ...[-2, -1, 0, 1, 2, 3].map((k) => box([s * GAUGE, Y + k * 1000 * PER_NM, -0.012], [k ? 0.03 : 0.075, 0.0025, 0.003], 0.0008)),
])));
/** 半轴和滚筒，滚筒上的条纹用来看转得快慢 */
const shaft = once(() => merge([rod([0.012, 0, 0], [DRUM, 0, 0], 0.0145, 0.0145, 28), lathe([[DRUM - 0.03, 0.0001], [DRUM - 0.03, DRUM_R - 0.004], [DRUM - 0.026, DRUM_R], [DRUM + 0.026, DRUM_R], [DRUM + 0.03, DRUM_R - 0.004], [DRUM + 0.03, 0.0001]], 56).rotateZ(-Math.PI / 2)]));
const stripes = once(() => merge(Array.from({ length: 9 }, (_, i) => box([DRUM, 0, DRUM_R], [0.05, 0.009, 0.0022], 0.0008).rotateX((i / 9) * Math.PI * 2))));
/** 一片离合片，外缘带齿的和带内齿的交替 */
const plate = [0.047, 0.041].map((r) => once(() => lathe([[0, 0.019], [0, r], [PLATE, r], [PLATE, 0.019], [0, 0.019]], 44).rotateZ(-Math.PI / 2)));
const hub = once(() => merge([rod([-0.013, 0, 0], [0.013, 0, 0], 0.034, 0.034, 36), rod([0, -0.03, 0], [0, 0.03, 0], 0.009), rod([0, 0, -0.03], [0, 0, 0.03], 0.009)]));
/** 压盘：把整叠离合片往外压 */
const ring = once(() => lathe([[0, 0.019], [0, 0.049], [0.008, 0.049], [0.008, 0.019], [0, 0.019]], 44).rotateZ(-Math.PI / 2));

export function diffView(spec: DiffSpec): PartView<"diff"> {
  function Rig({ setting, color, read }: RigProps<"diff">) {
    const m = M(), mat = useMemo(() => glow(color), [color]), sides = useRef<(THREE.Group | null)[]>([]), spin = useRef<(THREE.Group | null)[]>([]);
    useEffect(() => () => mat.dispose(), [mat]);
    const { preload, power, coast } = diffModel(spec, setting), at = useMemo(() => [new THREE.Vector3(), new THREE.Vector3()], []);
    // 左边是内侧。手动加载时 force 就是上限，左边算慢的一侧；跟随回放时是真实的左右差，外侧分得多就是负的
    const now = () => { const { x, force } = read(), hold = preload + (x > 0 ? power : -coast) * x; return { hold, force, ...split(x, force) }; };
    useFrame((_, delta) => {
      const { hold, force } = now(), squeeze = Math.min(hold / FULL, 1), gap = LOOSE + (TIGHT - LOOSE) * Math.sqrt(squeeze);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // 最外面一片靠着壳体不动，其余被压盘推过去
      for (const g of sides.current) g?.children.forEach((o, i) => o.position.setX(0.096 - (PLATE + gap) * (i < PLATES ? i : PLATES - 1) - (i < PLATES ? 0 : 0.0085)));
      // 离合片没打滑，两个后轮就锁在一起转，快慢一样；打滑时，分到得少的那一侧转得快
      const speed = (i: number) => (!atLimit(force, hold) ? (SPIN.slow + SPIN.fast) / 2 : (i === 0) === force > 0 ? SPIN.slow : SPIN.fast);
      if (!still) spin.current.forEach((g, i) => { if (g) g.rotation.x -= Math.min(delta, 0.1) * Math.PI * 2 * speed(i); });
    });
    /** 尖端随扭矩离开 0 刻度，尾巴留在 0 上 */
    const len = (i: number) => (i ? now().fast : now().slow) * PER_NM;
    return (
      <>
        <mesh geometry={stand()} material={m.painted} /><mesh geometry={scale()}><meshBasicMaterial color={C.steel} /></mesh>
        <group position={[0, RISE, 0]}>
          <mesh geometry={diffShape.case()} material={clear()} renderOrder={2} />
          <mesh geometry={diffShape.rubber()} material={m.rubber} /><mesh geometry={diffShape.bolts()} material={m.zinc} />
        </group>
        <group position={[0, Y, 0]}>
          <mesh geometry={hub()} material={m.steel} />
          {[-1, 1].map((s, i) => (
            <group key={s} scale={[s, 1, 1]}>
              <group ref={(o) => { spin.current[i] = o; }}><mesh geometry={shaft()} material={m.cast} /><mesh geometry={stripes()}><meshBasicMaterial color={C.text} /></mesh></group>
              <group ref={(o) => { sides.current[i] = o; }}>
                {Array.from({ length: PLATES }, (_, k) => <mesh key={k} geometry={plate[k % 2]()} material={k % 2 ? m.steel : mat} />)}
                <mesh geometry={ring()} material={mat} />
              </group>
            </group>
          ))}
        </group>
        {[-1, 1].map((s, i) => <Gauge key={s} color={color} value={() => len(i)} at={at[i]} x={s * GAUGE} />)}
      </>
    );
  }
  return {
    Rig, magnified: false,
    camera: { from: [0.35, 1.25, 2.1], at: [0, 0.62, 0] },
    place: { a: [0, 0.62, -0.12], b: [0, 0, 0.12] },
    beside: { a: [-0.5, 0, 0], b: [0.5, 0, 0] },
    tag: { a: [0, Y + 0.17, 0], b: [0, Y + 0.17, 0] },
    labels: [{ text: ({ actual }) => (actual ? "内侧后轮" : "慢轮"), at: [-DRUM, Y - 0.13, 0.05] }, { text: ({ actual }) => (actual ? "外侧后轮" : "快轮"), at: [DRUM, Y - 0.13, 0.05] }],
    caveat: "箭头是差速器分给每个后轮的扭矩，不含刹车：往上是往前推，往下是往后拖，一格 1000 N·m。离合片的间隙和两轮的转速是示意",
  };
}

/** 从 0 刻度伸出去的箭头：value 是带方向的长度 m */
function Gauge({ color, value, at, x }: { color: string; value: () => number; at: THREE.Vector3; x: number }) {
  // ForceArrow 的长度不含箭头尖本身的 0.045
  const shaft = () => { const v = value(); return Math.sign(v) * Math.max(Math.abs(v) - 0.045, 0.0121); };
  return <ForceArrow color={color} length={() => (Math.abs(value()) < 0.002 ? 0 : shaft())} tip={() => { const v = value(); return at.set(x, Y + Math.sign(v) * Math.max(Math.abs(v), 0.057), 0.004); }} />;
}
