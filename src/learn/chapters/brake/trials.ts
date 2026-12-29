import type { Trial } from "../../chapter.ts";
import { TYRE } from "../../model/reference.ts";
import { brief, share } from "../../kit/format.ts";
import { bestShare, crossing, entry, idealShare, safeShare, STOCK, WET } from "./model.ts";
import { needs, START } from "./need.ts";
import { hardest } from "./straight.ts";
import { turnNow, type Hands } from "./start.ts";

const beta = STOCK / 100;
/** 哪一头锁，车就怎样 */
const LOCKED = { f: "前轮先锁，车直着往前滑", r: "后轮先锁，车会掉头" } as const;

const bench: Trial<Hands> = {
  presets: [{ name: `原始 ${STOCK}%`, set: { bench: STOCK } }, { name: "推在正中 50%", set: { bench: 50 } }, { name: "稍微靠后 65%", set: { bench: 65 } }, { name: "最靠前 85%", set: { bench: 85 } }],
  tell: ({ bench: f }) => {
    const end = LOCKED[hardest(f / 100).first];
    if (f === STOCK) return `推的地方离前主缸近，前轮分到七成。干地上踩过了头，${end}。`;
    return `推的地方往${f > STOCK ? "前" : "后"}挪，${f > STOCK ? "前" : "后"}轮多分一些，另一头少同样多。干地上踩过了头，${end}。`;
  },
};

/** 两头差这么多以内，就是一样吃力 */
export const EVEN = 0.02;
export const atCross = Math.round(crossing(beta) * 100) / 100;
const cross: Trial<Hands> = {
  presets: [{ name: `原始 轻刹 ${START} g`, set: { d: START } }, { name: `正好 ${atCross} g`, set: { d: atCross } }, { name: "再狠一点 1.42 g", set: { d: 1.42 } }, { name: "刹不到的 1.55 g", set: { d: 1.55 } }],
  tell: ({ d }) => {
    const { f, r } = needs(d), times = f / r;
    if (r > TYRE.mu0) return "后轴要出的，已经比干地能给的还多。后轮锁死，车会掉头。";
    if (Math.abs(times - 1) <= EVEN) return "两根轴一样吃力，70% 在这里正好。再踩重一点，就换成后轴更吃力。";
    if (times > 1) return `重量搬得还不够，前轴更吃力，${times < 1.1 ? "只多一点" : `大约是后轴的 ${times.toFixed(1)} 倍`}。这时路突然变滑，前轮先锁，车直着滑。`;
    return "后轴已经被搬轻，换成它更吃力。这时路突然变滑，后轮先锁，车会掉头。";
  },
};

/** 差这么多以内，就是两头一起用满 */
export const FULL = 0.985;
export const wetRough = Math.round(idealShare(TYRE.mu0 * WET) * 100), wetBest = Math.round(bestShare(WET).beta * 100);
const rain: Trial<Hands> = {
  // turn 一起放回去：雨天留下的比例，由后面入弯的实验接着用
  presets: [{ name: `原始 ${STOCK}%`, set: { rain: STOCK, turn: null } }, { name: `公式 ${wetRough}%`, set: { rain: wetRough, turn: null } }, { name: `最好 ${wetBest}%`, set: { rain: wetBest, turn: null } }, { name: "靠后 52%", set: { rain: 52, turn: null } }, { name: "靠前 82%", set: { rain: 82, turn: null } }],
  tell: ({ rain: b }) => {
    const wet = hardest(b / 100, WET), dry = hardest(b / 100), rest = 1 - Math.min(wet.use.f, wet.use.r), even = rest < 1 - FULL;
    const first = even ? "雨天两头几乎一起用满，刹得最短" : `雨天${wet.first === "f" ? "前" : "后"}轮先锁，${wet.first === "f" ? "后" : "前"}轴还剩 ${brief(rest)} 没用上`;
    return `${first}。雨停了还用它，${LOCKED[dry.first]}。`;
  },
};

/** 三个弯入弯，车尾守不守得住；前轴有没有多给 */
export const EDGE = -0.0205;
export function standing(front: number) {
  const e = entry(front), safe = safeShare();
  return { e, tail: e.map((x) => x >= EDGE), spare: front - safe, front: front <= safe + 1 };
}
const NAMES = ["低速弯", "中速弯", "高速弯"];
export const safe = safeShare();
const corner: Trial<Hands> = {
  presets: [{ name: "接着上面的", set: { turn: null } }, { name: `默认 ${STOCK}%`, set: { turn: STOCK } }, { name: `雨天 ${wetBest}%`, set: { turn: wetBest } }, { name: `最多退到 ${safe}%`, set: { turn: safe } }, { name: "靠前 80%", set: { turn: 80 } }],
  tell: (h) => {
    const { tail, front, e } = standing(turnNow(h)), lost = NAMES.filter((_, i) => !tail[i]);
    if (lost.length === 3) return "后轮刹得太多，三个弯的车尾都守不住。带着刹车进弯，车会往里甩。";
    if (lost.length) return `${lost.join("和")}的车尾守不住，带着刹车进去会甩。再往前挪一点，换来的是别的弯更推头。`;
    if (front) return `三个弯的车尾都还守得住，再往后，高速弯先甩。低速弯照样推头，前轴早用满约 ${share(e[0]!)}。`;
    return `三个弯的车尾都守得住。低速弯推头最重，前轴早用满约 ${share(e[0]!)}，${turnNow(h) > STOCK ? "刹车距离也更长" : `还能往后挪，最多到 ${safe}%`}。`;
  },
};
export const trials = { bench, cross, rain, corner };
