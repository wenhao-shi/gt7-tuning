import type { CarModel } from "./model.ts";
import { buildPath, PHASES, type CornerShape, type Phase } from "./path.ts";
import { sampleAt } from "./pose.ts";
import { drive, PACE } from "./run.ts";
import { verdictOf, type LimitReason, type Verdict } from "./wheels.ts";

/** 平衡表的一格 */
export interface BalanceCell {
  /** 后轴倍数 ÷ 前轴倍数 − 1。正 = 前轴先用满，推头；负 = 后轴先用满，甩尾 */
  balance: number;
  verdict: Verdict;
  /** 先用满的那根轴，是侧滑、抱死还是空转 */
  reason: LimitReason;
  /** 在回放的哪个里程读到的 m */
  at: number;
}
export interface BalanceRow<C extends CornerShape = CornerShape> { corner: C; cells: Record<Phase, BalanceCell> }

/** 一辆车在几个弯、三个阶段的平衡。每一格都从 drive 给出的回放里读，所以不会和回放矛盾 */
export function balanceTable<C extends CornerShape>(car: CarModel, corners: readonly C[], pace = PACE): BalanceRow<C>[] {
  return corners.map((corner) => {
    const run = drive(car, corner, pace), { read } = buildPath(corner);
    const cell = (phase: Phase): BalanceCell => {
      const { balance, margin: { f, r } } = sampleAt(run, read[phase]);
      return { balance, verdict: verdictOf(balance), reason: (f.factor <= r.factor ? f : r).reason, at: read[phase] };
    };
    return { corner, cells: Object.fromEntries(PHASES.map((p) => [p, cell(p)])) as Record<Phase, BalanceCell> };
  });
}
