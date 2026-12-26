import { solve } from "../../../assembly/index.ts";
import { straightDrag } from "../../../engine/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { at, carOf } from "../../model/gap.ts";
import { SPEED } from "./back.ts";

/* 直接问实验室的完整计算：弯中的平衡，直道上的拖拽 */
const seen = new Map<number, number[]>();
/** 后束角 rear 度，慢弯、中速弯、快弯弯中的平衡 */
export function table(rear: number) {
  let x = seen.get(rear);
  if (!x) seen.set(rear, (x = solve({ ...DEFAULT_SETUP, "toe.r": rear }).table.map((r) => r.cells.mid.balance)));
  return x;
}
const drag = (f: number, r: number) => straightDrag(carOf(at({ "toe.f": f, "toe.r": r })), (SPEED / 3.6) ** 2);
/** 200 km/h 直着开，前后束角各是 f、r 度，轮胎多拖住车多少 N */
export const price = (f: number, r: number) => drag(f, r) - drag(0, 0);
