import type { Trial } from "../../chapter.ts";
import { num, share } from "../../kit/format.ts";
import type { CauseId } from "../../model/gap.ts";
import { REF } from "../../model/reference.ts";
import { sameBars, simple, STEPS, STOCK, SWING, type Bars } from "../arb/index.ts";
import { behind, COUPE, frontWheels, full, HARD, level, reach, swung, TALL } from "./model.ts";
import { start, type Hands } from "./start.ts";

/** 平衡动得比这还少，就算没动 */
export const STILL = 0.0025;
const points = (x: number) => `约 ${Math.abs(x * 100).toFixed(1)} 个点`;
/** 句子里的力只说到百位 */
const about = (x: number) => (Math.abs(x) < 95 ? "不到 100 N" : `约 ${num(Math.round(Math.abs(x) / 100) * 100)} N`);

const order: Trial<Hands> = {
  presets: (
    [["什么都不先开", []], ["只有推车", ["push"]], ["推车和轮胎", ["squash", "push"]], ["推车和摆臂", ["links", "push"]], ["原来的次序", ["links", "squash", "lean", "camber", "push", "slant"]]] as [string, CauseId[]][]
  ).map(([name, on]) => ({ name, set: { on } })),
  tell: ({ on }) => {
    const { step, path, weight, Pd } = behind(on);
    if (!on.includes("push")) return `没有人推车，只剩初始扭矩：内侧后轮被往前拧，外侧被往后拖。车头被往弯外拧，往推头走${points(step)}。`;
    if (Math.abs(step) < STILL) return "两个后轮推得差不多一样多，车头几乎不被拧。差速器这一步几乎不动平衡。";
    if (step > 0) return `${path + weight > 0 ? "路不一样长的那份更大，" : ""}内侧后轮多推${about(Pd)}。车头被往弯外拧，往推头走${points(step)}。`;
    return `内侧后轮压得轻，外侧多推${about(Pd)}。车头被往弯里拧，往甩尾走${points(step)}。`;
  },
};

const TENTH = "零一二三四五六七八九";
/** 完整计算的变化，是小模型说的几成 */
export const ratio = (b: Bars) => (full(b).balance - full(STOCK).balance) / (simple(b).balance - simple(STOCK).balance);
/** 小模型说的变化不到这么多，就不比几成 */
export const TINY = 0.003;
export const BEST: Bars = { f: STEPS.f, r: 3 };
const retry: Trial<Hands> = {
  presets: [{ name: "原始", set: { bars: STOCK } }, { name: "极限最高", set: { bars: BEST } }, { name: "另一对也调平", set: { bars: { f: 5, r: 1 } } }, { name: "前最软，后最硬", set: { bars: SWING } }, { name: "前最硬，后最软", set: { bars: HARD } }],
  tell: ({ bars }) => {
    const { balance } = full(bars), by = balance - full(STOCK).balance, says = simple(bars).balance - simple(STOCK).balance, r = ratio(bars);
    if (sameBars(bars, STOCK)) return "完整计算说后轴先用满，车尾先滑。小模型说的正相反，是车头先滑。";
    const model = Math.abs(says) < TINY ? "两个模型都说几乎没动" : r > 0.95 ? "两个模型说的变化几乎一样大" : `小模型说的变化，完整计算里只有约${TENTH[Math.round(r * 10)]}成`;
    if (level(bars)) return `${model}。两根轴几乎同时用满，两头差不多一起滑。`;
    if (balance > 0) return `${model}。前轴抢先一点用满，车头先滑。`;
    return `${model}。还是车尾先滑，${Math.abs(by) < TINY ? "和原来差不多" : by > 0 ? "比原来轻一些" : "比原来更重"}。`;
  },
};

export const carOfHands = ({ mass, h, track, front }: Pick<Hands, "mass" | "h" | "track" | "front">) => ({ ...REF, mass, cgHeight: h, track, frontWeight: front });
const put = ({ mass, cgHeight: h, track, frontWeight: front }: typeof REF): Partial<Hands> => ({ mass, h, track, front });
/** 差不到这么多倍，就算一样 */
export const ALIKE = 0.06;
const times = (x: number) => `约 ${x.toFixed(1)} 倍`;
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

const taller: Trial<Hands> = {
  presets: [{ name: "轿跑 0.50 m", set: { cg: start.cg } }, { name: "最管用 0.56", set: { cg: 0.56 } }, { name: "刚离地 0.58", set: { cg: 0.58 } }, { name: `几乎不灵 ${TALL.cgHeight}`, set: { cg: TALL.cgHeight } }, { name: "都离地 0.65", set: { cg: 0.65 } }],
  tell: ({ cg }) => {
    const by = reach(cg), was = reach(start.cg), soft = frontWheels(cg, 1), hard = frontWheels(cg, STEPS.f), left = `平衡只动${points(by)}`;
    if (soft.inner <= 0) return `前杆最软时，内侧前轮就已经离地，没有载荷可搬了。前杆从头调到尾，${left}。`;
    if (hard.inner <= 0) return `前杆还没调到最硬，内侧前轮就离了地，后面几档白拧。前杆从头调到尾，${left}。`;
    if (cg === start.cg) return `前杆越硬，前轴搬得越多，内侧前轮越轻。前杆从头调到尾，车往推头走${points(by)}。`;
    return by > was ? `重心更高，要搬的载荷更多，内侧前轮还压着地。前杆更管用，能让车往推头走${points(by)}。` : `重心更低，要搬的载荷更少。前杆没那么管用，能让车往推头走${points(by)}。`;
  },
};
export const trials = { order, retry, stranger, taller };
