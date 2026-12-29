import { assess, straight } from "../../../engine/index.ts";
import { num, once, pct, pts } from "../../kit/format.ts";
import { LEAN, lostIf, SHIFTS } from "./doubt.ts";
import { abrupt, habit, throttle } from "./driver.ts";
import { AWAY, cornerOf, sprint, TRACK } from "./lap.ts";
import { carOf, axles, carry, cellsOf, change, column, corner, ends, FAST_MID, FAST_OUT, GOOD, lapOf, lost, PAIR, RECIPE, saved, SLOW_IN, solution, wanted, WAYS, worth, type Set } from "./model.ts";

const KMH = 1 / 3.6, ref = () => carOf(), light = () => carOf({}, "light");
const ms = (x: number) => num(x, 0, "毫秒"), sec = (x: number, digits = 2) => num(x, digits, "秒"), kmh = (v: number) => num(v / KMH, 0, "km/h"), p = (x: number, digits = 1) => pts(x / 100, digits), at = (x: number, digits = 1) => pct(x / 100, digits);
/** 最长的那条直道：从最后一个中速弯出来，一直到减回第一个低速弯的车速 */
export const mainStraight = once(() => {
  const { v } = lapOf(ref()), length = TRACK.at(-1)!.after, v0 = v[v.length - length]!, v1 = v[0]!, was = sprint(ref(), v0, v1, length);
  return { v0, a: was.start, peak: was.peak, full: was.time - sprint(ref(), v0 + KMH, v1, length).time };
});
const grip = once(() => worth(ref(), "grip")), part = (i: number) => { const q = grip().parts[i]!; return q.corner + q.straight; };
/** 只有一根轴的抓地多 1%，重跑一圈。row 是哪种弯的三格：0 低速，1 中速，2 高速 */
const front = once(() => worth(ref(), "front")), rear = once(() => worth(ref(), "rear")), row = ({ cells }: { cells: number[] }, r: number) => cells.slice(3 * r, 3 * r + 3).reduce((a, b) => a + b, 0);
/** 只有一个弯的抓地多 1%，重跑一圈 */
const only = [0, 1, 2, 3, 4, 5].map((i) => once(() => corner(i)));
/** 高速弯开到极限时，前轴分走载荷转移的几成 */
const share = (set: Set = {}) => { const car = carOf(set), e = ends(car, "fast"), { f, r } = assess(car, Math.min(e.f, e.r), cornerOf("fast").radius).transfer; return f / (f + r); };
const cell = (i: number) => at(cellsOf(ref())[i]!), w = (i: number) => num(grip().cells[i]!, 0), aw = (i: number) => at(cellsOf(light())[i]!), top = (set: Set) => straight(carOf(set)).topSpeed;
const base = once(() => ends(ref(), "fast")), way = once(() => Object.fromEntries(Object.entries(WAYS).map(([k, { set }]) => { const e = ends(carOf(set), "fast"), gain = (Math.min(e.f, e.r) / Math.min(base().f, base().r) - 1) * 100; return [k, { B: e.B, up: gain, per: gain / Math.abs(e.B - base().B) }]; })) as Record<keyof typeof WAYS, { B: number; up: number; per: number }>);
const slower = (x: number) => `${x > 0 ? "慢" : "快"} ${Math.abs(x).toFixed(0)} 毫秒`, more = (c: "slow" | "medium" | "fast", phase: "entry" | "mid", by: number, car = ref()) => p(habit(c, phase, by, car) - habit(c, phase, 0, car)), REAR: Set = { "brake.front": 60 };
/** 低速弯出弯，这段路才走了一成 */
const foot = (set: Set = {}) => throttle("slow", 0.1, carOf(set));
const rush = once(() => abrupt(0.8));

export const numbers = {
  lap: () => sec(lapOf(ref()).time, 1), v0: () => kmh(mainStraight().v0), a: () => num(mainStraight().a, 1, "m/s²"), peak: () => kmh(mainStraight().peak), hand: () => num(carry(KMH, mainStraight().v0, mainStraight().a, mainStraight().peak) * 1e3, 1, "毫秒"), full: () => num(mainStraight().full * 1e3, 1, "毫秒"),
  gripAll: () => ms(grip().all), powerAll: () => ms(worth(ref(), "power").all), dragAll: () => ms(worth(ref(), "drag").all), fast5: () => ms(part(4)), after6: () => ms(grip().parts[5]!.straight),
  only1: () => ms(only[0]!().all), only2: () => ms(only[1]!().all), only5: () => ms(only[4]!().all), only6: () => ms(only[5]!().all), exit6: () => ms(only[5]!().parts[5]!.straight),
  B0: () => cell(0), B1: () => cell(1), B2: () => cell(2), B3: () => cell(3), B4: () => cell(4), B5: () => cell(5), B6: () => cell(6), B7: () => cell(7), B8: () => cell(8),
  w0: () => w(0), w1: () => w(1), w2: () => w(2), w3: () => w(3), w4: () => w(4), w5: () => w(5), w6: () => w(6), w7: () => w(7), w8: () => w(8),
  frontMs: () => ms(front().all), rearMs: () => slower(-rear().all), outF: () => ms(front().cells[2]!), outR: () => ms(Math.abs(rear().cells[2]!)), slowF: () => ms(row(front(), 0)), slowR: () => ms(row(rear(), 0)), midF: () => ms(row(front(), 1)), midR: () => slower(-row(rear(), 1)), fastF: () => ms(row(front(), 2)), fastR: () => slower(-row(rear(), 2)),
  shy: () => ms(-saved(ref(), axles(ref(), { f: 0.99, r: 0.99 })).all), lightF: () => ms(worth(light(), "front", AWAY).all), lightR: () => slower(-worth(light(), "rear", AWAY).all), lam0: () => num(share(), 2), lam1: () => num(share(WAYS.shift.set), 2),
  helpPer: () => num(way().help.per, 2), shiftPer: () => num(way().shift.per, 2), weakenPer: () => num(way().weaken.per, 2), helpUp: () => at(way().help.up), shiftUp: () => at(way().shift.up), weakenUp: () => at(way().weaken.up), helpB: () => at(way().help.B), shiftOut: () => at(cellsOf(carOf(WAYS.shift.set))[2]!), helpT: () => slower(lost(WAYS.help.set)), shiftT: () => slower(lost(WAYS.shift.set)),
  barT: () => slower(lost({ "arb.f": 2 })), airT: () => slower(lost({ "aero.f": 120 })), airIn: () => at(cellsOf(carOf({ "aero.f": 120 }))[6]!), brakeT: () => slower(lost({ "brake.front": 68 })), brakeLimit: () => slower(lost({ "brake.front": 68 }, "ref", TRACK, "limit")), diffT: () => slower(lost({ "diff.accel": 5 })), diffStep: () => slower(lost({ "diff.accel": 30 })), recipeT: () => slower(lost(RECIPE)),
  diffLimit: () => slower(lost({ "diff.accel": 5 }, "ref", TRACK, "limit")), asks: () => num(foot().asks, 1, "m/s²"), most36: () => num(foot().most, 1, "m/s²"), most5: () => num(foot({ "diff.accel": 5 }).most, 1),
  diffSlow: () => at(cellsOf(carOf({ "diff.accel": 5 }))[1]!), diffOut: () => at(cellsOf(carOf({ "diff.accel": 5 }))[2]!),
  airX: () => p(column("aero.r")[SLOW_IN]!, 3), airY: () => p(column("aero.r")[FAST_OUT]!, 3), barX3: () => p(column("arb.r")[SLOW_IN]!, 3), barY3: () => p(column("arb.r")[FAST_OUT]!, 3), barX: () => p(column("arb.r")[SLOW_IN]!, 2), barY: () => p(column("arb.r")[FAST_OUT]!, 2), frontX: () => p(column("arb.f")[SLOW_IN]!, 2), frontY: () => p(column("arb.f")[FAST_OUT]!, 2),
  want: () => p(wanted()), detBars: () => num(column("arb.f")[SLOW_IN]! * column("arb.r")[FAST_OUT]! - column("arb.r")[SLOW_IN]! * column("arb.f")[FAST_OUT]!, 2), detPair: () => num(solution().det, 2), ratio: () => num(-column("aero.r")[SLOW_IN]! / column("arb.r")[SLOW_IN]!, 3), left: () => num(wanted() / solution().x, 2), x: () => num(solution().x, 1), y: () => num(solution().y, 1),
  pairSlow: () => at(cellsOf(carOf(PAIR))[SLOW_IN]!), pairFast: () => at(cellsOf(carOf(PAIR))[FAST_OUT]!), pairMid: () => at(cellsOf(carOf(PAIR))[FAST_MID]!), pairT: () => slower(lost(PAIR)), pairTop: () => num((top({}) - top(PAIR)) / KMH, 0, "km/h"), allT: () => slower(lost({ ...PAIR, ...RECIPE })),
  step3: () => p(change("brake.front", -7)[SLOW_IN]!), step3add: () => p((column("brake.front")[SLOW_IN]! * -7) / 3),
  brake0: () => more("slow", "entry", -0.1), brake1: () => more("medium", "entry", -0.1), brake2: () => more("fast", "entry", -0.1), rear0: () => more("slow", "entry", -0.1, carOf(REAR)), rear1: () => more("medium", "entry", -0.1, carOf(REAR)), rear2: () => more("fast", "entry", -0.1, carOf(REAR)), gas0: () => more("slow", "mid", 0.1), gas1: () => more("medium", "mid", 0.1), gas2: () => more("fast", "mid", 0.1),
  rush0: () => p(rush()[0]!), rush1: () => p(rush()[3]!), rush2: () => p(rush()[6]!), bar0: () => p(column("arb.f")[0]!), bar1: () => p(column("arb.f")[3]!), bar2: () => p(column("arb.f")[6]!), mid0: () => p(column("arb.f")[1]!), mid1: () => p(column("arb.f")[4]!), mid2: () => p(column("arb.f")[7]!),
  lightB0: () => aw(0), lightB3: () => aw(3), lightB6: () => aw(6), lightB7: () => aw(7), copyB7: () => at(cellsOf(carOf(RECIPE, "light"))[FAST_MID]!), goodB7: () => at(cellsOf(carOf(GOOD, "light"))[FAST_MID]!),
  recipeHome: () => slower(lost(RECIPE, "ref", AWAY)), recipeAway: () => slower(lost(RECIPE, "light", AWAY)), looseAway: () => slower(lost({ "diff.accel": 5 }, "light", AWAY)), goodT: () => slower(lost(GOOD, "light", AWAY)),
  copyLimit: () => slower(lost(RECIPE, "light", AWAY, "limit")), goodLimit: () => slower(lost(GOOD, "light", AWAY, "limit")),
  goodLeast: () => slower(Math.max(...Object.values(SHIFTS).map((by) => lostIf(by, GOOD, "light", AWAY)))), leanFront: () => slower(lostIf(LEAN, { "aero.f": 110 })),
};
