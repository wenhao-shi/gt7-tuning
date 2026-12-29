import { RADIUS } from "../../model/reference.ts";
import { INNER_MOST } from "./inner.ts";

export interface Hands {
  /** 侧偏角，度；朝前推多少 N（circle） */
  alpha: number; push: number;
  /** 横向几个 g（steady） */
  n: number;
  /** 向前加速几个 g、横向几个 g（throttle） */
  ax: number; nx: number;
  /** 弯的半径 m；轮胎斜到几度才全部在滑（slant） */
  radius: number; soft: number;
}
/** 推到这里，这个轮子的抓地全拿去推车 */
export const PUSH_MAX = Math.round(INNER_MOST);
/** 轮子正好斜到整块都用上，还没有推；横向 1 g 匀速；极限的九成五，还没有加速（numbers.ts 的 EASED，滑块一格是 0.005） */
export const start: Hands = { alpha: 8, push: 0, n: 1, ax: 0, nx: 1.23, radius: RADIUS, soft: 8 };
