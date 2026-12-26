import type { Trial } from "../../chapter.ts";
import { once, share } from "../../kit/format.ts";
import { righting } from "./back.ts";
import { extra, rearLimit } from "./pair.ts";
import { PEAK, start, STOCK, type Hands } from "./start.ts";

/** 不到这么多牛，就是几乎没有 */
export const NONE = 10;
const tops = new Map<number, { n: number; all: number }>();
/** 这个束角在几个 g 时作用最大（多出或者少出都算） */
export function top(toe: number) {
  const key = Math.round(toe * 100);
  let best = tops.get(key);
  if (!best) { best = { n: 0, all: 0 }; for (let n = 0; n <= rearLimit(); n += 0.01) { const { all } = extra(n, toe); if (all * Math.sign(toe) > best.all * Math.sign(toe)) best = { n, all }; } tops.set(key, best); }
  return best;
}
/** 两位有效数字，那句话里用 */
const about = (x: number) => { const k = Math.abs(x) < 99.5 ? 5 : 10; return `约 ${Math.round(Math.abs(x) / k) * k} N`; };

const pair: Trial<Hands> = {
  presets: [
    { name: "最管用的地方", set: { toe: STOCK.r, n: PEAK } }, { name: "直着开", set: { toe: STOCK.r, n: 0 } }, { name: "到极限", set: { toe: STOCK.r, n: 1.43 } },
    { name: "加到 0.5°", set: { toe: 0.5, n: PEAK } }, { name: "改成外束", set: { toe: -STOCK.r, n: PEAK } },
  ],
  tell: ({ toe, n }) => {
    const { all } = extra(n, toe), best = top(toe);
    if (Math.abs(toe) < 0.005) return "两个后轮平行，谁也不多出力。车尾稳不稳，和束角无关。";
    if (Math.abs(all) < NONE) {
      if (Math.abs(best.all) < 1.5 * NONE) return "束角太小，后轴只差几牛。车尾感觉不到。";
      return n < best.n ? "左右两个轮子差不多抵消，合起来几乎是零。弯太缓，束角还影响不到车尾。" : "后轴快用满了，再斜也换不来力。车尾会不会滑，束角已经管不着。";
    }
    if (toe > 0 && all < 0) return `弯太缓，内束又太大，后轴合起来反而少出${about(all)}。车尾要多斜一点才撑得住。`;
    const more = Math.abs(all) >= 0.97 * Math.abs(best.all) ? "正是作用最大的地方" : n < best.n ? "再快一点，作用还会变大" : "再快，作用就越来越小";
    return toe > 0 ? `外侧后轮多出的比内侧少出的多，后轴多出${about(all)}，${more}。车尾少斜一点，更稳。` : `外侧后轮少斜，它压得又重，后轴少出${about(all)}，${more}。车尾要多斜一点，更飘。`;
  },
};

/** 原始设定时，搬完以后和刚歪过去时的回正力矩 */
export const WAS = once(() => ({ late: righting(STOCK.r, STOCK.f, true), early: righting(STOCK.r, STOCK.f, false) }));
/** 和原始比，差这么几成以内就是差不多；刚歪那一下剩这么几成以下，就是几乎没有；搬完以后剩这么几成以下，就是几乎没剩 */
export const SAME = 0.05, WEAK = 0.4, GONE = 0.1;
const back: Trial<Hands> = {
  presets: [
    { name: "原始", set: { toe: STOCK.r, front: STOCK.f } }, { name: "后轮平行", set: { toe: 0, front: STOCK.f } }, { name: "后内束 0.5°", set: { toe: 0.5, front: STOCK.f } },
    { name: "后外束 0.5°", set: { toe: -0.5, front: STOCK.f } }, { name: "前外束 0.2°", set: { toe: STOCK.r, front: -0.2 } }, { name: "前内束 0.2°", set: { toe: STOCK.r, front: 0.2 } },
  ],
  tell: ({ toe, front }) => {
    const late = righting(toe, front, true), early = righting(toe, front, false), was = WAS(), by = late / was.late - 1;
    if (toe === start.toe && front === start.front) return "后轴转回来的力矩，比前轴推歪的大一点。没有人动方向，车头也会自己转回来。";
    if (late < 0) return `载荷搬完以后，前轴赢了，剩下的力矩反了过来。车头越歪越多，要靠车手救。`;
    const size = Math.abs(by) <= SAME ? "回正的力矩和原来差不多" : by < 0 ? `回正的力矩比原来少 ${share(-by)}` : by < 1 ? `回正的力矩比原来多 ${share(by)}` : `回正的力矩是原来的 ${(by + 1).toFixed(1)} 倍`;
    if (early < 0) return `${size}，可是刚歪过去的那一下是反的。车头会先再歪一点。`;
    if (early < WEAK * was.early) return `${size}，可是刚歪过去的那一下几乎没有力拉它。车头要等载荷搬过去才回得来。`;
    if (by < GONE - 1) return `${size}，几乎没剩。车头歪了，很久才回得来。`;
    return `${size}。${Math.abs(by) <= SAME ? "车头照样自己转回来。" : by < 0 ? "车头还会自己转回来，只是更没劲，车更敏感。" : "车头被拉回来得更有劲，车更稳。"}`;
  },
};
export const trials = { pair, back };
