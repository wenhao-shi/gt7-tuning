import type { Sum } from "../../chapter.ts";
import { peakRpm, REDLINE } from "../power/index.ts";
import { evenRpm, LEAST, lostBy, RATIOS, spread, STOCK_BOX, TOP, TOPS } from "./model.ts";
import type { Hands } from "./start.ts";

/** 实验里的直道有多长 m */
export const STRAIGHT = 1000;
const tip = STOCK_BOX[1]!, best = evenRpm(RATIOS[1]! / RATIOS[2]!), first = STOCK_BOX[0]!;
const shift: Sum = {
  answer: (tip * best) / REDLINE, within: 0.015, unit: "km/h",
  slips: [
    { value: tip, say: "这是拉到红线时的车速。那时 2 挡的功率早就比 3 挡小了。" },
    { value: (tip * peakRpm()) / REDLINE, say: "这是功率最高点的车速。换过去，转速掉下来，功率会一下子少一截。" },
    { value: (STOCK_BOX[2]! * best) / REDLINE, say: "这是 3 挡在这个转速的车速。换挡前挂的是 2 挡。" },
  ],
  hint: "先拖到换挡前后功率一样，读出转速。同一个挡里，车速和转速成正比，见[lock]。",
};
const steps: Sum = {
  answer: spread(1)[2]!, within: 0.012, unit: "km/h",
  slips: [
    { value: spread(0)[2]!, say: "这是每步倍数一样的分法。现在要的是每步的车速差一样。" },
    { value: spread(1)[3]!, say: "这是 4 挡。从 1 挡到 3 挡只走两步。" },
    { value: ((TOP - first) * 2) / 5, say: "这是比 1 挡快多少，还要加上 1 挡自己的车速。" },
  ],
  hint: "从 1 挡到 6 挡一共五步，3 挡在第二步的末尾。",
  then: () => ({ even: 1 }),
};
export const checks = {
  shift, steps,
  final: ({ top }: Hands) => {
    const lost = lostBy(STRAIGHT), i = TOPS.indexOf(top);
    if (lost[i]! > LEAST) return "亏得还太多。看看直道末端的转速：是不是早就顶到红线了？";
    return i > 0 && lost[i - 1]! <= LEAST ? "亏得够少了，但还能再低一格。" : "";
  },
};
