import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { num, once, pct, pts, share } from "../../kit/format.ts";
import { limits, type SimpleCar } from "../../model/car.ts";
import { at, CAUSES, engine, ladder, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { EVERY, nameOf, shareOf, simple, STEPS, STOCK, SWING, type Bars } from "../arb/index.ts";
import { behind, COUPE, DOUBTS, doubted, fades, full, grown, HARD, ledger, mean, reach, rough, stepAfter, swung, TALL, TERMS } from "./model.ts";
import { TOP } from "./trials.ts";
import { waste } from "./waste.ts";

const real = once(() => full(STOCK)), book = once(() => ledger()), row = (id: CauseId) => book().find((s) => s.id === id)!;
const guess = once(() => rough()), says = (id: CauseId) => guess().find((r) => r.covers.includes(id))!;
const start = once(() => { const m = grow(TERMS.slice(0, 1), at()); return { m, n: limits(m) }; });
/** 第 n 章换进来以后，一根轴的极限从 from 走到 to，e 在两头和沿路各是多少 */
const trip = (n: number, a: "f" | "r") => { const was = grow(TERMS.slice(0, n), at()), m = grow(TERMS.slice(0, n + 1), at()), from = limits(was)[a], to = limits(m)[a]; return { from: fades(m, a, from), to: fades(m, a, to), mean: mean(m, a, from, to), old: fades(was, a, from) }; };
const drive = once(() => trip(4, "r")), wind = once(() => trip(7, "r"));
/** 想让平衡变这么多，拿来举例 */
const WISH = -0.02;
const b = (TYRE.mu0 * TYRE.s) / TYRE.N0;
/** 完整模型里极限最高的那一对档位 */
const best = once(() => EVERY.reduce((x, y) => (full(y).limit > full(x).limit ? y : x)));
/** 完整计算的变化是小模型的几倍，42 种档位一起看（过原点的最小二乘） */
const slope = once(() => { let xy = 0, xx = 0; for (const s of EVERY) { const x = simple(s).balance - simple(STOCK).balance, y = full(s).balance - real().balance; xy += x * y; xx += x * x; } return xy / xx; });
/** 完整计算比小模型高多少，42 种档位里最小和最大 */
const apart = once(() => EVERY.map((s) => full(s).balance - simple(s).balance).sort((x, y) => x - y));
const swing = (f: typeof simple | typeof full, car: SimpleCar) => f(SWING, car).balance - f(STOCK, car).balance;
const worth = (car: SimpleCar) => 8 * b * 1.4 * car.mass * G * (car.cgHeight / car.track) ** 2;
const exit = (s: Bars) => pct(solve({ ...DEFAULT_SETUP, "arb.f": s.f, "arb.r": s.r }).table[1].cells.exit.balance);
/** 差速器前面先打开：只有推车；前五件；再加上车头和车轮斜着 */
const alone = once(() => behind(["push"])), five = once(() => behind(CAUSES.slice(0, 5))), six = once(() => behind(CAUSES.slice(0, 6)));
const after = (id: CauseId) => pct(ladder(at()).steps.find((s) => s.id === id)!.balance), doubt = (i: number) => pct(doubted(DOUBTS[i]!).balance);

export const numbers = {
  realB: () => pct(real().balance), smallB: () => pct(grown(STOCK)), gap: () => num((real().balance - simple(STOCK).balance) * 100, 1),
  off: () => pct(engine(at(), []).balance, 2), Bfine: () => pct(simple(STOCK).balance, 2),
  fadeF: () => num(fades(start().m, "f", start().n.f), 2), fadeR: () => num(fades(start().m, "r", start().n.r), 2), realShare: () => num(real().share, 3),
  pushB: () => after("push"), slantB: () => after("slant"), airF: () => pct(row("air").f), airR: () => pct(row("air").r), diffBy: () => pts(row("diff").by),
  pushKept: () => pts(says("push").kept), airKept: () => pts(says("air").kept), pushSays: () => pts(says("push").says), airSays: () => pts(says("air").says), pushAlong: () => pts(says("push").along), pushIs: () => pts(says("push").is), airIs: () => pts(says("air").is),
  eOld: () => num(drive().old, 2), eFrom: () => num(drive().from, 2), eMean: () => num(drive().mean, 2), windOld: () => num(wind().old, 2), windFrom: () => num(wind().from, 2),
  diffAlone: () => pts(stepAfter("diff", [])), diffPush: () => pts(stepAfter("diff", ["push"])), diffSlant: () => pts(stepAfter("diff", ["push", "slant"])), pushAlone: () => pts(stepAfter("push", [])), pushSlant: () => pts(stepAfter("push", ["slant"])), slantAlone: () => pts(stepAfter("slant", [])), slantAir: () => pts(stepAfter("slant", ["air"])),
  path1: () => num(alone().path, 0, "N"), weight1: () => num(-alone().weight, 0, "N"), path2: () => num(five().path, 0, "N"), weight2: () => num(-five().weight, 0, "N"), path3: () => num(six().path, 0, "N"), weight3: () => num(-six().weight, 0, "N"),
  apartLo: () => num(apart()[0]! * 100, 1), apartHi: () => num(apart().at(-1)! * 100, 1),
  need: () => pts(WISH), needS: () => pts(WISH / slope()), slope: () => num(slope(), 2), swingG: () => num((grown(HARD) - grown(SWING)) * 100, 1), swingR: () => num((full(HARD).balance - full(SWING).balance) * 100, 1),
  combos: () => `${EVERY.length}`, best: () => nameOf(best()), bestLimit: () => num(full(best()).limit, 2), bestB: () => pct(full(best()).balance),
  worth: () => num(worth(REF), 2), worthModel: () => num((simple(STOCK).balance - simple(SWING).balance) / (shareOf(STOCK) - shareOf(SWING)), 2), worthTimes: () => num(worth(COUPE) / worth(REF), 1),
  swingTimes: () => num(swing(full, COUPE) / swing(full, REF), 1), swingTimesS: () => num(swing(simple, COUPE) / swing(simple, REF), 1),
  frontCoupe: () => share(reach(COUPE.cgHeight), 1), frontBest: () => share(reach(TOP), 1), frontTall: () => share(reach(TALL.cgHeight), 1), tall: () => num(TALL.cgHeight, 2, "m"), topH: () => num(TOP, 2, "m"),
  waste: () => share(waste(real().share), 1), heavier: () => num(swung({ ...REF, mass: COUPE.mass }).by / swung().by, 2), heavierS: () => num(swung({ ...REF, mass: COUPE.mass }).small / swung().small, 2),
  higher: () => num(swung({ ...REF, cgHeight: COUPE.cgHeight }).by / swung().by, 1), higherS: () => num(swung({ ...REF, cgHeight: COUPE.cgHeight }).small / swung().small, 1),
  swingS: () => num((simple(HARD).balance - simple(SWING).balance) * 100, 1),
  soft5: () => doubt(1), soft9: () => doubt(2), picky: () => doubt(3),
  exit: () => exit(STOCK), exitLow: () => exit(SWING), exitHigh: () => exit(HARD),
  slowB: () => pct(engine(at({}, REF, 20)).balance), fastB: () => pct(engine(at({}, REF, 130)).balance),
};
