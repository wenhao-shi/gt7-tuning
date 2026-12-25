import type { Sum } from "../../chapter.ts";
import { REF } from "../../model/reference.ts";
import { COUPE, level, stepAfter } from "./model.ts";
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
  order: ({ on }: Hands) => {
    if (!on.length) return "先打开至少一件。";
    if (!on.includes("push")) return "还没有打开“后轮还要推车”。[diff/apart]的第二项里乘着 P，没有人推车，这一项几乎是零。";
    if (stepAfter("diff", on) >= 0) return "推力有了，差速器还是往推头走。[diff/apart]的第二项还乘着左右两个后轮的差：什么能让内侧后轮更轻？";
    return on.length > 2 ? "翻过来了，可是还能更少。关掉一件试试。" : "";
  },
  retry: ({ tries }: Hands) => { const last = tries.at(-1); return !last ? "先让完整模型算一次。" : level(last) ? "" : "最近算的这一次，平衡还不在 ±0.25% 以内。"; },
  stranger,
};
