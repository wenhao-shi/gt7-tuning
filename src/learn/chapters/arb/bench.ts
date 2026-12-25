import type { Stroke } from "../../three/strokes.ts";
import type { P3, View } from "../../three/camera.ts";
import { SPEC } from "./mechanism.ts";

/** 试验台上两端各走多远 m，画面里放大几倍 */
export const PULL = 0.01, TIMES = 8;
export const BENCH_VIEW: View = { from: [1.1, 1.05, -2], at: [0.02, 0.27, -0.02], half: [0.86, 0.54] };

/** 试验台的线条版：远处的 D1，近处的现在这一档 */
export function benchStrokes(): Stroke[] {
  const reach = SPEC.length / 2, up = Math.min(0.8, (PULL * TIMES) / SPEC.arm), tip = (s: number): P3 => [s * reach, 0.37 + s * SPEC.arm * up, -SPEC.arm * Math.cos(Math.asin(up))];
  return [0.34, -0.26].flatMap((z, i): Stroke[] => {
    const put = (list: P3[]): P3[] => list.map(([x, y, d]) => [x, y, d + z]);
    return [
      { at: put([[-0.5, 0.02, -0.1], [0.5, 0.02, -0.1], [0.5, 0.02, 0.1], [-0.5, 0.02, 0.1], [-0.5, 0.02, -0.1]]) }, ...[-1, 1].map((s): Stroke => ({ at: put([[s * SPEC.mount, 0.02, 0], [s * SPEC.mount, 0.35, 0]]), size: 0.02 })),
      { at: put([tip(-1), [-reach, 0.37, 0], [reach, 0.37, 0], tip(1)]), as: i ? "part" : "was", size: 0.03 },
    ];
  });
}
