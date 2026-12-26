import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里 */
export const drawn: Record<string, Drawn> = {
  M: "cylinder", ma: "cylinder", w: "cylinder", om: "cylinder", md: "cylinder", P: "cylinder",
  i: "gears", rw: "gears", et: "gears", Pw: "gears", X: "gears", v: "gears",
  Fd: "drag", Ad: "drag", rh: "drag", vt: "top", m: "whole/circle", g: "whole/circle", W: "whole/shift", t: "time",
  Wr: "rear", Nr: "rear", h: "rear", L: "rear", mu: "rear", vc: "meet", n: "triangle", Fax: "triangle",
  dn: "hole", u: "hole", pr: "hole", c: "hole", Ah: "hole", S: "leg",
};
