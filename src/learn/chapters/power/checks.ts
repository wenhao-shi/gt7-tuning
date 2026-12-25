import type { Sum } from "../../chapter.ts";
import { G, REF } from "../../model/reference.ts";
import { PEAK_TORQUE, peakRpm, powerAt, torqueAt } from "./engine.ts";
import { AREA, costOf, EFF, edgeAt, POWER, pushAt, topOf, WAYS, WHEEL } from "./model.ts";
import { hookMu } from "./numbers.ts";
import type { Hands } from "./start.ts";

const V140 = 140 / 3.6, best = peakRpm(), answer = pushAt(WHEEL, V140);
const pull: Sum = {
  answer, within: 0.02, unit: "N",
  slips: [
    { value: answer / EFF, say: "这是没有损失时的推力。从发动机到地面，功率只剩九成。" },
    { value: answer / 3.6, say: "车速要先换成每秒多少米。" },
    { value: (torqueAt(best) * best * EFF) / V140, say: "转速要先换成每秒多少弧度：乘 2π，再除以 60。" },
    { value: pushAt(powerAt(PEAK_TORQUE) * EFF, V140), say: "这是扭矩最高那个转速的推力。题目要的是功率最高的那个。" },
  ],
  hint: "先用[work]算出功率，乘 0.9，再用[ground]除以车速。",
};
const top: Sum = {
  answer: topOf(WHEEL) * 3.6, within: 0.015, unit: "km/h",
  slips: [
    { value: topOf(WHEEL), say: "数是对的，单位是每秒多少米。乘 3.6。" },
    { value: topOf(POWER) * 3.6, say: "这里用了发动机的功率。到达地面的只有九成。" },
    { value: Math.cbrt(WHEEL / (1.225 * AREA)) * 3.6, say: "漏了[drag]里的二分之一。" },
  ],
  hint: "把功率写成瓦，代进[top]，开三次方，再乘 3.6。",
};
const Wr = REF.mass * G * (1 - REF.frontWeight);
const edge: Sum = {
  answer: edgeAt(0) * 3.6, within: 0.03, unit: "km/h",
  slips: [
    { value: edgeAt(0), say: "数是对的，单位是每秒多少米。乘 3.6。" },
    { value: (WHEEL / (hookMu() * Wr)) * 3.6, say: "漏了加速时搬到后轴上的重量，见[rear]。" },
    { value: (WHEEL / (hookMu() * REF.mass * G)) * 3.6, say: "这是四个轮子都推车的算法。这辆车只有后轮推。" },
  ],
  hint: "把 μ、后轴的重量和 h/L 代进[edge]，再乘 3.6。",
};
export const checks = {
  pull, top, edge,
  trade: ({ straight }: Hands) => {
    const leg = { radius: 55, straight }, by = costOf(WAYS.power, leg).all - costOf(WAYS.ballast, leg).all;
    return Math.abs(by) <= 0.004 ? "" : by < 0 ? "现在还是减功率亏得少。直道再长一点，空气就收得更多。" : "现在是加配重亏得少。直道再短一点。";
  },
};
