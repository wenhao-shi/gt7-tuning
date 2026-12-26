import { GT3 } from "../../../library/index.ts";
import { sym } from "../../chapter.ts";
import whole from "../whole/index.ts";
import { DRAGGED } from "./model.ts";

/** 前面的字母接着用；p、M 在这一章里另有意思 */
export const symbols = {
  ...whole.symbols,
  /* 从脚到地面 */
  Sf: sym("S_f", "平衡杆推前主缸的力", "N"), Sr: sym("S_r", "平衡杆推后主缸的力", "N"), xf: sym("x_f", "踏板推杆离前主缸多远", "m"), xr: sym("x_r", "踏板推杆离后主缸多远", "m"),
  pb: sym("p", "管子里的油压", "Pa"), Ac: sym("A_c", "卡钳一侧活塞的总面积", "m²"), mup: sym("\\mu_p", "刹车片和制动盘之间的摩擦系数", "没有单位"), rd: sym("r_d", "刹车片压在离轴线多远的地方", "m"),
  M: sym("M", "制动力矩：一个制动器拖住轮子的力矩", "N·m"), rw: sym("r_w", "轮子的半径：轴心离地多高", "m", `后轮 ${GT3.gearbox.value.wheelRadius}`),
  X: sym("X", "制动力：地面往后拉轮胎的力，四个轮子合计；只看一个轮子时，就是那一个的", "N"), Xf: sym("X_f", "前轴的制动力", "N"), Xr: sym("X_r", "后轴的制动力", "N"),
  be: sym("\\beta", "制动平衡：制动力里前轴出几成", "没有单位", "默认 0.70（假设）"),
  /* 重量往前搬 */
  d: sym("d", "减速度是重力加速度的几倍", "没有单位"), Nf: sym("N_f", "刹车时前轴压着多少，左右两个轮子加起来", "N"), Nr: sym("N_r", "刹车时后轴压着多少，左右两个轮子加起来", "N"),
  bes: sym("\\beta^*", "理想的比例：两根轴一样吃力时，前轴该出几成", "没有单位"), dx: sym("d_\\times", "固定比例和理想比例相交时的减速度", "没有单位"),
  /* 打滑以后 */
  psi: sym("\\psi", "车头的方向和车真正走的方向差多少", "弧度"), Iz: sym("I_z", "横摆惯量：让车绕竖直轴转起来有多难", "kg·m²", `${GT3.body.value.yawInertia}（推断）`),
  Fs: sym("F_y", "地面从侧面推车轮的力，垂直于车身", "N"), Fx: sym("F_x", "一个轮子朝前或朝后的力", "N"), C: sym("C", "还在滚的轴，车头每歪 1 弧度多出多少侧向力。它刹得越狠，这个数越小", "N/弧度"), Fl: sym("F_{\\text{锁}}", "锁死的轴和地面之间的滑动摩擦力", "N"),
  /* 发动机也在刹 */
  E: sym("E", "发动机制动在地面处拖住后轮的力", "N", `${DRAGGED.toFixed(0)}（假设）`), beh: sym("\\beta_h", "只看制动器，前轴出几成", "没有单位"),
};
