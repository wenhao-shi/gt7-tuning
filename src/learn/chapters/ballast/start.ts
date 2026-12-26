import { REF } from "../../model/reference.ts";
import { HEIGHT } from "./lab.ts";

export interface Hands {
  /** 100 kg 放在多高 m（low） */
  height: number;
  /** 前后位置，GT7 的 −50 到 50，负的在前（move） */
  position: number;
  /** 两半各离重心多远 m（turn） */
  apart: number;
}
export const start: Hands = { height: REF.cgHeight, position: 0, apart: 0 };
/** 算出来的分界高度，滑块上最近的一格 */
export const EVEN = Math.round(HEIGHT * 100) / 100;
