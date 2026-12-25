import { GT3 } from "../../../library/index.ts";

const { downforceArea, measuredAt, best, fade, frontShare, shareAt, shareRate } = GT3.wing.value;

/** 底板下面那条窄缝：出口离地多高 m、窄的一段多长 m、底板的摩擦系数。三个都是假设的常见值 */
export const FLOOR = { exit: 0.12, long: 2, rub: 0.004 };

/** [air/throat] 窄缝高 H 时，底板下面的空气是车速的几倍，再平方 */
export const narrowing = (H: number, { exit, long, rub } = FLOOR) => 1 / ((H / exit) ** 2 + (rub * long) / H);

/** [air/best] 窄缝多高时，下面的空气最快 */
export const bestGap = ({ exit, long, rub } = FLOOR) => ((rub * long * exit ** 2) / 2) ** (1 / 3);

/** [air/height] 底板前面离地 Hf、后面离地 Hr 时，下压力是最大时的几成 */
export const nearness = (Hf: number, Hr: number) => 1 / ((1 + fade.f * (Hf - best.f) ** 2) * (1 + fade.r * (Hr - best.r) ** 2));

/** [air/height] 前后两根轴的下压力面积 m²。front、rear 是 GT7 里那两个滑块，占原始的百分之几 */
export function downAreas(Hf: number, Hr: number, front = 100, rear = 100) {
  const all = (downforceArea / nearness(measuredAt.f, measuredAt.r)) * nearness(Hf, Hr);
  const part = frontShare + shareRate.f * (Hf - shareAt.f) + shareRate.r * (Hr - shareAt.r);
  return { f: (all * part * front) / 100, r: (all * (1 - part) * rear) / 100 };
}
