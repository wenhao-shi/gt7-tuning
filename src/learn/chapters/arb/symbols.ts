import { sym } from "../../chapter.ts";
import { GT3 } from "../../../library/index.ts";
import { BAR_ARM } from "../../model/reference.ts";
import whole from "../whole/index.ts";

const bar = GT3.arb.f.value;
/** 前面几章的字母可以接着用；同一个名字在这里另写一遍，就只在这一章里换掉 */
export const symbols = {
  ...whole.symbols,
  /* 侧倾 */
  ph: sym("\\varphi", "车身侧倾的角度", "rad"), K: sym("K", "侧倾刚度：车身每倾 1 弧度，扳回来多少力矩", "N·m/rad"),
  Kf: sym("K_f", "前轴的侧倾刚度", "N·m/rad"), Kr: sym("K_r", "后轴的侧倾刚度", "N·m/rad"),
  kw: sym("k_w", "弹簧折算到车轮处的刚度，一个车轮的", "N/m"), Ks: sym("K_s", "弹簧的侧倾刚度", "N·m/rad"), Kb: sym("K_b", "防倾杆的侧倾刚度", "N·m/rad"),
  Ksf: sym("K_{s,f}", "前弹簧的侧倾刚度", "N·m/rad"), Kbf: sym("K_{b,f}", "前防倾杆的侧倾刚度", "N·m/rad"), Ksr: sym("K_{s,r}", "后弹簧的侧倾刚度", "N·m/rad"), Kbr: sym("K_{b,r}", "后防倾杆的侧倾刚度", "N·m/rad"),
  /* 防倾杆 */
  Fb: sym("F_b", "连杆推胳膊尖端的力", "N"), c: sym("c", "胳膊多长：从管子的轴线到连杆", "m", `${bar.arm}`), M: sym("M", "管子传的扭矩", "N·m"),
  psi: sym("\\psi", "管子两端相对转过的角度", "rad"), Lt: sym("L_t", "管子多长", "m", `${bar.length}`), rho: sym("\\rho", "离管子轴线多远", "m"),
  gam: sym("\\gamma", "剪应变：原来平行于轴线的线，歪了多少", "rad"), tau: sym("\\tau", "剪应力", "Pa"), Gs: sym("G", "剪切模量：钢有多难剪歪", "Pa", "79.3 × 10⁹"),
  J: sym("J", "截面抗扭的本事，只看形状", "m⁴"), Dout: sym("D_o", "管子的外径", "m", `前 ${bar.od}`), Din: sym("D_i", "管子的内径", "m", `前 ${(bar.od - 2 * bar.wall).toFixed(3)}`),
  E: sym("E", "弹性模量：钢有多难拉长", "Pa", "205 × 10⁹"), I: sym("I", "截面抗弯的本事，只看形状和朝哪边弯", "m⁴"), Ia: sym("I_1", "胳膊平放时的抗弯本事", "m⁴"), Ib: sym("I_2", "胳膊立起来时的抗弯本事", "m⁴"),
  wb: sym("w_b", "胳膊的截面多宽", "m", `前 ${bar.width}`), tb: sym("t_b", "胳膊的截面多厚", "m", `前 ${bar.thick}`),
  del: sym("\\delta", "胳膊尖端弯过去多少", "m"), th: sym("\\theta", "胳膊绕自己的长轴转了多少：平放是 0°，立起来是 90°", "度"),
  kb: sym("k_b", "杆端刚度：两端反向各走 1 m，每一端要多大力", "N/m"), e: sym("e", "车身每侧倾 1 弧度，杆端走多远", "m", BAR_ARM.toFixed(3)),
};
