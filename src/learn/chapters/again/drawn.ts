import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面的章画过的写全名，这一页的图里用到时仍然标出来 */
export const drawn: Record<string, Drawn> = {
  B: "account", nf: "account", nr: "account", F: "account", Cx: "account", df: "account", dr: "account", cf: "account", cr: "account", ef: "account", er: "account", dn: "account", dB: "account",
  n: "whole/circle", m: "cars", g: "whole/circle", h: "cars", T: "cars", Wf: "cars", W: "whole/shift", D: "whole/shift", b: "whole/rubber", Do: "cars", lam: "cars",
  Kbf: "arb/lever", Kbr: "arb/lever", Fxi: "order", Fxo: "order",
};
