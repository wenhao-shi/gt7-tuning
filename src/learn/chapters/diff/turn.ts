import { carOf, at } from "../../model/gap.ts";
import { REF } from "../../model/reference.ts";

/*
 * 图“路不一样长”和“一个小齿轮”画的是同一个掉头弯：半径 5 m，车速 2 m/s，只为了看得清。只有数，图从这里取。
 */
export const TIGHT = 5, PACE = 2, T = REF.track, RW = carOf(at()).drive.wheelRadius;
/** 转一个直角弯要几秒 */
export const QUARTER = (TIGHT * Math.PI) / 2 / PACE;
/** 内侧、外侧后轮的路，比车中间短或长几成 */
export const PART = T / (2 * TIGHT);
/** 转过这个角度，内侧（-1）或外侧（1）后轮自己要转几圈 */
export const rolls = (side: -1 | 1, angle = Math.PI / 2) => ((TIGHT + (side * T) / 2) * angle) / (2 * Math.PI * RW);
/** 壳体每秒转多少弧度 */
export const SPIN_RATE = PACE / RW;
