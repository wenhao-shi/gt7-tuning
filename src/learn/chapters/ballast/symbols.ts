import { sym } from "../../chapter.ts";
import { GT3 } from "../../../library/index.ts";
import whole from "../whole/index.ts";
import { LUMP, YAW } from "./lab.ts";

export const symbols = {
  ...whole.symbols,
  /* 配重放在哪里 */
  mb: sym("m_b", "配重有多重", "kg"), xb: sym("x_b", "配重在原来的重心后面多远；放在前面就是负的", "m", `从 −1.25 到 1.15（两头离轴距正中 ${GT3.ballast.value.reach}，假设）`), hb: sym("h_b", "配重离地多高", "m"),
  dx: sym("\\Delta x", "整车的重心往后挪了多少", "m"), hn: sym("h'", "装上配重以后的重心高", "m"),
  dWf: sym("\\delta W_f", "前轴多压多少", "N"), dWr: sym("\\delta W_r", "后轴多压多少", "N"), dW: sym("\\delta W", "从后轴挪到前轴的重量", "N"),
  /* 亏掉的抓地 */
  nl: sym("n_*", "一根轴正好用满时，横向加速度是几个 g", "没有单位"), mo: sym("\\eta", "内侧轮的载荷被搬走了几成：0 是左右一样，1 是内侧轮离地", "没有单位"),
  mof: sym("\\eta_f", "前轴内侧轮的载荷被搬走了几成", "没有单位"), mor: sym("\\eta_r", "后轴内侧轮的载荷被搬走了几成", "没有单位"), dB: sym("\\delta B", "平衡变了多少，正的是更偏转向不足", "没有单位，写成 %"),
  /* 不跟着重量走的力 */
  Da: sym("D", "空气往这根轴上压的力", "N"), X: sym("X", "这根轴要出的纵向力：推车或者刹车", "N"),
  /* 横摆 */
  Iz: sym("I_z", "横摆惯量：让车头转得更快一点有多难", "kg·m²", `${YAW}（推断）`), Izn: sym("I_z'", "装上配重以后的横摆惯量", "kg·m²"),
  kap: sym("\\kappa", "横摆惯量是“两团质量”那个估计的几倍", "没有单位", `${LUMP.toFixed(2)}（推断）`),
  dom: sym("\\dot\\omega", "车头转动的快慢，每秒变多少", "rad/s²"), dF: sym("\\delta F", "为了让车头转起来，前轴多出、后轴少出的侧向力", "N"), st: sym("s_t", "从直行到方向打到底，车走了多远", "m"),
};
