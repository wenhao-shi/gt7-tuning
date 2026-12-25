import { BAR_ARM, G, REF, TYRE, WHEELBASE } from "./car.ts";
import { GT3 } from "../library/index.ts";

/*
 * 正文里的每个字母：长什么样、是什么、什么单位、这辆车是多少。
 * 公式里写 \v 加名字（\vlam），画出来是 tex，指一下就看得到它的说明。
 */
export interface Sym { tex: string; name: string; unit?: string; /** 这辆车的数值；会变的量不写 */ here?: string }
const sym = (tex: string, name: string, unit?: string, here?: string): Sym => ({ tex, name, unit, here });
const { a, b } = { a: TYRE.mu0 * (1 + TYRE.s), b: (TYRE.mu0 * TYRE.s) / TYRE.N0 }, bar = GT3.arb.f.value;

export const SYMBOLS = {
  /* 整车 */
  m: sym("m", "整车质量，含车手和燃油", "kg", `${REF.mass}`), g: sym("g", "重力加速度", "m/s²", `${G}`),
  v: sym("v", "车速", "m/s"), R: sym("R", "弯的半径", "m"), F: sym("F", "侧向力，指向弯心", "N"),
  ay: sym("a_y", "横向加速度，指向弯心", "m/s²"), n: sym("n", "横向加速度是重力加速度的几倍，也就是平均需要的摩擦系数", "没有单位"),
  h: sym("h", "重心离地多高", "m", `${REF.cgHeight}`), T: sym("T", "轮距：左右车轮相隔多远", "m", REF.track.toFixed(2)),
  L: sym("L", "轴距：前后车轮相隔多远", "m", `${WHEELBASE}`), lf: sym("l_f", "重心到前轴", "m", (WHEELBASE * (1 - REF.frontWeight)).toFixed(2)), lr: sym("l_r", "重心到后轴", "m", (WHEELBASE * REF.frontWeight).toFixed(2)),
  w: sym("w", "前轴压着的重量占整车几成", "没有单位", `${REF.frontWeight}`),
  /* 轮胎 */
  al: sym("\\alpha", "侧偏角：车轮朝着的方向和它真正走的方向差多少", "度或弧度"), as: sym("\\alpha_s", "接地面全部滑动时的侧偏角", "度或弧度", "8°（假设）"),
  ell: sym("\\ell", "接地面有多长", "m"), k: sym("k", "胎面的侧向刚度：每米长的胎面，每拉歪一米要多大力", "N/m²"),
  u: sym("u", "在接地面里的位置：前端是 0，后端是 1", "没有单位"), q: sym("q", "每米长的胎面出多少侧向力", "N/m"), p: sym("p", "每米长的胎面压着多少", "N/m"),
  t: sym("t", "接地面里正在滑的那一截，占全长几成", "没有单位"),
  N: sym("N", "载荷：一个轮子压地面的力", "N"), Nz: sym("N_0", "参考载荷，取整车重量的四分之一", "N", TYRE.N0.toFixed(0)),
  mu: sym("\\mu", "摩擦系数：最大侧向力除以载荷", "没有单位"), muz: sym("\\mu_0", "载荷是参考载荷时的摩擦系数", "没有单位", `${TYRE.mu0}（假设）`),
  s: sym("s", "负荷敏感度：载荷每多一个参考载荷，摩擦系数少几成", "没有单位", `${TYRE.s}（假设）`),
  a: sym("a", "载荷趋近零时的摩擦系数", "没有单位", a.toFixed(2)), b: sym("b", "每多压 1 N，摩擦系数少多少", "1/N", `${(b * 1e5).toFixed(2)} × 10⁻⁵`),
  /* 一根轴 */
  W: sym("W", "一根轴压着的重量", "N"), Wf: sym("W_f", "前轴压着的重量", "N", (REF.mass * G * REF.frontWeight).toFixed(0)), Wr: sym("W_r", "后轴压着的重量", "N", (REF.mass * G * (1 - REF.frontWeight)).toFixed(0)),
  D: sym("\\Delta", "载荷转移：外侧轮多压、内侧轮少压多少", "N"), Df: sym("\\Delta_f", "前轴的载荷转移", "N"), Dr: sym("\\Delta_r", "后轴的载荷转移", "N"),
  Do: sym("\\Delta_1", "横向加速度是 1 g 时，两根轴一共搬多少载荷", "N", ((REF.mass * G * REF.cgHeight) / REF.track).toFixed(0)),
  Ff: sym("F_f", "前轴出的侧向力", "N"), Fr: sym("F_r", "后轴出的侧向力", "N"), Fax: sym("F_{\\max}", "最多能出多少侧向力", "N"),
  lam: sym("\\lambda", "载荷转移里，前轴分走几成", "没有单位"),
  nf: sym("n_f", "前轴正好用满时，横向加速度是几个 g", "没有单位"), nr: sym("n_r", "后轴正好用满时，横向加速度是几个 g", "没有单位"),
  B: sym("B", "平衡。正：前轴先用满，转向不足；负：后轴先用满，转向过度", "没有单位，写成 %"),
  /* 侧倾 */
  ph: sym("\\varphi", "车身侧倾的角度", "rad"), K: sym("K", "侧倾刚度：车身每倾 1 弧度，扳回来多少力矩", "N·m/rad"),
  Kf: sym("K_f", "前轴的侧倾刚度", "N·m/rad"), Kr: sym("K_r", "后轴的侧倾刚度", "N·m/rad"),
  kw: sym("k_w", "折算到车轮处的弹簧刚度", "N/m"), Ks: sym("K_s", "弹簧的侧倾刚度", "N·m/rad"), Kb: sym("K_b", "防倾杆的侧倾刚度", "N·m/rad"),
  Ksf: sym("K_{s,f}", "前弹簧的侧倾刚度", "N·m/rad"), Kbf: sym("K_{b,f}", "前防倾杆的侧倾刚度", "N·m/rad"), Ksr: sym("K_{s,r}", "后弹簧的侧倾刚度", "N·m/rad"), Kbr: sym("K_{b,r}", "后防倾杆的侧倾刚度", "N·m/rad"),
  /* 防倾杆 */
  Fb: sym("F_b", "连杆推胳膊尖端的力", "N"), c: sym("c", "胳膊多长：从管子的轴线到连杆", "m", `${bar.arm}`), M: sym("M", "管子传的扭矩", "N·m"),
  psi: sym("\\psi", "管子两端相对转过的角度", "rad"), Lt: sym("L_t", "管子多长", "m", `${bar.length}`), rho: sym("\\rho", "离管子轴线多远", "m"),
  gam: sym("\\gamma", "剪应变：原来平行于轴线的线，歪了多少", "rad"), tau: sym("\\tau", "剪应力", "Pa"), Gs: sym("G", "剪切模量：钢有多难剪歪", "Pa", "79.3 × 10⁹"),
  J: sym("J", "截面抗扭的本事，只看形状", "m⁴"), Dout: sym("D_o", "管子的外径", "m", `前 ${bar.od}`), Din: sym("D_i", "管子的内径", "m", `前 ${(bar.od - 2 * bar.wall).toFixed(3)}`),
  E: sym("E", "弹性模量：钢有多难拉长", "Pa", "205 × 10⁹"), I: sym("I", "截面抗弯的本事，只看形状和朝哪边弯", "m⁴"), Ia: sym("I_1", "胳膊平放时的抗弯本事", "m⁴"), Ib: sym("I_2", "胳膊立起来时的抗弯本事", "m⁴"),
  wb: sym("w_b", "胳膊的截面多宽", "m", `前 ${bar.width}`), tb: sym("t_b", "胳膊的截面多厚", "m", `前 ${bar.thick}`),
  del: sym("\\delta", "胳膊尖端弯过去多少", "m"), th: sym("\\theta", "胳膊绕自己的长轴转了多少：平放是 0°，立起来是 90°", "度"),
  kb: sym("k_b", "杆端刚度：两端反向各走 1 m，要多大力", "N/m"), e: sym("e", "车身每侧倾 1 弧度，杆端走多远", "m", BAR_ARM.toFixed(3)),
  /* 第三页 */
  Fx: sym("F_x", "一个轮子沿前进方向出的力：推车或刹车", "N"), Fy: sym("F_y", "一个轮子的侧向力", "N"),
} satisfies Record<string, Sym>;
export type SymId = keyof typeof SYMBOLS;
export const SYM_IDS = Object.keys(SYMBOLS) as SymId[];
