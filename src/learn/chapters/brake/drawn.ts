import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面几页画过的指回那里，这一页的图里用到时仍然标着 */
export const drawn: Record<string, Drawn> = {
  Sf: "pedal", Sr: "pedal", xf: "pedal", xr: "pedal",
  pb: "disc", Ac: "disc", mup: "disc", rd: "disc", M: "disc", rw: "disc", mu: "disc", N: "disc",
  X: "side", Xf: "side", Xr: "side", be: "side", d: "side", Nf: "side", Nr: "side", h: "side", lf: "side", lr: "side", L: "side", bes: "side",
  dx: "lines", m: "whole/circle", g: "whole/circle",
  psi: "lock", Fl: "lock", Fs: "lock", Fx: "lock", as: "whole/tread", t: "whole/tread",
  C: "yaw", Iz: "yaw", n: "turn", Fax: "turn", E: "engine", beh: "engine",
};
