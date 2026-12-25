import { barRate, REF, shareOf, springK, STEPS, STOCK, TYRE, type Bars } from "./car.ts";
import type { FigId } from "./equations.ts";
import { full } from "./gap.ts";
import { used } from "./sim/car.ts";
import { axleGrip, slipUse } from "./sim/tyre.ts";
import { COUPE, SWING } from "./numbers.ts";
import { shareNow, type Learn } from "./reader.ts";

/* 每个实验最后的检查。动手的：调到某个状态；动笔的：算出一个数再填 */

const rad = (d: number) => (d * Math.PI) / 180, W = REF.mass * 9.81 * REF.frontWeight, b = (TYRE.mu0 * TYRE.s) / TYRE.N0;

const percent = (x: number) => `${(x * 100).toFixed(1)}%`;
/** 动手的检查：看读者现在调到哪里。没到就说差在哪，到了返回空 */
export const REACH = {
  slip: ({ alpha }: Learn) => { const u = slipUse(TYRE, rad(alpha)); return Math.abs(u - 0.9) < 0.006 ? "" : `现在用掉了 ${percent(u)}，要的是 90%。`; },
  ends: (s: Learn) => {
    const u = used(REF, shareNow(s), s.n), low = Math.min(u.f, u.r), high = Math.max(u.f, u.r);
    if (low >= 0.995 && high <= 1.0005) return "";
    if (high > 1.0005) return `${u.f > u.r ? "前" : "后"}轴要出的力超过了它的极限，这样的弯跑不出来。`;
    return Math.abs(u.f - u.r) > 0.005 ? `两根轴还没有一起用满：前轴 ${percent(u.f)}，后轴 ${percent(u.r)}。` : "两根轴差不多了，可是都还没有用满，横向加速度还能再高。";
  },
  retry: ({ tries }: Learn) => { const last = tries.at(-1); return !last ? "先让完整模型算一次。" : level(last) ? "" : "最近算的这一次，平衡还不在 ±0.25% 以内。"; },
};
/** 完整模型里，两根轴差不多同时用满 */
export const level = (s: Bars) => Math.abs(full(s).balance) <= 0.0025;

export interface Sum {
  answer: number;
  /** 差几成以内算对 */
  within: number;
  unit: string;
  /** 常见的算错，各自说明错在哪 */
  slips: { value: number; say: string }[];
  /** 不是常见错误时给的提示 */
  hint: string;
}
const even = axleGrip(TYRE, W, 0), arm = STEPS.f, ratio = (REF.track / REF.cgHeight) * (COUPE.cgHeight / COUPE.track), heavier = COUPE.mass / REF.mass;
/** 动笔的检查 */
export const SUMS = {
  load: {
    answer: Math.sqrt((0.05 * even) / (2 * b)), within: 0.02, unit: "N",
    slips: [
      { value: Math.sqrt((0.05 * even) / b), say: "少了一个 2。外侧轮和内侧轮各亏 bΔ²，合起来是 2bΔ²。" },
      { value: Math.sqrt((0.05 * W) / (2 * b)), say: "这是重量的 5%。题目问的是抓地的 5%，先算 Δ = 0 时前轴最多能出多少侧向力。" },
    ],
    hint: "先由式 1.8 算出 Δ = 0 时前轴最多能出多少力，取它的 5%，让它等于 2bΔ²，再解出 Δ。",
  },
  bench: {
    answer: barRate("f", arm) / barRate("f", 1), within: 0.03, unit: "倍",
    slips: [
      { value: 11.3, say: "胳膊自己确实硬了这么多倍，可是管子一点没变。两段串联，软的那一段说了算。" },
      { value: 4.77, say: "你把两段的刚度加起来了。串联时相加的是柔度，也就是刚度的倒数。" },
      { value: 1 / (barRate("f", arm) / barRate("f", 1)), say: "倒过来了：题目问最硬是最软的几倍。" },
    ],
    hint: "两档各算一次 1/k_b = 1/k_管 + 1/k_胳膊。管子那一项两次都一样，胳膊那一项第二次要除以 11.3。",
  },
  share: {
    answer: shareOf(SWING), within: 0.006, unit: "",
    slips: [
      { value: shareOf({ f: STEPS.f, r: 1 }), say: "这是能调到的最大值。要最小，前面应当尽量软、后面尽量硬。" },
      { value: springK("f") / (springK("f") + springK("r")), say: "这是两根杆都拆掉的结果。后杆调硬还能再低一点。" },
      { value: shareOf({ f: 1, r: 1 }), say: "前杆对了。后杆也能动：它越硬，前轴分到的越少。" },
      { value: shareOf({ f: 1, r: STOCK.r }), say: "前杆对了。后杆还没有调到头。" },
    ],
    hint: "前杆调到最软，后杆调到最硬，把图里的四个 K 代进式 2.11。",
  },
  stranger: {
    answer: heavier * ratio ** 2, within: 0.03, unit: "倍",
    slips: [
      { value: heavier * ratio, say: "h/T 要平方：一个来自 Δ 正比于 h/T，再一个来自亏的抓地正比于 Δ²。" },
      { value: ratio ** 2, say: "漏了质量。车越重，同样的 λ 搬动的载荷越多。" },
      { value: 1 / (heavier * ratio ** 2), say: "倒过来了：题目问轿跑是参考车的几倍。" },
    ],
    hint: "两辆车的 b、n、g 相同，式 3.2 里只剩 m(h/T)² 的比。",
  },
} satisfies Partial<Record<FigId, Sum>>;
export type SumId = keyof typeof SUMS;
export type ReachId = keyof typeof REACH;

/** 填的数对不对；不对时说一句有用的 */
export function mark(id: SumId, x: number): { ok: boolean; say: string } {
  const { answer, within, slips, hint } = SUMS[id] as Sum, near = (v: number, w: number) => Math.abs(x - v) <= Math.abs(v) * w;
  if (near(answer, within)) return { ok: true, say: "" };
  const known = slips.find((s) => near(s.value, Math.min(within, 0.02)));
  return { ok: false, say: known?.say ?? `${x > answer ? "大了" : "小了"}。${hint}` };
}
