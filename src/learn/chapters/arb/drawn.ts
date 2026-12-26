import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。没有实物可画的才写 bare("为什么")；这一章都画得出来 */
export const drawn: Record<string, Drawn> = {
  ph: "roll", K: "roll", D: "roll", T: "roll", Df: "roll", Dr: "roll", Kf: "roll", Kr: "roll", lam: "roll",
  kw: "spring", Ks: "spring",
  psi: "twist", rho: "twist", gam: "twist", Lt: "twist", tau: "twist", Gs: "twist", M: "twist", J: "twist", Dout: "twist", Din: "twist",
  E: "arm", I: "arm", wb: "arm", tb: "arm", Fb: "arm", c: "arm", del: "arm", th: "arm", Ia: "arm", Ib: "arm",
  kb: "ends", e: "lever", Kb: "lever", Ksf: "lever", Kbf: "lever", Ksr: "lever", Kbr: "lever",
  B: "back",
};
