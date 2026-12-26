import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面几章画过的指回那里；这一章的图里用到时仍然标着 */
export const drawn: Record<string, Drawn> = {
  tl: "loop", s: "loop", v: "loop", t: "loop", n: "loop", R: "loop",
  a: "carry", vo: "carry", vp: "carry",
  nf: "axles", nr: "axles", B: "axles",
  ga: "whose", wi: "whose",
  Bi: "single", Boi: "single", cij: "single", xj: "single", x: "cross", y: "cross",
  g: "whole/circle", D: "whole/shift", lam: "arb/roll", be: "brake/side", Kbf: "arb/lever", Kbr: "arb/lever", Mh: "diff/law",
};
