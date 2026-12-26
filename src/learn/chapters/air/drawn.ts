import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面的章画过的写全名 */
export const drawn: Record<string, Drawn> = {
  Z: "load", Zf: "load", Zr: "load", z: "load", zf: "load", zr: "load",
  P: "flow", Pz: "flow", ra: "flow", w: "flow", S: "flow", rc: "flow",
  H: "slot", He: "slot", Lu: "slot", Cf: "slot", Hb: "slot",
  A: "measure", Af: "measure", Ar: "measure", Hf: "measure", Hr: "measure", et: "measure",
  Fd: "price", Ad: "price",
  v: "whole/circle", R: "whole/circle", n: "whole/circle", g: "whole/circle", mu: "whole/tread", W: "whole/shift", D: "whole/shift", Wf: "whole/bodies", Wr: "whole/bodies", a: "whole/rubber", b: "whole/rubber",
};
