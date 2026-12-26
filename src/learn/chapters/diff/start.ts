import { DEFAULT_SETUP } from "../../../library/index.ts";
import { RADIUS } from "../../model/reference.ts";

export interface Hands {
  /** 横向几个 g、弯的半径（apart） */
  n: number; R: number;
  /** 加速灵敏度、初始扭矩调到几级，横向几个 g（hold） */
  accel: number; initial: number; at: number;
}
/** 正文里的数都是这一刻的：中速弯，横向 1.2 g */
export const MOMENT = 1.2;
export const start: Hands = { n: MOMENT, R: RADIUS, accel: DEFAULT_SETUP["diff.accel"], initial: DEFAULT_SETUP["diff.initial"], at: MOMENT };
