import type { Axle } from "../../../engine/index.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { arbRate } from "../../../parts/index.ts";
import type { Term } from "../../chapter.ts";
import { balance, limits } from "../../model/car.ts";
import { at } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { BAR_ARM, REF, WHEEL_RATE } from "../../model/reference.ts";
import { once } from "../../kit/format.ts";
import { neutralShare } from "../whole/index.ts";
import { barRoll, frontShare, springRoll } from "./roll.ts";

/** 两根防倾杆各在第几档 */
export type Bars = Record<Axle, number>;
export const STOCK: Bars = { f: DEFAULT_SETUP["arb.f"], r: DEFAULT_SETUP["arb.r"] };
export const STEPS: Bars = { f: GT3.arb.f.value.steps, r: GT3.arb.r.value.steps };
/** 最能让前轴少分的一对：前杆调到最软，后杆调到最硬 */
export const SWING: Bars = { f: 1, r: STEPS.r };
export const EVERY: Bars[] = Array.from({ length: STEPS.f }, (_, f) => Array.from({ length: STEPS.r }, (_, r) => ({ f: f + 1, r: r + 1 }))).flat();
export const sameBars = (x: Bars, y: Bars) => x.f === y.f && x.r === y.r;
export const nameOf = (b: Bars) => `D${b.f} / D${b.r}`;
/** 装上这两档防倾杆的车 */
export const withBars = (b: Bars, car = REF) => at({ "arb.f": b.f, "arb.r": b.r }, car);

export const barRate = (a: Axle, step: number) => arbRate(GT3.arb[a].value, step);
export const springK = (a: Axle, T = REF.track) => springRoll(WHEEL_RATE[a], T);
export const barK = (a: Axle, step: number) => barRoll(barRate(a, step), BAR_ARM);
/** 这一页的结果：由两根杆的档位算出前轴分走几成 */
export const shareOf = (b: Bars, T = REF.track) => frontShare(springK("f", T) + barK("f", b.f), springK("r", T) + barK("r", b.r));

const whole = (b: Bars) => springK("f") + springK("r") + barK("f", b.f) + barK("r", b.r);
/** 车身歪多少，原始档位算 1：要扳回来的力矩一样，两根轴加起来越硬，歪得越少（[arb/moment]） */
export const lean = (b: Bars) => whole(STOCK) / whole(b);

/** 平衡点：λ 是多少时，两根轴同时用满。比它大，前轴先滑；比它小，后轴先滑（[whole/balance]） */
export const even = once(() => neutralShare());
/** 和原始档位比，转向不足更重还是更轻。λ 动了不到两个百分点，平衡也动不到一个点，就当没有动 */
export type Drift = "same" | "still" | "more" | "less";
export const drift = (b: Bars): Drift => { const by = shareOf(b) - shareOf(STOCK); return sameBars(b, STOCK) ? "same" : Math.abs(by) < 0.02 && (b.f - STOCK.f) * (b.r - STOCK.r) > 0 ? "still" : by > 0 ? "more" : "less"; };

/** 这一章讲细了哪一项：λ 不再是假设的数。它本来就是小模型缺的一块，没有替完整计算补上哪件事 */
export const term: Term = {
  covers: [], within: 0.0005,
  replace: (_before, { setup, car }) => ({ share: () => shareOf({ f: setup["arb.f"] ?? STOCK.f, r: setup["arb.r"] ?? STOCK.r }, car.track) }),
};
/** 第一页的模型，加上这一页算出来的 λ */
export function simple(b: Bars, car = REF) {
  const ends = limits(grow([term], withBars(b, car)));
  return { ...ends, balance: balance(ends), limit: Math.min(ends.f, ends.r) };
}
