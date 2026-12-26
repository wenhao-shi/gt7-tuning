import { STOCK } from "./model.ts";
import { START } from "./need.ts";

export interface Hands {
  /** 试验台上，前轴分几成 %（bench） */
  bench: number;
  /** 减速度，几个 g（cross） */
  d: number;
  /** 直着刹车时前轴出几成 %（rain） */
  rain: number;
  /** 带着刹车入弯时前轴出几成 %。没动过就接着用雨天留下的那个 */
  turn: number | null;
}
export const start: Hands = { bench: STOCK, d: START, rain: STOCK, turn: null };
export const turnNow = (s: Pick<Hands, "rain" | "turn">) => s.turn ?? s.rain;
