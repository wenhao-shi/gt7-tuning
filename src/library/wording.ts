import type { LimitReason, Phase, Verdict } from "../engine/index.ts";

export const VERDICT: Record<Verdict, string> = {
  understeer: "推头", neutral: "中性", oversteer: "甩尾",
};
export const PHASE: Record<Phase, string> = { entry: "入弯", mid: "弯中", exit: "出弯" };
/** 先用满的那根轴是怎么用满的 */
export const REASON: Record<LimitReason, string> = { slide: "侧滑", lock: "抱死", spin: "空转" };
