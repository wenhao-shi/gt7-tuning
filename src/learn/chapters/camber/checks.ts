import type { Sum } from "../../chapter.ts";
import { bestOf, DEG, EDGE, most, outerOnly, RANGE, rollOf, STOCK } from "./model.ts";

const near = (x: number) => Math.round(x / RANGE.step) / Math.round(1 / RANGE.step), at = rollOf("f", EDGE), best = STOCK.best / DEG, F = most("f"), split = (F.out - F.in) / (F.out + F.in);
const lean: Sum = {
  answer: outerOnly(), within: 0.012, unit: "度",
  slips: [
    { value: best + at.roll / DEG, say: "车身歪的角度没有全部带走。车轮收进去，会朝里倒回来一点，见[lost]。" },
    { value: best + (at.roll * (1 - (at.roll - at.lost) / (at.roll - at.flat))) / DEG, say: "差一点。轮胎压扁的那一份，悬挂没有动，所以乘 T/2x_O 的只有 φ 减 φ_t。" },
    { value: best - at.lost / DEG, say: "方向反了。过弯会带走一些，所以停着时要多装。" },
  ],
  hint: "先由[lost]算出带走多少，再用[lean]的左边倒回去求 χ₀。",
  then: (x) => ({ front: near(x), n: Math.floor(EDGE * 100) / 100 }),
};
const axle: Sum = {
  answer: bestOf("f"), within: 0.025, unit: "度",
  slips: [
    { value: best * split, say: "漏了车身侧倾带走的那一份，见[best]的括号。" },
    { value: (STOCK.best + at.lost) / DEG, say: "这是只顾外侧轮的答案。内侧轮也有一票，按能出的力算。" },
  ],
  hint: "把两个轮子立直时最多能出的力，和侧倾带走的角度，代进[best]。",
  then: (x) => ({ front: near(x) }),
};
export const checks = { lean, axle };
