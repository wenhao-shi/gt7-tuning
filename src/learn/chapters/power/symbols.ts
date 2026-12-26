import { GT3 } from "../../../library/index.ts";
import { sym } from "../../chapter.ts";
import whole from "../whole/index.ts";
import { AREA, EFF, POWER } from "./model.ts";
import { MOUTHFUL, PER_AIR } from "./engine.ts";

/** 前面的字母接着用；M、t 在这一章里另有意思 */
export const symbols = {
  ...whole.symbols,
  /* 发动机 */
  M: sym("M", "发动机的扭矩：它拧曲轴的力矩", "N·m", `最大 ${GT3.engine.value.torque}`), om: sym("\\omega", "曲轴转多快", "rad/s"), P: sym("P", "发动机的功率：每秒做多少功", "W", `最大 ${POWER / 1e3} kW`),
  ma: sym("m_a", "一个循环里，全部气缸一共吸进多少空气", "kg", `装满是 ${(MOUTHFUL * 1e3).toFixed(1)} g`), md: sym("\\dot m_a", "每秒吸进多少空气", "kg/s"), w: sym("w", "每公斤空气换来多少功", "J/kg", `约 ${(PER_AIR / 1e6).toFixed(2)} × 10⁶`),
  /* 传到地面 */
  i: sym("i", "变速箱一共把转速降到几分之一，也就把扭矩放大几倍", "没有单位"), rw: sym("r_w", "后轮的半径", "m", `${GT3.gearbox.value.wheelRadius}`), et: sym("\\eta", "从发动机到地面，功率剩几成", "没有单位", `${EFF}（假设）`),
  X: sym("X", "推力：地面往前推后轮的力，两个后轮合计", "N"), Pw: sym("P_w", "到达地面的功率，等于 ηP", "W", `最大 ${((POWER * EFF) / 1e3).toFixed(0)} kW`),
  /* 空气 */
  Fd: sym("F_d", "空气阻力", "N"), rh: sym("\\rho", "空气的密度", "kg/m³", "1.225"), Ad: sym("A_d", "阻力面积：车有多大、多不顺，合成一个数", "m²", `${AREA}（推断）`), vt: sym("v_{\\max}", "最高车速：功率全喂给空气的时候", "m/s"),
  t: sym("t", "时间", "s"),
  /* 一段路 */
  S: sym("S", "弯后面的直道有多长，从出弯量到下一个弯", "m"),
  /* 后轮 */
  Nr: sym("N_r", "加速时后轴压着多少", "N"), vc: sym("v_c", "分界的车速：比它慢，后轮接不住全部功率", "m/s"),
  /* 限制器 */
  dn: sym("\\rho_x", "孔里此刻的空气密度", "kg/m³"), u: sym("u", "孔里的气流有多快", "m/s"), c: sym("c", "声速", "m/s", "外面的空气里约 340"), Ah: sym("A_h", "限制器的孔有多大", "m²"), pr: sym("p", "孔里的气压", "Pa"),
};
