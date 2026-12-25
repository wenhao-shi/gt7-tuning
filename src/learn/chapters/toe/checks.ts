import { DEG } from "../../../engine/index.ts";
import type { Sum } from "../../chapter.ts";
import { back, KNOCK } from "./back.ts";
import { gain, rearLimit } from "./pair.ts";
import type { Hands } from "./start.ts";

/** 两个实验都用的束角，度 */
export const TOE = 0.2;
const { most } = back({ f: 0, r: 0 }, true), g = gain(most.r, KNOCK, TOE * DEG);
const sum: Sum = {
  answer: g.load + g.bend, within: 0.03, unit: "N",
  slips: [
    { value: g.load, say: "这是[gain]的第一项。第二项是曲线变弯扣掉的，还要减去。" },
    { value: -g.bend, say: "这是[gain]的第二项，要从第一项里减去它。" },
    { value: g.load - g.bend, say: "第二项是扣掉的，不是加上的。" },
  ],
  hint: "车歪了 1°，所以 t 是八分之一；0.2° 是 8° 的四十分之一。把读数里的两个最大侧向力代进[gain]。",
  then: () => ({ toe: TOE }),
};
export const checks = {
  pair: ({ toe, n }: Hands) => {
    if (Math.abs(toe - TOE) > 0.005) return `束角现在是 ${toe.toFixed(2)}°，先停在 ${TOE}°。`;
    const want = 0.6 * rearLimit();
    return Math.abs(n - want) <= 0.03 ? "" : `${n > want ? "过了" : "还不到"}。先算出最管用的地方在几个 g：[peak]里的后轴极限写在读数里。`;
  },
  back: sum,
};
