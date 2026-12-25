import { assess, tyresOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { degree, num, once, pct, pts } from "../../kit/format.ts";
import { plain, type SimpleCar } from "../../model/car.ts";
import { at, atLimit, carOf, ladder, type CauseId } from "../../model/gap.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { EVERY, nameOf, shareOf, simple, STEPS, STOCK, SWING, withBars, type Bars } from "../arb/index.ts";
import { COUPE, full, TALL } from "./model.ts";

const real = once(() => full(STOCK)), gap = once(() => ladder(at())), step = (id: CauseId) => gap().steps.find((s) => s.id === id)!.by;
const HARD: Bars = { f: STEPS.f, r: 1 }, b = (TYRE.mu0 * TYRE.s) / TYRE.N0;
/** 完整模型里极限最高的那一对档位 */
const best = once(() => EVERY.reduce((x, y) => (full(y).limit > full(x).limit ? y : x)));
/** 完整计算的变化是小模型的几倍，42 种档位一起看（过原点的最小二乘） */
const slope = once(() => { let xy = 0, xx = 0; for (const s of EVERY) { const x = simple(s).balance - simple(STOCK).balance, y = full(s).balance - real().balance; xy += x * y; xx += x * x; } return xy / xx; });
const swing = (f: typeof simple | typeof full, car: SimpleCar) => f(SWING, car).balance - f(STOCK, car).balance;
const worth = (car: SimpleCar) => 8 * b * 1.4 * car.mass * G * (car.cgHeight / car.track) ** 2;
const frontOnly = (car: SimpleCar) => full({ f: STEPS.f, r: STOCK.r }, car).balance - full({ f: 1, r: STOCK.r }, car).balance;
const exit = (s: Bars) => pct(solve({ ...DEFAULT_SETUP, "arb.f": s.f, "arb.r": s.r }).table[1].cells.exit.balance);
const limit = once(() => atLimit(at())), car = once(() => carOf(at()));
/** 两个后轮各往前推多少 N：内侧、外侧 */
const rear = (n: number) => tyresOf(car())({ curvature: 1 / RADIUS, curvatureRate: 0, v2: n * G * RADIUS, ax: 0 }).now.fx.slice(2);
/** 前轴用满时是几个 g。平衡是两根轴极限的比，后轴的极限就是整车的 */
const frontEnd = () => real().limit / (1 + real().balance);
const at1g = (s: Bars) => assess(carOf(withBars(s)), 1, RADIUS), roll = (s: Bars) => `${degree(at1g(s).roll).toFixed(2)}°`;
const angle = (rad: number, digits: number) => `${degree(rad).toFixed(digits)}°`;

export const numbers = {
  realB: () => pct(real().balance), off: () => pct(gap().from.balance, 2), Bfine: () => pct(simple(STOCK).balance, 2), gap: () => num((simple(STOCK).balance - real().balance) * 100, 1),
  realShare: () => num(real().share, 3), splitBy: () => pts(step("links") + step("squash") + step("lean")), pushBy: () => pts(step("push")), diffBy: () => pts(step("diff")), airBy: () => pts(step("air")), camberBy: () => pts(step("camber")),
  rcF: () => num(car().axle.f.rollCenter * 1000, 0, "mm"), rcR: () => num(car().axle.r.rollCenter * 1000, 0, "mm"), linksBy: () => pts(step("links")), squashBy: () => pts(step("squash")), leanBy: () => pts(step("lean")), toeBy: () => pts(step("toe")),
  bestLean: () => angle(GT3.tyre.value.camberBest, 0), camF: () => angle(car().axle.f.camber, 1), camR: () => angle(car().axle.r.camber, 1), pushN: () => num(rear(real().limit).reduce((x, y) => x + y), 0, "N"),
  fxIn: () => num(rear(frontEnd())[0]!, 0, "N"), fxOut: () => num(rear(frontEnd())[1]!, 0, "N"), airF: () => num(limit().downF, 0, "N"), airR: () => num(limit().downR, 0, "N"),
  need: () => pts(-real().balance), needS: () => pts(-real().balance / slope()),
  extra: () => { const { f, r } = at1g(STOCK).transfer; return num(f + r - plain(REF, 0).moved(1), 0, "N"); }, pushOther: () => pts(ladder(at(), ["push", "links", "squash", "lean", "camber", "diff", "air", "toe"]).steps[0]!.by),
  slope: () => num(slope(), 2), dShare: () => num((full(HARD).share - full(SWING).share) / (shareOf(HARD) - shareOf(SWING)), 2),
  combos: () => `${EVERY.length}`, best: () => nameOf(best()), bestLimit: () => num(full(best()).limit, 2), bestB: () => pct(full(best()).balance, 2),
  softB: () => pct(full({ f: 1, r: 1 }).balance), hardB: () => pct(full(STEPS).balance), softRoll: () => roll({ f: 1, r: 1 }), hardRoll: () => roll(STEPS),
  worth: () => num(worth(REF), 2), worthModel: () => num((simple(STOCK).balance - simple(SWING).balance) / (shareOf(STOCK) - shareOf(SWING)), 2), worthTimes: () => num(worth(COUPE) / worth(REF), 1),
  swingTimes: () => num(swing(full, COUPE) / swing(full, REF), 1), swingTimesS: () => num(swing(simple, COUPE) / swing(simple, REF), 1),
  frontCoupe: () => num(frontOnly(COUPE) * 100, 1), frontTall: () => num(frontOnly(TALL) * 100, 1), tall: () => num(TALL.cgHeight, 2, "m"),
  exit: () => exit(STOCK), exitLow: () => exit(SWING), exitHigh: () => exit(HARD),
};
