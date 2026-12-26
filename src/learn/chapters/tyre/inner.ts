import { TYRE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";

/** 图里反复用的那个轮子：内侧后轮在极限附近压着多少 N */
export const INNER = 1860;
export const INNER_MOST = grip(TYRE, INNER);
/** 每个后轮推到多少，内侧后轮的侧面正好少一成 */
export const TENTH = INNER_MOST * Math.sqrt(1 - 0.9 ** 2);
