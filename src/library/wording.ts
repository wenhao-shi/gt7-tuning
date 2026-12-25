import type { Cause, LimitReason, Phase, Verdict } from "../engine/index.ts";
import type { CornerId } from "./corners.ts";

export const VERDICT: Record<Verdict, string> = {
  understeer: "转向不足", neutral: "中性", oversteer: "转向过度",
};
export const PHASE: Record<Phase, string> = { entry: "入弯", mid: "弯中", exit: "出弯" };
/** 先用满的那根轴是怎么用满的 */
export const REASON: Record<LimitReason, string> = { slide: "侧滑", lock: "抱死", spin: "空转" };
export const CAUSE: Record<Cause, string> = {
  slipDrag: "轮胎拖拽", yaw: "车头停转", diff: "差速器", pedal: "加速", airDrag: "空气阻力", downforce: "下压力",
};

/**
 * 出弯为什么后轮先用完。默认设定下每个弯的原因从大到小；差不到 1 个百分点的放在一组，不到 2 个百分点的不提。
 * 顺序是逐项关掉以后算出来的（引擎的 causes）。改了车或算法、顺序变了，assembly/claims.test.ts 会失败
 */
export const EXIT_CAUSES: Record<CornerId, Cause[][]> = {
  slow: [["yaw"], ["slipDrag"], ["pedal", "diff"], ["airDrag"]],
  medium: [["slipDrag"], ["yaw", "diff"], ["pedal"], ["airDrag"]],
  fast: [["slipDrag"], ["airDrag"], ["diff"], ["yaw"], ["pedal"]],
};
export const EXIT_WHY = {
  title: "出弯为什么总是转向过度",
  text: "按这辆车的数据，不管弹簧和防倾杆怎么调，出弯总是后轮先用完抓地。不能只怪加油：轮胎斜着滚会拖慢车，车头转起来以后还要停下来，都靠后轮多出力，这两样的影响都比加油大。所以这一列看数字变大还是变小，不看它写着转向过度。",
};
