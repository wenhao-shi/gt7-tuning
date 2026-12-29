import type { Setup } from "../../../library/index.ts";
import { num, once, pct, pts, share } from "../../kit/format.ts";
import { balance, limits } from "../../model/car.ts";
import { at, engine, ladder } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import arb from "../arb/index.ts";
import { both, shortcut } from "./bristle.ts";
import { coastEdge, coasting, edge, spare, wheels } from "./drive.ts";
import { atExit, atSteady, exitMoment, medium, rearNow, why } from "./exit.ts";
import { honest } from "./honest.ts";
import { INNER, INNER_MOST, TENTH } from "./inner.ts";
import { dragArea, pushNeeded, sideLeft, term, termFor, total } from "./model.ts";

/** 横向先让出一点：整车极限的九成五 */
export const top = once(() => Math.min(edge(0, "f"), edge(0, "r")));
export const EASED = () => 0.95 * top();
/** 横向几个 g 时，每个后轮正好推 TENTH */
const nTenth = once(() => { let lo = 1, hi = 1.35; for (let i = 0; i < 40; i++) { const n = (lo + hi) / 2; if (wheels(n).P < 2 * TENTH) lo = n; else hi = n; } return lo; });

const rad = (deg: number) => (deg * Math.PI) / 180, kW = (P: number, n: number) => (P * Math.sqrt(n * G * RADIUS)) / 1000;
/** 小模型：到防倾杆为止，再换上推车这一项 */
export const small = (t = term, where = at()) => limits(grow([arb.model, t], where));
export const before = (where = at()) => limits(grow([arb.model], where)), after = once(() => small());
/** 后轴正好用满时，要推的三份；内外两个后轮各能出多少、各亏多少 */
export const full = once(() => {
  const n = after().r, m = grow([arb.model], at()), p = pushNeeded(m, at())(n), { most } = wheels(n), each = total(p) / 2, lost = (g: number) => g - sideLeft(g, each);
  return { ...p, n, P: total(p), each, most, inner: lost(most.ri), outer: lost(most.ro) };
});
export const real = once(() => honest(RADIUS)), mu = (mu0: number) => at({}, { ...REF, tyre: { ...TYRE, mu0 } }), /** 按“回到整体”的次序打开时，推车和斜着两步加起来 */ step = once(() => ladder(at()).steps.reduce((sum, s) => sum + (s.id === "push" || s.id === "slant" ? s.by : 0), 0));
/** 圆里面，捷径和刷毛最多差几成。推力到 fx 为止 */
export const apart = (fx: number) => { let d = 0; for (let x = 0; x <= fx + 1e-9; x += fx / 12) for (let a = 0.2; a <= 9; a += 0.2) d = Math.max(d, Math.abs(both(rad(a), x).y - shortcut(rad(a), x))); return d; };
/** 二次方程里，左右压得不均让后轴亏了多少（第一页的 2bΔ²） */
const uneven = () => { const { n } = full(), m = grow([arb.model], at()), W = m.weight("r", n); return 2 * grip(TYRE, W / 2) - full().most.ri - full().most.ro; };
const best = { "spring.f": 380, "spring.r": 160, "arb.f": 6, "arb.r": 1 }, lock = { "diff.accel": 5 }, wing = { "aero.r": 140 };
/** 全部滑动的角度是 deg 度时，推车让平衡变多少 */
export const byAngle = (deg: number) => balance(small(termFor(rad(deg)))) - balance(before());
/** 后轴左右压得不均，亏了多少 N */
export const unevenLoss = uneven;
/** 换成更软、更抓地的轮胎 */
export const softer = () => small(term, mu(1.6));
/** 出弯那几种设定，中速弯三段各是多少 */
export const stages = once(() => ({ stock: medium(), best: medium(best), lock: medium(lock), wing: medium(wing) }));
/** 换几个滑块以后，中速弯三段各是多少 */
const part = (setup: Partial<Setup>, when: "entry" | "mid" | "exit") => pct(medium(setup)[when]);

export const numbers = {
  coast: () => num(-coasting(top()), 2, "g"), inner: () => num(INNER, 0, "N"), innerMost: () => num(INNER_MOST, 0, "N"), half: () => share(Math.sqrt(0.75)),
  tenth: () => num(TENTH, 0, "N"), tenthShare: () => share(TENTH / INNER_MOST), apart: () => share(apart(full().each / full().most.ri)), apart80: () => share(apart(0.8)),
  area: () => num(dragArea(at()), 2, "m²"), p10: () => num(wheels(1).P, 0, "N"), p13: () => num(wheels(1.3).P, 0, "N"), times: () => num(wheels(1.3).P / wheels(1).P, 1),
  nTenth: () => num(nTenth(), 3), 
  nr0: () => num(before().r, 3), nr1: () => num(after().r, 3), nf: () => num(after().f, 3), P: () => num(full().P, 0, "N"), frontPart: () => share(full().front / full().P), each: () => num(full().each, 0, "N"),
  lostIn: () => num(full().inner, 0, "N"), lostOut: () => num(full().outer, 0, "N"), lost: () => num(full().inner + full().outer, 0, "N"), uneven: () => num(uneven(), 0, "N"),
  B1: () => pct(balance(after())), real1: () => pct(engine(at(), ["push", "slant"]).balance), by: () => pts(balance(after()) - balance(before())), step: () => pts(step()),
  honestR: () => num(real().r, 3), honestB: () => pct(real().r / real().f - 1), honestA: () => `${real().angle.toFixed(0)}°`,
  P5: () => num(total(pushNeeded(grow([arb.model], at()), at(), rad(5))(small(termFor(rad(5))).r)), 0, "N"), by5: () => pts(byAngle(5)), by9: () => pts(byAngle(9)),
  fwd: () => pct(balance(small(termFor(TYRE.full, "f")))), softB: () => pts(balance(softer()) - balance(after())),
  gain: () => num(spare(EASED()), 2, "g"), naive: () => num(top() - EASED(), 2, "g"), gain2: () => num(spare(0.9 * top()) - spare(EASED()), 2, "g"),
  coastB: () => pct(coastEdge("r") / coastEdge("f") - 1),
  exitShare: () => share(atExit().speedUp / atExit().total), exitTimes: () => num(atExit().total / atSteady().total, 1), exitLoss: () => num(atExit().lost / atSteady().lost, 1),
  exitSaved: () => share(1 - rearNow({ ...exitMoment().at(atExit().v2), ax: 0 }).lost / atExit().lost),
  exitOuter: () => share((atExit().push.out - atSteady().push.out) / (atExit().total - atSteady().total)),
  mid: () => part({}, "exit"),
  stockIn: () => part({}, "entry"), stockMid: () => part({}, "mid"), bestIn: () => part(best, "entry"), bestMid: () => part(best, "mid"), bestOut: () => part(best, "exit"),
  lockIn: () => part(lock, "entry"), lockMid: () => part(lock, "mid"), lockOut: () => part(lock, "exit"), wingIn: () => part(wing, "entry"), wingMid: () => part(wing, "mid"), wingOut: () => part(wing, "exit"),
  yaw: () => pts(why().yaw), 
};
