import type { Setup } from "../../../library/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { G } from "../../../engine/index.ts";
import { degree, num, once, pct, pts, radian, share } from "../../kit/format.ts";
import { balance, limits } from "../../model/car.ts";
import { at, engine } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { RADIUS, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import arb from "../arb/index.ts";
import { both, shortcut } from "./bristle.ts";
import { wheels } from "./drive.ts";
import { atExit, atSteady, eased, exitMoment, medium, rearNow, why } from "./exit.ts";
import { INNER, INNER_MOST, TENTH } from "./inner.ts";
import { airDrag, dragArea, sideLeft, term, termFor } from "./model.ts";
import { coastEnds, coasting, ends, lift, moment, PER_G, spare, stairs, tug } from "./tilt.ts";

/** 三个弯的半径 m：慢弯、中速弯、快弯 */
export const BENDS = [["慢弯", 20], ["中速弯", RADIUS], ["快弯", 130]] as const;
/** 整车的极限，前轴先用满；横向先让出一点，就是它的九成五 */
export const top = once(() => ends().f);
export const EASED = () => 0.95 * top();
/** 横向让到极限的几成时，最多能换来几个 g 的加速：两根轴都不能用满 */
export const gains = (part: number) => Math.min(spare(part * top()), spare(part * top(), "front"));
/** 加速到几个 g，先用满的从前轴换成后轴 */
export const cross = once(() => { let lo = 0, hi = 0.6; for (let i = 0; i < 14; i++) { const a = (lo + hi) / 2, e = ends({ ahead: a }); if (e.f < e.r) lo = a; else hi = a; } return lo; });
/** 横向几个 g 时，每个后轮正好推 TENTH */
const nTenth = once(() => { let lo = 1, hi = 1.35; for (let i = 0; i < 40; i++) { const n = (lo + hi) / 2; if (wheels(n).P < 2 * TENTH) lo = n; else hi = n; } return lo; });

/** 小模型：到防倾杆为止，再换上轮子斜着的两步。换轮胎、换驱动轮时用 */
export const small = (t = term, where = at()) => limits(grow([arb.model, t], where));
export const before = (where = at()) => limits(grow([arb.model], where)), /** 只算了第一步，后轮还要推车 */ pushed = () => ends({ slant: false });
/** 第一步里后轴正好用满时，要推的三份；内外两个后轮各能出多少、各亏多少 */
export const full = once(() => {
  const n = pushed().r, { f, r, N, push: P } = moment(n, "r", { slant: false }), most = { ri: grip(TYRE, N.ri), ro: grip(TYRE, N.ro) }, each = P / 2, lost = (g: number) => g - sideLeft(g, each);
  return { air: airDrag(dragArea(at()), n * G * RADIUS), front: f.need * Math.sin(f.slip), rear: r.need * Math.sin(r.slip), n, slip: r.slip, P, each, most, inner: lost(most.ri), outer: lost(most.ro) };
});
const mu = (mu0: number) => at({}, { ...REF, tyre: { ...TYRE, mu0 } });
/** 圆里面，捷径和刷毛最多差几成。推力到 fx 为止 */
export const apart = (fx: number) => { let d = 0; for (let x = 0; x <= fx + 1e-9; x += fx / 12) for (let a = 0.2; a <= 9; a += 0.2) d = Math.max(d, Math.abs(both(radian(a), x).y - shortcut(radian(a), x))); return d; };
/** 二次方程里，左右压得不均让后轴亏了多少（第一页的 2bΔ²） */
export const unevenLoss = () => { const { n } = full(), m = grow([arb.model], at()), W = m.weight("r", n); return 2 * grip(TYRE, W / 2) - full().most.ri - full().most.ro; };
const best = { "spring.f": 380, "spring.r": 160, "arb.f": 6, "arb.r": 1 }, lock = { "diff.accel": 5 }, wing = { "aero.r": 140 };
/** 全部滑动的角度是 deg 度时，两步各让平衡变多少 */
export const byAngle = (deg: number) => { const { from, push, all } = stairs({ full: radian(deg) }); return { push: push - from, slant: all - push }; };
/** 换成更软、更抓地的轮胎 */
export const softer = once(() => small(term, mu(1.6)));
/** 换成前轮推 */
export const pulled = once(() => small(termFor(TYRE.full, "f")));
/** 出弯那几种设定，中速弯三段各是多少 */
export const stages = once(() => ({ stock: medium(), best: medium(best), lock: medium(lock), wing: medium(wing) }));
/** 换几个滑块以后，中速弯三段各是多少 */
const part = (setup: Partial<Setup>, when: "entry" | "mid" | "exit") => pct(medium(setup)[when]);
/** 实验室里三个弯的弯中 */
const mids = once(() => solve(DEFAULT_SETUP).table.map((r) => r.cells.mid.balance));
/** 前轴正好用满，整车就到了极限的那一刻：四个轮子什么样 */
export const atTop = (radius = RADIUS) => { const n = ends({ radius }).f; return { n, ...moment(n, "f", { radius }) }; };
const deg = (rad: number) => num(degree(rad), 1, "°").replace(" ", "");
/** 后轴正好用满的那一刻 */
const late = () => { const n = ends().r; return { n, ...moment(n, "r") }; };

export const numbers = {
  coast: () => num(-coasting(top()), 2, "g"), inner: () => num(INNER, 0, "N"), innerMost: () => num(INNER_MOST, 0, "N"), half: () => share(Math.sqrt(0.75)),
  tenth: () => num(TENTH, 0, "N"), tenthShare: () => share(TENTH / INNER_MOST), apart: () => share(apart(full().each / full().most.ri)), apart80: () => share(apart(0.8)),
  area: () => num(dragArea(at()), 2, "m²"), p10: () => num(wheels(1).P, 0, "N"), p13: () => num(wheels(1.3).P, 0, "N"), times: () => num(wheels(1.3).P / wheels(1).P, 1),
  nTenth: () => num(nTenth(), 3), best: () => deg(full().slip),
  nr0: () => num(before().r, 3), nr1: () => num(pushed().r, 3), nf: () => num(pushed().f, 3), P: () => num(full().P, 0, "N"), frontPart: () => share(full().front / full().P), each: () => num(full().each, 0, "N"),
  lostIn: () => num(full().inner, 0, "N"), lostOut: () => num(full().outer, 0, "N"), lost: () => num(full().inner + full().outer, 0, "N"), uneven: () => num(unevenLoss(), 0, "N"),
  B1: () => pct(balance(pushed())), real1: () => pct(engine(at(), ["push"]).balance),
  /* 车头和车轮斜着 */
  be: () => deg(atTop().nose), de: () => deg(atTop().steer), alf: () => deg(atTop().f.slip), alr: () => deg(atTop().r.slip), back: () => deg((WHEELBASE * REF.frontWeight) / RADIUS), round: () => deg(WHEELBASE / RADIUS),
  be20: () => deg(atTop(20).nose), de20: () => deg(atTop(20).steer), be130: () => deg(atTop(130).nose), de130: () => deg(atTop(130).steer),
  more: () => num(atTop().f.wheels.out - atTop().f.wheels.in, 0, "N"), tug: () => num(tug(atTop()).back, 0, "N"), Fe: () => num(tug(atTop()).more, 0, "N"), FeShare: () => share(tug(atTop()).more / (REF.mass * G * REF.frontWeight * atTop().n), 1),
  ahead: () => num(lift(atTop().n, atTop()).g, 2, "g"), perG: () => num(PER_G, 0, "N"), lift: () => num(lift(atTop().n, atTop()).moved, 0, "N"), liftShare: () => share(lift(atTop().n, atTop()).moved / (REF.mass * G * REF.frontWeight), 1),
  beLate: () => deg(late().nose), liftLate: () => num(lift(late().n, late()).moved, 0, "N"),
  nf2: () => num(ends().f, 3), nr2: () => num(ends().r, 3), B2: () => pct(balance(ends())), mid20: () => pct(mids()[0]!), mid130: () => pct(mids()[2]!),
  P5: () => num(moment(ends({ slant: false, full: radian(5) }).r, "r", { slant: false, full: radian(5) }).push, 0, "N"), by5: () => pts(byAngle(5).push), by9: () => pts(byAngle(9).push), slant5: () => pts(byAngle(5).slant), slant9: () => pts(byAngle(9).slant),
  fwd: () => pct(balance(pulled())), softB: () => pts(balance(softer()) - balance(ends())),
  cross: () => num(cross(), 1, "g"), gain: () => num(gains(0.95), 2, "g"), naive: () => num(top() - EASED(), 2, "g"), gain2: () => num(gains(0.9) - gains(0.95), 2, "g"), gain3: () => num(gains(0.85) - gains(0.9), 2, "g"),
  coastB: () => pct(balance(coastEnds())), easedTo: () => share(eased(0).medium), easedOff: () => share(eased(-1).medium),
  exitAx: () => num(exitMoment().ax / G, 2, "g"), exitShare: () => share(atExit().speedUp / atExit().total), exitTimes: () => num(atExit().total / atSteady().total, 1), exitLoss: () => num(atExit().lost / atSteady().lost, 1),
  exitSaved: () => share(1 - rearNow({ ...exitMoment().at(atExit().v2), ax: 0 }).lost / atExit().lost),
  exitOuter: () => share((atExit().push.out - atSteady().push.out) / (atExit().total - atSteady().total)),
  mid: () => part({}, "exit"),
  stockIn: () => part({}, "entry"), stockMid: () => part({}, "mid"), bestIn: () => part(best, "entry"), bestMid: () => part(best, "mid"), bestOut: () => part(best, "exit"),
  lockIn: () => part(lock, "entry"), lockMid: () => part(lock, "mid"), lockOut: () => part(lock, "exit"), wingIn: () => part(wing, "entry"), wingMid: () => part(wing, "mid"), wingOut: () => part(wing, "exit"),
  yaw: () => pts(why().yaw), slantOut: () => pts(why().slant),
};
