import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面的章画过的写全名 */
export const drawn: Record<string, Drawn> = {
  O: "point", xO: "point", yO: "point", eta: "point", yp: "pivot",
  Nout: "work", Nin: "work", Fout: "work", Fin: "work", Sout: "work", Sin: "work",
  hc: "centre", D: "centre", T: "centre", F: "centre", hcf: "used", hcr: "used", hb: "parts",
  mw: "own", hu: "own", Mu: "own", Q: "carry", Qf: "carry", Qr: "carry", lamp: "parts", U: "lift",
  z: "work", K: "arb/roll", Kf: "arb/roll", Kr: "arb/roll", Wf: "whole/bodies", Wr: "whole/bodies", B: "whole/limits", Kx: "spring/tyre", Kxf: "spring/tyre", Kxr: "spring/tyre", Kt: "spring/tyre", ph: "arb/roll", lam: "arb/roll",
  n: "whole/circle", m: "whole/circle", g: "whole/circle", h: "whole/bodies", W: "whole/shift",
};
