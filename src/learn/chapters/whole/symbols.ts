import { sym } from "../../chapter.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";

const { a, b } = { a: TYRE.mu0 * (1 + TYRE.s), b: (TYRE.mu0 * TYRE.s) / TYRE.N0 };
export const symbols = {
  /* 整车 */
  m: sym("m", "整车质量，含车手和燃油", "kg", `${REF.mass}`), g: sym("g", "重力加速度", "m/s²", `${G}`),
  v: sym("v", "车速", "m/s"), R: sym("R", "弯的半径", "m"), F: sym("F", "侧向力，指向弯心", "N"),
  ay: sym("a_y", "横向加速度，指向弯心", "m/s²"), n: sym("n", "横向加速度是重力加速度的几倍，也就是平均需要的摩擦系数", "没有单位"),
  h: sym("h", "重心离地多高", "m", `${REF.cgHeight}`), T: sym("T", "轮距：左右车轮相隔多远", "m", REF.track.toFixed(2)),
  L: sym("L", "轴距：前后车轮相隔多远", "m", `${WHEELBASE}`), lf: sym("l_f", "重心到前轴", "m", (WHEELBASE * (1 - REF.frontWeight)).toFixed(2)), lr: sym("l_r", "重心到后轴", "m", (WHEELBASE * REF.frontWeight).toFixed(2)),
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
};
