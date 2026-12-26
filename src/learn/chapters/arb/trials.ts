import type { Trial } from "../../chapter.ts";
import { share } from "../../kit/format.ts";
import { give } from "./bench.ts";
import { lean, shareOf, STEPS, STOCK } from "./model.ts";
import type { Hands } from "./start.ts";

const TURN = ["调软", "", "调硬"] as const, FEEL = ["变软", "", "变硬"] as const;
/** 前轴分走的比例动了不到两个百分点，就当没有动 */
const STILL = 0.02;

const bench: Trial<Hands> = {
  presets: [{ name: `原始 D${STOCK.f}`, set: { step: STOCK.f } }, { name: "最软 D1", set: { step: 1 } }, { name: `最硬 D${STEPS.f}`, set: { step: STEPS.f } }],
  tell: ({ step }) => {
    if (step === STOCK.f) return "原始档位，胳膊斜着：管子拧过去一份，胳膊又弯过去一份，两份差不多大。";
    if (step < STOCK.f) return "胳膊更平，弯得更多；管子拧得和原来一样多。整根杆变软，软在胳膊上。";
    const { tube, blade } = give(step);
    return blade < 0.2 * tube ? "胳膊立直，几乎不弯了；管子拧得和原来一样多。剩下的软几乎都在管子上，杆再硬也硬不过它。" : "胳膊立起来，弯得少了；管子拧得和原来一样多。整根杆变硬，硬在胳膊上。";
  },
};

const share_: Trial<Hands> = {
  presets: [
    { name: "原始", set: { bars: STOCK } }, { name: "前杆最硬", set: { bars: { ...STOCK, f: STEPS.f } } }, { name: "后杆最硬", set: { bars: { ...STOCK, r: STEPS.r } } },
    { name: "都最软", set: { bars: { f: 1, r: 1 } } }, { name: "都最硬", set: { bars: STEPS } },
  ],
  tell: ({ bars }) => {
    const f = Math.sign(bars.f - STOCK.f), r = Math.sign(bars.r - STOCK.r), by = shareOf(bars) - shareOf(STOCK), points = `${Math.abs(by * 100).toFixed(1)} 个百分点`;
    if (!f && !r) return `前轴比后轴硬，所以搬得多：载荷转移的 ${share(shareOf(bars))} 归它。这份硬大半是弹簧给的，不是防倾杆。`;
    if (f && f === r) {
      const body = `车身${f > 0 ? "少" : "多"}歪 ${share(Math.abs(lean(bars) - 1))}`;
      return Math.abs(by) < STILL ? `两头一起${FEEL[f + 1]}，${body}；可是谁比谁硬几乎没变，载荷的分法也就几乎没动。` : `两头一起${FEEL[f + 1]}，${body}；${by > 0 ? "前" : "后"}轴硬得更多，所以多搬 ${points}。`;
    }
    const did = [f && `前杆${TURN[f + 1]}`, r && `后杆${TURN[r + 1]}`].filter(Boolean).join("、");
    return `${did}，${by > 0 ? "前" : "后"}轴相对更硬，就多搬 ${points}。只挪了这么点，因为抵抗侧倾的大头是弹簧。`;
  },
};
export const trials = { bench, share: share_ };
