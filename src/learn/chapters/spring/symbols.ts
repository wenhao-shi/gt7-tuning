import { GT3 } from "../../../library/index.ts";
import { sym } from "../../chapter.ts";
import arb from "../arb/index.ts";
import { cornerMass, RATIO, TYRE_RATE } from "./model.ts";

const s = GT3.spring.value;
/** 前面几章的字母接着用 */
export const symbols = {
  ...arb.symbols,
  /* 一角车身 */
  z: sym("z", "车身离开平衡位置多远，向上为正", "m"), ms: sym("m_s", "压在一根弹簧上的那一角车身，不算车轮", "kg", `前 ${cornerMass("f").toFixed(0)}，后 ${cornerMass("r").toFixed(0)}`),
  fq: sym("f", "自然频率：压一下再放开，每秒上下晃几次", "Hz"), ff: sym("f_f", "前轴的自然频率", "Hz"), fr: sym("f_r", "后轴的自然频率", "Hz"),
  zg: sym("z_1", "竖直加速度每有 1 g，车身在弹簧上移动多远", "m"),
  /* 弹簧 */
  Fs: sym("F_s", "弹簧两头受的力，沿着中线", "N"), xs: sym("x_s", "弹簧缩短多少", "m"), ks: sym("k_s", "弹簧自己的刚度", "N/m"),
  dw: sym("d", "钢丝的直径", "m"), Dm: sym("D_s", "一圈的平均直径，从钢丝中心量", "m"), Z: sym("Z", "有效圈数：两端并紧的不算", "没有单位", `${s.active}（假设）`),
  i: sym("i", "运动比：弹簧每走 1，车轮走几", "没有单位", RATIO.f.toFixed(3)),
  /* 整车 */
  kt: sym("k_t", "一条轮胎在上下方向的刚度", "N/m", `${TYRE_RATE / 1000} × 10³（推断）`), Kt: sym("K_t", "一根轴上左右两条轮胎的侧倾刚度", "N·m/rad"),
  Kx: sym("K'", "串上轮胎以后，一根轴剩下的侧倾刚度", "N·m/rad"), Kxf: sym("K'_f", "前轴串上轮胎以后的侧倾刚度", "N·m/rad"), Kxr: sym("K'_r", "后轴串上轮胎以后的侧倾刚度", "N·m/rad"),
};
