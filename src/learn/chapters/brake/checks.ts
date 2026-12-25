import type { Sum } from "../../chapter.ts";
import { pct, share } from "../../kit/format.ts";
import { REF } from "../../model/reference.ts";
import { crossing, entry, safeShare, STOCK, TILT, WET } from "./model.ts";
import { hardest } from "./straight.ts";
import { turnNow, type Hands } from "./start.ts";

const beta = STOCK / 100;
const cross: Sum = {
  answer: crossing(beta), within: 0.02, unit: "g",
  slips: [
    { value: beta / TILT, say: "漏了停着的时候前轴就已经压着的那一份，先从 0.7 里减掉它。" },
    { value: (beta - (1 - REF.frontWeight)) / TILT, say: "减掉的是后轴的重量占比。题目里的 70% 说的是前轴。" },
    { value: (beta - REF.frontWeight) * TILT, say: "应当除以 h/L，不是乘。" },
  ],
  hint: "让[ideal]等于 0.7，解出 d。",
  then: (x) => ({ d: Math.round(x * 100) / 100 }),
};
export const checks = {
  cross,
  rain: ({ rain }: Hands) => {
    const { use, first } = hardest(rain / 100, WET), low = Math.min(use.f, use.r);
    return low >= 0.97 ? "" : `雨天${first === "f" ? "前" : "后"}轮先锁，这时${first === "f" ? "后" : "前"}轴只用了 ${share(low)}。`;
  },
  corner: (s: Hands) => {
    const now = turnNow(s), low = Math.min(...entry(now)), want = safeShare();
    if (Math.round(low * 1000) < -20) return `高速弯入弯是 ${pct(low)}，车尾还守不住。`;
    return now > want + 1 ? "车尾都守住了，但是还能再往后一点。前轮刹得越多，低速弯越推头。" : "";
  },
};
