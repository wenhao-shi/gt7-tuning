import type { CornerShape } from "../engine/index.ts";

export interface Corner extends CornerShape { id: string; name: string }

/**
 * 三个代表弯：转角相同，只有半径不同，所以三行的差别只来自弯的快慢。
 * 半径和转角都是假设的典型值。极限车速约 60、100、165 km/h
 */
export const CORNERS: Corner[] = [
  { id: "slow", name: "低速弯", radius: 20, angle: 90 },
  { id: "medium", name: "中速弯", radius: 55, angle: 90 },
  { id: "fast", name: "高速弯", radius: 130, angle: 90 },
];
