import type { Sum } from "../../chapter.ts";
import { barRate, shareOf, springK, STEPS, STOCK, SWING } from "./model.ts";

const times = barRate("f", STEPS.f) / barRate("f", 1);
const bench: Sum = {
  answer: times, within: 0.03, unit: "倍",
  slips: [
    { value: 11.3, say: "胳膊自己确实硬了这么多倍，可是管子一点没变。两段串联，软的那一段说了算。" },
    { value: 4.77, say: "你把两段的刚度加起来了。串联时相加的是柔度，也就是刚度的倒数。" },
    { value: 1 / times, say: "倒过来了：题目问最硬是最软的几倍。" },
  ],
  hint: "两档各算一次 1/k_b = 1/k_管 + 1/k_胳膊。管子那一项两次都一样，胳膊那一项第二次要除以 11.3。",
};
const share: Sum = {
  answer: shareOf(SWING), within: 0.006, unit: "",
  slips: [
    { value: shareOf({ f: STEPS.f, r: 1 }), say: "这是能调到的最大值。要最小，前面应当尽量软、后面尽量硬。" },
    { value: springK("f") / (springK("f") + springK("r")), say: "这是两根杆都拆掉的结果。后杆调硬还能再低一点。" },
    { value: shareOf({ f: 1, r: 1 }), say: "前杆对了。后杆也能动：它越硬，前轴分到的越少。" },
    { value: shareOf({ f: 1, r: STOCK.r }), say: "前杆对了。后杆还没有调到头。" },
  ],
  hint: "前杆调到最软，后杆调到最硬，把图里的四个 K 代进[answer]。",
};
export const checks = { bench, share };
