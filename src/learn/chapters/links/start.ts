import { PIVOT, STOCK, drawnHeight, type Heights } from "./model.ts";

export interface Hands {
  /** 第一个实验：上摆臂的车身端离地多高 mm */
  pivot: number;
  /** 第二个实验：前后侧倾中心的高度 m。后轴一开始是硬点画出来的，做完第一个实验换成调出来的 */
  hc: Heights;
}
export const start: Hands = { pivot: PIVOT, hc: { f: STOCK.f, r: Math.round(drawnHeight() * 1000) / 1000 } };
