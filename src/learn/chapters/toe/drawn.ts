import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面的章画过的写全名 */
export const drawn: Record<string, Drawn> = {
  ep: "ruler", xt: "ruler", rt: "ruler", E: "arb/arm",
  al: "fight", alo: "fight", ali: "fight",
  Fo: "curve", Fi: "curve", Fe: "curve", as: "curve", t: "whole/tread",
  n: "peak", nr: "peak", Dr: "whole/bodies", a: "whole/rubber", b: "whole/rubber", Wr: "whole/bodies",
  epf: "lever", epr: "lever", T: "lever", lf: "lever", lr: "lever", Ff: "lever", Fr: "lever",
  Mz: "knock", Wf: "whole/bodies", Fd: "price",
};
