import { straight } from "../../../engine/index.ts";
import { num, once, pct, pts } from "../../kit/format.ts";
import { LEAN, lostIf, shifted, TIGHT } from "./doubt.ts";
import { abrupt, habit } from "./driver.ts";
import { AWAY, sprint, TRACK } from "./lap.ts";
import { carOf, carry, cellsOf, change, column, COUPE, ends, FAST_MID, lapOf, lost, RECIPE, SLOW_IN, solution, wanted, WAYS, worth, type Set } from "./model.ts";

const KMH = 1 / 3.6, ref = () => carOf(), coupe = () => carOf({}, "coupe");
const ms = (x: number) => num(x, 0, "毫秒"), sec = (x: number, digits = 2) => num(x, digits, "秒"), kmh = (v: number) => num(v / KMH, 0, "km/h"), p = (x: number, digits = 1) => pts(x / 100, digits), at = (x: number, digits = 1) => pct(x / 100, digits);
/** 最长的那条直道：从最后一个中速弯出来，一直到减回第一个低速弯的车速 */
export const mainStraight = once(() => {
  const { v } = lapOf(ref()), length = TRACK.at(-1)!.after, v0 = v[v.length - length]!, v1 = v[0]!, was = sprint(ref(), v0, v1, length);
  return { v0, a: was.start, peak: was.peak, full: was.time - sprint(ref(), v0 + KMH, v1, length).time };
});
const grip = once(() => worth(ref(), "grip")), part = (i: number) => { const q = grip().parts[i]!; return q.corner + q.straight; };
/** 一圈里，先用满的是前轴（后轴）的那些格，抓地多 1% 一共值几毫秒 */
const axle = (sign: 1 | -1, g = grip().cells, B = cellsOf(ref())) => g.reduce((t, x, i) => t + (B[i]! * sign > 0 ? x : 0), 0);
const cell = (i: number) => at(cellsOf(ref())[i]!), w = (i: number) => num(grip().cells[i]!, 0), aw = (i: number) => at(cellsOf(coupe())[i]!), top = (set: Set) => straight(carOf(set)).topSpeed;
const base = once(() => ends(ref(), "fast")), way = once(() => Object.fromEntries(Object.entries(WAYS).map(([k, { set }]) => { const e = ends(carOf(set), "fast"), gain = (Math.min(e.f, e.r) / base().r - 1) * 100; return [k, { B: e.B, n: Math.min(e.f, e.r), gain, per: gain / (e.B - base().B) }]; })) as Record<keyof typeof WAYS, { B: number; n: number; gain: number; per: number }>);
const slower = (x: number) => `${x > 0 ? "慢" : "快"} ${Math.abs(x).toFixed(0)} 毫秒`, PAIR: Set = { "aero.r": 130, "arb.r": 6 }, more = (c: "slow" | "medium" | "fast", phase: "entry" | "mid", by: number, car = ref()) => p(habit(c, phase, by, car) - habit(c, phase, 0, car)), REAR: Set = { "brake.front": 60 };
const rush = once(() => abrupt(0.8));

export const numbers = {
  lap: () => sec(lapOf(ref()).time, 1), v0: () => kmh(mainStraight().v0), a: () => num(mainStraight().a, 1, "m/s²"), peak: () => kmh(mainStraight().peak), hand: () => num(carry(KMH, mainStraight().v0, mainStraight().a, mainStraight().peak) * 1e3, 1, "毫秒"), full: () => num(mainStraight().full * 1e3, 1, "毫秒"),
  gripAll: () => ms(grip().all), powerAll: () => ms(worth(ref(), "power").all), dragAll: () => ms(worth(ref(), "drag").all), fast5: () => ms(part(4)), medium6: () => ms(part(5)), slow1: () => ms(part(0)), corner6: () => ms(grip().parts[5]!.corner), after6: () => ms(grip().parts[5]!.straight),
  B0: () => cell(0), B1: () => cell(1), B2: () => cell(2), B3: () => cell(3), B4: () => cell(4), B5: () => cell(5), B6: () => cell(6), B7: () => cell(7), B8: () => cell(8),
  w0: () => w(0), w1: () => w(1), w2: () => w(2), w3: () => w(3), w4: () => w(4), w5: () => w(5), w6: () => w(6), w7: () => w(7), w8: () => w(8),
  frontMs: () => ms(axle(1)), rearMs: () => ms(axle(-1)),
  helpB: () => at(way().help.B), helpN: () => pct(way().help.gain / 100), helpPer: () => num(way().help.per, 2), helpT: () => slower(lost(WAYS.help.set)),
  shiftB: () => at(way().shift.B), shiftN: () => pct(way().shift.gain / 100), shiftPer: () => num(way().shift.per, 2), shiftT: () => slower(lost(WAYS.shift.set)),
  weakenB: () => at(way().weaken.B), weakenN: () => pct(way().weaken.gain / 100), weakenPer: () => num(way().weaken.per, 2), weakenT: () => slower(lost(WAYS.weaken.set)),
  barT: () => slower(lost({ "arb.f": 4 })), airT: () => slower(lost({ "aero.r": 110 })), brakeT: () => slower(lost({ "brake.front": 68 })), diffT: () => slower(lost({ "diff.accel": 5 })), diffStep: () => slower(lost({ "diff.accel": 30 })), recipeT: () => slower(lost(RECIPE)),
  diffSlow: () => at(cellsOf(carOf({ "diff.accel": 5 }))[1]!), diffFast: () => at(cellsOf(carOf({ "diff.accel": 5 }))[FAST_MID]!),
  airX: () => p(column("aero.r")[SLOW_IN]!, 3), airY: () => p(column("aero.r")[FAST_MID]!, 3), barX3: () => p(column("arb.r")[SLOW_IN]!, 3), barY3: () => p(column("arb.r")[FAST_MID]!, 3), barX: () => p(column("arb.r")[SLOW_IN]!, 2), barY: () => p(column("arb.r")[FAST_MID]!, 2), frontX: () => p(column("arb.f")[SLOW_IN]!, 2), frontY: () => p(column("arb.f")[FAST_MID]!, 2),
  want: () => p(wanted()), detBars: () => num(column("arb.f")[SLOW_IN]! * column("arb.r")[FAST_MID]! - column("arb.r")[SLOW_IN]! * column("arb.f")[FAST_MID]!, 2), detPair: () => num(solution().det, 2), ratio: () => num(-column("aero.r")[SLOW_IN]! / column("arb.r")[SLOW_IN]!, 3), left: () => num(wanted() / solution().x, 2), x: () => num(solution().x, 1), y: () => num(solution().y, 1),
  pairSlow: () => at(cellsOf(carOf(PAIR))[SLOW_IN]!), pairFast: () => at(cellsOf(carOf(PAIR))[FAST_MID]!), pairT: () => slower(lost(PAIR)), pairTop: () => num((top({}) - top(PAIR)) / KMH, 0, "km/h"), allT: () => slower(lost({ ...PAIR, ...RECIPE })),
  step3: () => p(change("brake.front", -7)[SLOW_IN]!), step3add: () => p((column("brake.front")[SLOW_IN]! * -7) / 3),
  brake0: () => more("slow", "entry", -0.1), brake1: () => more("medium", "entry", -0.1), brake2: () => more("fast", "entry", -0.1), rear0: () => more("slow", "entry", -0.1, carOf(REAR)), rear1: () => more("medium", "entry", -0.1, carOf(REAR)), rear2: () => more("fast", "entry", -0.1, carOf(REAR)), gas0: () => more("slow", "mid", 0.1), gas1: () => more("medium", "mid", 0.1), gas2: () => more("fast", "mid", 0.1),
  rush0: () => p(rush()[0]!), rush1: () => p(rush()[3]!), rush2: () => p(rush()[6]!), bar0: () => p(column("arb.f")[0]!), bar1: () => p(column("arb.f")[3]!), bar2: () => p(column("arb.f")[6]!), mid0: () => p(column("arb.f")[1]!), mid1: () => p(column("arb.f")[4]!), mid2: () => p(column("arb.f")[7]!),
  mass: () => num(COUPE.mass, 0, "kg"), coupeB0: () => aw(0), coupeB3: () => aw(3), coupeB6: () => aw(6),
  coupeFront: () => ms(axle(1, worth(coupe(), "grip", AWAY).cells, cellsOf(coupe()))), coupeRear: () => ms(axle(-1, worth(coupe(), "grip", AWAY).cells, cellsOf(coupe()))),
  recipeHome: () => slower(lost(RECIPE, "ref", AWAY)), recipeAway: () => slower(lost(RECIPE, "coupe", AWAY)), goodT: () => slower(lost(GOOD, "coupe", AWAY)), goodBrake: () => slower(lost({ "brake.front": 74 }, "coupe", AWAY)),
  leanB0: () => at(cellsOf(shifted(LEAN, {}, "coupe"))[0]!), leanGood: () => slower(lostIf(LEAN, GOOD, "coupe", AWAY)), leanBack: () => slower(lostIf(LEAN, { "brake.front": 66 }, "coupe", AWAY)), tightDiff: () => slower(lostIf(TIGHT, { "diff.accel": 5 })),
};
/** 照这一页的办法，轿跑该怎么调 */
export const GOOD: Set = { "brake.front": 74, "arb.f": 4, "arb.r": 4, "diff.accel": 20 };
