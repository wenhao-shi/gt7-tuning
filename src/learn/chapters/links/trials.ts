import type { Trial } from "../../chapter.ts";
import { share } from "../../kit/format.ts";
import { bare, EVEN, GOAL, handed, PIVOT, pivotCentre, pivotFor, REAR, splitOf, STOCK, TOGETHER } from "./model.ts";
import type { Hands } from "./start.ts";

const put = (mm: number): Partial<Hands> => ({ pivot: mm, hc: { f: STOCK.f, r: handed(mm) } });
/** 后轴要的高度，上摆臂的车身端该放在哪一档 */
export const RIGHT = Math.round(pivotFor(GOAL) / 5) * 5;
/** 车身端和球头一样高：两根摆臂平行 */
export const LEVEL = 500;
const pivot: Trial<Hands> = {
  presets: [{ name: "原始", set: put(PIVOT) }, { name: "后轴的 80 mm", set: put(RIGHT) }, { name: "两臂平行", set: put(LEVEL) }, { name: "反着斜", set: put(520) }],
  tell: ({ pivot }) => {
    const { push } = pivotCentre(pivot);
    if (pivot === PIVOT) return "上摆臂往车内低一点，O 落在车的另一侧外面，侧倾中心很低。摆臂只传走一小份，车身歪多少还是看弹簧和杆。";
    if (Math.abs(push) < 1e-9) return "两根摆臂平行，O 在无穷远，侧倾中心落到地面上。摆臂一点载荷都不传，车身歪得更多。";
    if (push < 0) return "上摆臂反着斜，O 跑到车轮外侧，侧倾中心掉到地面以下。摆臂倒过来帮着掀车，车身歪得更厉害。";
    return pivot < PIVOT ? "上摆臂更斜，O 靠近车轮，侧倾中心升高。摆臂多传走一份载荷，车身歪得更少。" : "上摆臂更平，O 跑得更远，侧倾中心降低。摆臂少传走一份载荷，车身歪得更多。";
  },
};

/** 前轴分走的差这么多以内，就是几乎没变 */
export const STILL = 0.004;
/** 两头一起抬，前轴少分的又在这么多以内：往哪边偏，三种弯不一样 */
export const MIXED = 0.02;
/** 抬降不超过这么多 m，三种弯的平衡才都几乎不动 */
export const NEAR = 0.1;
/** 离“摆臂不传”这么近，就是两头抵消了 */
export const CANCEL = 0.0015;
const height: Trial<Hands> = {
  presets: [{ name: "原始", set: { hc: STOCK } }, { name: "只抬前", set: { hc: EVEN } }, { name: "只抬后", set: { hc: REAR } }, { name: "一起抬，平衡不动", set: { hc: TOGETHER } }, { name: "都在地面", set: { hc: { f: 0, r: 0 } } }],
  tell: ({ hc }) => {
    const now = splitOf(hc), was = splitOf(), f = Math.sign(hc.f - STOCK.f), r = Math.sign(hc.r - STOCK.r), by = now.share - was.share, lean = now.roll / was.roll - 1;
    if (!f && !r) return `前轴有 ${share(now.arms.f / now.moved.f)} 的载荷转移顺着摆臂走，后轴有 ${share(now.arms.r / now.moved.r)}，弹簧和杆都管不着。后轴走得多，所以比摆臂不传时往甩尾那边偏。`;
    const more = ["少", "", "多"] as const, below = [hc.f < 0 && "前轴", hc.r < 0 && "后轴"].filter(Boolean).join("和");
    const did = below ? `${below}的侧倾中心在地面以下，摆臂倒过来帮着掀车` : !hc.f && !hc.r ? "摆臂一点都不传，除了车轮自己那一小份，全靠弹簧和杆" : f === r ? `两头的摆臂都${more[f + 1]}传走一份，弹簧和杆${f > 0 ? "少" : "多"}扛一份` : f && r ? `前轴的摆臂${more[f + 1]}传一份，后轴的${more[r + 1]}传一份` : `${f ? "前" : "后"}轴的摆臂${more[(f || r) + 1]}传走一份，这根轴的弹簧和杆${(f || r) > 0 ? "少" : "多"}扛一份`;
    const side = by > 0 ? "推头" : "甩尾";
    if (f > 0 && f === r && by > -MIXED && by < STILL && !(Math.abs(by) < STILL && Math.abs(hc.f - STOCK.f) <= NEAR)) return `${did}。车身${lean < 0 ? "少" : "多"}歪 ${share(Math.abs(lean))}，前轴分走的只变了一点，平衡往哪边偏，要看弯有多快。`;
    if (Math.abs(by) < STILL) return `${did}。车身${Math.abs(lean) < 0.01 ? "歪得几乎一样" : `${lean < 0 ? "少" : "多"}歪 ${share(Math.abs(lean))}`}，平衡几乎不动。`;
    if (hc.f > 0 && hc.r > 0 && Math.abs(now.share - bare()) < CANCEL) return `${did}。两头正好抵消，分法和摆臂不传时一样，平衡比原来往${side}走。`;
    return `${did}。前轴比原来${by > 0 ? "多" : "少"}分载荷，平衡往${side}那边走。`;
  },
};
export const trials = { pivot, height };
