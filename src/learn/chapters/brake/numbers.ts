import { straightDrag } from "../../../engine/index.ts";
import { GT3 } from "../../../library/index.ts";
import { num, once, pct, pts, share } from "../../kit/format.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { atTyres, bestShare, carAt, crossing, discMass, DRAGGED, entry, entryOf, hardestLab, hardware, idealShare, moment, safeShare, shed, STOCK, TILT, warm, WET } from "./model.ts";
import { brakeUse, hardest } from "./straight.ts";
import { feather, reach, skid, stiffness } from "./spin.ts";
import { light, still } from "./entry.ts";
import { ends } from "./need.ts";

const beta = STOCK / 100, dry = once(() => bestShare()), wet = once(() => bestShare(WET)), g1 = (x: number) => num(x, 2, "g"), p1 = (x: number) => share(x, 1);
/** 摩擦系数随载荷下降以后，70% 和理想比例在哪里相交 */
const bent = () => { let lo = 0.5, hi = 2.5; for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2, u = brakeUse(beta, d); if (u.f > u.r) lo = d; else hi = d; } return lo; };
/** 完整计算里，这个车速（km/h）刹得最狠的比例 */
const labBest = (kmh: number) => { let best = [0, 0]; for (let f = 64; f <= 76; f += 0.5) { const { d } = hardestLab(carAt(f), kmh / 3.6); if (d > best[1]!) best = [f, d]; } return share(best[0]! / 100); };
const at200 = once(() => hardestLab(carAt(STOCK), 200 / 3.6).d);
/** 四个制动器（和发动机）在 200 km/h 时每秒吃掉多少 J */
export const stopping = () => (REF.mass * G * at200() - straightDrag(carAt(STOCK), (200 / 3.6) ** 2)) * (200 / 3.6);
const run = once(() => skid(0.6, Math.PI / 180, 120 / 3.6, 2)), when = (deg: number) => reach(run().path, deg);
/** 69.4% 时一上来就歪 3°，后轮多久以后也锁 */
const tipped = once(() => skid(0.694, Math.PI / 60, 120 / 3.6, 2).path.find((p) => p.stopped)!.t);
/** 刹车用掉 u 成时，歪一点推回来的力是不刹车时的几成 */
const keeps = (u: number) => share(stiffness(u) / stiffness(0));
/** 低速弯和高速弯的入弯差几个点 */
const apart = (e: number[]) => pts(e[0]! - e[2]!).slice(1);
const both = once(() => entryOf(light(still(carAt(STOCK)))));
const e = (front: number, corner: number) => () => pct(entry(front)[corner]!);

export const numbers = {
  half: () => p1(REF.frontWeight), tilt: () => num(TILT * 100, 1), move: () => num(REF.mass * G * TILT, 0, "N"),
  cEnd: () => g1(ends(beta).d), c60: () => g1(crossing(0.6)), c70: () => g1(crossing(beta)), c80: () => g1(crossing(0.8)), mu: () => `${TYRE.mu0}`,
  dryRough: () => p1(idealShare(TYRE.mu0)), dryBest: () => p1(dry().beta), dryD: () => g1(dry().d), bent: () => g1(bent()), stockRear: () => share(hardest(beta).use.r),
  overDry: () => num((idealShare(TYRE.mu0) - dry().beta) * 100, 1), overWet: () => num((idealShare(TYRE.mu0 * WET) - wet().beta) * 100, 1),
  wetMu: () => num(TYRE.mu0 * WET, 1), wetRough: () => p1(idealShare(TYRE.mu0 * WET)), wetBest: () => p1(wet().beta), wetRear: () => share(hardest(beta, WET).use.r), wetGain: () => share(wet().d / hardest(beta, WET).d - 1),
  dryWithWet: () => g1(hardest(wet().beta).d), labSlow: () => labBest(50), labFast: () => labBest(250), labD: () => g1(hardestLab(carAt(STOCK), 5).d), smallD: () => g1(hardest(beta).d),
  times: () => num(stiffness(0), 0), rear70: () => p1(feather(beta).use), left70: () => share(Math.sqrt(1 - feather(beta).use ** 2)), keep60: () => keeps(0.6), keep70: () => keeps(feather(beta).use), keepFull: () => keeps(1), keepLocked: () => share(1 / stiffness(0)), f60: () => num(feather(0.6).times, 0, "倍"), f80: () => num(feather(0.8).times, 1, "倍"), f70: () => num(feather(beta).times, 1, "倍"), tight: () => num(feather(0.694).times, 1, "倍"), tightRear: () => p1(feather(0.694).use), tipped: () => num(tipped(), 1, "秒"), both: () => `${((run().path.find((p) => p.stopped)!.psi * 180) / Math.PI).toFixed(0)}°`, t10: () => num(when(10), 1, "秒"), t45: () => num(when(45), 1, "秒"), t90: () => num(when(90), 1, "秒"), late: () => num(when(45) - when(10), 1, "秒"), inertia: () => num(GT3.body.value.yawInertia, 0, "kg·m²"),
  slow70: e(70, 0), mid70: e(70, 1), fast70: e(70, 2),
  safe: () => share(safeShare() / 100), safeSlow: () => pct(entry(safeShare())[0]!),
  dSlow: () => g1(moment(STOCK, 0).d), dMid: () => g1(moment(STOCK, 1).d), dFast: () => g1(moment(STOCK, 2).d), apart: () => apart(entry(STOCK)), noSpin: () => apart(entryOf(light(carAt(STOCK)))), noAir: () => apart(entryOf(still(carAt(STOCK)))), neither: () => pts(both()[0]! - both()[2]!),
  power: () => num(stopping() / 1e6, 1, "MW"), powerTimes: () => num(stopping() / GT3.engine.value.power, 0), disc: () => num(discMass, 0, "kg"), energy: () => num(shed(200, 80) / 1e6, 1, "MJ"), warm: () => num(Math.round(warm(200, 80) / 10) * 10, 0),
  drag: () => num(DRAGGED, 0, "N"), hard: () => share(hardware(beta, 1.4)), hardWet: () => share(atTyres(hardware(beta, 1.4), 0.85)), hardSoft: () => share(atTyres(hardware(beta, 1.4), 0.4)),
};
