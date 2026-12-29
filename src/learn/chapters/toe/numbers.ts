import { DEG, straight } from "../../../engine/index.ts";
import type { Setup } from "../../../library/index.ts";
import type { Term } from "../../chapter.ts";
import { num, once, pct, pts, share } from "../../kit/format.ts";
import { balance, limits } from "../../model/car.ts";
import { at, carOf, CAUSES, engine, ladder, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF, TYRE } from "../../model/reference.ts";
import arb from "../arb/index.ts";
import diff from "../diff/index.ts";
import tyre from "../tyre/index.ts";
import { after, back, course, KNOCK, outcome, SPEED, turnIn } from "./back.ts";
import { arm, term } from "./model.ts";
import { bite, carLimit, each, gain, lr, most, rear, rearLimit, WEIGHT } from "./pair.ts";
import { leaving, limitOf, lostAt, price, rears, table } from "./lab.ts";
import { ROD, shorten } from "./rod.ts";
import { END, STOCK } from "./start.ts";

/** 正文里举例用的内束，就是车的默认 */
const TOE = STOCK.r;
const deg = (x: number) => x * DEG, N = (x: number) => num(x, 0, "N"), both = (x: { out: number; in: number }) => x.out + x.in, STEEL = 205e9, PATCH = 0.15;
const area = (Math.PI / 4) * (ROD.od ** 2 - (ROD.od - 2 * ROD.wall) ** 2), top = once(() => rear(0.6 * rearLimit()));
/** 真的多出多少：两个轮子各算一次，不用近似 */
export const extra = (r: ReturnType<typeof rear>, toe: number) => both(each(r.most, r.al, deg(toe))) - both(each(r.most, r.al, 0));
/** 最管用的时候，外侧后轮的力把拉杆自己拉长多少，折成几度。力作用在接地面中心后面六分之一处，把车轮的后端往里推，前端就往外拽拉杆 */
const give = () => { const F = each(top().most, top().al, 0).out, rod = (F * PATCH) / 6 / ROD.arm; return (rod * ROD.length) / (STEEL * area) / ROD.arm / DEG; };
const alone = (toe: number) => most(WEIGHT.r, 0).out * bite(deg(toe));
const hold = (r: number) => back({ f: 0, r: deg(r) }, true);
const parts = (toe: number) => { const b = hold(0); return { ...gain(b.most.r, KNOCK, deg(toe)), arm: (b.F.r * arm(deg(toe))) / lr }; };
const row = (rear: number, i: number) => () => pct(table(rear)[i]!);
const none = { "toe.f": 0, "toe.r": 0 }, set = (t: number) => ({ "toe.f": t, "toe.r": t });
const fastest = (t: number) => straight(carOf(at(set(t)))).topSpeed * 3.6;
/** 小模型装到哪一步为止，再加上束角：原始的束角和四轮平行比，平衡差多少 */
const small = (...with_: Term[]) => { const b = (setup: Partial<Setup>) => balance(limits(grow([arb.model, ...tyre.model, ...with_, term], at(setup)))); return b({}) - b(none); };
/** 完整计算，后轮从外束 0.5° 到内束 0.5°，弯中的平衡走多远；off 是先拿掉哪一件事 */
const span = (off?: CauseId) => { const b = (r: number) => engine(at({ "toe.r": r }), CAUSES.filter((c) => c !== off)).balance; return num(100 * (b(0.5) - b(-0.5)), 1); };
const apart = (rear: number, i: number) => () => N(rears(rear, i).apart), faster = (rear: number, i: number) => () => pct(limitOf(rear, i) / limitOf(TOE, i) - 1), exit = (rear: number, i: number) => () => pct(leaving(rear)[i]!);
const turn = (toe: number, over: boolean) => () => num(turnIn(deg(1), deg(toe), over), 0);
/** 四个轮子平行，刚被推歪时：车走的方向每秒转几度；后来车头往回转得最快时，每秒几度 */
const pathRate = () => { const { F } = hold(0); return (F.f + F.r) / (REF.mass * (SPEED / 3.6)) / DEG; }, noseRate = () => Math.max(...course(0, 0).run.map((m) => -m.spin)) / DEG;
/** 后轮外束 0.5°，另外两个车速：几秒对齐 */
const SLOW = 120, BRISK = 160, lined = (kmh: number) => num(outcome(after({ f: 0, r: deg(-0.5) }, 0, 0.01, kmh)).time, 1, "秒");
const when = (rear: number) => () => num(course(rear, 0).time, 2), off = (rear: number) => () => num(course(rear, 0).end, 2);

export const numbers = {
  step: () => pts(ladder(at()).steps.find((s) => s.id === "toe")!.by), rodArm: () => num(ROD.arm * 1000, 0, "mm"), hair: () => num(shorten(deg(0.01)) * 1000, 3, "mm"), give: () => `${num(give(), 3)}°`,
  alone: () => N(alone(TOE)), slow5: () => num(fastest(0) - fastest(0.5), 1, "km/h"), side5: () => num(1000 * Math.tan(deg(0.5)), 0, "m"),
  nr: () => num(rearLimit(), 2, "g"), peak: () => num(0.6 * rearLimit(), 2, "g"), best: () => N(extra(top(), TOE)), bestPart: () => share(extra(top(), TOE) / both(each(top().most, top().al, 0)), 1), hairN: () => N(extra(top(), 0.01)),
  end: () => share((0.5 / 8) ** 3, 2), slid: () => num((arm(deg(TOE)) * 1000), 1, "mm"), byArm: () => pts(arm(deg(TOE)) / lr, 2), bySmall: () => pts(small(), 2), byDiff: () => pts(small(diff.model!), 2), hairB: () => num(engine(at({ "toe.r": 0.5 })).balance - engine(at({ "toe.r": -0.5 })).balance, 2),
  nf: () => num(carLimit(), 2, "g"), reach: () => share(carLimit() / rearLimit()), left: () => N(extra(rear(END), TOE)), spanAll: () => span(), spanOpen: () => span("diff"),
  apartSO: apart(-0.5, 0), apartSI: apart(0.5, 0), apartMO: apart(-0.5, 1), apartMI: apart(0.5, 1), apartFO: apart(-0.5, 2), apartFI: apart(0.5, 2),
  upS: faster(-0.5, 0), upM: faster(-0.5, 1), upF: faster(-0.5, 2), downS: faster(0.5, 0), downM: faster(0.5, 1), downF: faster(0.5, 2), flatM: faster(0, 1), flatF: faster(0, 2),
  slipWas: () => `${num(rears(TOE, 1).slip / DEG, 1)}°`, slipOut: () => `${num(rears(-0.5, 1).slip / DEG, 1)}°`, exitM: exit(TOE, 1), exitMO: exit(-0.5, 1), exitF: exit(TOE, 2), exitFO: exit(-0.5, 2),
  aS: row(-0.5, 0), aM: row(-0.5, 1), aF: row(-0.5, 2), bS: row(TOE, 0), bM: row(TOE, 1), bF: row(TOE, 2), cS: row(0.5, 0), cM: row(0.5, 1), cF: row(0.5, 2),
  M0: () => num(hold(0).M, 0, "N·m"), arms: () => num((hold(0).F.r * lr) / 1000, 1, "kN·m"), rise: () => share(hold(TOE).F.r / hold(0).F.r - 1, 1), riseM: () => share(hold(TOE).M / hold(0).M - 1),
  l2: () => num(parts(0.2).load, 0), b2: () => num(parts(0.2).bend, 0), r2: () => num(parts(0.2).arm, 0), net2: () => N(parts(0.2).load + parts(0.2).bend), l5: () => num(parts(0.5).load, 0), b5: () => num(parts(0.5).bend, 0), r5: () => num(parts(0.5).arm, 0),
  way: () => `${num(pathRate(), 1)}°`, noseRate: () => `${num(noseRate(), 1)}°`, soon: () => num(course(0, 0).time, 1, "秒"), turned: () => `${num(1 - course(0, 0).end, 1)}°`, rest: () => `${num(course(0, 0).end, 1)}°`,
  less: () => share(1 - course(TOE, 0).end / course(0, 0).end), frontLess: () => share(1 - course(TOE, -0.2).end / course(TOE, 0).end), worse: () => (course(-0.5, 0).end / course(TOE, 0).end).toFixed(1),
  tOut5: when(-0.5), tOut2: when(-0.2), tFlat: when(0), tIn2: when(0.2), tIn5: when(0.5), eOut5: off(-0.5), eOut2: off(-0.2), eFlat: off(0), eIn2: off(0.2), eIn5: off(0.5),
  slowV: () => num(SLOW, 0, "km/h"), slowT: () => lined(SLOW), midT: () => lined(SPEED), fastV: () => num(BRISK, 0, "km/h"), fastT: () => lined(BRISK), lostV: () => num(Math.round(lostAt(-0.5) / 10) * 10, 0, "km/h"),
  tOut: turn(-0.2, false), t0: turn(0, false), tIn: turn(0.2, false), tOutLate: turn(-0.2, true), t0Late: turn(0, true), tInLate: turn(0.2, true),
  drag2: () => num(price(0, TOE), 0, "N"), drag5: () => num(price(0, 0.5), 0, "N"),
  track: () => num(REF.track / 2, 2, "m"),
};
