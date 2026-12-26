import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面的章画过的写全名，这一页的图里用到时仍然标出来 */
export const drawn: Record<string, Drawn> = {
  kap: "rod", af: "rod", ar: "rod", dom: "rod", alf: "rod", alr: "rod", alfd: "rod", alrd: "rod", de: "rod", psi: "rod", chf: "rod", chr: "rod", om: "rod",
  c: "gain", tau: "relay", ard: "relay",
  xf: "nudge", xr: "nudge", Uf: "soft", cf: "soft", J: "joint", S: "modes", So: "modes", St: "modes", vc: "bracket", cr: "fade",
  Ix: "lean", Hf: "lean", Hr: "lean", be: "toe",
  v: "whole/circle", R: "whole/circle", g: "whole/circle", n: "whole/circle", L: "whole/bodies", T: "whole/bodies", Wf: "whole/bodies", Wr: "whole/bodies", Ff: "whole/bodies", Fr: "whole/bodies", Df: "whole/bodies", Dr: "whole/bodies",
  lf: "whole/bodies", lr: "whole/bodies", D: "whole/shift", m: "whole/circle", B: "whole/limits", b: "whole/rubber",
  as: "whole/tread", lam: "arb/roll", ph: "arb/roll", Kf: "arb/roll", Kr: "arb/roll",
};
