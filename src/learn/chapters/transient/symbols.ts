import { sym } from "../../chapter.ts";
import arb from "../arb/index.ts";
import ballast from "../ballast/index.ts";
import { ROLL } from "./drive.ts";
import { CALM } from "./model.ts";

const { ph, Kf, Kr } = arb.symbols;
export const symbols = {
  ...ballast.symbols, ph, Kf, Kr,
  /* 两头各怎么动 */
  af: sym("a_f", "车头那一团此刻的横向加速度：前轴的侧向力除以它的质量", "m/s²"), ar: sym("a_r", "车尾那一团此刻的横向加速度：后轴的侧向力除以它的质量", "m/s²"),
  alf: sym("\\alpha_f", "前轴的侧偏角", "弧度"), alr: sym("\\alpha_r", "后轴的侧偏角", "弧度"),
  alfd: sym("\\dot\\alpha_f", "前轴的侧偏角，每秒变多少", "弧度/s"), alrd: sym("\\dot\\alpha_r", "后轴的侧偏角，每秒变多少", "弧度/s"), ard: sym("\\dot a_r", "车尾的横向加速度，每秒变多少", "m/s³"),
  de: sym("\\delta", "前轮打了多少角度", "弧度"), om: sym("\\omega", "车头转得多快", "rad/s"), psi: sym("\\psi", "车头朝着哪个方向", "弧度"),
  chf: sym("\\chi_f", "车头那一团正往哪个方向走", "弧度"), chr: sym("\\chi_r", "车尾那一团正往哪个方向走", "弧度"),
  /* 反应 */
  c: sym("c", "侧偏角每多 1 弧度，那一头多出多少横向加速度；刚打方向时前后合用一个", "m/s² 每弧度", `${CALM}`), tau: sym("\\tau", "车头追上方向要花的时间，等于 v/c", "s"),
  cf: sym("c_f", "前轴还有多硬：稳稳地过弯、两头一起多要一点 g 时，前轴每多斜 1 弧度，横向加速度多多少", "m/s² 每弧度"), cr: sym("c_r", "后轴还有多硬：稳稳地过弯、两头一起多要一点 g 时，后轴每多斜 1 弧度，横向加速度多多少", "m/s² 每弧度"),
  J: sym("J", "两行两列的矩阵：第一列是只有前轴多斜 1 弧度时，车头、车尾各多出多少横向加速度；第二列是只有后轴多斜", "m/s² 每弧度"),
  /* 回不回得来 */
  xf: sym("x_f", "前轴的侧偏角比稳态多了多少", "弧度"), xr: sym("x_r", "后轴的侧偏角比稳态多了多少", "弧度"),
  S: sym("s", "特征值：偏差随时间按 e 的 st 次方变，负的是在消失", "1/s"), So: sym("s_1", "第一个特征值", "1/s"), St: sym("s_2", "第二个特征值", "1/s"),
  Uf: sym("U_f", "前轴用掉了几成抓地", "没有单位"), vc: sym("v_c", "临界车速：比它快，车就不再自己回来", "m/s"),
  /* 侧倾和束角 */
  Ix: sym("I_x", "车身歪过去有多难", "kg·m²", `${ROLL.toFixed(0)}（推断）`), Hf: sym("H_f", "前轴减振器抵抗侧倾的本事：车身每秒多歪 1 弧度，多顶回来多少力矩", "N·m·s/rad"), Hr: sym("H_r", "后轴减振器抵抗侧倾的本事", "N·m·s/rad"),
  be: sym("\\beta", "束角：每个车轮朝车身中线偏多少，内束为正", "弧度"),
};
