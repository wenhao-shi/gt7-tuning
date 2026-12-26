import { PIVOT, STOCK, type Heights } from "./model.ts";

export interface Hands {
  /** 图 pivot：上摆臂的车身端离地多高 mm */
  pivot: number;
  /** 图 height：前后侧倾中心的高度 m。一开始是实验室用的；挪动上摆臂以后，后轴换成画出来的那个高度，见 handed */
  hc: Heights;
}
export const start: Hands = { pivot: PIVOT, hc: STOCK };
