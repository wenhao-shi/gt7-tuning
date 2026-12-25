import type { Sum } from "../../chapter.ts";
import { at, carOf } from "../../model/gap.ts";
import { STIFFER } from "./axle.ts";
import { N, need, PER_STEP, weld } from "./numbers.ts";

const { P, Pd, path, weight } = weld(), { drive: { diff, wheelRadius } } = carOf(at());
const apart: Sum = {
  answer: Pd, within: 0.03, unit: "N",
  slips: [
    { value: path, say: "这只是第一项。外侧轮压得重，推力本来就该多给它一份，还要减去[apart]的第二项。" },
    { value: path - weight, say: "第二项的符号反了。它让外侧多推，要减。" },
    { value: path / STIFFER + weight, say: "漏了 kx 比 k。刷毛往前后歪比往旁边歪更硬。" },
    { value: weight, say: "这只是第二项，还要加上[apart]的第一项。" },
  ],
  hint: `把两个滑块停在半径 55 m、横向 ${N} g，读出推力、两个侧向力和侧偏角，代进[apart]。`,
  // 算出来的差，就是下一个实验里离合片要扛住的
  then: () => ({ n: N, R: 55, at: N }),
};
const hold: Sum = {
  answer: need(), within: 0.025, unit: "级",
  slips: [
    { value: Pd / (P * PER_STEP), say: "忘了预紧也在扛。先从要扛的里减去它，剩下的才靠加速灵敏度。" },
    { value: (Pd - diff.preload) / (P * PER_STEP), say: "预紧是扭矩，单位是 N·m。先除以车轮半径，才能和推力差相减。" },
    { value: (Pd - diff.preload / wheelRadius) / P, say: "这是 β。再除以每一级多出来的那么多。" },
  ],
  hint: "让[hold]正好取等号：预紧除以车轮半径，加上 β 乘推力，等于你在[fig:apart]里算出来的推力差。",
  then: () => ({ accel: Math.ceil(need()), at: N }),
};
export const checks = { apart, hold };
