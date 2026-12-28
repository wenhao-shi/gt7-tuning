import { DEG, type Axle } from "../../../engine/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import type { Term } from "../../chapter.ts";
import type { At } from "../../model/gap.ts";
import { REF } from "../../model/reference.ts";
import { turnWith } from "../tyre/index.ts";

/** [toe/arm] 两个轮子的力都跟着歪，等于力臂变了多少 m */
export const arm = (toe: number, track = REF.track) => (track / 2) * Math.sin(toe);

/** 这套设定的束角 rad，内束为正 */
export const toeOf = ({ setup }: At, axle: Axle) => (setup[`toe.${axle}`] ?? DEFAULT_SETUP[`toe.${axle}`]) * DEG;

/** 这一章讲细了哪一项：四个轮子的方向各多歪了一点。力臂、左右各斜多少、后轮要推多少，都跟着这一样变 */
export const term: Term = { covers: ["toe"], needs: ["push"], within: 0.002, replace: (before, at) => turnWith(before, at, { toe: { f: toeOf(at, "f"), r: toeOf(at, "r") } }) };
