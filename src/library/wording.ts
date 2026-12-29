import type { Cause, LimitReason, Phase, Verdict } from "../engine/index.ts";
import type { CornerId } from "./corners.ts";

export const VERDICT: Record<Verdict, string> = {
  understeer: "转向不足", neutral: "中性", oversteer: "转向过度",
};
export const PHASE: Record<Phase, string> = { entry: "入弯", mid: "弯中", exit: "出弯" };
/** 先用满的那根轴是怎么用满的 */
export const REASON: Record<LimitReason, string> = { slide: "侧滑", lock: "抱死", spin: "空转" };
export const CAUSE: Record<Cause, string> = {
  slipDrag: "后轮还要推车", slant: "车头和车轮斜着", yaw: "车头停转", diff: "差速器", pedal: "加速", airDrag: "空气阻力", downforce: "下压力",
};

/**
 * 出弯为什么后轮先用完。默认设定下每个弯的原因从大到小；差不到 1 个百分点的放在一组，不到 2 个百分点的不提；往反方向推的（车头和车轮斜着、下压力）也不在里面。
 * 顺序是逐项关掉以后算出来的（引擎的 causes）。改了车或算法、顺序变了，assembly/claims.test.ts 会失败
 */
export const EXIT_CAUSES: Record<CornerId, Cause[][]> = {
  slow: [["yaw", "slipDrag"], ["pedal"], ["diff"]],
  medium: [["slipDrag"], ["yaw"], ["diff", "pedal"], ["airDrag"]],
  fast: [["slipDrag"], ["airDrag"], ["diff"], ["yaw"], ["pedal"]],
};
export const EXIT_WHY = {
  title: "原始设定出弯时，为什么后轮先用完抓地",
  text: "按这辆车的数据，原始设定下三个弯出弯都是后轮先用完抓地。只调弹簧和防倾杆改不掉，高速弯最多调到前后轮差不多同时用完。不能只怪加油：轮胎斜着滚会拖慢车，后轮还要推车；车头转起来以后还要停下来，也靠后轮多出力，这两样的影响都比加油大。车头和车轮斜着，反而把结果往转向不足推，抵掉一部分。所以这一列先看数字往哪边移。",
  /** 出弯这一格现在算出来是什么，放在讲解的最前面。讲解说的是原始设定，改过以后结果可能已经不同 */
  now: {
    understeer: "按现在的设定，这一格已经变了：继续加快，前轮先用完抓地。下面讲的是原始设定。",
    neutral: "按现在的设定，这一格已经变了：继续加快，前后轮差不多同时用完抓地。下面讲的是原始设定。",
    oversteer: "按现在的设定，这一格还是后轮先用完抓地。",
  } satisfies Record<Verdict, string>,
};
