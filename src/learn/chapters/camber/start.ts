import { DEG, SET, STOCK } from "./model.ts";

export interface Hands {
  /** 横向加速度几个 g（lean） */
  n: number;
  /** 前轮的外倾，度。两个实验共用：前一个算出来的，就是后一个的起点 */
  front: number;
  /** 假如最好的倾斜是几度，倒到那里多出百分之几（axle，过了检查以后） */
  best: number; more: number;
}
export const start: Hands = { n: 0, front: SET.f, best: Math.round((STOCK.best / DEG) * 10) / 10, more: Math.round(STOCK.more * 100) };
