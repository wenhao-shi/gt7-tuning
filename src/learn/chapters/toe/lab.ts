import { solve } from "../../../assembly/index.ts";
import { straightDrag, tyresOf } from "../../../engine/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { at, carOf } from "../../model/gap.ts";
import { G, WHEELBASE } from "../../model/reference.ts";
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

/**
 * 后束角 rear 度、前轮平行时，快到多少 km/h，两个方向就不再对齐，歪一点会一直歪下去。用实验室的整辆车和轮胎算。
 * 弯再急一点，本来要多打方向；到了这个车速，反而一点也不用多打，也就是 L·g/v² 加上两根轴侧偏角的差，不再随 n 变大。
 * 在几乎直着开的地方问：横向 n = 0.02 个 g。n 从 0.001 取到 0.05，外束 0.5° 的答案在 266 到 272 之间
 */
export function lost(rear: number, n = 0.02) {
  const tyres = tyresOf(carOf(at({ "toe.f": 0, "toe.r": rear }))), by = n / 2;
  const more = (kmh: number) => { const v2 = (kmh / 3.6) ** 2, slip = (n: number) => { const s = tyres({ curvature: (n * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip; return s.f - s.r; }; return (WHEELBASE * G) / v2 + (slip(n + by) - slip(n - by)) / (2 * by); };
  let lo = 100, hi = 400;
  for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (more(mid) > 0) lo = mid; else hi = mid; }
  return lo;
}
