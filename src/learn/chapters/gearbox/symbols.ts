import { sym } from "../../chapter.ts";
import power, { OMEGA, peakRpm, REDLINE } from "../power/index.ts";
import { REAL, RW, TOP } from "./model.ts";

/** 前面的字母接着用，新的加在后面 */
export const symbols = {
  ...power.symbols,
  /* 齿比 */
  ik: sym("i_k", "第 k 挡的齿比：这一对齿轮把转速降到几分之一", "没有单位"), if: sym("i_0", "终传比：所有挡共用的最后一级", "没有单位"), rw: sym("r_w", "后轮的半径", "m", `${RW}`),
  sp: sym("\\varphi", "一步迈多大：低挡的齿比除以高一挡的", "没有单位"),
  /* 发动机 */
  Pm: sym("P_{\\max}", "发动机的最大功率", "W"), omp: sym("\\omega_P", "功率最大时的转速", "rad/s", (peakRpm() * OMEGA).toFixed(0)), omr: sym("\\omega_r", "红线：最高转速", "rad/s", (REDLINE * OMEGA).toFixed(0)),
  ca: sym("\\kappa", "功率曲线的顶有多尖", "没有单位", "约 3"),
  /* 怎么分 */
  dv: sym("\\Delta v", "相邻两个挡，换挡的车速差多少", "m/s"), vs: sym("v_s", "“最高速度”：6 挡转到红线时的车速", "m/s", `${TOP} km/h（假设）`),
  /* 轮齿 */
  Ft: sym("F_t", "两个齿轮互相推的力", "N"), ro: sym("r_1", "接发动机的小齿轮的半径", "m"), da: sym("d", "两根轴相距多远", "m"),
  si: sym("\\sigma", "齿根的应力：每平方米受多大的力", "Pa"), ht: sym("h_t", "齿有多高", "m"), tt: sym("t_t", "齿根有多厚", "m"), wt: sym("w_t", "齿轮有多宽", "m"), mo: sym("m_t", "模数：齿轮直径除以齿数，表示一个齿有多大", "m"),
  /* 真车多付的 */
  dt: sym("\\Delta t", "多花的时间", "s"), ta: sym("\\tau", "换挡时断开多久", "s", `${REAL.pause}（假设）`), Je: sym("J", "发动机和跟着它转的零件，转动惯量", "kg·m²", `${REAL.inertia}（假设）`),
  omA: sym("\\omega_1", "换挡前的转速", "rad/s"), omB: sym("\\omega_2", "换挡后的转速", "rad/s"),
};
