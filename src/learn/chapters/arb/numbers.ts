import { GT3 } from "../../../library/index.ts";
import { arbState } from "../../../parts/index.ts";
import { num, once, pct, share } from "../../kit/format.ts";
import { at, atLimit, engine } from "../../model/gap.ts";
import { BAR_ARM, REF, WHEEL_RATE } from "../../model/reference.ts";
import { barK, barRate, shareOf, simple, springK, STEPS, STOCK, SWING, type Bars } from "./model.ts";

const front = GT3.arb.f.value, inner = front.od - 2 * front.wall, squared = (BAR_ARM / (REF.track / 2)) ** 2, bars = barK("f", STOCK.f) + barK("r", STOCK.r);
/** 和前杆的管子一样硬的实心杆有多粗 */
const solid = (front.od ** 4 - inner ** 4) ** 0.25;
/** 换成这样的外径和内径，管子比原来硬几成 */
export const thick = (od: number, id: number) => (od ** 4 - id ** 4) / (front.od ** 4 - inner ** 4) - 1;
/** 只算管子、只算平放的胳膊时，前杆的杆端刚度 */
const part = (which: "tube" | "blade") => { const x = arbState(front, 1, 1e-3); return x.force / (1e-3 * (which === "tube" ? x.tubeShare : 1 - x.tubeShare)); };
/** 两套弹簧和两根杆加起来的侧倾刚度 */
const whole = (b: Bars) => springK("f") + springK("r") + barK("f", b.f) + barK("r", b.r);
const limit = once(() => atLimit(at()));
/** 开到极限时，前防倾杆端头走了多远 m */
const barTravel = () => (BAR_ARM * (limit().travel[1] - limit().travel[0])) / REF.track;
const stiff = (x: number) => num(x / 1000, 0, "N/mm"), roll = (x: number) => num(x / 1000, 0);

/** 实验室的完整计算：原始设定，这么急的弯，弯中的平衡 */
const lab = (radius: number) => pct(engine(at({}, REF, radius)).balance);

export const numbers = {
  kwF: () => stiff(WHEEL_RATE.f), kwR: () => stiff(WHEEL_RATE.r), KsF: () => roll(springK("f")), KsR: () => roll(springK("r")),
  springOnly: () => num(springK("f") / (springK("f") + springK("r")), 3),
  fourth: () => share(thick(1.1 * front.od, 1.1 * inner)), sameWall: () => share(thick(1.1 * front.od, 1.1 * front.od - 2 * front.wall)), upright: () => num((front.width / front.thick) ** 2, 1), tubeOnly: () => stiff(part("tube")), bladeFlat: () => stiff(part("blade")),
  soft: () => stiff(barRate("f", 1)), hard: () => stiff(barRate("f", STEPS.f)), times: () => num(barRate("f", STEPS.f) / barRate("f", 1), 2),
  solid: () => num(solid * 1000, 1, "mm"), heavier: () => num(solid ** 2 / (front.od ** 2 - inner ** 2), 1),
  shear: () => num(arbState(front, STOCK.f, barTravel()).shear / 1e6, 0, "MPa"), e: () => num(BAR_ARM, 2, "m"), half: () => num(REF.track / 2, 2, "m"),
  endF: () => stiff(barRate("f", STOCK.f)), squared: () => num(squared, 2), atWheel: () => stiff(barRate("f", STOCK.f) * squared),
  KbF: () => roll(barK("f", STOCK.f)), KbR: () => roll(barK("r", STOCK.r)), lam: () => num(shareOf(STOCK), 3),
  lamMin: () => num(shareOf(SWING), 3), lamMax: () => num(shareOf({ f: STEPS.f, r: 1 }), 3), barPart: () => share(bars / (springK("f") + springK("r") + bars)),
  B: () => pct(simple(STOCK).balance),
  lab20: () => lab(20), lab55: () => lab(55), lab130: () => lab(130),
  lamSoft: () => num(shareOf({ f: 1, r: 1 }), 2), lamHard: () => num(shareOf(STEPS), 2), stiffer: () => share(whole(STEPS) / whole({ f: 1, r: 1 }) - 1),
};
