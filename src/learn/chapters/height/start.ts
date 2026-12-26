import { AT, STOCK } from "./model.ts";

export interface Hands {
  /** 图 level：停着时前面离地多高 mm，车速 km/h */
  park: number; speed: number;
  /** 图 pair：前后车高 mm。挪了图 level 的前车高，这里的前面跟着换，见 handed */
  ride: { f: number; r: number };
}
export const start: Hands = { park: STOCK.f, speed: AT, ride: STOCK };
