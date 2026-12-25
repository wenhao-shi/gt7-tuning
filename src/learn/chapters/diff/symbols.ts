import { num } from "../../kit/format.ts";
import { sym } from "../../chapter.ts";
import { at, carOf } from "../../model/gap.ts";
import tyre from "../tyre/index.ts";
import { STIFFER } from "./axle.ts";

const { wheelRadius, diff } = carOf(at()).drive;
/** 前面几章的字母接着用。下标 i 是内侧后轮，o 是外侧后轮 */
export const symbols = {
  ...tyre.symbols,
  /* 转得多快 */
  rw: sym("r", "车轮的半径", "m", num(wheelRadius, 2)), om: sym("\\omega", "差速器壳体每秒转多少弧度", "rad/s"), omi: sym("\\omega_i", "内侧后轮每秒转多少弧度", "rad/s"), omo: sym("\\omega_o", "外侧后轮每秒转多少弧度", "rad/s"),
  sxi: sym("\\sigma_{xi}", "内侧后轮的 σx：胎面每送出 1 m，往后多走几米。负的就是被拖着走", "没有单位"), sxo: sym("\\sigma_{xo}", "外侧后轮的 σx", "没有单位"),
  /* 每个后轮出的力 */
  Fxi: sym("F_{xi}", "内侧后轮朝前推的力", "N"), Fxo: sym("F_{xo}", "外侧后轮朝前推的力", "N"), Fyi: sym("F_{yi}", "内侧后轮此刻的侧向力", "N"), Fyo: sym("F_{yo}", "外侧后轮此刻的侧向力", "N"),
  Pd: sym("P_d", "推力差：内侧后轮比外侧多推多少，外侧推得多就是负的", "N"), kx: sym("k_x", "胎面前后方向的刚度：每米长的胎面，往前后每拉歪一米要多大力", "N/m²", `${num(STIFFER, 1)} 倍的 k（假设）`),
  /* 差速器里的扭矩 */
  Md: sym("M_d", "发动机送进差速器的扭矩，等于 P 乘车轮半径", "N·m"), Mi: sym("M_i", "差速器分给内侧后轮的扭矩", "N·m"), Mo: sym("M_o", "差速器分给外侧后轮的扭矩", "N·m"),
  Mh: sym("M_h", "离合片最多扛得住左右差多少扭矩", "N·m"), Mz: sym("M_0", "预紧：没有人给油时，离合片也扛得住的扭矩差", "N·m", `${num(diff.preload)}（假设）`),
  be: sym("\\beta", "送进来的扭矩每多 1 N·m，离合片多扛住几 N·m 的左右差", "没有单位", `给油 ${num(diff.power, 2)}，松油门 ${num(diff.coast, 2)}（推断）`),
  /* 坡道和离合片 */
  ep: sym("\\varepsilon", "坡道的角度，从转动的方向量起。越小，坡越平", "度"), rp: sym("r_p", "十字轴压在坡道上的地方，离轴线多远", "m"), rm: sym("r_m", "离合片摩擦面的平均半径", "m"),
  fc: sym("j", "一侧有几个互相擦着的面", "没有单位"), mc: sym("\\mu_c", "离合片之间的摩擦系数", "没有单位"), Fc: sym("F_c", "压紧一叠离合片的力，沿着轴", "N"),
};
