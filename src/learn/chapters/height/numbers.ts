import { balanceTable, DEG } from "../../../engine/index.ts";
import { CORNERS as TRACK } from "../../../library/index.ts";
import { num, pct, pts, share } from "../../kit/format.ts";
import { REF, WHEELBASE } from "../../model/reference.ts";
import { hertzOf, RATIO, TYRE_RATE, wheelRateOf } from "../spring/index.ts";
import { heightsOf, shareOf, splitOf, tiltAt } from "../links/index.ts";
import { nearness } from "../air/index.ts";
import { AT, atLimit, BEST, BOTH, carAt, carried, change, dive, FAST, FOUND, full, HALF_FLOOR, KEPT, lab, loss, gain, NOSE, part, perNewton, rated, RATE, RISE, running, setupOf, shareMoved, SLOW, STEP, STOCK, TAIL, TEN, tip, withRate, WITHIN, type Ride } from "./model.ts";
import type { Way } from "./swap.ts";

/** 不到万分之五的写成零，不留一个负号 */
const flat = (x: number) => (Math.abs(x) < 5e-4 ? 0 : x);
const mm = (x: number, d = 0) => num(x, d, "mm"), MID = 55, lim = (h: Ride, R: number) => pct(flat(change(h, R).limit)), one = (on: Way[], R: number) => pct(part(BOTH, on, R).limit), by = (on: Way[], R: number, h = BOTH) => pts(part(h, on, R).balance);
const lam = (h: Ride) => num(shareOf(setupOf(h), { ...REF, cgHeight: carAt(h).body.cgHeight }), 3);
/** 中速弯的极限时，每根轴的 ξ */
const xi = (a: "f" | "r") => { const n = full(STOCK, MID).limit; return loss(n * splitOf().moved[a], REF.mass * 9.81 * (a === "f" ? REF.frontWeight : 1 - REF.frontWeight), n); };
const cell = (h: Ride, phase: "entry" | "mid" | "exit") => pct(lab(h).table[2]!.cells[phase].balance), run = (v: number) => running(STOCK, v), rake = (v: number) => mm(run(v).H.r - run(v).H.f), kerb = (h: Ride) => num(lab(h).bump(0).jolt / 9.81, 1, "g");
const FAST_Z = atLimit(FAST), known = shareMoved(-STEP, -STEP);

export const numbers = {
  lowSlow: () => lim(BOTH, SLOW), lowMid: () => lim(BOTH, MID), lowFast: () => lim(BOTH, FAST),
  // 座圈
  i: () => num(RATIO.f, 3), turn: () => mm(STEP / RATIO.f), hzF: () => num(hertzOf("f"), 1, "Hz"),
  // 重心
  dh: () => share(STEP / 1000 / REF.cgHeight, 1), xiF: () => num(xi("f"), 2), xiR: () => num(xi("r"), 2), gainF: () => pct(gain(xi("f"), -STEP / 1000)), gainR: () => pct(gain(xi("r"), -STEP / 1000)),
  massSlow: () => one(["mass"], SLOW), massMid: () => one(["mass"], MID), massFast: () => one(["mass"], FAST),
  // 摆臂
  hc: () => mm((heightsOf().f - heightsOf(setupOf(BOTH)).f) * 1000), lam0: () => lam(STOCK), lamBoth: () => lam(BOTH), lamNose: () => lam(NOSE), lamTail: () => lam(TAIL),
  armsNose: () => by(["arms"], MID, NOSE), armsTail: () => by(["arms"], MID, TAIL), armsSlow: () => one(["arms"], SLOW), armsMid: () => one(["arms"], MID), armsFast: () => one(["arms"], FAST),
  // 沉下去
  softF: () => num(perNewton("f") * 1e6, 1, "mm"), softR: () => num(perNewton("r") * 1e6, 1, "mm"), rake0: () => rake(0), rake100: () => rake(100), rake200: () => rake(200), rake250: () => rake(250),
  f0: () => mm(STOCK.f), f100: () => mm(run(100).H.f), f200: () => mm(run(200).H.f), f250: () => mm(run(250).H.f), r0: () => mm(STOCK.r), r100: () => mm(run(100).H.r), r200: () => mm(run(200).H.r), r250: () => mm(run(250).H.r),
  bestF: () => mm(BEST.f), bestR: () => mm(BEST.r), Zf: () => num(run(AT).Z.f, 0, "N"), falls: () => mm(run(AT).Z.f * perNewton("f") * 1000), found: () => mm(FOUND),
  kwf: () => num(wheelRateOf("f") / 1000, 0, "N/mm"), kt: () => num(TYRE_RATE / 1000, 0, "N/mm"),
  // 总量和分配
  off10: () => share(1 - nearness((BEST.f + 10) / 1000, BEST.r / 1000), 1), ten: () => num(-RATE.f * 10 * 100, 0), fastV: () => num(FAST_Z.kmh, 0, "km/h"), allZ: () => num(FAST_Z.Z.f + FAST_Z.Z.r, 0, "N"),
  dEta: () => num(known * 100, 1), tipFast: () => pts(tip(known, FAST)), realFast: () => by(["split"], FAST), tipMid: () => pts(tip(known, MID)), realMid: () => by(["split"], MID), tipOff: () => num(WITHIN * 100, 1),
  amountSlow: () => one(["amount"], SLOW), amountMid: () => one(["amount"], MID), amountFast: () => one(["amount"], FAST), splitSlow: () => one(["split"], SLOW), splitMid: () => one(["split"], MID), splitFast: () => one(["split"], FAST),
  foundFast: () => lim({ f: FOUND, r: STOCK.r }, FAST),
  keptMoved: () => num(carried(KEPT) * 100, 1), noseMoved: () => num(carried(TEN) * 100, 1), sinkR: () => mm(STOCK.r - atLimit(FAST).H.r), sinkKept: () => mm(KEPT.r - atLimit(FAST, KEPT).H.r),
  // 推断的那个数
  both0: () => pct(rated(BOTH, 0, FAST).limit), both1: () => pct(rated(BOTH, 1, FAST).limit), bothMore: () => pct(rated(BOTH, 1.5, FAST).limit),
  tail0: () => pct(rated(TAIL, 0, FAST).limit), tail1: () => pct(rated(TAIL, 1, FAST).limit), tailMore: () => pct(rated(TAIL, 1.5, FAST).limit),
  eStill: () => pct(balanceTable(withRate(STOCK, 0), [TRACK[2]!])[0]!.cells.entry.balance),
  // 第二个实验
  goal: () => share(0.002, 1), keptR: () => mm(KEPT.r), keptFast: () => lim(KEPT, FAST), keptMid: () => lim(KEPT, MID), keptSlow: () => lim(KEPT, SLOW), stopFast: () => pct(part(KEPT, ["stop"], FAST).limit),
  noseSlow: () => lim(NOSE, SLOW), noseMid: () => lim(NOSE, MID), noseFast: () => lim(NOSE, FAST), tenFast: () => lim(TEN, FAST), riseFast: () => lim(RISE, FAST), tailSlow: () => lim(TAIL, SLOW), tailMid: () => lim(TAIL, MID), tailFast: () => lim(TAIL, FAST),
  e0: () => cell(STOCK, "entry"), m0: () => cell(STOCK, "mid"), x0: () => cell(STOCK, "exit"), eBoth: () => cell(BOTH, "entry"), mBoth: () => cell(BOTH, "mid"), xBoth: () => cell(BOTH, "exit"),
  eNose: () => cell(NOSE, "entry"), mNose: () => cell(NOSE, "mid"), xNose: () => cell(NOSE, "exit"), eTail: () => cell(TAIL, "entry"), mTail: () => cell(TAIL, "mid"), xTail: () => cell(TAIL, "exit"),
  xKept: () => cell(KEPT, "exit"),
  // 太低
  diveV: () => num(dive(STOCK).kmh, 0, "km/h"), dive: () => mm(dive(STOCK).height), diveLow: () => mm(dive(BOTH).height), hit: () => num(dive(BOTH).stop, 0, "N"),
  edge: () => mm(HALF_FLOOR * DEG * 1000), kerb: () => kerb(STOCK), kerbLow: () => kerb(BOTH),
  // 沉 10 毫米，车轮自己多倒多少
  sunk: () => `${num((0.01 * tiltAt()) / DEG, 1)}°`,
  level: () => num(((STOCK.r - STOCK.f) / 1000 / WHEELBASE) / DEG, 1),
};
