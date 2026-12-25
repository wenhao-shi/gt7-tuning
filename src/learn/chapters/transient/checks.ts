import type { Sum } from "../../chapter.ts";
import { num } from "../../kit/format.ts";
import { after, CALM, critical, grips, lag, matrix, need, speedAt, topOf } from "./model.ts";
import { ASK, FLOOR, HELD, type Hands } from "./start.ts";

const fast = 200 / 3.6, tenth = Math.log(10);
const turnin: Sum = {
  answer: tenth * lag(fast), within: 0.03, unit: "秒",
  slips: [
    { value: lag(fast), say: "这是 τ 自己。过一个 τ 只到六成多，还没有到九成。" },
    { value: (tenth * 200) / CALM, say: "车速要先从 km/h 换成 m/s，除以 3.6。" },
    { value: tenth * lag(100 / 3.6), say: "这是 100 km/h 的答案。" },
    { value: 0.1 * lag(fast), say: "只差一成，要解的是 e 的 −t/τ 次方等于 0.1，不是 t/τ = 0.1。" },
  ],
  hint: "由[first]，差的那一份按 e^{−t/τ} 缩小。令它等于 0.1，解出 t 是 τ 的几倍；τ 是车速（m/s）除以 c。",
  then: () => ({ speed: 200 }),
};
/** edge 要算的那一点上，前后各有多硬，临界车速多少 km/h */
export const asked = grips((n) => need(ASK.lam, n), ASK.n);
export const askedSpeed = critical(asked) * 3.6;
const edge: Sum = {
  answer: askedSpeed, within: 0.03, unit: "km/h",
  slips: [
    { value: askedSpeed / 3.6, say: "这是 m/s，再乘 3.6 就是 km/h。" },
    { value: speedAt(ASK.n, 55) * 3.6, say: "这是车自己现在的速度。题目问的是临界车速。" },
    { value: (askedSpeed / 3.6) ** 2, say: "[critical]给的是车速的平方，还要开方，再换成 km/h。" },
  ],
  hint: "把滑块放到 λ = 0.46、1.30 g，从读数里抄下前后两个 c，代进[critical]。轴距是 2.63 m。",
  then: () => ({ ...ASK }),
};
/** 碰歪以后 t 秒，车尾还多斜几成 */
export const left = (share: number, radius: number, t: number, n = HELD) => after(matrix(grips((x) => need(share, x), n), speedAt(n, radius)), { f: 1, r: 1 }, t).r;
export const checks = {
  turnin, edge,
  poke: ({ share, radius }: Hands) => {
    if (radius < 130) return "先把弯放大到 130 m。";
    const top = topOf(share), rest = Math.abs(left(share, radius, 3));
    if (rest > 1) return "偏差还在变大。哪一头太软了？";
    if (rest > 0.05) return `三秒以后还剩 ${num(rest * 100)}%。方向对了的话，再多走一点。`;
    return top >= FLOOR ? "" : `回得来了，可是极限只剩 ${num(top, 3)} g，给得太多了。`;
  },
};
