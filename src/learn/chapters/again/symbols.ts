import { sym } from "../../chapter.ts";
import arb from "../arb/index.ts";

export const symbols = {
  ...arb.symbols,
  Fx: sym("F_x", "一个轮子沿前进方向出的力：推车或刹车", "N"), Fy: sym("F_y", "一个轮子的侧向力", "N"),
};
