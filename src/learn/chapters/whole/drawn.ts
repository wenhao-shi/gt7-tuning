import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里 */
export const drawn: Record<string, Drawn> = {
  v: "circle", R: "circle", F: "circle", ay: "circle", m: "circle", g: "circle", n: "circle",
  al: "tread", ell: "tread", u: "tread", k: "tread", q: "tread", p: "tread", N: "tread", mu: "tread", t: "tread", as: "tread",
  muz: "rubber", Nz: "rubber", s: "rubber", a: "rubber", b: "rubber", Fax: "rubber",
  W: "shift", D: "shift",
  h: "bodies", T: "bodies", Df: "bodies", Dr: "bodies", Ff: "bodies", Fr: "bodies", lf: "bodies", lr: "bodies", L: "bodies", Wf: "bodies", Wr: "bodies",
  lam: "limits", Do: "limits", nf: "limits", nr: "limits", B: "limits",
};
