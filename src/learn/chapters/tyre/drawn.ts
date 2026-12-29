import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。轮胎和整车的老字母指回第一次画它的地方，这一章的图里用到时仍然标着 */
export const drawn: Record<string, Drawn> = {
  sx: "bristles", sy: "bristles", sig: "bristles",
  al: "whole/tread", as: "whole/tread", t: "whole/tread", mu: "whole/tread", N: "whole/tread",
  Fx: "round", Fy: "round", F: "scrub", Fd: "scrub",
  Fa: "scrub", ra: "scrub", Ad: "scrub", v: "scrub", P: "scrub", Ff: "scrub", Fr: "scrub", alf: "scrub", alr: "scrub",
  n: "whole/circle", nf: "whole/limits", nr: "whole/limits", B: "whole/limits", Wr: "whole/bodies", Fi: "rear", Fo: "rear",
  u: "whole/tread", ell: "whole/tread", k: "whole/tread", lam: "whole/limits",
  be: "nose", de: "nose", R: "whole/circle", lr: "whole/bodies", lf: "whole/bodies", Ffo: "tug", Ffi: "tug", Fe: "tug", T: "whole/bodies", ab: "tip", g: "whole/circle",
  Dx: "pitch", ax: "pitch", h: "pitch", L: "pitch", m: "whole/circle",
};
