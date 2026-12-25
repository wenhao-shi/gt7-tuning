import { causes, drive, sampleAt, tyresOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { once } from "../../kit/format.ts";
import { airDrag, dragArea } from "./model.ts";
import { at, carOf } from "../../model/gap.ts";
import { REF } from "../../model/reference.ts";

/* 实验室里出弯那一格：完整计算，八件事全开，外加加速和车头停转 */
const car = once(() => carOf(at())), corner = CORNERS.find((c) => c.id === "medium")!;
/** 换几个滑块以后，三个弯出弯的平衡 */
export const exits = (setup: Partial<Setup> = {}) => solve({ ...DEFAULT_SETUP, ...setup }).table.map((r) => r.cells.exit.balance);
/** 中速弯的入弯、弯中、出弯，平衡各是多少 */
export const medium = (setup: Partial<Setup> = {}) => { const { entry, mid, exit } = solve({ ...DEFAULT_SETUP, ...setup }).table[1]!.cells; return { entry: entry.balance, mid: mid.balance, exit: exit.balance }; };
/** 中速弯出弯，每次只关掉一件事，平衡差多少 */
export const why = once(() => causes(car(), corner, "exit"));
/** 继续加快到后轴用满的那一刻，后轮要推的三份 */
export const atExit = once(() => {
  const f = sampleAt(drive(car(), corner), solve(DEFAULT_SETUP).table[1]!.cells.exit.at), k = f.margin.r.factor * 0.9999, v2 = f.speed ** 2, curvature = f.ay / v2;
  const { now } = tyresOf(car())({ curvature, curvatureRate: (f.yawAccel - f.ax * curvature) / v2, v2: v2 * k, ax: f.ax * k }), air = airDrag(dragArea(at()), v2 * k);
  return { total: now.fx[2] + now.fx[3], speedUp: REF.mass * f.ax * k, air, scrub: now.drag - air };
});
