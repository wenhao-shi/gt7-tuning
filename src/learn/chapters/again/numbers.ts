import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { num, once, pct, pts, share } from "../../kit/format.ts";
import { limits, type SimpleCar } from "../../model/car.ts";
import { at, engine, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { EVERY, nameOf, shareOf, simple, STEPS, STOCK, SWING, type Bars } from "../arb/index.ts";
import { behind, COUPE, fades, full, grown, HARD, ledger, mean, reach, rough, stepAfter, swung, TALL, TERMS, tug } from "./model.ts";
import { waste } from "./waste.ts";

const real = once(() => full(STOCK)), book = once(() => ledger()), row = (id: CauseId) => book().find((s) => s.id === id)!;
const guess = once(() => rough()), says = (id: CauseId) => guess().find((r) => r.covers.includes(id))!;
const start = once(() => { const m = grow(TERMS.slice(0, 1), at()); return { m, n: limits(m) }; });
/** 推车换进来以后，后轴的极限从 from 走到 to，e 在两头和沿路各是多少 */
const drive = once(() => { const m = grow(TERMS.slice(0, 5), at()), from = limits(grow(TERMS.slice(0, 4), at())).r, to = limits(m).r; return { from: fades(m, "r", from), to: fades(m, "r", to), mean: mean(m, "r", from, to), old: fades(grow(TERMS.slice(0, 4), at()), "r", from) }; });
const b = (TYRE.mu0 * TYRE.s) / TYRE.N0;
/** 完整模型里极限最高的那一对档位 */
const best = once(() => EVERY.reduce((x, y) => (full(y).limit > full(x).limit ? y : x)));
/** 完整计算的变化是小模型的几倍，42 种档位一起看（过原点的最小二乘） */
const slope = once(() => { let xy = 0, xx = 0; for (const s of EVERY) { const x = simple(s).balance - simple(STOCK).balance, y = full(s).balance - real().balance; xy += x * y; xx += x * x; } return xy / xx; });
/** 完整计算比小模型低多少，42 种档位里最小和最大 */
const apart = once(() => EVERY.map((s) => simple(s).balance - full(s).balance).sort((x, y) => x - y));
const swing = (f: typeof simple | typeof full, car: SimpleCar) => f(SWING, car).balance - f(STOCK, car).balance;
const worth = (car: SimpleCar) => 8 * b * 1.4 * car.mass * G * (car.cgHeight / car.track) ** 2;
const frontOnly = (car: SimpleCar) => full({ f: STEPS.f, r: STOCK.r }, car).balance - full({ f: 1, r: STOCK.r }, car).balance;
const exit = (s: Bars) => pct(solve({ ...DEFAULT_SETUP, "arb.f": s.f, "arb.r": s.r }).table[1].cells.exit.balance);
const alone = once(() => tug([])), both = once(() => behind(["squash", "push"]));

export const numbers = {
  realB: () => pct(real().balance), smallB: () => pct(grown(STOCK)), gap: () => num((simple(STOCK).balance - real().balance) * 100, 1),
  off: () => pct(engine(at(), []).balance, 2), Bfine: () => pct(simple(STOCK).balance, 2),
  fadeF: () => num(fades(start().m, "f", start().n.f), 2), fadeR: () => num(fades(start().m, "r", start().n.r), 2), realShare: () => num(real().share, 3),
  airF: () => pct(row("air").f), airR: () => pct(row("air").r), diffBy: () => pts(row("diff").by),
  pushKept: () => pts(says("push").kept), airKept: () => pts(says("air").kept), pushSays: () => pts(says("push").says), airSays: () => pts(says("air").says), pushAlong: () => pts(says("push").along), airAlong: () => pts(says("air").along), pushIs: () => pts(says("push").is), airIs: () => pts(says("air").is),
  eOld: () => num(drive().old, 2), eFrom: () => num(drive().from, 2), eTo: () => num(drive().to, 2), eMean: () => num(drive().mean, 2),
  diffAlone: () => pts(stepAfter("diff", [])), diffPush: () => pts(stepAfter("diff", ["push"])), leanCamber: () => pts(stepAfter("lean", ["camber"])), leanAlone: () => pts(stepAfter("lean", [])),
  path1: () => num(alone().path, 0, "N"), weight1: () => num(-alone().weight, 0, "N"), path2: () => num(both().path, 0, "N"), weight2: () => num(-both().weight, 0, "N"),
  squashAlone: () => pts(stepAfter("squash", [])), squashAfter: () => pts(stepAfter("squash", ["links"])),
  apartLo: () => num(apart()[0]! * 100, 1), apartHi: () => num(apart().at(-1)! * 100, 1),
  need: () => pts(-real().balance), needS: () => pts(-real().balance / slope()), slope: () => num(slope(), 2), swingG: () => num((grown(HARD) - grown(SWING)) * 100, 1), swingR: () => num((full(HARD).balance - full(SWING).balance) * 100, 1),
  combos: () => `${EVERY.length}`, best: () => nameOf(best()), bestLimit: () => num(full(best()).limit, 2), bestB: () => pct(full(best()).balance, 2),
  worth: () => num(worth(REF), 2), worthModel: () => num((simple(STOCK).balance - simple(SWING).balance) / (shareOf(STOCK) - shareOf(SWING)), 2), worthTimes: () => num(worth(COUPE) / worth(REF), 1),
  swingTimes: () => num(swing(full, COUPE) / swing(full, REF), 1), swingTimesS: () => num(swing(simple, COUPE) / swing(simple, REF), 1),
  frontCoupe: () => num(frontOnly(COUPE) * 100, 1), frontBest: () => num(reach(0.56) * 100, 1), frontTall: () => num(frontOnly(TALL) * 100, 1), tall: () => num(TALL.cgHeight, 2, "m"),
  waste: () => share(waste(real().share), 1), heavier: () => num(swung({ ...REF, mass: COUPE.mass }).by / swung().by, 2), heavierS: () => num(swung({ ...REF, mass: COUPE.mass }).small / swung().small, 2),
  higher: () => num(swung({ ...REF, cgHeight: COUPE.cgHeight }).by / swung().by, 1), higherS: () => num(swung({ ...REF, cgHeight: COUPE.cgHeight }).small / swung().small, 1),
  swingS: () => num((simple(HARD).balance - simple(SWING).balance) * 100, 1),
  exit: () => exit(STOCK), exitLow: () => exit(SWING), exitHigh: () => exit(HARD),
  slowB: () => pct(engine(at({}, REF, 20)).balance), fastB: () => pct(engine(at({}, REF, 130)).balance),
};
