import type { Sum } from "../../chapter.ts";
import { REF } from "../../model/reference.ts";
import { COUPE, level } from "./model.ts";
import type { Hands } from "./start.ts";

const ratio = (REF.track / REF.cgHeight) * (COUPE.cgHeight / COUPE.track), heavier = COUPE.mass / REF.mass;
const stranger: Sum = {
  answer: heavier * ratio ** 2, within: 0.03, unit: "倍",
  slips: [
    { value: heavier * ratio, say: "h/T 要平方：一个来自 Δ 正比于 h/T，再一个来自亏的抓地正比于 Δ²。" },
    { value: ratio ** 2, say: "漏了质量。车越重，同样的 λ 搬动的载荷越多。" },
    { value: 1 / (heavier * ratio ** 2), say: "倒过来了：题目问轿跑是参考车的几倍。" },
  ],
  hint: "两辆车的 b、n、g 相同，[worth]里只剩 m(h/T)² 的比。",
};
export const checks = {
  retry: ({ tries }: Hands) => { const last = tries.at(-1); return !last ? "先让完整模型算一次。" : level(last) ? "" : "最近算的这一次，平衡还不在 ±0.25% 以内。"; },
  stranger,
};
