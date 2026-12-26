import { once } from "../../kit/format.ts";
import { K, REDLINE, WHEEL } from "../power/index.ts";
import { boxOf, evenRpm, FREE, pick, RATIOS, rpmIn, shareAt, spread, sprint, STOCK_BOX, tooth, TOP, type Box } from "./model.ts";

/* 图和实验那句话共用的几条线。只有数，不画 */
/** 实验里的直道有多长 m */
export const STRAIGHT = 1000;
/** 到顶车速是 tip 的挡，车速 v（km/h）时推多少 N */
export const push = (tip: number, v: number) => (shareAt(rpmIn(tip, v)) * WHEEL * 3.6) / v;
/** 总用最有力的挡，能推多少 N；过了 6 挡的红线就是零 */
export const best = (box: Box, v: number) => (v > box.at(-1)! ? 0 : push(box[pick(box, v).gear]!, v));
/** 功率一直最大时能推多少 N；空气往后拖多少 N */
export const ceiling = (v: number) => (WHEEL * 3.6) / v, drag = (v: number) => K * (v / 3.6) ** 2;
/** 一个挡的推力曲线，从 2000 转到红线 */
export const curveOf = (tip: number): [number, number][] => Array.from({ length: 61 }, (_, i) => { const v = tip * (2000 / REDLINE + ((1 - 2000 / REDLINE) * i) / 60) * 0.99999; return [v, push(tip, v)]; });

/** 从第 k 个挡换到下一个：该在多少转换，换过去的那一刻最少还剩几成功率 */
export function hole(box: Box, k: number) {
  const step = box[k + 1]! / box[k]!, rpm = evenRpm(step);
  return { rpm, v: (box[k]! * rpm) / REDLINE, short: 1 - Math.min(shareAt(rpm), shareAt(rpm / step)) };
}

/** 2 挡换 3 挡：换挡前后的转速之比 */
export const STEP = RATIOS[1]! / RATIOS[2]!;
const quickest = once(() => sprint(STOCK_BOX, 100, 200));
/** 每个挡都拉到 rpm 才换，100 → 200 km/h 比最好的多花几秒 */
export const late = (rpm: number) => sprint(STOCK_BOX, 100, 200, FREE, rpm) - quickest();
/** 滑块的每一格，亏多少先算好 */
export const LATES = once(() => Array.from({ length: 37 }, (_, i): [number, number] => [6000 + i * 50, late(6000 + i * 50)]));

/** 中间四个挡的分法 even：100 → 250 km/h 比“倍数一样”多花几秒 */
export const spreadCost = (even: number) => sprint(spread(even), 100, 250) - sprint(spread(0), 100, 250);
export const EVENS = once(() => Array.from({ length: 61 }, (_, i): [number, number] => [i * 0.05, spreadCost(i * 0.05)]));
/** 最快的那种分法 */
export const bestEven = once(() => EVENS().reduce((a, b) => (b[1] < a[1] ? b : a))[0]);

/** 只挪一个挡：它转到红线时的车速 */
export const tipOf = (ratio: number) => boxOf(TOP, [ratio])[0]!;
export const toothOf = (h: { gear: number; gap: number; wide: number }) => tooth(RATIOS[h.gear - 1]!, h.gap / 1e3, h.wide / 1e3);
