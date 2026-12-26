import { arbState, bladeAngle } from "../../../parts/index.ts";
import type { Stroke } from "../../three/strokes.ts";
import type { P3, View } from "../../three/camera.ts";
import { SPEC } from "./mechanism.ts";
import { STOCK } from "./model.ts";

/** 每 1 kN，管子和胳膊各让杆端退多少 mm */
export const give = (step: number) => { const { force, tubeShare } = arbState(SPEC, step, 1), all = 1e6 / force; return { tube: all * tubeShare, blade: all * (1 - tubeShare) }; };

/** 试验台：两端各受 1 kN，画面里变形放大几倍 */
export const TIMES = 12;
/** 管子拧过去以后，胳膊根部转了多少；胳膊自己又弯了多少（rad）。力一样大，管子那一份就和档位无关 */
export const bent = (step: number) => { const { tube, blade } = give(step), a = (mm: number) => (mm * TIMES) / 1000 / SPEC.arm; return { root: Math.asin(a(tube)), bend: Math.asin(a(blade)) }; };

export const REACH = SPEC.length / 2, ARM = SPEC.arm;
/** 从根部到尖端的一串点，在这一头的平面里：[高, 前后]。弯的形状和零件库里画胳膊用的是同一条曲线 */
export const armLine = (root: number, bend: number, n = 16): [number, number][] => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n, y = (ARM * Math.sin(bend) * (3 * u * u - u ** 3)) / 2, z = u * ARM * Math.cos(bend);
  return [y * Math.cos(root) + z * Math.sin(root), y * Math.sin(root) - z * Math.cos(root)];
});
/** 近的这一头往上抬，远的那一头往下压 */
export const armAt = (side: 1 | -1, root: number, bend: number): P3[] => armLine(side * root, side * bend).map(([y, z]) => [side * REACH, y, z]);

/** 从近的一头斜着看过去：胳膊看得到侧面，管子往远处伸 */
export const BENCH_VIEW: View = { from: [1.6, 0.42, 0.8], at: [0.397, -0.005, -0.134], half: [0.4, 0.235] };
/** 尖端旁边的尺子放在多远；箭头多长 */
export const RULER = -(ARM + 0.045), PUSH = 0.13;

/** 胳膊中段的一把量角器：从平放（0°）的方向量到现在，绕的是胳膊自己的长轴。turn 是 0 到 1，走到这个角度的几成 */
const DIAL = 0.072, ALONG = 0.3;
export function dial(step: number, turn = 1, r = DIAL): P3 {
  const { root, bend } = bent(step), i = Math.round(ALONG * 16), [, y, z] = armAt(1, root, bend)[i]!, q = bladeAngle(SPEC, step) * turn;
  return [REACH + r * Math.cos(q), y - r * Math.sin(q), z];
}
export const dialCentre = (step: number): P3 => dial(step, 0, 0);

/** 试验台的线条版：蓝的是原始档位，红的是现在 */
export function benchStrokes(step: number): Stroke[] {
  const now = bent(step), was = bent(STOCK.f), near = armAt(1, now.root, now.bend), far = armAt(-1, now.root, now.bend), tip = near.at(-1)!, end = far.at(-1)!;
  return [
    ...[-1, 1].map((s): Stroke => ({ at: [[s * SPEC.mount, 0, 0], [s * SPEC.mount, -0.17, 0]], size: 0.02 })),
    { at: [far.at(-1)!, ...far.slice().reverse(), ...near], as: "part", size: 0.025 }, { at: armAt(1, was.root, was.bend), as: "was", size: 0.01 },
    { at: [[tip[0], tip[1] - PUSH - 0.02, tip[2]], [tip[0], tip[1] - 0.02, tip[2]]], as: "force", size: 0.012 }, { at: [[end[0], end[1] + PUSH + 0.02, end[2]], [end[0], end[1] + 0.02, end[2]]], as: "force", size: 0.012 },
  ];
}
