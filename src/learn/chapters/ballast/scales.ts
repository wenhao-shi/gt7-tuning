import { WHEELBASE } from "../../model/reference.ts";
import type { P3, View } from "../../three/camera.ts";
import { ring, type Stroke } from "../../three/strokes.ts";
import { ARM } from "./model.ts";
import { backOf } from "./lab.ts";

/** 台架按几分之一做，和 parts/ballast 一致。车头在 +x，镜头从后面看过去正好在左边 */
const SCALE = 0.24, PAN = 0.35;
export const SCALES_VIEW: View = { from: [-0.5, 0.55, -3], at: [0, 0.33, 0], half: [0.62, 0.38] };

/** 配重相对两轴正中的位置 → 台架上的 x */
const along = (position: number) => -(backOf(position) + ARM.f - WHEELBASE / 2) * SCALE;
/** 台架的线条版 */
export function scaleStrokes(position: number): Stroke[] {
  const half = (WHEELBASE / 2) * SCALE, x = along(position), up = PAN + 0.2 * SCALE;
  const car: P3[] = [[half + 0.2, up, 0], [half + 0.19, PAN + 0.13, 0], [0.16, PAN + 0.21, 0], [0.02, PAN + 0.29, 0], [-half + 0.05, PAN + 0.27, 0], [-half - 0.2, PAN + 0.2, 0], [-half - 0.2, up, 0], [half + 0.2, up, 0]];
  return [
    { at: [[-0.5, 0.02, 0], [0.5, 0.02, 0]], size: 0.02 }, { at: car },
    ...[-1, 1].flatMap((s): Stroke[] => [{ at: ring([s * half, PAN + 0.08, 0], 0.08).map(([, y, z]): P3 => [s * half + z, y, 0]) }, { at: [[s * half - 0.08, PAN, 0], [s * half + 0.08, PAN, 0]], size: 0.018 }, { at: [[s * half, 0.06, 0], [s * half, PAN - 0.02, 0]], as: "force" }]),
    { at: [[x - 0.042, up + 0.06, -0.09], [x + 0.042, up + 0.06, -0.09]], as: "part", size: 0.11 },
  ];
}
