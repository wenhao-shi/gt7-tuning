import { STOCK, type Pick } from "./model.ts";

export interface Hands {
  /** 第一个实验里正在试的前弹簧 N/mm */
  front: number;
  /** 第二个实验的四个滑块。前弹簧从第一个实验的结果开始 */
  pick: Pick;
}
export const start: Hands = { front: STOCK.f, pick: STOCK };
