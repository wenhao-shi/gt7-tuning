import { GT3 } from "../../../library/index.ts";
import { sym } from "../../chapter.ts";
import arb from "../arb/index.ts";
import tyre from "../tyre/index.ts";
import { ROD } from "./rod.ts";

/** 前面几章的字母接着用，新的加在后面 */
export const symbols = {
  ...arb.symbols, ...tyre.symbols,
  ep: sym("\\varepsilon", "束角：直着开时，每个车轮的前端朝里偏多少。内束为正", "度或弧度"),
  epf: sym("\\varepsilon_f", "前轮的束角", "度或弧度"), epr: sym("\\varepsilon_r", "后轮的束角", "度或弧度"),
  alo: sym("\\alpha_o", "外侧轮自己的侧偏角", "度或弧度"), ali: sym("\\alpha_i", "内侧轮自己的侧偏角", "度或弧度"),
  Fe: sym("F_\\varepsilon", "因为有束角，这根轴多出多少侧向力", "N"),
  xt: sym("x_t", "拉杆的长度改变多少，缩短为正", "m"), rt: sym("r_t", "拉杆到车轮转动轴线的距离", "m", ROD.arm.toFixed(3)),
  Mz: sym("M_z", "把车头转回来的力矩，往回转为正", "N·m"),
  /* 被推歪以后。角度都从原来的方向量起，朝歪的那一边为正 */
  psi: sym("\\psi", "车头朝着的方向，离原来的方向多少", "度或弧度"), chi: sym("\\chi", "车走的方向，离原来的方向多少", "度或弧度"), om: sym("\\omega", "车头转得多快，往外转为正", "rad/s"),
  Iz: sym("I_z", "横摆惯量：让车头转得更快一点有多难", "kg·m²", `${GT3.body.value.yawInertia}（推断）`),
};
