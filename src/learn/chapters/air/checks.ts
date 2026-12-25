import type { Sum } from "../../chapter.ts";
import { left, pressed, relative, STOCK } from "./model.ts";
import type { Hands } from "./start.ts";

const Z = pressed(STOCK, 200), times = relative(STOCK);
const press: Sum = {
  answer: times, within: 0.02, unit: "倍",
  slips: [
    { value: Z.r / Z.f, say: "这是两个力直接相除。后轴自己也更重，要先各自除以自己的重量。" },
    { value: 1 / times, say: "倒过来了：题目问后轴是前轴的几倍。" },
  ],
  hint: "车速拖到 200 km/h，读出两根轴各多压多少，各自除以自己的重量，再用后轴的除以前轴的。",
  // 前面照这个倍数加，两根轴就多压得一样多。下一个实验从这里出发
  then: () => ({ speed: 200, front: Math.round(times * 100) }),
};
export const checks = { press, split: ({ front, rear }: Hands) => left({ f: front, r: rear }) };
