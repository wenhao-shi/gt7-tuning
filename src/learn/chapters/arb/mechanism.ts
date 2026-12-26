import { GT3 } from "../../../library/index.ts";
import { arbPair } from "../../../parts/index.ts";
import { BAR_ARM, REF } from "../../model/reference.ts";
import type { P3, View } from "../../three/camera.ts";
import { ring, type Stroke } from "../../three/strokes.ts";
import { STEPS } from "./model.ts";

/*
 * 图“防倾杆什么时候出力”里，一根轴上的东西各在哪里、怎么动。只有数，三维画面和线条图都从这里取。
 * 坐在车身上看：车身不动，车轮相对它上下走。摆臂只画了下面一根，位置大致对，杠杆比是真的。
 */
export type Act = "rest" | "heave" | "roll" | "blade";
/** 四个动作，一屏讲一个 */
export const ACTS: { id: Act; name: string; label: string }[] = [
  { id: "rest", name: "停着", label: "防倾杆横穿车身，两端的胳膊用连杆接到左右摆臂" },
  { id: "heave", name: "两轮一起抬", label: "两个车轮一起抬起，整根杆跟着转，没有变形" },
  { id: "roll", name: "一高一低", label: "一个车轮抬起、一个落下，管子被拧，胳膊被扳弯，杆把两边往回推" },
  { id: "blade", name: "转胳膊", label: "胳膊立起来以后几乎不弯，管子拧得更多" },
];

export const SPEC = GT3.arb.f.value, HALF = REF.track / 2, RATIO = BAR_ARM / HALF;
/** 画面里车轮上下走多远 m。真车只有它的几分之一 */
export const TRAVEL = 0.105;
export const BAR = { y: 0.43, z: SPEC.arm }, PIVOT = 0.27, HUB = 0.66, LINK = SPEC.length / 2, ARM_Y = 0.17, HANG = 0.45, TOP = 0.66, WHEEL_Y = 0.33;

/** 动到哪一步：两轮一起抬多少、一高一低多少（0 到 1）、胳膊在第几档 */
export interface Motion { heave: number; roll: number; step: number }
export const GOAL: Record<Act, Motion> = { rest: { heave: 0, roll: 0, step: 1 }, heave: { heave: 1, roll: 0, step: 1 }, roll: { heave: 0, roll: 1, step: 1 }, blade: { heave: 0, roll: 1, step: STEPS.f } };

const between = (t: number) => { const i = Math.min(ACTS.length - 1, Math.max(0, Math.floor(t))); return [ACTS[i]!.id, ACTS[Math.min(i + 1, ACTS.length - 1)]!.id, Math.min(1, Math.max(0, t - i))] as const; }, mix = (a: number, b: number, u: number) => a + (b - a) * u;
/** 读到第 t 屏时动到哪里：两个动作之间按比例走 */
export function motionAt(t: number): Motion { const [a, b, u] = between(t), x = GOAL[a], y = GOAL[b]; return { heave: mix(x.heave, y.heave, u), roll: mix(x.roll, y.roll, u), step: mix(x.step, y.step, u) }; }

export function pose({ heave, roll, step }: Motion) {
  /** 左右车轮各抬了多少 m，胳膊各转了多少 */
  const go = [-1, 1].map((s) => (heave + s * roll) * TRAVEL), turn = go.map((z) => Math.asin((z * RATIO) / SPEC.arm));
  return {
    go, ...arbPair(SPEC, step, turn[0]!, turn[1]!),
    /** 胳膊的尖端 */
    tips: [-1, 1].map((s, i): P3 => [s * LINK, BAR.y + SPEC.arm * Math.sin(turn[i]!), BAR.z - SPEC.arm * Math.cos(turn[i]!)]),
    /** 摆臂转了多少 */
    swing: go.map((z) => Math.asin(z / (HUB - PIVOT))),
    /** 杆对两边连杆的力画多长 m：抬起的一边往下压，落下的一边往上拉 */
    push: [0.2 * roll, -0.2 * roll],
  };
}

/** 前三步看整根轴；转胳膊那一步凑近看一头，上面留出箭头的位置 */
const WIDE: View = { from: [0.45, 0.85, -1.9], at: [0.06, 0.38, 0], half: [1.17, 0.5] }, CLOSE: View = { from: [-0.9, 0.9, -0.6], at: [0.5, 0.53, 0.1], half: [0.36, 0.285] };
export const viewOf = (act: Act) => (act === "blade" ? CLOSE : WIDE);
export function viewAt(t: number): View { const [a, b, u] = between(t), x = viewOf(a), y = viewOf(b), all = (p: number[], q: number[]) => p.map((v, i) => mix(v, q[i]!, u)); return x === y ? x : { from: all(x.from, y.from) as P3, at: all(x.at, y.at) as P3, half: all(x.half, y.half) as [number, number] }; }

/** 同一根轴的线条版 */
export function strokes(act: Act): Stroke[] {
  const { go, tips, swing, push } = pose(GOAL[act]);
  return [
    { at: [[-LINK, BAR.y, BAR.z], [LINK, BAR.y, BAR.z]], as: "part", size: 0.035 },
    ...[-1, 1].flatMap((s, i): Stroke[] => {
      const up = go[i]!, foot = ARM_Y + (LINK - PIVOT) * Math.sin(swing[i]!), tip = tips[i]!, wheel = (x: number): Stroke => ({ at: ring([s * x, WHEEL_Y + up, 0], WHEEL_Y) });
      return [
        wheel(HALF - 0.14), wheel(HALF + 0.14), { at: [[s * PIVOT, ARM_Y, 0], [s * HUB, ARM_Y + up, 0], [s * HUB, WHEEL_Y + up, 0], [s * HALF, WHEEL_Y + up, 0]], size: 0.025 }, { at: [tip, [tip[0], foot, 0]] },
        ...(act === "blade" ? [] : [{ at: [[s * HANG, ARM_Y + (HANG - PIVOT) * Math.sin(swing[i]!), 0], [s * HANG, TOP, 0]] as P3[], size: 0.05 }]),
        { at: [[s * LINK, BAR.y, BAR.z], tip], as: "part", size: 0.03 },
        ...(push[i] ? [{ at: [[tip[0], tip[1] - push[i]!, tip[2]], tip] as P3[], as: "force" as const, size: 0.02 }] : []),
      ];
    }),
  ];
}
