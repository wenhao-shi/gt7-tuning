import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面几章画过的，点一下就到那里；这一页的图里用到时仍然标出来 */
export const drawn: Record<string, Drawn> = {
  v: "whole/circle", n: "whole/circle", ell: "whole/tread", k: "whole/tread", Ff: "whole/bodies", Fr: "whole/bodies", Wf: "whole/bodies", Wr: "whole/bodies", L: "whole/bodies",
  R: "paths", T: "paths", om: "paths", rw: "paths", sxi: "paths", sxo: "paths", Fxi: "paths", Fxo: "paths",
  Md: "gears", Mi: "gears", Mo: "gears", omi: "gears", omo: "gears",
  kx: "welded", alr: "welded", Fyi: "welded", Fyo: "welded", P: "welded", Pd: "welded",
  ep: "clamp", rp: "clamp", Fc: "clamp", rm: "clamp", fc: "clamp", mc: "clamp",
  Mh: "law", Mz: "law", be: "law",
};
