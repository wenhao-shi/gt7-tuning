import { sym } from "../../chapter.ts";
import arb from "../arb/index.ts";
import { FRONT } from "./model.ts";
import { OIL } from "./oil.ts";

export const symbols = {
  ...arb.symbols,
  /* 一个角 */
  z: sym("z", "车身离开停稳时的位置多少，向上为正", "m"), y: sym("y", "车轮离开停稳时的位置多少，向上为正", "m"), r: sym("r", "车轮底下的路面多高", "m"),
  ms: sym("m_s", "分给这个轮子的车身质量", "kg", `前 ${FRONT.ms.toFixed(0)}`), mw: sym("m_u", "车轮自己的质量，连同轮毂和刹车", "kg", `${FRONT.mu}（假设）`), kt: sym("k_t", "轮胎在上下方向的刚度", "N/m", "340 000"),
  X: sym("X", "晃得多大：离开停稳位置最远多少", "m"), om: sym("\\omega", "晃得多快：每秒转过几弧度，除以 2π 就是赫兹", "rad/s"), Fo: sym("F_0", "干摩擦的力", "N"),
  Eo: sym("E_0", "一次晃动开始时存在弹簧里的能量", "J"), Wo: sym("W_d", "减振器晃一个来回收走的能量", "J"),
  /* 油 */
  dp: sym("p", "活塞两边的油压差多少", "Pa"), Q: sym("Q", "每秒有多少油穿过活塞", "m³/s"), Ap: sym("A_p", "活塞推油的面积", "m²"), Ah: sym("A_h", "孔的面积", "m²"), Lh: sym("L_h", "孔有多长", "m"),
  eta: sym("\\eta", "油的黏度：相邻两层油滑得多快，就互相拖多大的力", "Pa·s", `${OIL.thick}（假设）`), ro: sym("\\rho_o", "油的密度", "kg/m³", `${OIL.density}（假设）`),
  Fd: sym("F_d", "减振器出的力", "N"), vd: sym("v_d", "活塞的速度", "m/s"), vk: sym("v_k", "阀门开始打开时的活塞速度", "m/s", "0.04（假设）"), cd: sym("c_d", "减振器处的阻尼：活塞每快 1 m/s，多出多少力", "N·s/m"),
  /* 阻尼 */
  i: sym("i", "运动比：车轮走 1，减振器走 1/i", "没有单位", FRONT.i.toFixed(3)), cw: sym("c_w", "折算到车轮处的阻尼：车轮相对车身每快 1 m/s，多出多少力", "N·s/m"),
  ze: sym("\\zeta", "阻尼比：阻尼是“刚好不来回”那个值的几倍", "没有单位"), S: sym("s", "特征值：运动随时间按 e 的 st 次方变", "1/s"),
  omo: sym("\\omega_1", "车身慢慢晃的快慢", "rad/s"), omt: sym("\\omega_2", "车轮快快跳的快慢", "rad/s"), oml: sym("\\omega_{\\text{锁}}", "减振器锁死以后，整个角在轮胎上晃的快慢", "rad/s"), omx: sym("\\omega_\\times", "分界：路面起伏比它慢，加阻尼让车身变稳；快过它，变颠", "rad/s"),
  kst: sym("k_{\\text{串}}", "弹簧和轮胎串联以后的刚度", "N/m"),
  cb: sym("c_b", "压缩时的阻尼，折算到车轮处", "N·s/m"), cr: sym("c_r", "回弹时的阻尼，折算到车轮处", "N·s/m"), Fm: sym("\\bar F", "减振器平均把车身往下拉多大力", "N"), vm: sym("\\overline{|\\dot y-\\dot z|}", "车轮相对车身的速度，不分方向取平均", "m/s"),
};
