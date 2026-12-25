import { VALVE, type Valve } from "./model.ts";
import type { BumpId } from "../../../library/index.ts";

export interface Hands {
  /** 只有一个质量时的阻尼，占临界的 %（settle） */
  percent: number;
  /** 两个质量时的阻尼 %（lock）。null 表示还没有动过，从上一个实验的结果出发 */
  both: number | null;
  /** 压缩和回弹（split），后面的章也可以接着用 */
  valve: Valve;
  /** 正在看哪一段路 */
  road: BumpId;
}
export const start: Hands = { percent: 100, both: null, valve: VALVE, road: "kerb" };
export const bothNow = (h: Hands) => h.both ?? h.percent;
