import { STOCK } from "./model.ts";

export interface Hands {
  /** 车速 km/h（press） */
  speed: number;
  /** 前后下压力，原始的百分之几（split） */
  front: number; rear: number;
}
export const start: Hands = { speed: 100, front: STOCK.f, rear: STOCK.r };
