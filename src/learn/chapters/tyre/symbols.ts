import { num, once } from "../../kit/format.ts";
import { sym } from "../../chapter.ts";
import { at } from "../../model/gap.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import whole from "../whole/index.ts";
import { dragArea } from "./model.ts";

const area = once(() => num(dragArea(at()), 2));
/** 前面几章的字母接着用，新的加在后面 */
export const symbols = {
  ...whole.symbols,
  /* 两个方向的错开 */
  sx: sym("\\sigma_x", "胎面每送出 1 m，毛根相对地面往后多走了几米", "没有单位"), sy: sym("\\sigma_y", "胎面每送出 1 m，毛根相对地面往旁边错开几米。不推车时就是 tan α", "没有单位"),
  sig: sym("\\sigma", "两个方向合起来错开多少", "没有单位"),
  Fx: sym("F_x", "一个轮子朝前推的力，沿着轮子朝着的方向", "N"), Fy: sym("F_y", "一个轮子的侧向力，和轮子朝着的方向垂直", "N"),
  /* 整车往前的账 */
  P: sym("P", "两个后轮一共往前推多少", "N"), Fd: sym("F_d", "轮胎斜着滚，被往后拖多少", "N"), Fa: sym("F_a", "空气往后拖多少", "N"),
  Fi: sym("F_i", "内侧后轮最多能出多少力", "N"), Fo: sym("F_o", "外侧后轮最多能出多少力", "N"),
  alf: sym("\\alpha_f", "前轮的侧偏角", "度或弧度"), alr: sym("\\alpha_r", "后轮的侧偏角", "度或弧度"),
  ra: sym("\\rho_a", "空气的密度", "kg/m³", "1.225"), Ad: sym("A_d", "阻力面积：把车的大小和形状合成一个数，在风洞里测", "m²", area()),
  /* 车头和车轮斜着 */
  be: sym("\\beta", "车头朝着的方向，比重心走的方向往弯里多转几度", "度或弧度"), de: sym("\\delta", "前轮和车身之间的夹角，往弯里是正", "度或弧度"),
  Ffo: sym("F_{fo}", "外侧前轮的侧向力", "N"), Ffi: sym("F_{fi}", "内侧前轮的侧向力", "N"), Fe: sym("F_e", "为了把车头拉回来，前轴多出、后轴少出的侧向力", "N"),
  ab: sym("a_\\beta", "过弯的加速度落在车头方向上的那一份", "m/s²"),
  ax: sym("a_x", "向前的加速度", "m/s²"), Dx: sym("\\Delta_x", "往前加速时，从前轴搬到后轴的载荷", "N", `每 1 g 是 ${((REF.mass * G * REF.cgHeight) / WHEELBASE).toFixed(0)}`),
};
