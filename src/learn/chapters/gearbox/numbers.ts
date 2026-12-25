import { num, once, share } from "../../kit/format.ts";
import { band, OMEGA, peakRpm, REDLINE, topOf, WHEEL } from "../power/index.ts";
import { STRAIGHT } from "./checks.ts";
import { between, labCar, labRun, topKmh } from "./lab.ts";
import { boxOf, evenRpm, EXIT, FREE, GAP, lostBy, lowest, pick, pull, RATIOS, REAL, rpmIn, run, shareAt, spread, sprint, STEEL, STOCK_BOX, tooth, TOP, topFor, TOPS, WIDE, type Real } from "./model.ts";

const sec = (t: number, d = 2) => num(t, d, "秒"), kmh = (v: number) => num(v, 0, "km/h"), rpm = (n: number) => num(Math.round(n / 10) * 10, 0, "转"), rough = (n: number) => num(Math.round(n / 100) * 100, 0, "转"), mpa = (x: number) => num(Math.round(x / 1e7) * 10, 0, "MPa");
const step = (k: number) => RATIOS[k]! / RATIOS[k + 1]!, even = RATIOS.slice(0, 5).map((_, k) => evenRpm(step(k))), dip = (k: number) => 1 - shareAt(even[k]!);
const topLab = (top: number) => () => kmh(topKmh(labCar({ "gear.top": top }))), accLab = (top: number) => () => sec(between(labCar({ "gear.top": top }), 100, 200));
const late = (n: number) => () => sec(sprint(STOCK_BOX, 100, 200, FREE, n) - sprint(STOCK_BOX, 100, 200));
/** 从 72 到 274 km/h，平均送出几成功率 */
const mean = once(() => { let s = 0, w = 1; for (let i = 0; i < 1000; i++) { const x = pick(STOCK_BOX, 72 + (i + 0.5) * 0.202).share; s += x / 1000; w = Math.min(w, x); } return { s, w }; });
const long = (m: number) => ({ low: () => num(lowest(m), 0), end: () => num(run(boxOf(lowest(m)), m).end, 0), rev: () => num(Math.round(run(boxOf(lowest(m)), m).rpm / 100) * 100, 0), rule: () => num(topFor(run(boxOf(lowest(m)), m).end), 0) });
const s500 = long(500), s1000 = long(1000), s1500 = long(1500), lost = (top: number) => () => sec(lostBy(STRAIGHT)[TOPS.indexOf(top)]!);
const gears = (count: number, real: Real) => sprint(spread(1, undefined, undefined, count), 75, 250, real), more = (count: number, real: Real) => () => num(gears(count, real) - gears(6, real), 2).replace(/^(?=[\d])/, "+").replace(/^[+−]0\.00$/, "0.00");
const labStart = (r: number) => () => sec(between(labCar({ "gear.1": r }), 50, 100));
const extra = (real: Real) => sprint(STOCK_BOX, 100, 200, real) - sprint(STOCK_BOX, 100, 200), heavy = (k: number) => REAL.inertia * ((REDLINE * OMEGA) / (STOCK_BOX[k]! / 3.6)) ** 2;

export const numbers = {
  /* 好用的一段 */
  bandLo: () => rough(band(0.95)[0]), bandHi: () => rough(band(0.95)[1]), bandTimes: () => num(band(0.95)[1] / band(0.95)[0], 1), needTimes: () => num(topKmh(labCar()) / 72, 1), redline: () => rpm(REDLINE), peak: () => rpm(peakRpm()),
  first: () => num(RATIOS[0]!, 2), sixth: () => num(RATIOS[5]!, 2), mean: () => share(mean().s, 1), worst: () => share(mean().w),
  /* 换挡 */
  tip2: () => kmh(STOCK_BOX[1]!), n23: () => rpm(even[1]!), a23: () => rpm(even[1]! / step(1)), v23: () => kmh((STOCK_BOX[1]! * even[1]!) / REDLINE), low: () => rough(even[4]!), high: () => rough(even[0]!),
  s6000: late(6000), sPeak: late(peakRpm()), s7000: late(7000), sRed: late(REDLINE),
  /* 一步多大 */
  step12: () => num(step(0), 2), step56: () => num(step(4), 2), dip12: () => share(dip(0), 1), dip56: () => share(dip(4), 1), calc12: () => share((3 / 4) * Math.log(step(0)) ** 2, 1), calc56: () => share((3 / 4) * Math.log(step(4)) ** 2, 1),
  tip1: () => kmh(STOCK_BOX[0]!), third: () => kmh(spread(1)[2]!), thirdGeo: () => kmh(spread(0)[2]!), geoMore: () => sec(sprint(spread(0), 100, 250) - sprint(spread(1), 100, 250)), stockMore: () => sec(sprint(STOCK_BOX, 100, 250) - sprint(spread(1), 100, 250)), all250: () => sec(sprint(spread(1), 100, 250), 1),
  /* 终传 */
  exit: () => kmh(EXIT), ideal: () => kmh((topOf(WHEEL) * 3.6 * REDLINE) / peakRpm()), idealTop: () => kmh(topOf(WHEEL) * 3.6),
  t220: topLab(220), t250: topLab(250), t290: topLab(290), t340: topLab(340), a220: accLab(220), a250: accLab(250), a290: accLab(290), a340: accLab(340),
  lost220: lost(220), lost240: lost(240), lost340: lost(340), low5: s500.low, end5: s500.end, rule5: s500.rule, low10: s1000.low, end10: s1000.end, rev10: s1000.rev, rule10: s1000.rule, low15: s1500.low, end15: s1500.end, rule15: s1500.rule,
  lab220: () => sec(labRun(labCar({ "gear.top": 220 }), EXIT, STRAIGHT).t - labRun(labCar({ "gear.top": 290 }), EXIT, STRAIGHT).t), ruleRev: () => rough(REDLINE / 1.1),
  /* 齿 */
  gap: () => num(GAP * 1e3, 0, "mm"), wide: () => num(WIDE * 1e3, 0, "mm"), force1: () => num(tooth(RATIOS[0]!).force / 1e3, 0, "kN"), stress1: () => mpa(tooth(RATIOS[0]!).stress), stress6: () => mpa(tooth(RATIOS[5]!).stress), steel: () => mpa(STEEL), better: () => mpa(tooth(RATIOS[0]!, 0.11, 0.036).stress),
  /* 几个挡 */
  g3: more(3, FREE), g4: more(4, FREE), g5: more(5, FREE), g8: more(8, FREE), g12: more(12, FREE), r3: more(3, REAL), r4: more(4, REAL), r5: more(5, REAL), r8: more(8, REAL), r12: more(12, REAL),
  /* 真车多付的 */
  toll: () => sec(REAL.pause + (REAL.inertia * ((even[1]! * OMEGA) ** 2 - ((even[1]! / step(1)) * OMEGA) ** 2)) / (2 * WHEEL)), tollAll: () => sec(extra(REAL)), tollPause: () => sec(extra({ pause: REAL.pause, inertia: 0 })), heavy1: () => num(heavy(0), 0, "kg"), heavy6: () => num(heavy(5), 0, "kg"),
  real220: () => sec(sprint(boxOf(220), 100, 200, REAL)), real250: () => sec(sprint(boxOf(250), 100, 200, REAL)), real290: () => sec(sprint(STOCK_BOX, 100, 200, REAL)), real340: () => sec(sprint(boxOf(340), 100, 200, REAL)),
  /* 1 挡 */
  first26: labStart(2.6), first29: labStart(2.9), first315: labStart(3.15), first37: labStart(3.7), from50: () => rpm(rpmIn(STOCK_BOX[0]!, 50)),
  /* 坐在车里的感觉 */
  feelShort: () => num(pull(boxOf(220)[1]!, 90) / 9.81, 2, "g"), feelBack: () => num(pull(boxOf(340)[0]!, 90) / 9.81, 2, "g"), feelLong: () => num(pull(boxOf(340)[1]!, 90) / 9.81, 2, "g"),
};
