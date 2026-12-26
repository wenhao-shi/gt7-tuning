import { sym } from "../../chapter.ts";
import arb from "../arb/index.ts";
import brake from "../brake/index.ts";
import diff from "../diff/index.ts";
import whole from "../whole/index.ts";

/** 前面的字母接着用；s、t、a 在这一章里另有意思 */
export const symbols = {
  ...whole.symbols, be: brake.symbols.be, Kbf: arb.symbols.Kbf, Kbr: arb.symbols.Kbr, Mh: diff.symbols.Mh,
  tl: sym("t_{\\text{圈}}", "跑一圈的时间", "s"), s: sym("s", "沿着赛道走了多远", "m"), t: sym("t", "走一段路的时间", "s"),
  a: sym("a", "离开弯道那一刻，车能加多快", "m/s²"), vo: sym("v_0", "离开弯道那一刻的车速", "m/s"), vp: sym("v_p", "直道上最快的车速，也就是踩刹车前的那一刻", "m/s"),
  ga: sym("g_i", "第 i 格里先用满的那根轴，极限高了百分之几", "%"), wi: sym("w_i", "第 i 格的分量：只有这一格的极限高 1% 时，整圈省几毫秒", "ms"),
  Bi: sym("B_i", "第 i 格的平衡", "点"), Boi: sym("B_i^0", "第 i 格动手以前的平衡", "点"), cij: sym("c_{ij}", "第 j 个滑块动一步，第 i 格的平衡变几点", "点"),
  xj: sym("x_j", "第 j 个滑块动几步", "步"), x: sym("x", "后下压力动几步，一步是 10%", "步"), y: sym("y", "后防倾杆动几步，一步是一档", "步"),
};
