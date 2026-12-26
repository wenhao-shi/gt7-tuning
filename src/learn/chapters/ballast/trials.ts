import type { Trial } from "../../chapter.ts";
import { brief } from "../../kit/format.ts";
import { REF } from "../../model/reference.ts";
import { extra, KG, moved, split, YAW } from "./lab.ts";
import { ARM } from "./model.ts";
import { EVEN, start, type Hands } from "./start.ts";

/** 差不到这么多 g，就是和不加时一样 */
export const LEVEL = 0.0005;
const low: Trial<Hands> = {
  presets: [{ name: "原始 重心的高度", set: { height: REF.cgHeight } }, { name: "分界 0.21 m", set: { height: EVEN } }, { name: "底板上 0.1 m", set: { height: 0.1 } }, { name: "车顶 1.2 m", set: { height: 1.2 } }],
  tell: ({ height }) => {
    const { uneven } = extra(height);
    if (height === start.height) return "重心没有动，可是车更重了，两份都多扣。前轴比不加配重时早用满，车头早一点滑。";
    if (height > start.height) return "放得更高，左右压得更不匀，又多扣一份。车头滑得更早。";
    if (Math.abs(uneven) < LEVEL) return "左右不匀的那一份，正好和不加时一样。只剩自己太重的那一份，车头还是比不加时早一点滑。";
    if (uneven < 0) return "左右比不加时还匀，赚回来一点；自己太重的那一份更大。合起来还是亏，车头仍比不加时早一点滑。";
    return "放低了一些，左右不匀的那一份多扣得少了。车头滑得比放在重心的高度晚，仍比不加时早。";
  },
};
/** 平衡变了不到这么多，就是几乎没变 */
export const STILL = 0.0015;
const move: Trial<Hands> = {
  presets: [{ name: "原始 正中", set: { position: 0 } }, { name: "最前 −50", set: { position: -50 } }, { name: "前 25", set: { position: -25 } }, { name: "最后 50", set: { position: 50 } }],
  tell: ({ position }) => {
    const { balance, kg } = moved(position), by = Math.round(Math.abs(kg));
    if (!position) return "放在正中，前后几乎按原来的比例分。哪一头先滑，几乎和不加时一样。";
    const [heavy, light] = position < 0 ? ["前", "后"] : ["后", "前"];
    if (Math.abs(balance) < STILL) return `${heavy}轴只多压 ${by} kg，两根轴的极限几乎没变。车的平衡也几乎没变。`;
    return `${heavy}轴多压 ${by} kg，要拉住的也多了，橡胶给的却跟不上，它更早用满；${light}轴轻了，更晚用满。${position < 0 ? "车往转向不足挪" : "车往转向过度挪"}。`;
  },
};
/** 横摆惯量多了不到这么多，车头几乎感觉不到 */
export const FAINT = 0.01;
const turn: Trial<Hands> = {
  presets: [{ name: "原始 都在重心下面", set: { apart: 0 } }, { name: "各离 0.7 m", set: { apart: 0.7 } }, { name: "靠近前后轴，各 1.35 m", set: { apart: 1.35 } }, { name: "多一成 1.55 m", set: { apart: 1.55 } }],
  tell: ({ apart }) => {
    const more = split(apart) / YAW - 1;
    if (!apart) return "两块都在重心下面，离转轴没有距离。车头转起来和不加时一样难。";
    if (more < FAINT) return `重心没有动，横摆惯量只多 ${brief(more)}。车头几乎感觉不到。`;
    return `重心没有动，横摆惯量多了 ${brief(more)}${apart > ARM.f ? "，可是前面那块已经到了前轴前面" : ""}。入弯多推头一点，出弯多甩尾一点，弯中不变。`;
  },
};
export const trials = { low, move, turn };
export { KG };
