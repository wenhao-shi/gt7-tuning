import type { Trial } from "../../chapter.ts";
import { once, share } from "../../kit/format.ts";
import { times, timesLong } from "./lean.ts";
import { axleMost, DEG, leanAt, most, outerOnly, SET, STOCK, topOf, bestOf } from "./model.ts";
import { LIMIT, start, type Hands } from "./start.ts";

const round = (x: number) => Math.round(x * 10) / 10, BEST = STOCK.best / DEG;
/** 只顾外侧轮的外倾，和让整根轴最多的外倾，停在滑块的格子上 */
export const OUTER = round(outerOnly()), TOP = round(bestOf("f"));
/** 差不到这么多，就说几乎没变 */
export const SAME = 0.002;

/** 前轴在 n 个 g 时最多能出多少，比装 than 度时多几成；than 不写就是和两个轮子都立直比 */
export function versus(front: number, n: number, than?: number) { const F = most("f", n); return axleMost("f", front, STOCK, n) / (than === undefined ? F.out + F.in : axleMost("f", than, STOCK, n)) - 1; }
/** 直着刹车时，前轮比立直少抓几成。先不算车头下沉 */
export const brakeLoss = (front: number) => 1 - timesLong(STOCK, front * DEG);

/** 一句话里的几成：不到百分之一才写小数 */
export const about = (x: number) => `大约 ${share(x, x < 0.0095 ? 1 : 0)}`;
/** 比这更慢，离极限还远，抓地多一点少一点都还用不上 */
export const EASY = 1.2;
/** 和 than（不写就是立直）比，外侧、内侧轮各自能出的力是多了还是少了 */
export function each(front: number, n: number, than?: number) { const at = (set: number) => leanAt("f", n, { "camber.f": set }), now = at(front), was = than === undefined ? { out: 0, in: 0 } : at(than); return { out: times(STOCK, now.out) - times(STOCK, was.out), in: times(STOCK, now.in) - times(STOCK, was.in) }; }

const lean: Trial<Hands> = {
  presets: [
    { name: "原始", set: { n: LIMIT, front: SET.f } }, { name: "停下来", set: { n: 0, front: SET.f } }, { name: "停着就立直", set: { n: LIMIT, front: 0 } }, { name: `弯里正好 ${BEST.toFixed(0)}°`, set: { n: LIMIT, front: OUTER } },
  ],
  tell: ({ n, front }) => {
    if (n === 0) return front === 0 ? "停着，两个前轮都立直。直着刹车抓得最牢，可是一进弯，外侧轮就会往弯外倒。" : `停着，两个前轮都朝车身倒 ${front.toFixed(1)}°。直着开用不上，刹车时前轮${brakeLoss(front) < SAME ? "几乎不少抓" : `反而少抓${about(brakeLoss(front))}`}。`;
    const out = leanAt("f", n, { "camber.f": front }).out / DEG, first = Math.abs(out - BEST) < 0.1 ? `外侧轮正好剩下轮胎最喜欢的 ${BEST.toFixed(0)}°` : Math.abs(out) < 0.05 ? "外侧轮正好立直" : out > 0 ? `外侧轮朝弯内只剩 ${out.toFixed(1)}°` : `外侧轮朝弯外倒了 ${(-out).toFixed(1)}°`;
    const than = front === SET.f ? undefined : SET.f, by = versus(front, n, than), one = each(front, n, than), whom = than === undefined ? "都立直时" : "原来", far = n < EASY;
    const then = Math.abs(by) <= SAME ? `${one.out * one.in < 0 ? "里外两个轮子一个赚、一个亏" : "里外两个轮子都没变多少"}，车头和${whom}几乎一样` : `前轴最多能抓的，比${whom}${by > 0 ? "多" : "少"}${about(Math.abs(by))}，${far ? "不过离极限还远，车头还听话" : by > 0 ? "车头更肯转" : "车头更早往外推"}`;
    return `车身一歪，${first}。${then}。`;
  },
};

/** 山顶上最多能出多少 */
const high = once(() => axleMost("f", topOf()));
/** 离山顶少几成 */
export const under = (front: number) => 1 - axleMost("f", front) / high();
/** 亏不到这么多，算在平平的山顶上；亏不到 NEAR，弯里几乎感觉不出来 */
export const FLAT = 0.001, NEAR = 0.005;
/** 平平的山顶从几度到几度 */
export const plateau = once(() => { const on = Array.from({ length: 601 }, (_, i) => i / 100).filter((x) => under(x) < FLAT); return { from: on[0]!, to: on.at(-1)! }; });
const axle: Trial<Hands> = {
  presets: [{ name: "原始", set: { front: SET.f } }, { name: "都立直", set: { front: 0 } }, { name: `式子算的 ${TOP}°`, set: { front: TOP } }, { name: `只顾外侧 ${OUTER}°`, set: { front: OUTER } }, { name: "装到头", set: { front: 6 } }],
  tell: ({ front }) => {
    const lost = under(front), less = about(lost), brake = brakeLoss(front), stop = brake < SAME ? "直着刹车几乎不少抓" : `直着刹车，前轮少抓${about(brake)}`;
    if (lost < FLAT) return `${front === SET.f ? "原始就" : ""}在平平的山顶上，弯里前轴几乎抓满。代价在直道上：${stop}。`;
    if (front < topOf()) return lost < NEAR ? `离山顶还差一点，弯里前轴只少抓${less}，车头几乎感觉不出来。${stop}。` : `装少了，外侧轮在弯里立得太直。前轴少抓${less}，车头更早往外推；${stop}。`;
    return lost < NEAR ? `刚过山顶，弯里前轴只少抓${less}。车头没有更肯转，${stop}。` : `装多了，内侧轮倒错得太厉害。弯里前轴少抓${less}，车头更早往外推；${stop}。`;
  },
};

export const lawOf = ({ best, more }: Pick<Hands, "best" | "more">) => ({ best: best * DEG, more: more / 100 });
/** 换了假设，前轴最好装多少，装 front 度少抓几成 */
export function shifted(h: Pick<Hands, "best" | "more">, front: number = SET.f) { const law = lawOf(h), top = topOf(law); return { top, lost: 1 - axleMost("f", front, law) / axleMost("f", top, law) }; }
const other: Trial<Hands> = {
  presets: [{ name: "原始假设", set: { best: start.best, more: start.more } }, { name: "喜欢少倒", set: { best: 1.5, more: start.more } }, { name: "喜欢多倒", set: { best: 5, more: start.more } }, { name: "倒了大赚", set: { best: start.best, more: 10 } }, { name: "倒不倒都一样", set: { best: start.best, more: 0 } }],
  tell: (h) => {
    if (h.more === 0) return "这种轮胎倒不倒都一样抓。外倾装几度，车头都不变。";
    const { top, lost } = shifted(h), by = top - topOf(), stay = lost < FLAT ? `原始的 ${SET.f}° 还在山顶上，车头几乎不少抓` : `还装 ${SET.f}° 的话，前轴少抓${about(lost)}，车头更早往外推`;
    if (h.best === start.best && h.more === start.more) return `前轴最好装 ${top.toFixed(1)}° 左右。${stay}。`;
    return `${Math.abs(by) < 0.2 ? "山顶几乎没挪" : `山顶挪到 ${top.toFixed(1)}°`}。${stay}。`;
  },
};
export const trials = { lean, axle, other };
