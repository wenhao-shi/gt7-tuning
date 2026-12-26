import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面的章画过的写全名，这一页的图里用到时仍然标出来 */
export const drawn: Record<string, Drawn> = {
  xc: "turn", i: "turn", H: "turn", xi: "weight",
  Hfo: "heights", Hro: "heights", Hf: "heights", Hr: "heights", Zf: "sink", kwf: "sink", kt: "spring/tyre", et: "share", Zr: "tip", Z: "tip", z: "tip", xO: "links/point",
  n: "whole/circle", v: "whole/circle", h: "whole/bodies", D: "whole/shift", W: "whole/shift", b: "whole/rubber", B: "whole/limits", Wf: "whole/bodies", Wr: "whole/bodies",
  hc: "links/centre", lam: "arb/roll",
};
