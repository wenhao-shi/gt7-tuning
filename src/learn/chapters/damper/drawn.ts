import type { Drawn } from "../../chapter.ts";

/** 每个字母的定义画在哪张图里。前面几章画过的，点一下就到那里；这一页的图里用到时仍然标出来 */
export const drawn: Record<string, Drawn> = {
  kw: "arb/spring", T: "arb/roll", N: "whole/tread", g: "whole/circle",
  z: "corner", ms: "corner", X: "loops", Fo: "loops", Eo: "loops", Wo: "loops", om: "loops",
  vd: "holes", Fd: "holes", Ap: "holes", Ah: "holes", Q: "holes", dp: "holes", Lh: "holes", eta: "holes", ro: "holes",
  vk: "curve", cd: "curve", i: "lever", cw: "lever",
  S: "release", ze: "release",
  y: "modes", r: "modes", mw: "modes", kt: "modes", omo: "modes", omt: "modes", kst: "modes",
  oml: "frozen", omx: "band", cb: "sides", cr: "sides", Fm: "sides", vm: "sides",
};
