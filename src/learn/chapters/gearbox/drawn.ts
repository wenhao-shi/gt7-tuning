import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里 */
export const drawn: Record<string, Drawn> = {
  ik: "chain", if: "chain", rw: "chain", v: "chain", om: "chain", omr: "need",
  M: "place", X: "place", Pw: "place", P: "place", et: "place",
  sp: "cross", Pm: "top", omp: "top", ca: "top",
  dv: "cost", vt: "cost", vs: "slide",
  ro: "mesh", da: "mesh", Ft: "mesh", ht: "mesh", tt: "mesh", wt: "mesh", si: "mesh", mo: "mesh",
  ta: "toll", Je: "toll", omA: "toll", omB: "toll", dt: "toll",
};
