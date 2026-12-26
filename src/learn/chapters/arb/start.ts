import { STOCK, type Bars } from "./model.ts";

export interface Hands {
  /** 前杆的档位（bench） */
  step: number;
  /** 两根杆（share 起一直用它，后面几页也接着用） */
  bars: Bars;
}
export const start: Hands = { step: STOCK.f, bars: STOCK };
