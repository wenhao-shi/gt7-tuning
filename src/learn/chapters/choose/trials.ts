import type { Trial } from "../../chapter.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { even, firsts, known, tip, type Tip } from "./advice.ts";
import { carOf, cellsOf, FAST_OUT, GOAL, GOOD, PAIR, RECIPE, SLOW_IN, type Set } from "./model.ts";
import { start, type Hands } from "./start.ts";

const where: Trial<Hands> = {
  presets: [{ name: "抓地多 1%", set: { what: "grip" } }, { name: "功率多 1%", set: { what: "power" } }, { name: "阻力少 1%", set: { what: "drag" } }],
  tell: ({ what }) => ({
    grip: "抓地好一点，每个弯都快，一圈省约 0.2 秒。三样里它省得最多，这辆车先找抓地。",
    power: "功率好一点，几乎只有直道快，一圈省不到 0.1 秒。弯里只省几毫秒。",
    drag: "阻力小一点，跑得越快省得越多，一圈省约 0.01 秒。大多省在直道上。",
  })[what],
};

const single: Trial<Hands> = {
  presets: [{ name: `原始 D${start.front}`, set: { front: start.front } }, { name: "硬一档 D4", set: { front: 4 } }, { name: "最硬 D6", set: { front: 6 } }, { name: "最软 D1", set: { front: 1 } }],
  tell: ({ front }) => {
    if (front === start.front) return "低速弯入弯，车头先滑；高速弯出弯，车尾先滑。两个毛病正好相反。";
    return front > start.front ? "前杆调硬，两格一起往推头那边挪。高速弯出弯的车尾稳了一点，低速弯入弯却更推。" : "前杆调软，两格一起往甩尾那边挪。低速弯入弯推得轻了，高速弯出弯的车尾却更甩。";
  },
};

const both = "动哪一根，两格都一起变推，或者一起变甩，分不开。";
const plane: Trial<Hands> = {
  presets: (["bars", "springs", "height", "air", "brakes"] as const).map((family) => ({ name: { bars: "防倾杆", springs: "弹簧", height: "车高", air: "下压力", brakes: "刹车和松油门" }[family], set: { family } })),
  tell: ({ family }) => ({
    bars: `防倾杆斜着走。${both}`, springs: `弹簧也斜着走，和防倾杆一个方向。${both}`,
    height: "车高偏竖着走。高速弯变得多，低速弯变得少，跑得越快越看得出。", air: "下压力几乎竖着走。高速弯变得最多，低速弯只动一点。",
    brakes: "刹车和松油门的滑块横着走。只有入弯变推或者变甩，出弯一点不动。",
  })[family],
};

/** 高速弯出弯的平衡最低到这里，低速弯入弯最高到那里：目标再放宽不到滑块的半格，都照读数的一位小数比 */
export const LOOSE = { fast: 0.3, slow: 0.1 };
const round = (x: number) => Math.round(x * 10) / 10;
export const lines = () => ({ fast: round(GOAL - LOOSE.fast), slow: round(round(cellsOf(carOf())[SLOW_IN]!) + LOOSE.slow) });
export const pairNow = ({ aero, bar }: Pick<Hands, "aero" | "bar">) => { const c = cellsOf(carOf({ "aero.r": aero, "arb.r": bar })), fast = round(c[FAST_OUT]!), slow = round(c[SLOW_IN]!), at = lines(); return { fast, slow, ok: { fast: fast >= at.fast, slow: slow <= at.slow } }; };
const pair: Trial<Hands> = {
  presets: [{ name: "原始", set: { aero: start.aero, bar: start.bar } }, { name: "只加下压力", set: { aero: PAIR["aero.r"]!, bar: start.bar } }, { name: "再硬两档后杆", set: { aero: PAIR["aero.r"]!, bar: PAIR["arb.r"]! } }, { name: "只硬后杆", set: { aero: start.aero, bar: PAIR["arb.r"]! } }],
  tell: (h) => {
    if (h.aero === start.aero && h.bar === start.bar) return "高速弯出弯，车尾先滑；低速弯入弯，车头先滑。";
    const now = pairNow(h), was = pairNow(start), f = now.fast - was.fast, s = now.slow - was.slow;
    const fast = now.fast > 0.5 ? "高速弯出弯过了头，换成车头先滑" : now.ok.fast ? "高速弯出弯的车尾稳住了" : Math.abs(f) < 0.3 ? "高速弯出弯几乎没变，车尾照样先滑" : f > 0 ? "高速弯出弯的车尾稳了一些，还不够" : "高速弯出弯的车尾更容易甩";
    return `${fast}。${Math.abs(s) <= 0.15 ? "低速弯入弯和原来几乎一样。" : s > 0 ? "低速弯入弯更推头。" : "低速弯入弯推得轻了。"}`;
  },
};

const trust: Trial<Hands> = {
  presets: [{ name: "一成以内", set: { size: 0.1 } }, { name: "两成以内", set: { size: 0.2 } }, { name: "四成以内", set: { size: 0.4 } }],
  tell: ({ size }) => (size <= 0.1 ? "各动一成以内，加出来的和真的几乎一样。照列加，就知道车会往哪边变、变多少。" : size <= 0.2 ? "各动两成以内，点开始离开斜线。车往哪边变多半还对，变多少已经不准。" : "各动四成以内，有的点差出好几点。只照列加，会看错车的脾气。"),
};

const stock = start.set, on = (name: string, set: Set) => ({ name, set: { who: start.who, place: start.place, set: { ...stock, ...set } } });
/** 先动哪个滑块，往哪边 */
export const SAY: Record<Tip, string> = { "b+": "先把前轴制动力往前挪", "b-": "先把前轴制动力往后挪", "d+": "先把加速灵敏度加回去", "d-": "先把加速灵敏度往下减", "r+": "先把后杆调硬", "f-": "先把前杆调软", none: "这四个滑块快用尽了" };
/** 快慢说到 0.01 秒 */
export const quick = (ms: number) => (Math.abs(ms) < 5 ? "一圈和原来几乎一样快" : `一圈比原来${ms < 0 ? "快" : "慢"}约 ${(Math.abs(ms) / 1e3).toFixed(2)} 秒`);
/** 出弯那一列里，有一格本来就是车尾先滑，现在又往甩尾多走了一个点以上 */
export const looser = ({ who, set }: Pick<Hands, "who" | "set">) => { const was = cellsOf(carOf({}, who)), now = cellsOf(carOf(set, who)); return [2, 5, 8].some((i) => now[i]! < -0.5 && now[i]! < was[i]! - 1); };
const stranger: Trial<Hands> = {
  presets: [on("原始", {}), on("照搬参考车", RECIPE), on("帮前轴", GOOD), on("制动太靠后", { "brake.front": 60 })],
  tell: (h) => {
    const cells = cellsOf(carOf(h.set, h.who)), [entry, mid] = firsts(cells), axle = { f: "前轴", r: "后轴" }, ms = known(h), same = Object.entries(h.set).every(([k, v]) => v === DEFAULT_SETUP[k as keyof Set]);
    const first = entry === mid ? `高速 2 最值钱，那里${axle[mid!]}先用满` : `高速 2 最值钱，入弯${axle[entry!]}先用满，弯中${axle[mid!]}先用满`;
    const next = tip(h.who, h.set), why = next === "b+" ? (entry === "f" ? "；可是直着刹车时，后轴先用满" : "，直着刹车时也是后轴先用满") : ""; // 挪前轴制动力往前，为的是直着刹车那一段
    return `${first}${why}，${SAY[next]}${even(h.who, h.set) ? "，头一步快慢差不多，再往下才省" : ""}。${same || ms === undefined ? "" : `${quick(ms)}。`}${looser(h) ? "代价在出弯，车尾更容易甩。" : ""}`;
  },
};
export const trials = { where, single, plane, pair, trust, stranger };
