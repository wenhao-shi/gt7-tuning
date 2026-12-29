import { buildCar } from "../../../assembly/index.ts";
import { tyresOf } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { degree, num, once, pct, radian, share } from "../../kit/format.ts";
import { balance, limits, plain } from "../../model/car.ts";
import { G, RADIUS, REF } from "../../model/reference.ts";
import { nameOf, type Bars } from "../arb/index.ts";
import { LUMP } from "../ballast/index.ts";
import { drive, ninety, reachIn, when, type Way } from "./drive.ts";
import { EASY, edgeWith, growth, pushOnly } from "./lab.ts";
import { CALM, critical, fineEdge, grips, lag, left, need, smallEdge, speedAt, stiff, topOf } from "./model.ts";
import { ASK, HELD } from "./start.ts";

/** λ 是 0.46、开到 1.30 g 的那一点上，前后各有多硬，临界车速多少 km/h */
export const asked = grips((n) => need(ASK.lam, n), ASK.n);
export const askedSpeed = critical(asked) * 3.6;
const V = 100 / 3.6, ms = (s: number) => num(s * 1000, 0, "ms"), g = (n: number | null) => (n === null ? "一直回得来" : num(n, 2, "g")), kmh = (v: number) => num(v * 3.6, 0, "km/h");
const straight = grips((n) => need(0.5, n), 0.001), [slow, , fast] = CORNERS.map((c) => c.radius) as [number, number, number];
const lam = ASK.lam, half = (s: number) => Math.LN2 / Math.abs(s), stock = buildCar(DEFAULT_SETUP), easy = buildCar({ ...DEFAULT_SETUP, ...EASY });
/** 前弹簧最软的那辆车，在快弯里再改一样 */
const also = (setup: Partial<Setup>) => () => g(edgeWith({ ...EASY, ...setup }, fast).edge);
export const SOFT: Bars = { f: 1, r: 7 }, STIFF: Bars = { f: 6, r: 1 };
const bars = (b: Bars): Partial<Setup> => ({ "arb.f": b.f, "arb.r": b.r });
export const HARD = { bump: 150, rebound: 150 }, LIMP = { bump: 10, rebound: 10 }, TOE = 0.5;
/** 过同一个 0.8 g 的弯，车头多久转到九成 */
const timed = (way: Partial<Way>) => once(() => ms(ninety(reachIn(0.8, { v: V, ...way }))));
const toe = (f: number, r: number) => ({ toe: { f: radian(f), r: radian(r) } });
/** 同样一下方向（2.5°），前后减振器各调到一头 */
export const flick = (way: Partial<Way> = {}) => drive({ v: V, steer: radian(2.5), ...way });
const both = once(() => ({ a: flick({ valve: { f: HARD, r: LIMP } }), b: flick({ valve: { f: LIMP, r: HARD } }), was: flick() }));
const slipAt = (setup: Partial<Setup>) => { const v2 = V ** 2; return num(degree(tyresOf(buildCar({ ...DEFAULT_SETUP, ...setup }))({ curvature: (0.8 * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip.f), 1) + "°"; };
const tyreWith = (full: number) => ({ ...REF, tyre: { ...REF.tyre, full: radian(full) } });
export const pushed = once(() => pushOnly(edgeWith(EASY, fast).balance, fast)), alike = once(() => { let lo = 0.4, hi = 0.51; const want = edgeWith(EASY, fast).balance; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (topBalance(m) < want) lo = m; else hi = m; } return lo; });
export const topBalance = (x: number) => balance(limits(plain(REF, x)));

export const numbers = {
  /* 刚打方向 */
  kap: () => num(LUMP, 2), cF: () => num(straight.f, 0), cR: () => num(straight.r, 0), c: () => num(CALM, 0), tau: () => ms(lag(V)), nine: () => num(Math.LN10 * lag(V), 2, "秒"), nineFast: () => num(Math.LN10 * lag(2 * V), 2, "秒"),
  way: () => num(Math.LN10 * lag(V) * V, 0, "m"), wayFast: () => num(Math.LN10 * lag(2 * V) * 2 * V, 0, "m"), rearNine: () => num(3.89 * lag(V), 2, "秒"), whole: () => num(ninety(drive({ v: V, steer: radian(0.25), within: 1e-3, time: 3 })), 2, "秒"),
  ease: () => num(CORNERS[1]!.ease / V, 1, "秒"), relax: () => share(0.45 / V / lag(V)),
  /* 推一下 */
  odd: () => kmh(critical(grips((n) => need(0.51, n), 0.4))), top0: () => num(topOf(0.51), 3), top1: () => num(topOf(lam), 3), bal: () => pct(topBalance(lam)),
  own: () => num(stiff(lam, HELD)[0]![0]!, 1), other: () => num(-stiff(lam, HELD)[1]![0]!, 1),
  askF: () => num(asked.f, 1), askR: () => num(asked.r, 1), askV: () => num(askedSpeed, 0, "km/h"), car: () => kmh(speedAt(ASK.n, RADIUS)), edge: () => num(smallEdge(lam, RADIUS)!, 2, "g"), edgeLost: () => share(1 - smallEdge(lam, RADIUS)! / topOf(lam), 1), edgeEven: () => num(fineEdge(0.51, RADIUS)!, 3, "g"), evenLost: () => share(1 - fineEdge(0.51, RADIUS)! / topOf(0.51), 1),
  edgeFast: () => num(smallEdge(lam, fast)!, 2, "g"), vSlow: () => kmh(speedAt(1.25, RADIUS)), vFast: () => kmh(speedAt(1.25, fast)), hold: () => kmh(critical(grips((n) => need(lam, n), 1.25))), rest: () => num(left(lam, fast, 3), 1),
  full6: () => num(smallEdge(lam, RADIUS, tyreWith(6))!, 2, "g"), full10: () => num(smallEdge(lam, RADIUS, tyreWith(10))!, 2, "g"),
  /* 整车 */
  ...Object.fromEntries(([["S", slow], ["M", RADIUS], ["F", fast]] as const).flatMap(([k, r]) => [[`B${k}`, () => pct(edgeWith({}, r).balance)], [`top${k}`, () => num(edgeWith({}, r).limit, 2, "g")], [`edge${k}`, () => g(edgeWith({}, r).edge)], [`easyB${k}`, () => pct(edgeWith(EASY, r).balance)], [`easyTop${k}`, () => num(edgeWith(EASY, r).limit, 2, "g")], [`easyEdge${k}`, () => g(edgeWith(EASY, r).edge)], [`back${k}`, () => num(half(growth(stock, r, 0.98)), 2, "秒")]])) as Record<`${"B" | "top" | "edge" | "easyB" | "easyTop" | "easyEdge" | "back"}${"S" | "M" | "F"}`, () => string>,
  springF: () => num(DEFAULT_SETUP["spring.f"], 0), springSoft: () => num(EASY["spring.f"]!, 0, "N/mm"), lostEasy: () => share(edgeWith(EASY, fast).lost, 1), lostSmall: () => share(1 - smallEdge(alike(), fast)! / topOf(alike()), 1), lostPush: () => share(pushed().lost, 1),
  double95: () => num(half(growth(easy, fast, 0.95)), 2, "秒"), double98: () => num(half(growth(easy, fast, 0.98)), 2, "秒"), wait: () => num(Math.exp(0.3 * growth(easy, fast, 0.98)), 1, "倍"),
  /* 车身歪过去 */
  shareA: () => share(when(both().a, 0.1).share), shareB: () => share(when(both().b, 0.1).share), lateEnd: () => num(both().was.at(-1)!.rear, 2, "g"),
  asideGap: () => num((when(both().b, 1).aside - when(both().a, 1).aside) * 100, 0, "cm"), aside: () => num(when(both().was, 1).aside, 1, "m"), turnGap: () => share(when(both().b, 0.2).turn / when(both().a, 0.2).turn - 1, 1),
  slipIn: () => slipAt({ "toe.f": TOE }), slipOut: () => slipAt({ "toe.f": -TOE }),
  /* 一张表 */
  soft: () => nameOf(SOFT), stiff: () => nameOf(STIFF), tStock: timed({}), tSoft: timed({ bars: SOFT }), tStiff: timed({ bars: STIFF }), tFi: timed(toe(TOE, 0)), tFo: timed(toe(-TOE, 0)), tRi: timed(toe(0, TOE)), tRo: timed(toe(0, -TOE)), tDa: timed({ valve: { f: HARD, r: LIMP } }), tDb: timed({ valve: { f: LIMP, r: HARD } }), tYa: timed({ kappa: LUMP * 0.85 }), tYb: timed({ kappa: LUMP * 1.15 }),
  /* 右边一栏：前弹簧最软的车，快弯 */
  eSoft: also(bars(SOFT)), eStiff: also(bars(STIFF)), eFi: also({ "toe.f": TOE }), eFo: also({ "toe.f": -TOE }), eRi: also({ "toe.r": TOE }), eRo: also({ "toe.r": -TOE }),
};
