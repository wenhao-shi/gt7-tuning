import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面的章画过的写全名 */
export const drawn: Record<string, Drawn> = {
  z: "corner", ms: "corner", fq: "corner", kw: "arb/spring",
  zg: "sag", g: "whole/circle", m: "whole/circle", h: "sag", L: "sag", ff: "cars", fr: "cars",
  Fs: "wire", xs: "wire", dw: "wire", Dm: "wire", Z: "wire", psi: "wire", J: "arb/twist", Gs: "arb/twist", ks: "wheel", i: "wheel", e: "arb/lever",
  Wf: "whole/bodies", Wr: "whole/bodies", lam: "arb/roll", T: "arb/roll", ph: "arb/roll", Kf: "arb/roll", Kr: "arb/roll", Df: "arb/roll", Dr: "arb/roll",
  kt: "tyre", Kt: "tyre", Kx: "tyre", Kxf: "tyre", Kxr: "tyre", n: "whole/circle",
  Ks: "arb/spring", Kb: "arb/lever", Ksf: "arb/lever", Kbf: "arb/lever", Ksr: "arb/lever", Kbr: "arb/lever",
};
