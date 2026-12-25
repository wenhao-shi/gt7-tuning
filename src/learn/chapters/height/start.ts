import { AT, STOCK } from "./model.ts";

export interface Hands {
  /** 第一个实验：停着时前面离地多高 mm，车速 km/h */
  park: number; speed: number;
  /** 第二个实验：前后车高 mm。前面从第一个实验的结果开始 */
  ride: { f: number; r: number };
}
export const start: Hands = { park: STOCK.f, speed: AT / 2, ride: STOCK };
