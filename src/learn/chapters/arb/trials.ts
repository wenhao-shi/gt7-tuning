import type { Trial } from "../../chapter.ts";
import { share } from "../../kit/format.ts";
import { give } from "./bench.ts";
import { drift, lean, shareOf, STEPS, STOCK } from "./model.ts";
import type { Hands } from "./start.ts";

const TURN = ["调软", "", "调硬"] as const, FEEL = ["变软", "", "变硬"] as const;
/** 每句话最后都落到整章要问的事：哪一头先滑 */
const ENDS = { still: "平衡几乎不动，还是车头先滑。", more: "车头更早滑，转向不足更重。", less: "车头晚一点滑，但还是它先滑。" };

const bench: Trial<Hands> = {
  presets: [{ name: `原始 D${STOCK.f}`, set: { step: STOCK.f } }, { name: "最软 D1", set: { step: 1 } }, { name: `最硬 D${STEPS.f}`, set: { step: STEPS.f } }],
  tell: ({ step }) => {
    if (step === STOCK.f) return "原始档位，胳膊斜着：管子拧过去一份，胳膊又弯过去一份，两份差不多大。";
    if (step < STOCK.f) return "端头同样推 1 kN：胳膊更平，弯得更多；管子拧得和原来一样多。整根杆变软，软在胳膊上。";
    const { tube, blade } = give(step);
    return blade < 0.2 * tube ? "端头同样推 1 kN：胳膊立直，几乎不弯了；管子拧得和原来一样多。剩下的软几乎都在管子上，杆再硬也硬不过它。" : "端头同样推 1 kN：胳膊立起来，弯得少了；管子拧得和原来一样多。整根杆变硬，硬在胳膊上。";
  },
};

const share_: Trial<Hands> = {
  presets: [
    { name: "原始", set: { bars: STOCK } }, { name: "前杆最硬", set: { bars: { ...STOCK, f: STEPS.f } } }, { name: "后杆最硬", set: { bars: { ...STOCK, r: STEPS.r } } },
    { name: "都最软", set: { bars: { f: 1, r: 1 } } }, { name: "都最硬", set: { bars: STEPS } },
  ],
  tell: ({ bars }) => {
    const now = drift(bars), f = Math.sign(bars.f - STOCK.f), r = Math.sign(bars.r - STOCK.r), by = shareOf(bars) - shareOf(STOCK), end = by > 0 ? "前" : "后", points = `${Math.abs(by * 100).toFixed(1)} 个百分点`;
    if (now === "same") return `前轴比后轴硬，大半是弹簧给的，所以载荷转移它搬 ${share(shareOf(bars))}。超过了平衡点，车头先滑。`;
    if (f === r) return `两头一起${FEEL[f + 1]}，车身${f > 0 ? "少" : "多"}歪 ${share(Math.abs(lean(bars) - 1))}；${now === "still" ? "谁比谁硬几乎没变" : `${end}轴硬得更多，多搬 ${points}`}。${ENDS[now]}`;
    const did = [f && `前杆${TURN[f + 1]}`, r && `后杆${TURN[r + 1]}`].filter(Boolean).join("、");
    return `${did}，${end}轴就多搬 ${points}；大头是弹簧，只挪得了这么点。${ENDS[now]}`;
  },
};
export const trials = { bench, share: share_ };
