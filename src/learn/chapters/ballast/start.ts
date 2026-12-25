import { HEIGHT } from "./lab.ts";

export interface Hands {
  /** 100 kg 放在多高 m（low） */
  height: number;
  /** 前后位置，GT7 的 −50 到 50（move） */
  position: number;
  /** 车开到哪里 m；两半各离重心多远 m（turn） */
  s: number; apart: number;
}
export const start: Hands = { height: 0.43, position: 0, s: 60, apart: 0 };
/** 答对以后把配重摆到算出来的高度 */
export const EVEN = Math.round(HEIGHT * 100) / 100;
