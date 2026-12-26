import { DEG, EDGE, SET, STOCK } from "./model.ts";

export interface Hands {
  /** 横向加速度几个 g（lean）。一进来就在弯里，差不多开到极限 */
  n: number;
  /** 前轮的外倾，度。lean 和 axle 两个实验共用 */
  front: number;
  /** 假如最好的倾斜是几度，倒到那里多出百分之几（other） */
  best: number; more: number;
}
/** 滑块能到的最大横向加速度，g */
export const LIMIT = Math.floor(EDGE * 100) / 100;
export const start: Hands = { n: LIMIT, front: SET.f, best: Math.round((STOCK.best / DEG) * 10) / 10, more: Math.round(STOCK.more * 100) };
