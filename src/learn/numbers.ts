import { assess, stanceOf, tyresOf, type Axle } from "../engine/index.ts";
import { solve } from "../assembly/index.ts";
import { GT3 } from "../library/index.ts";
import { arbState, bladeAngle } from "../parts/index.ts";
import { BAR_ARM, barK, barRate, G, neutralShare, REF, setupOf, shareOf, simple, springK, STEPS, STOCK, TYRE, WHEEL_RATE, type Bars } from "./car.ts";
import { carOf, full, ladder, RADIUS, type CauseId } from "./gap.ts";
import { balance, limits, moved, type SimpleCar } from "./sim/car.ts";
import { axleGrip, grip } from "./sim/tyre.ts";

/*
 * 正文里引用的每一个算出来的数。正文不手写数字，都从这里取，所以不会和计算对不上；
 * learn.test.tsx 另外把每一个写出来的样子钉死：车或算法一变，测试就提醒去重读那段文字。
 */
const num = (x: number, digits = 0, unit = "") => `${(Object.is(x, -0) ? 0 : x).toFixed(digits).replace("-", "−")}${unit && ` ${unit}`}`;
/** 带正负号的百分数 */
export const pct = (x: number, digits = 1) => { const t = (x * 100).toFixed(digits); return `${Number(t) > 0 ? "+" : ""}${t.replace("-", "−")}%`; };
/** 百分点 */
export const pts = (x: number, digits = 1) => pct(x, digits).slice(0, -1);
const share = (x: number, digits = 0) => `${(x * 100).toFixed(digits)}%`;

const a = TYRE.mu0 * (1 + TYRE.s), b = (TYRE.mu0 * TYRE.s) / TYRE.N0, W = REF.mass * G, Wf = W * REF.frontWeight, front = GT3.arb.f.value;
/** 用到才算，算过就记住：读第一页时不必等第三页的四十二种档位 */
const once = <T,>(make: () => T) => { let v: { is: T } | undefined; return () => (v ??= { is: make() }).is; };
const stock = simple(STOCK), star = neutralShare(), real = once(() => full(STOCK)), gap = once(() => ladder(STOCK));
const step = (id: CauseId) => gap().steps.find((s) => s.id === id)!.by;
/** 完整模型里极限最高的那一对档位 */
export const EVERY: Bars[] = Array.from({ length: STEPS.f }, (_, f) => Array.from({ length: STEPS.r }, (_, r) => ({ f: f + 1, r: r + 1 }))).flat();
export const best = once(() => EVERY.reduce((x, y) => (full(y).limit > full(x).limit ? y : x)));
/** 简单模型的变化是完整模型的几倍，42 种档位一起看（过原点的最小二乘） */
const slope = () => { let xy = 0, xx = 0; for (const s of EVERY) { const x = simple(s).balance - stock.balance, y = full(s).balance - real().balance; xy += x * y; xx += x * x; } return xy / xx; };

/** 第三页那辆没见过的车：一辆高一点、窄一点、重一点、车头更重的轿跑 */
export const COUPE: SimpleCar = { ...REF, mass: 1600, frontWeight: 0.54, cgHeight: 0.5, track: 1.6 };
/** 猜的那一下：前杆调到最软，后杆调到最硬 */
export const SWING: Bars = { f: 1, r: STEPS.r };
const swing = (f: typeof simple | typeof full, car: SimpleCar) => f(SWING, car).balance - f(STOCK, car).balance;
const worth = (car: SimpleCar) => (8 * b * 1.4 * car.mass * G * (car.cgHeight / car.track) ** 2);
/** 重心高到这里，防倾杆就不灵了 */
export const TALL: SimpleCar = { ...COUPE, cgHeight: 0.62 };
const frontOnly = (car: SimpleCar) => full({ f: STEPS.f, r: STOCK.r }, car).balance - full({ f: 1, r: STOCK.r }, car).balance;
const table = (s: Bars) => solve(setupOf(s)).table[1].cells;
const polar = (x: typeof front) => (Math.PI / 32) * (x.od ** 4 - (x.od - 2 * x.wall) ** 4);
const solid = ((32 * polar(front)) / Math.PI) ** 0.25;
/** 只算管子、只算平放的胳膊时，前杆的杆端刚度 */
const part = (which: "tube" | "blade", s: number) => { const x = arbState(front, s, 1e-3); return x.force / (1e-3 * (which === "tube" ? x.tubeShare : 1 - x.tubeShare)); };
/** 中速弯弯中、开到极限时，车身停在哪 */
const atLimit = once(() => stanceOf(carOf(STOCK))(real().limit * G * RADIUS, 0, real().limit * G));
/** 两个后轮各往前推多少 N：内侧、外侧 */
const rear = (n: number) => tyresOf(carOf(STOCK))({ curvature: 1 / RADIUS, curvatureRate: 0, v2: n * G * RADIUS, ax: 0 }).now.fx.slice(2);
/** 前轴用满时是几个 g。平衡是两根轴极限的比，后轴的极限就是整车的 */
const frontEnd = () => real().limit / (1 + real().balance);
/** 前防倾杆端头这时走了多远 m */
const barTravel = () => (BAR_ARM * (atLimit().travel[1] - atLimit().travel[0])) / REF.track;
const at1g = (s: Bars) => assess(carOf(s), 1, RADIUS), all1g = once(() => at1g(STOCK).transfer);
const degree = (rad: number) => (rad * 180) / Math.PI;

const MAKE = {
  /* 第一页 */
  n100: () => num((100 / 3.6) ** 2 / RADIUS / G, 2), v100: () => "100 km/h", radius: () => num(RADIUS, 0, "m"),
  ninety: () => `${(8 * (1 - 0.1 ** (1 / 3))).toFixed(1)}°`, trackOverR: () => share(REF.track / RADIUS), mu0: () => `${TYRE.mu0}`, s: () => `${TYRE.s}`,
  a: () => num(a, 2), bk: () => num(b * 1000, 3), peak: () => num(a / (2 * b), 0, "N"), heavy: () => num(Math.max(...atLimit().load), 0, "N"),
  muLight: () => num(grip(TYRE, 1000) / 1000, 2), muHeavy: () => num(grip(TYRE, 6000) / 6000, 2),
  Wf: () => num(Wf, 0, "N"), evenF: () => num(axleGrip(TYRE, Wf, 0), 0, "N"), delta5: () => num(Math.sqrt((0.05 * axleGrip(TYRE, Wf, 0)) / (2 * b)), 0, "N"), sum1: () => num(moved(REF, 1), 0, "N"), sum1kg: () => num(moved(REF, 1) / G, 0, "kg"),
  star: () => num(star, 2), starLimit: () => num(limits(REF, star).f, 2), flat: () => pct(balance(limits({ ...REF, cgHeight: 1e-6 }, 0.5))),
  /* 第二页 */
  kwF: () => num(WHEEL_RATE.f / 1000, 0, "N/mm"), kwR: () => num(WHEEL_RATE.r / 1000, 0, "N/mm"), KsF: () => num(springK("f") / 1000, 0), KsR: () => num(springK("r") / 1000, 0),
  springOnly: () => num(springK("f") / (springK("f") + springK("r")), 3),
  fourth: () => share(1.1 ** 4 - 1), upright: () => num((front.width / front.thick) ** 2, 1), tubeOnly: () => num(part("tube", 1) / 1000, 0, "N/mm"), bladeFlat: () => num(part("blade", 1) / 1000, 0, "N/mm"),
  soft: () => num(barRate("f", 1) / 1000, 0, "N/mm"), hard: () => num(barRate("f", STEPS.f) / 1000, 0, "N/mm"), times: () => num(barRate("f", STEPS.f) / barRate("f", 1), 2),
  solid: () => num(solid * 1000, 1, "mm"), heavier: () => num(solid ** 2 / (front.od ** 2 - (front.od - 2 * front.wall) ** 2), 1),
  shear: () => num(arbState(front, STOCK.f, barTravel()).shear / 1e6, 0, "MPa"), e: () => num(BAR_ARM, 2, "m"), half: () => num(REF.track / 2, 2, "m"),
  endF: () => num(barRate("f", STOCK.f) / 1000, 0, "N/mm"), squared: () => num((BAR_ARM / (REF.track / 2)) ** 2, 2), atWheel: () => num((barRate("f", STOCK.f) * (BAR_ARM / (REF.track / 2)) ** 2) / 1000, 0, "N/mm"),
  KbF: () => num(barK("f", STOCK.f) / 1000, 0), KbR: () => num(barK("r", STOCK.r) / 1000, 0), lam: () => num(shareOf(STOCK), 3),
  lamMin: () => num(shareOf(SWING), 3), lamMax: () => num(shareOf({ f: STEPS.f, r: 1 }), 3), barPart: () => share((barK("f", STOCK.f) + barK("r", STOCK.r)) / (springK("f") + springK("r") + barK("f", STOCK.f) + barK("r", STOCK.r))),
  /* 第三页 */
  B: () => pct(stock.balance), realB: () => pct(real().balance), off: () => pct(gap().from.balance, 2), Bfine: () => pct(stock.balance, 2), gap: () => num((stock.balance - real().balance) * 100, 1),
  realShare: () => num(real().share, 3), splitBy: () => pts(step("links") + step("squash") + step("lean")), pushBy: () => pts(step("push")), diffBy: () => pts(step("diff")), airBy: () => pts(step("air")), camberBy: () => pts(step("camber")),
  rcF: () => num(carOf(STOCK).axle.f.rollCenter * 1000, 0, "mm"), rcR: () => num(carOf(STOCK).axle.r.rollCenter * 1000, 0, "mm"), linksBy: () => pts(step("links")), squashBy: () => pts(step("squash")), leanBy: () => pts(step("lean")), toeBy: () => pts(step("toe")),
  bestLean: () => `${degree(GT3.tyre.value.camberBest).toFixed(0)}°`, camF: () => `${degree(carOf(STOCK).axle.f.camber).toFixed(1)}°`, camR: () => `${degree(carOf(STOCK).axle.r.camber).toFixed(1)}°`, pushN: () => num(rear(real().limit).reduce((x, y) => x + y), 0, "N"),
  fxIn: () => num(rear(frontEnd())[0]!, 0, "N"), fxOut: () => num(rear(frontEnd())[1]!, 0, "N"), airF: () => num(atLimit().downF, 0, "N"), airR: () => num(atLimit().downR, 0, "N"),
  need: () => pts(-real().balance), needS: () => pts(-real().balance / slope()),
  extra: () => num(all1g().f + all1g().r - moved(REF, 1), 0, "N"), pushOther: () => pts(ladder(STOCK, ["push", "links", "squash", "lean", "camber", "diff", "air", "toe"]).steps[0].by),
  slope: () => num(slope(), 2), dShare: () => num((full({ f: STEPS.f, r: 1 }).share - full(SWING).share) / (shareOf({ f: STEPS.f, r: 1 }) - shareOf(SWING)), 2),
  combos: () => `${EVERY.length}`, best: () => `D${best().f} / D${best().r}`, bestLimit: () => num(full(best()).limit, 2), bestB: () => pct(full(best()).balance, 2),
  softB: () => pct(full({ f: 1, r: 1 }).balance), hardB: () => pct(full({ f: STEPS.f, r: STEPS.r }).balance), softRoll: () => `${degree(at1g({ f: 1, r: 1 }).roll).toFixed(2)}°`, hardRoll: () => `${degree(at1g({ f: STEPS.f, r: STEPS.r }).roll).toFixed(2)}°`,
  worth: () => num(worth(REF), 2), worthModel: () => num((stock.balance - simple(SWING).balance) / (shareOf(STOCK) - shareOf(SWING)), 2), worthTimes: () => num(worth(COUPE) / worth(REF), 1),
  swingTimes: () => num(swing(full, COUPE) / swing(full, REF), 1), swingTimesS: () => num(swing(simple, COUPE) / swing(simple, REF), 1),
  frontCoupe: () => num(frontOnly(COUPE) * 100, 1), frontTall: () => num(frontOnly(TALL) * 100, 1), tall: () => num(TALL.cgHeight, 2, "m"),
  exit: () => pct(table(STOCK).exit.balance), exitLow: () => pct(table(SWING).exit.balance), exitHigh: () => pct(table({ f: STEPS.f, r: 1 }).exit.balance),
};
export type NumId = keyof typeof MAKE;
export const NUM_IDS = Object.keys(MAKE) as NumId[];
const said: Partial<Record<NumId, string>> = {};
/** 正文里写出来的样子 */
export const quote = (id: NumId) => (said[id] ??= MAKE[id]());

export const angleOf = (a: Axle, s: number) => degree(bladeAngle(GT3.arb[a].value, s));
