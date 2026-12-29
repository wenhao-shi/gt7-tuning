import { DEFAULT_SETUP } from "../../../library/index.ts";
import { carLimit, rearLimit } from "./pair.ts";

export interface Hands {
  /** 后轮的束角，度，内束为正。两个实验共用 */
  toe: number;
  /** 横向几个 g（pair） */
  n: number;
  /** 前轮的束角，度，内束为正（back） */
  front: number;
}
/** 车的默认束角，度。图里的蓝虚线都是它 */
export const STOCK = { f: DEFAULT_SETUP["toe.f"], r: DEFAULT_SETUP["toe.r"] };
/** 束角最管用的地方：后轴极限的六成，由 [toe/peak] 算出 */
export const PEAK = Math.round(60 * rearLimit()) / 100;
/** 实验里横向最多到几个 g：前轴用满，车就到头了 */
export const END = Math.floor(100 * carLimit()) / 100;
export const start: Hands = { toe: STOCK.r, n: PEAK, front: STOCK.f };
