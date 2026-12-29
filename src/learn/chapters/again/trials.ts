import type { Trial } from "../../chapter.ts";
import { num, share } from "../../kit/format.ts";
import { CAUSES, type CauseId } from "../../model/gap.ts";
import { REF } from "../../model/reference.ts";
import { sameBars, simple, STEPS, STOCK, SWING, type Bars } from "../arb/index.ts";
import { behind, COUPE, frontWheels, full, HARD, reach, swung, TALL } from "./model.ts";
import { start, type Hands } from "./start.ts";

/** 平衡动得比这还少，就算没动 */
export const STILL = 0.0025;
const points = (x: number) => `约 ${Math.abs(x * 100).toFixed(1)} 个点`;
const times = (x: number) => `约 ${x.toFixed(1)} 倍`;
/** 句子里的力只说到百位 */
const about = (x: number) => (Math.abs(x) < 95 ? "不到 100 N" : `约 ${num(Math.round(Math.abs(x) / 100) * 100)} N`);

const order: Trial<Hands> = {
  presets: (
    [["什么都不先开", []], ["只有推车", ["push"]], ["前五件", CAUSES.slice(0, 5)], ["车头再斜着", CAUSES.slice(0, 6)], ["全部先开", CAUSES.filter((c) => c !== "diff")]] as [string, CauseId[]][]
  ).map(([name, on]) => ({ name, set: { on } })),
  tell: ({ on }) => {
    const { step, Pd } = behind(on);
    if (!on.includes("push")) return `没有人推车，只剩初始扭矩：内侧后轮被往前拧，外侧被往后拖。车头被往弯外拧，往推头走${points(step)}。`;
    if (Math.abs(step) < STILL) return `两份几乎抵掉，两个后轮只差${about(Pd)}，车头几乎不被拧。差速器这一步几乎不动平衡。`;
    if (step > 0) return `路不一样长的那份更大，内侧后轮多推${about(Pd)}。车头被往弯外拧，往推头走${points(step)}。`;
    return `内侧后轮压得轻，外侧多推${about(Pd)}。车头被往弯里拧，往甩尾走${points(step)}。`;
  },
};

/** 完整计算的变化，是小模型说的几倍 */
export const ratio = (b: Bars) => (full(b).balance - full(STOCK).balance) / (simple(b).balance - simple(STOCK).balance);
/** 小模型说的变化不到这么多，就不比几倍 */
export const TINY = 0.003;
const retry: Trial<Hands> = {
  presets: [{ name: "原始", set: { bars: STOCK } }, { name: "前最软，后最硬", set: { bars: SWING } }, { name: "前最硬，后最软", set: { bars: HARD } }, { name: "两根都最软", set: { bars: { f: 1, r: 1 } } }, { name: "两根都最硬", set: { bars: STEPS } }],
  tell: ({ bars }) => {
    const by = full(bars).balance - full(STOCK).balance, says = simple(bars).balance - simple(STOCK).balance, r = ratio(bars);
    if (sameBars(bars, STOCK)) return "两个模型都说前轴先用满，车头先滑。小模型说得轻一些。";
    const model = Math.abs(says) < TINY ? "两个模型都说几乎没动" : Math.abs(r - 1) < 0.05 ? "两个模型说的变化几乎一样大" : `完整计算里的变化，是小模型说的${times(r)}`;
    return `${model}。还是车头先滑，${Math.abs(by) < TINY ? "和原来差不多" : by < 0 ? "比原来轻，整车的极限也高一点" : "比原来更重，整车的极限也低一点"}。`;
  },
};

export const carOfHands = ({ mass, h, track, front }: Pick<Hands, "mass" | "h" | "track" | "front">) => ({ ...REF, mass, cgHeight: h, track, frontWeight: front });
const put = ({ mass, cgHeight: h, track, frontWeight: front }: typeof REF): Partial<Hands> => ({ mass, h, track, front });
/** 差不到这么多倍，就算一样 */
export const ALIKE = 0.06;
const stranger: Trial<Hands> = {
  presets: [{ name: "参考车", set: put(REF) }, { name: "那辆轿跑", set: put(COUPE) }, { name: "只更高", set: put({ ...REF, cgHeight: COUPE.cgHeight }) }, { name: "只更窄", set: put({ ...REF, track: COUPE.track }) }, { name: "只更重", set: put({ ...REF, mass: COUPE.mass }) }],
  tell: (h) => {
    const now = swung(carOfHands(h)), ref = swung(), more = now.moved / ref.moved - 1, r = now.by / ref.by;
    if (h.mass === start.mass && h.h === start.h && h.track === start.track && h.front === start.front) return `前轴的极限升，后轴的降。车尾更容易先滑，平衡往甩尾走${points(ref.by)}。`;
    if (now.inner <= 0) return `到极限时内侧轮离了地，那根轴的载荷已经搬完。同样动两根杆，平衡动得是参考车的${times(r)}。`;
    const load = Math.abs(more) < ALIKE / 2 ? "每公斤要搬的载荷和参考车差不多" : `每公斤要搬的载荷比参考车${more > 0 ? "多" : "少"}约 ${share(Math.abs(more))}`;
    return Math.abs(r - 1) < ALIKE ? `${load}。同样动两根杆，平衡动得和参考车几乎一样多。` : `${load}。同样动两根杆，平衡动得是参考车的${times(r)}，车${r > 1 ? "更" : "没那么"}容易变脸。`;
  },
};

/** 重心到这里，前杆最管用 */
export const TOP = 0.6;
const taller: Trial<Hands> = {
  presets: [{ name: "轿跑 0.50 m", set: { cg: start.cg } }, { name: "低一点 0.46", set: { cg: 0.46 } }, { name: `最管用 ${TOP.toFixed(2)}`, set: { cg: TOP } }, { name: `最硬时离地 ${TALL.cgHeight}`, set: { cg: TALL.cgHeight } }, { name: "都离地 0.65", set: { cg: 0.65 } }],
  tell: ({ cg }) => {
    const by = reach(cg), was = reach(start.cg), soft = frontWheels(cg, 1), hard = frontWheels(cg, STEPS.f), left = `前轴的极限只降约 ${share(by, 1)}`;
    if (soft.inner <= 0) return `前杆最软时，内侧前轮就已经离地，没有载荷可搬了。前杆从头调到尾，${left}。`;
    if (hard.inner <= 0) return `前杆还没调到最硬，内侧前轮就离了地，后面几档白拧。前杆从头调到尾，${left}。`;
    if (cg === start.cg) return `前杆越硬，前轴搬得越多，内侧前轮越轻。前杆从头调到尾，前轴的极限降约 ${share(by, 1)}。`;
    return by > was ? `重心更高，要搬的载荷更多，内侧前轮还压着地。前杆更管用，能让前轴的极限降约 ${share(by, 1)}。` : `重心更低，要搬的载荷更少。前杆没那么管用，能让前轴的极限降约 ${share(by, 1)}。`;
  },
};
export const trials = { order, retry, stranger, taller };
