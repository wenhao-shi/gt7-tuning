import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面的章画过的写全名，这一页的图里用到时仍然标出来 */
export const drawn: Record<string, Drawn> = {
  m: "whole/circle", g: "whole/circle", h: "whole/bodies", L: "whole/bodies", lf: "whole/bodies", lr: "whole/bodies", W: "whole/shift", D: "whole/shift", a: "whole/rubber", b: "whole/rubber", mu: "whole/tread", Ff: "whole/bodies",
  v: "whole/circle", R: "whole/circle", n: "whole/circle", Fax: "whole/rubber", lam: "arb/roll", nf: "whole/limits", nr: "whole/limits", B: "whole/limits",
  mb: "four", xb: "four", hb: "four", dx: "four", hn: "four", dWf: "four", dWr: "four",
  nl: "loss", mo: "loss", dW: "slope", mof: "slope", mor: "slope", dB: "slope", Da: "forces", X: "forces",
  Iz: "lumps", kap: "lumps", Izn: "lumps", dom: "spin", dF: "spin", st: "ease",
};
