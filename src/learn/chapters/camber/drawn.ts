import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面的章画过的写全名 */
export const drawn: Record<string, Drawn> = {
  cs: "angles", co: "angles", ci: "angles", cl: "angles", ph: "angles",
  pt: "back", T: "back", xO: "back", n: "whole/circle",
  r: "arc", c: "arc", ell: "arc", u: "arc", q: "arc", k: "whole/tread", mu: "whole/tread",
  D: "whole/shift", Kt: "spring/tyre", al: "whole/tread", p: "whole/tread", Nz: "whole/rubber", s: "whole/rubber",
  om: "across", a: "whole/rubber", b: "whole/rubber", N: "whole/tread",
  Fax: "hill", Fc: "hill", cb: "hill", nu: "hill", Fx: "hill",
  Fo: "both", Fi: "both", cx: "both",
};
