import { AIR_DENSITY } from "../../../engine/index.ts";
import { sym } from "../../chapter.ts";
import whole from "../whole/index.ts";
import { FLOOR } from "./floor.ts";

/** 前面用过的字母接着用，新的加在后面 */
export const symbols = {
  ...whole.symbols,
  /* 压在车上 */
  Z: sym("Z", "空气把一根轴往下压多少", "N"), Zf: sym("Z_f", "空气把前轴往下压多少", "N"), Zr: sym("Z_r", "空气把后轴往下压多少", "N"),
  z: sym("\\zeta", "空气多压的，是这根轴自己重量的几成", "没有单位"), zf: sym("\\zeta_f", "前轴的 ζ", "没有单位"), zr: sym("\\zeta_r", "后轴的 ζ", "没有单位"),
  /* 空气 */
  ra: sym("\\rho_a", "空气的密度", "kg/m³", `${AIR_DENSITY}`), w: sym("w", "坐在车上看，这一处的空气有多快", "m/s"),
  P: sym("p", "空气的压强", "Pa"), Pz: sym("p_0", "远处的压强，也就是大气压", "Pa"), S: sym("S", "一股空气的截面积", "m²"), rc: sym("r_c", "流线弯的那一段圆弧，半径是多少", "m"),
  /* 底板 */
  H: sym("H", "底板离地多高", "m"), He: sym("H_e", "车底的空气从车尾出来时，那里离地多高", "m", `${FLOOR.exit}（假设）`), Hb: sym("H^{*}", "底板离地这么高时，下面的空气最快", "m"),
  Cf: sym("C_f", "空气擦着底板流过时的摩擦系数", "没有单位", `${FLOOR.rub}（假设）`), Lu: sym("L_u", "底板下面窄的那一段有多长", "m", `${FLOOR.long}（假设）`),
  Hf: sym("H_f", "底板在前轴处离地多高", "m"), Hr: sym("H_r", "底板在后轴处离地多高", "m"), et: sym("\\eta", "下压力里，前轴占几成", "没有单位"),
  /* 面积 */
  A: sym("A", "下压力面积：把形状的影响都装进这一个数", "m²"), Af: sym("A_f", "前轴的下压力面积", "m²"), Ar: sym("A_r", "后轴的下压力面积", "m²"),
  Ad: sym("A_d", "阻力面积", "m²"), Fd: sym("F_a", "空气把车往后拖的力", "N"),
};
