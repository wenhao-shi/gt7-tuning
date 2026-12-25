import type { Sum } from "../../chapter.ts";
import { num } from "../../kit/format.ts";
import { wheels } from "./drive.ts";
import { EASED, INNER_MOST, TENTH } from "./numbers.ts";
import type { Hands } from "./start.ts";

const circle: Sum = {
  answer: TENTH, within: 0.02, unit: "N",
  slips: [
    { value: 0.1 * INNER_MOST, say: "两个方向不是直接相减的。推掉一成，侧面几乎不少。要用[side]。" },
    { value: 0.9 * INNER_MOST, say: "这是侧面剩下的。题目问的是朝前推了多少。" },
    { value: 0.19 * INNER_MOST, say: "差最后一步：1 − 0.9² 是推力占比的平方，还要开方。" },
  ],
  hint: "先由[whole/grip]算出这个轮子最多能出多少力，再让[side]等于它的九成，解出 Fx。",
  // 算出来的推力摆到图上，下一个实验拿它当尺子
  then: (x) => ({ push: Math.round(x), alpha: 8 }),
};
const at = wheels(1.3), steady: Sum = {
  answer: at.P, within: 0.02, unit: "N",
  slips: [
    { value: at.P - at.air, say: "漏了空气阻力。它也要后轮来抵消。" },
    { value: at.P - at.front, say: "漏了前轮的拖拽。前轮自己不会推，它欠的账也归后轮还。" },
    { value: at.P / 2, say: "这是每个后轮的。题目问两个后轮一共推多少。" },
    { value: at.Ff + at.Fr, say: "这是两根轴的侧向力。朝后的只有它们乘上侧偏角正弦的那一份。" },
  ],
  hint: "把滑块停在 1.3 g，读出两根轴的侧向力、侧偏角和空气阻力，代进[push]。",
};
export const checks = {
  circle, steady,
  throttle: ({ ax, nx }: Hands) => {
    const w = wheels(nx, ax), want = EASED(), g = (x: number) => num(x, 3);
    if (Math.abs(nx - want) > 0.004) return `横向现在是 ${g(nx)} g。先算出极限的 95% 是多少，把它停在那里。`;
    if (Math.max(w.useF, w.useR) > 1.0005) return `${w.useR >= w.useF ? "后" : "前"}轴已经不够用了，油门收一点。`;
    return w.useR < 0.985 ? "后轴还有余量，还能再多给一点油门。" : "";
  },
};
