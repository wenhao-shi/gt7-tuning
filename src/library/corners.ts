import type { CornerShape } from "../engine/index.ts";

export type CornerId = "slow" | "medium" | "fast";
export interface Corner extends CornerShape { id: CornerId; name: string }

/**
 * 三个代表弯：转角相同，只有半径不同，所以三行的差别只来自弯的快慢。
 * 半径和转角都是假设的典型值。极限车速约 60、100、160 km/h。
 *
 * ease 是方向从回正打到最急要走的路，决定车头要多急地转起来、停下来，低速弯影响最大。
 * 参照两辆老赛车的公开遥测（stanford-revs，推算见 docs/reference-car.md）：
 * - 低速弯 20 m：实测半径 22–23 m 的一个弯，长度是半径的 0.92–1.20 倍
 * - 中速弯 39 m：实测半径 35–71 m，中位数 0.56–0.67 倍，滤掉修正动作后 0.85–1.04 倍，取中间
 * - 高速弯 92 m：没有这么大半径的实测，沿用中速弯的比例，是假设
 */
export const CORNERS: Corner[] = [
  { id: "slow", name: "低速弯", radius: 20, angle: 90, ease: 20 },
  { id: "medium", name: "中速弯", radius: 55, angle: 90, ease: 39 },
  { id: "fast", name: "高速弯", radius: 130, angle: 90, ease: 92 },
];
