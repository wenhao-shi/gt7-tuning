import type { Trial } from "../../chapter.ts";
import { share } from "../../kit/format.ts";
import { course } from "./back.ts";
import { extra } from "./pair.ts";
import { END, PEAK, STOCK, type Hands } from "./start.ts";

/** 不到这么多牛，就是几乎没有 */
export const NONE = 10;
const tops = new Map<number, { n: number; all: number }>();
/** 这个束角在几个 g 时作用最大（多出或者少出都算） */
export function top(toe: number) {
  const key = Math.round(toe * 100);
  let best = tops.get(key);
  if (!best) { best = { n: 0, all: 0 }; for (let i = 0; i <= Math.round(100 * END); i++) { const n = i / 100; const { all } = extra(n, toe); if (all * Math.sign(toe) > best.all * Math.sign(toe)) best = { n, all }; } tops.set(key, best); }
  return best;
}
/** 两位有效数字，那句话里用 */
const about = (x: number) => { const k = Math.abs(x) < 99.5 ? 5 : 10; return `约 ${Math.round(Math.abs(x) / k) * k} N`; };

const pair: Trial<Hands> = {
  presets: [
    { name: "最管用的地方", set: { toe: STOCK.r, n: PEAK } }, { name: "直着开", set: { toe: STOCK.r, n: 0 } }, { name: "到极限", set: { toe: STOCK.r, n: END } },
    { name: "加到 0.5°", set: { toe: 0.5, n: PEAK } }, { name: "改成外束", set: { toe: -STOCK.r, n: PEAK } },
  ],
  tell: ({ toe, n }) => {
    const { all } = extra(n, toe), best = top(toe);
    if (Math.abs(toe) < 0.005) return "两个后轮平行，谁也不多出力。车尾稳不稳，和束角无关。";
    if (Math.abs(all) < NONE) {
      if (Math.abs(best.all) < 1.5 * NONE) return "束角太小，后轴只差几牛。车尾感觉不到。";
      return "左右两个轮子差不多抵消，合起来几乎是零。弯太缓，束角还影响不到车尾。";
    }
    if (toe > 0 && all < 0) return `弯太缓，内束又太大，后轴合起来反而少出${about(all)}。车尾要多斜一点才撑得住。`;
    const more = n >= END - 0.005 ? "可是前轴已经用满，车快不了了" : Math.abs(all) >= 0.97 * Math.abs(best.all) ? "正是作用最大的地方" : n < best.n ? "再快一点，作用还会变大" : "再快，作用就越来越小";
    return toe > 0 ? `外侧后轮多出的比内侧少出的多，后轴多出${about(all)}，${more}。车尾少斜一点，更稳。` : `外侧后轮少斜，它压得又重，后轴少出${about(all)}，${more}。车尾要多斜一点，更飘。`;
  },
};

/** 车最后偏出去的和原始比，差这么几成以内就是几乎一样；和刚被推歪时的 1° 比，差这么多度以内，就是车头几乎没有转 */
export const SAME = 0.05, STILL = 0.03;
const back: Trial<Hands> = {
  presets: [
    { name: "原始", set: { toe: STOCK.r, front: STOCK.f } }, { name: "后轮平行", set: { toe: 0, front: STOCK.f } }, { name: "后内束 0.5°", set: { toe: 0.5, front: STOCK.f } },
    { name: "后外束 0.5°", set: { toe: -0.5, front: STOCK.f } }, { name: "前外束 0.2°", set: { toe: STOCK.r, front: -0.2 } }, { name: "前内束 0.2°", set: { toe: STOCK.r, front: 0.2 } },
  ],
  tell: ({ toe, front }) => {
    const { time, end } = course(toe, front), was = course(STOCK.r, STOCK.f), by = end / was.end - 1, took = `约 ${time.toFixed(1)} 秒`, off = `偏出去约 ${end.toFixed(1)}°`;
    if (toe === STOCK.r && front === STOCK.f) return `${took}，车头就和车走的方向对齐了，没有人动方向。可是车回不到原来的方向，${off}。`;
    if (Math.abs(by) <= SAME) return `和原来几乎一样，${took}对齐，${off}。车几乎没变。`;
    const nose = end > 1 + STILL ? `车头没有往回转，反而又往外转了一些，${took}才对齐` : end > 1 - STILL ? `车头几乎没有往回转，${took}对齐` : `车头往回转得比原来${by < 0 ? "多" : "少"}，${took}对齐`;
    return `${nose}。车${off}，${by < 0 ? `比原来少 ${share(-by)}，少修一点方向` : by < 0.495 ? `比原来多 ${share(by)}，要多修方向` : `是原来的 ${(by + 1).toFixed(1)} 倍，要多修方向`}。`;
  },
};
export const trials = { pair, back };
