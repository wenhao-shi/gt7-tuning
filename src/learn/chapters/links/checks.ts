import type { Sum } from "../../chapter.ts";
import { REF } from "../../model/reference.ts";
import { armsAt, EVEN, evenFront, GOAL, pivotFor, sidesOf, STOCK } from "./model.ts";

const { lower, upper } = armsAt(), far = (lower.ball.up * REF.track) / 2 / GOAL, rise = upper.ball.up - lower.ball.up, run = upper.pivot.across - upper.ball.across, top = upper.ball.up * 1000;
const pivot: Sum = {
  answer: pivotFor(GOAL), within: 0.008, unit: "mm",
  slips: [
    { value: pivotFor(GOAL, 2 * REF.track), say: "[height]里是半个轮距，不是整个轮距。" },
    { value: top + (rise * run * 1000) / (far - upper.ball.across), say: "方向反了。O 在车内侧，比上球头低，所以上摆臂越往车内越低。" },
    { value: top - (rise * run * 1000) / far, say: "差一点。O 到上球头的水平距离，要从 x_O 里减掉上球头自己离接地点的那一段。" },
  ],
  hint: "先由[height]求 x_O。下摆臂是平的，所以 O 和它一样高。再把 O 和上球头连成直线，看这条线走到车身端时有多高。",
  // 后轴的侧倾中心从此就是调出来的这个
  then: () => ({ pivot: Math.round(pivotFor(GOAL) / 5) * 5, hc: STOCK }),
};
const { f, r } = sidesOf(STOCK), mm = GOAL * 1000;
const height: Sum = {
  answer: evenFront() * 1000, within: 0.03, unit: "mm",
  slips: [
    { value: (mm * r.W) / f.W, say: "你只让两根轴传走的力矩一样大。前轴那一份乘的是 1−λ'，后轴乘的是 λ'，见[share]。" },
    { value: (mm * r.W * f.Kx) / (f.W * r.Kx), say: "差了 K'/K 那一折，它前后不一样，见[part]。" },
    { value: mm / (evenFront() / GOAL), say: "前后除反了。" },
  ],
  hint: "λ 不动，就是[share]里后两项抵消：(1−λ')Q_f = λ'Q_r。再用[part]把两个 Q 换成高度，重心高和总重都会约掉。",
  then: () => ({ hc: EVEN }),
};
export const checks = { pivot, height };
