import { STOCK } from "./model.ts";

export interface Hands {
  /** 底板下面的窄缝有多高 mm（throat） */
  gap: number;
  /** 车速 km/h（press） */
  speed: number;
  /** 前后下压力，原始的百分之几（split） */
  front: number; rear: number;
}
/** 缝一开始取车停着时前轴处的底板高度，测试核对 */
export const start: Hands = { gap: 60, speed: 100, front: STOCK.f, rear: STOCK.r };
