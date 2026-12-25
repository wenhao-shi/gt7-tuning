import type { Sum } from "../../chapter.ts";
import { FIXED, GOAL, goalRate, hertzOf, RATIO, rollStiffness, SOFT, STOCK } from "./model.ts";

const now = hertzOf("f"), rate = STOCK.f, k = rollStiffness("f"), soft = rollStiffness("f", { "spring.f": SOFT });
const hertz: Sum = {
  answer: goalRate(), within: 0.03, unit: "N/mm",
  slips: [
    { value: (rate * GOAL) / now, say: "你让刚度和频率按同样的比例变了。[freq]里有一个根号：频率变成几倍，刚度要变成它的平方倍。" },
    { value: rate * Math.sqrt(GOAL / now), say: "平方和开方用反了。频率是刚度开方得来的，反过来求刚度要平方。" },
    { value: goalRate() / RATIO.f ** 2, say: "这是折算到车轮处的刚度。要换的是弹簧本身，还要乘 i²，见[wheel]。" },
  ],
  hint: "质量和运动比都没有变，由[freq]和[wheel]，弹簧刚度正比于频率的平方。",
  // 弹簧十牛一档，取最接近的一档；下一个实验从它出发
  then: () => ({ front: SOFT, pick: { ...STOCK, f: SOFT } }),
};
const pair: Sum = {
  answer: (k.both - soft.spring) / 1000, within: 0.03, unit: "kN·m/rad",
  slips: [
    { value: (k.spring - soft.spring) / 1000, say: "这是弹簧少掉的那一份，要由杆补上。可是杆原来就出着一份力，两份要加起来。" },
    { value: k.both / 1000, say: "这是前轴一共要有的侧倾刚度。弹簧还在出力，减掉它那一份才是杆的。" },
  ],
  hint: "后轴什么都没动，前轴的 K_s + K_b 只要和原来一样，λ 就和原来一样。图里有这两个数。",
  then: () => ({ pick: FIXED }),
};
export const checks = { hertz, pair };
