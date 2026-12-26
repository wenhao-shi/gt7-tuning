import { GT3 } from "../../../library/index.ts";
import { num, once, share } from "../../kit/format.ts";
import { G, REF } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import { loadAt } from "../brake/index.ts";
import { biteRpm, chokedFlow, HOLES, MOUTHFUL, peakRpm, PEAK_TORQUE, PER_AIR, pistonPull, powerAt, REDLINE, torqueAt } from "./engine.ts";
import { between, labEdge, labEven, OUT, RES, topKmh } from "./lab.ts";
import { AREA, costOf, EFF, edgeAt, evenLength, gain, gainOnTyres, hookAt, K, KG, kgPerPercent, POWER, pushAt, topOf, WAYS, WHEEL } from "./model.ts";
import { LINE_TOP, N_MAX } from "./start.ts";

const kw = (w: number, d = 0) => num(w / 1e3, d, "kW"), kmh = (v: number, d = 0) => num(v * 3.6, d, "km/h"), kn = (x: number) => num(x / 1e3, 1, "kN"), sec = (t: number) => num(t, 2, "秒"), rpm = (n: number) => num(n, 0, "转"), at = (v: number) => v / 3.6;
const best = peakRpm(), secs = (power: number, from: number, to: number, mass = REF.mass) => gain(power, mass, at(from), at(to));
/** 直着开、推到头时，后轴压多重，每个后轮的摩擦系数是多少 */
export const hookMu = once(() => { const N = loadAt(-hookAt(0, 0) / (REF.mass * G)).r / 2; return grip(REF.tyre, N) / N; });
/** 滚动阻力是车重的 1.5% 时，最高车速 */
const rolling = (mass: number) => { let lo = 40, hi = 90; for (let i = 0; i < 40; i++) { const v = (lo + hi) / 2; if (K * v ** 3 + 0.015 * mass * G * v < WHEEL) lo = v; else hi = v; } return lo * 3.6; };
const price = (straight: number) => () => num(kgPerPercent({ radius: 55, straight }), 0, "kg"), even = (radius: number) => () => num(Math.round(evenLength(radius) / 10) * 10, 0, "m"), evenLab = (radius: number) => () => num(Math.round(labEven(radius) / 10) * 10, 0, "m");
const LONG = { radius: 55, straight: 1000 };

export const numbers = {
  /* 发动机 */
  torque: () => num(GT3.engine.value.torque, 0, "N·m"), power: () => kw(POWER), atTorque: () => rpm(PEAK_TORQUE), atPower: () => rpm(best), torqueLess: () => share(1 - torqueAt(best) / torqueAt(PEAK_TORQUE)),
  mouth: () => num(MOUTHFUL * 1e3, 1, "g"), perAir: () => num(PER_AIR / 1e6, 1, "MJ"),
  /* 地面 */
  wheel: () => kw(WHEEL), pushT: () => num(pushAt(powerAt(PEAK_TORQUE) * EFF, at(140)), 0, "N"), pushP: () => num(pushAt(WHEEL, at(140)), 0, "N"),
  /* 空气 */
  area: () => num(AREA, 2, "m²"), top: () => kmh(topOf(WHEEL)), topCut: () => kmh(topOf(WHEEL * 0.7)), topLab: () => kmh(at(topKmh(OUT(100)))), topLabCut: () => kmh(at(topKmh(OUT(70)))), root: () => share(Math.cbrt(0.7)), half: () => share(0.5 ** 3), eighty: () => share(0.8 ** 3),
  t1: () => sec(secs(WHEEL, 50, 100)), t1Tyre: () => sec(gainOnTyres(WHEEL, REF.mass, at(50), at(100))), t2: () => sec(secs(WHEEL, 100, 200)), t3: () => sec(secs(WHEEL, 200, 240)), l1: () => sec(between(OUT(100), 50, 100)), l2: () => sec(between(OUT(100), 100, 200)), l3: () => sec(between(OUT(100), 200, 240)),
  slower: () => num(secs(WHEEL * 0.7, 100, 200) / secs(WHEEL, 100, 200), 2), naive: () => num(1 / 0.7, 2), slowerHigh: () => num(secs(WHEEL * 0.7, 200, 240) / secs(WHEEL, 200, 240), 2),
  rollTop: () => num(topOf(WHEEL) * 3.6 - rolling(REF.mass), 0, "km/h"), rollKg: () => num(rolling(REF.mass) - rolling(REF.mass + 100), 1, "km/h"),
  /* 后轮 */
  mu: () => num(hookMu(), 2), first: () => kn(Math.max(...Array.from({ length: 80 }, (_, i) => OUT(100).drive.push(5 + i * 0.25)))), first70: () => kn(Math.max(...Array.from({ length: 80 }, (_, i) => OUT(70).drive.push(5 + i * 0.25)))), hook: () => kn(hookAt(0, at(60))), edge0: () => kmh(edgeAt(0)), edge1: () => kmh(edgeAt(1)), nMax: () => num(N_MAX, 2, "g"), lineTop: () => num(LINE_TOP, 1, "g"), lab1: () => kmh(at(labEdge(1))), labNoAir: () => kmh(at(labEdge(1, ["air"]))),
  /* 限制器 */
  flow: () => num(chokedFlow(HOLES), 2, "kg"), flowPower: () => kw(chokedFlow(HOLES) * PER_AIR), bite: () => rpm(biteRpm(70)), low0: () => kw(powerAt(3000)), lowO: () => kw(powerAt(3000, { output: 70, restrictor: 100 })), lowR: () => kw(powerAt(3000, { output: 100, restrictor: 70 })),
  o1: () => sec(between(OUT(70), 50, 100)), r1: () => sec(between(RES(70), 50, 100)), o2: () => sec(between(OUT(70), 100, 200)), r2: () => sec(between(RES(70), 100, 200)), o3: () => kmh(at(topKmh(OUT(70)))), r3: () => kmh(at(topKmh(RES(70)))),
  redline: () => rpm(REDLINE), piston: () => num(Math.round(pistonPull(REDLINE) / G / 100) * 100, 0, "倍"),
  /* 减功率还是加配重 */
  kg: () => num(KG, 0, "kg"), cutBy: () => share(1 - 1 / 1.1), even55: even(55), even20: even(20), even130: even(130), lab55: evenLab(55), lab20: evenLab(20), lab130: evenLab(130),
  longP: () => sec(costOf(WAYS.power, LONG).all), longB: () => sec(costOf(WAYS.ballast, LONG).all),
  price300: price(300), price600: price(600), price1000: price(1000), price1500: price(1500),
};
