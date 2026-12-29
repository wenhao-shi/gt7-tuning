import { GT3 } from "../../../library/index.ts";
import { atLimit, at } from "../../model/gap.ts";
import { degree, num, once, pct, share } from "../../kit/format.ts";
import { G, REF } from "../../model/reference.ts";
import { STEPS } from "../arb/index.ts";
import { rollStiffness, shareOf as withoutArms } from "../spring/index.ts";
import { bare, centreAt, drawnHeight, EVEN, evenFront, full, GOAL, HUB, jackOf, ownOf, partOf, pivotCentre, pivotFor, pushRolled, shareOf, simple, splitOf, squeeze, STOCK, tiltAt, type Heights } from "./model.ts";

const mm = (x: number, digits = 0) => num(x * 1000, digits, "mm"), O = centreAt(), deg = (rad: number, digits = 2) => `${degree(rad).toFixed(digits)}°`, both = (h: number): Heights => ({ f: h, r: h });
const ZERO = both(0), HIGH = both(0.2), TOP = both(REF.cgHeight), kept = (a: "f" | "r") => { const { both, real } = rollStiffness(a); return real / both; };
const jack = once(() => { const n = simple().limit; return { f: jackOf("f", n), r: jackOf("r", n) }; });
/** 两根杆调到两头，λ 能挪动多少 */
const swing = (hc: Heights) => num(Math.abs(splitOf(hc, { "arb.f": STEPS.f, "arb.r": 1 }).share - splitOf(hc, { "arb.f": 1, "arb.r": STEPS.r }).share), 3);
/** 开到极限时，后轴的摆臂把车身抬高多少；车轮抬 30 mm，后面的接地点往外蹭多少 */
const rise = (hc: Heights) => mm(jackOf("r", simple(hc).limit, hc).rise), scrub = (hc: Heights) => mm(((2 * hc.r) / REF.track) * 0.03, 0);
const roll = (hc: Heights) => deg(splitOf(hc).roll), real = (hc: Heights, R: number) => pct(full(hc, {}, R).balance);
/** 车身歪 1° 时，左右两侧的 η 不再一样；按各自的侧向力平均，相当于侧倾中心有多高 */
const leaning = () => { const { outer, inner } = jackOf("f", simple().limit), a = pushRolled(Math.PI / 180, "out"), b = pushRolled(Math.PI / 180, "in"); return ((outer * a + inner * b) / (outer + inner)) * (REF.track / 2); };

export const numbers = {
  // 几何
  xO: () => num(1 / O.tilt, 2, "m"), yO: () => num(O.push / O.tilt, 2, "m"), eta: () => num(O.push, 3), out10: () => mm(O.push * 0.01, 1), drawn: () => mm(drawnHeight()),
  // 外侧前轮
  outF: () => num(jack().f.outer, 0, "N"), by: () => num(jack().f.push * jack().f.outer, 0, "N"), outN: () => num(jack().f.load, 0, "N"), wheelKg: () => num(GT3.body.value.unsprung, 0, "kg"), wheelN: () => num(GT3.body.value.unsprung * G, 0, "N"),
  flung: () => num((ownOf(STOCK.f) / REF.track) * simple().limit, 0, "N"),
  rcF: () => mm(STOCK.f), rcR: () => mm(STOCK.r),
  // 第一个实验
  pivot: () => num(pivotFor(GOAL), 0, "mm"), goalO: () => num(1 / pivotCentre(Math.round(pivotFor(GOAL))).tilt, 2, "m"), tiltWas: () => deg(O.tilt * 0.01), tiltNow: () => deg(pivotCentre(Math.round(pivotFor(GOAL))).tilt * 0.01),
  // 整车
  keptF: () => share(kept("f")), keptR: () => share(kept("r")), Qf: () => num(partOf("f").Q, 3), Qr: () => num(partOf("r").Q, 3), hub: () => num(HUB, 2, "m"), MuF: () => num(ownOf(STOCK.f), 0), MuR: () => num(ownOf(STOCK.r), 0), ownPart: () => share((ownOf(STOCK.f) + ownOf(STOCK.r)) / (REF.mass * G * REF.cgHeight)), lamOwn: () => num(bare(), 3), lamP: () => num(withoutArms(), 3), lam: () => num(shareOf(), 3), roll: () => roll(STOCK), B: () => pct(simple().balance), weightF: () => num(REF.frontWeight, 2),
  offBy: () => num(Math.abs(splitOf({ f: STOCK.f, r: STOCK.r - 0.02 }).share - shareOf()), 2),
  // 第二个实验
  even: () => num(evenFront() * 1000, 0, "mm"),
  z20: () => real(ZERO, 20), z55: () => real(ZERO, 55), z130: () => real(ZERO, 130), s20: () => real(STOCK, 20), s55: () => real(STOCK, 55), s130: () => real(STOCK, 130), e20: () => real(EVEN, 20), e55: () => real(EVEN, 55), e130: () => real(EVEN, 130),
  // 抬高的代价
  roll0: () => roll(ZERO), rollHigh: () => roll(HIGH), rollTop: () => roll(TOP), rollLow: () => roll(both(-0.05)), swing0: () => swing(ZERO), swingNow: () => swing(STOCK), swingHigh: () => swing(HIGH), swingTop: () => swing(TOP),
  rise0: () => rise(ZERO), riseNow: () => rise(STOCK), riseHigh: () => rise(HIGH), riseTop: () => rise(TOP), scrub0: () => scrub(ZERO), scrubNow: () => scrub(STOCK), scrubHigh: () => scrub(HIGH), scrubTop: () => scrub(TOP),
  high: () => mm(0.2), top: () => mm(REF.cgHeight), upR: () => num(jack().r.up, 0, "N"), leaning: () => mm(leaning()),
  // 设计
  low20: () => mm(drawnHeight(-0.02)), up20: () => mm(drawnHeight(0.02)), tiltLow: () => deg(tiltAt(-0.02) * 0.01), tiltUp: () => deg(tiltAt(0.02) * 0.01), perMm: () => num((drawnHeight(0.001) - drawnHeight(-0.001)) / 0.002, 1),
  force: () => num(squeeze().force / 1000, 0, "kN"), short: () => mm(squeeze().short, 1), travel: () => mm(atLimit(at()).travel[1]),
};
