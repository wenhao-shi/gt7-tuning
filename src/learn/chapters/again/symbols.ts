import { sym } from "../../chapter.ts";
import arb from "../arb/index.ts";
import diff from "../diff/index.ts";

export const symbols = {
  ...arb.symbols, Fxi: diff.symbols.Fxi, Fxo: diff.symbols.Fxo,
  Cx: sym("C", "一根轴此刻最多能出多少侧向力", "N"),
  df: sym("d_f", "多算一件事以后，前轴要出的力多了几成", "没有单位"), dr: sym("d_r", "多算一件事以后，后轴要出的力多了几成", "没有单位"),
  cf: sym("c_f", "多算一件事以后，前轴能出的力多了几成", "没有单位"), cr: sym("c_r", "多算一件事以后，后轴能出的力多了几成", "没有单位"),
  ef: sym("e_f", "横向加速度每多一成，前轴自己多亏几成", "是一成的几倍"), er: sym("e_r", "横向加速度每多一成，后轴自己多亏几成", "是一成的几倍"),
  dn: sym("x", "一根轴的极限变了几成", "没有单位"), dB: sym("\\delta B", "平衡变了多少", "百分点"),
};
