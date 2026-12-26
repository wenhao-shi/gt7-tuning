import { STOCK, type Pick } from "./model.ts";

export interface Hands {
  /** 前弹簧 N/mm（hertz） */
  front: number;
  /** 两根弹簧和两根杆（pair） */
  pick: Pick;
}
export const start: Hands = { front: STOCK.f, pick: STOCK };
