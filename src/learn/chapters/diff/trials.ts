import type { Trial } from "../../chapter.ts";
import { num } from "../../kit/format.ts";
import { at } from "../../model/gap.ts";
import { RADIUS } from "../../model/reference.ts";
import { holdOf, standing, state, WELDED, weldedAt } from "./model.ts";
import { need } from "./numbers.ts";
import { MOMENT, start, type Hands } from "./start.ts";

/** 滑块最快到这里 */
export const LIMIT = 1.33;
/** 中速弯里还开得到的最快一刻：离合片怎么调，前轴都是再快一点点就用满 */
export const REACH = 1.32;
export interface End { /** 横向几个 g */ n: number; axle: "f" | "r" }
const ends = new Map<number, End | undefined>();
/** 后轴焊死，这个弯里先用满的是哪根轴，在横向几个 g。滑块到头还没用满就是空的。再快的那些都到不了 */
export function endOf(R: number): End | undefined {
  if (ends.has(R)) return ends.get(R);
  const full = (n: number): End["axle"] | undefined => { const { use } = state({ n, R }, WELDED); return use.f >= 1 ? "f" : use.r >= 1 ? "r" : undefined; };
  let lo = 0.4, hi = LIMIT, axle = full(hi);
  if (axle) for (let i = 0; i < 16; i++) { const n = (lo + hi) / 2, x = full(n); if (x) { hi = n; axle = x; } else lo = n; }
  const end: End | undefined = axle ? { n: hi, axle } : undefined; ends.set(R, end); return end;
}
/** 这一刻到不到得了：到不了，就说是哪根轴先用满的 */
export const beyond = ({ n, R }: Pick<Hands, "n" | "R">) => { const end = endOf(R); return end && n >= end.n ? end.axle : undefined; };
export const AXLE = { f: "前轴", r: "后轴" } as const;
/** 小于这么多 N，就算两边一样多 */
export const EVEN = 150;
/** 和原来差不到这么多 N，就算没有变 */
export const SAME = 100;
/** 句子里只说到百位 */
export const about = (x: number) => (Math.abs(x) < 100 ? "不到 100 N" : `约 ${num(Math.round(Math.abs(x) / 100) * 100)} N`);

const apart: Trial<Hands> = {
  presets: [{ name: "原始", set: { n: MOMENT, R: RADIUS } }, { name: "急弯 20 m", set: { n: MOMENT, R: 20 } }, { name: "慢慢开 0.6 g", set: { n: 0.6, R: RADIUS } }, { name: "快弯 130 m", set: { n: MOMENT, R: 130 } }, { name: "快弯到极限", set: { n: LIMIT, R: 130 } }],
  tell: ({ n, R }) => {
    const out = beyond({ n, R }); if (out) return `${AXLE[out]}已经用满，车开不到这么快。`;
    const now = weldedAt({ n, R }).Pd, by = now - weldedAt({ n: start.n, R: start.R }).Pd;
    if (now < -EVEN) return `外侧反而多推${about(now)}，把车头往弯里拧。`;
    if (now < EVEN) return "两边推得几乎一样多，车头不被拧。";
    if (Math.abs(by) < SAME) return `内侧比外侧多推${about(now)}，把车头往弯外拧。`;
    return `内侧比外侧多推${about(now)}，车头往弯外拧得${by > 0 ? "更狠" : "轻一些"}。`;
  },
};

export const LEVELS = { min: 5, max: 60 };
export const clutchOf = ({ accel, initial }: Pick<Hands, "accel" | "initial">) => holdOf(at({ "diff.accel": accel, "diff.initial": initial }));
/** 这样的离合片，内侧后轮真的比外侧多推多少 N。锁不锁得住用焊死的后轴去问，真的多推多少要重新解：离合片打滑时，一共要推的也变了 */
export const pushOf = (n: number, h: Pick<Hands, "accel" | "initial">) => state({ n, R: RADIUS }, clutchOf(h)).Pd;
const hold: Trial<Hands> = {
  presets: [
    { name: "原始", set: { accel: start.accel, initial: start.initial, at: MOMENT } }, { name: "刚好锁住", set: { accel: Math.ceil(need()), initial: start.initial, at: MOMENT } },
    { name: "预紧加满", set: { accel: start.accel, initial: LEVELS.max, at: MOMENT } }, { name: "都最松", set: { accel: LEVELS.min, initial: LEVELS.min, at: MOMENT } }, { name: "快到极限", set: { accel: start.accel, initial: start.initial, at: REACH } },
  ],
  tell: (h) => {
    const now = standing({ n: h.at, R: RADIUS }, clutchOf(h)), by = pushOf(h.at, h) - pushOf(h.at, start), did = now.locked ? "两个后轮锁在一起" : "离合片在打滑，两个后轮转得不一样快";
    if (h.accel === start.accel && h.initial === start.initial) return now.locked ? `${did}，车头和焊死一样推。` : `${did}，车头没有焊死那么推。`;
    if (Math.abs(by) < SAME) return `${did}，车头和原来几乎一样推。`;
    return `${did}，车头比原来${by > 0 ? "更推" : "更肯转"}。`;
  },
};
export const trials = { apart, hold };
