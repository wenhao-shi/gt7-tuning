import type { Sum } from "../../chapter.ts";
import { REF } from "../../model/reference.ts";
import { byHand, HEIGHT, KG, YAW } from "./lab.ts";
import { EVEN } from "./start.ts";

const low: Sum = {
  answer: HEIGHT, within: 0.03, unit: "m",
  slips: [
    { value: REF.cgHeight, say: "放在这里，重心高没有变，可是车更重了，要搬的载荷也更多。" },
  ],
  hint: "把 m = 1440、m_b = 100、h = 0.43 代进[even]，两边开方，再解出 h_b。",
  then: () => ({ height: EVEN }),
};
const hand = byHand();
const move: Sum = {
  answer: hand.shift * 100, within: 0.05, unit: "个百分点",
  slips: [
    { value: hand.flat * 100, say: "这是没有减 η² 的结果。压重一点虽然扣得多，左右却也匀了一点，要补回来一份。" },
    { value: hand.rearOnly * 100, say: "这只是后轴变好的那一半。前轴也变差了，两份要加起来。" },
    { value: hand.shift * 200, say: "多了一倍。检查一下[shift]分母里的 2。" },
  ],
  hint: "先由[lever]算出从最后挪到最前，前轴一共多压多少牛，再把 η 和 n 代进[shift]。",
  then: () => ({ position: -50 }),
};
const need = Math.sqrt((0.1 * YAW) / KG);
const turn: Sum = {
  answer: need, within: 0.02, unit: "m",
  slips: [
    { value: Math.sqrt((0.1 * YAW) / (KG / 2)), say: "这只算了一半。两块各 50 kg，都离重心这么远。" },
    { value: need ** 2, say: "忘了开方：距离是平方。" },
  ],
  hint: "两半一前一后，重心不动，所以每一半直接加 50 乘距离的平方。让它们合起来等于 240。",
  then: (x) => ({ apart: Math.round(x * 20) / 20 }),
};
export const checks = { low, move, turn };
