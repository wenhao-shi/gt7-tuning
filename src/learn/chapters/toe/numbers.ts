import { DEG, straight, straightDrag } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { num, once, pct, pts, share } from "../../kit/format.ts";
import { balance, limits } from "../../model/car.ts";
import { at, carOf, engine, ladder } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF, TYRE } from "../../model/reference.ts";
import arb from "../arb/index.ts";
import tyre from "../tyre/index.ts";
import { back, KNOCK, SPEED, turnIn } from "./back.ts";
import { TOE } from "./checks.ts";
import { arm, term } from "./model.ts";
import { bite, each, gain, lr, most, rear, rearLimit, WEIGHT } from "./pair.ts";
import { ROD, shorten } from "./rod.ts";

const deg = (x: number) => x * DEG, N = (x: number) => num(x, 0, "N"), both = (x: { out: number; in: number }) => x.out + x.in, STEEL = 205e9, PATCH = 0.15;
const area = (Math.PI / 4) * (ROD.od ** 2 - (ROD.od - 2 * ROD.wall) ** 2), top = once(() => rear(0.6 * rearLimit()));
/** 真的多出多少：两个轮子各算一次，不用近似 */
export const extra = (r: ReturnType<typeof rear>, toe: number) => both(each(r.most, r.al, deg(toe))) - both(each(r.most, r.al, 0));
/** 最管用的时候，外侧后轮的力让拉杆自己缩短多少，折成几度。力作用在接地面中心后面六分之一处 */
const give = () => { const F = each(top().most, top().al, 0).out, rod = (F * PATCH) / 6 / ROD.arm; return (rod * ROD.length) / (STEEL * area) / ROD.arm / DEG; };
const alone = (toe: number) => most(WEIGHT.r, 0).out * bite(deg(toe));
const hold = (r: number, over = true, f = 0) => back({ f: deg(f), r: deg(r) }, over), M = (r: number, over = true, f = 0) => num(hold(r, over, f).M, 0);
const parts = (toe: number) => { const b = hold(0); return { ...gain(b.most.r, KNOCK, deg(toe)), arm: (b.F.r * arm(deg(toe))) / lr }; };
const table = (setup: Partial<Setup>) => solve({ ...DEFAULT_SETUP, ...setup }).table.map((r) => r.cells.mid.balance), row = (setup: Partial<Setup>, i: number) => () => pct(table(setup)[i]!);
const none = { "toe.f": 0, "toe.r": 0 }, set = (t: number) => ({ "toe.f": t, "toe.r": t }), v2 = (SPEED / 3.6) ** 2;
const fastest = (t: number) => straight(carOf(at(set(t)))).topSpeed * 3.6;
const small = (setup: Partial<Setup>) => balance(limits(grow([arb.model, tyre.model, term], at(setup))));
const turn = (toe: number, over: boolean) => () => num(turnIn(deg(1), deg(toe), over), 0);

export const numbers = {
  step: () => pts(ladder(at()).steps.find((s) => s.id === "toe")!.by), rodArm: () => num(ROD.arm * 1000, 0, "mm"), hair: () => num(shorten(deg(0.01)) * 1000, 3, "mm"), give: () => `${num(give(), 3)}°`,
  alone: () => N(alone(TOE)), slow5: () => num(fastest(0) - fastest(0.5), 1, "km/h"), side5: () => num(1000 * Math.tan(deg(0.5)), 0, "m"),
  nr: () => num(rearLimit(), 2, "g"), peak: () => num(0.6 * rearLimit(), 2, "g"), best: () => N(extra(top(), TOE)), bestPart: () => share(extra(top(), TOE) / both(each(top().most, top().al, 0)), 1), hairN: () => N(extra(top(), 0.01)),
  end: () => share((0.5 / 8) ** 3, 2), slid: () => num((arm(deg(TOE)) * 1000), 1, "mm"), byArm: () => pts(arm(deg(TOE)) / lr, 2), bySmall: () => pts(small({}) - small(none), 2), byReal: () => pts(engine(at(), ["push", "toe"]).balance - engine(at(none), ["push", "toe"]).balance, 2),
  aS: row({ "toe.r": -0.5 }, 0), aM: row({ "toe.r": -0.5 }, 1), aF: row({ "toe.r": -0.5 }, 2), bS: row({}, 0), bM: row({}, 1), bF: row({}, 2), cS: row({ "toe.r": 0.5 }, 0), cM: row({ "toe.r": 0.5 }, 1), cF: row({ "toe.r": 0.5 }, 2),
  M0: () => num(hold(0).M, 0, "N·m"), arms: () => num((hold(0).F.r * lr) / 1000, 1, "kN·m"), rise: () => share(hold(TOE).F.r / hold(0).F.r - 1, 1), riseM: () => share(hold(TOE).M / hold(0).M - 1),
  l2: () => num(parts(0.2).load, 0), b2: () => num(parts(0.2).bend, 0), r2: () => num(parts(0.2).arm, 0), l5: () => num(parts(0.5).load, 0), b5: () => num(parts(0.5).bend, 0), r5: () => num(parts(0.5).arm, 0),
  mOutLate: () => M(-0.2), m0Late: () => M(0), m2Late: () => M(0.2), m5Late: () => M(0.5), mOut: () => M(-0.2, false), m0: () => M(0, false), m2: () => M(0.2, false), m5: () => M(0.5, false),
  tOut: turn(-0.2, false), t0: turn(0, false), tIn: turn(0.2, false), tOutLate: turn(-0.2, true), t0Late: turn(0, true), tInLate: turn(0.2, true),
  track: () => num(REF.track / 2, 2, "m"),
};
