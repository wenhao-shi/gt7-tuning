import { bump, stanceOf } from "../../../engine/index.ts";
import { BUMPS, GT3 } from "../../../library/index.ts";
import { springState, wireOf } from "../../../parts/index.ts";
import { degree, num, once, pct, pts, share } from "../../kit/format.ts";
import { at, atLimit, carOf, engine } from "../../model/gap.ts";
import { G, REF } from "../../model/reference.ts";
import { barK, STEPS, SWING } from "../arb/index.ts";
import { press, rest } from "./bench.ts";
import { twistPerTurn, WIRE } from "./coil.ts";
import { brakeLoad, brakeOf, cornerMass, extraOf, FIXED, GOAL, goalRate, hertzOf, RATIO, REACH, rollAngle, rollStiffness, shareOf, simple, SOFT, STOCK, toSetup, tyreRoll, wheelRateOf, TYRE_RATE } from "./model.ts";

const spec = GT3.spring.value, soft = toSetup({ ...STOCK, f: SOFT }), fixed = toSetup(FIXED), softest = toSetup({ ...STOCK, f: REACH.f[0] }), rate = (x: number) => num(x / 1000, 0, "N/mm"), roll = (x: number) => num(x / 1000, 0);
const f = rollStiffness("f"), r = rollStiffness("r"), [low, high] = REACH.f;
/** 频率是 hz 时，每 1 g 移动多少 mm */
const sag = (hz: number) => num((G / (2 * Math.PI * hz) ** 2) * 1000, 0, "mm");
/** 前弹簧 k N/mm 时：200 km/h 直线、刹车 1 g，车头各沉多少 m；粗糙路面上，前轮的接地力波动占静载几成 */
const V200 = (200 / 3.6) ** 2, ride = (k: number) => carOf(at({ "spring.f": k }));
const sinks = (k: number) => num(-stanceOf(ride(k))(V200, 0, 0).zf * 1000, 0, "mm"), dives = (k: number) => num(-stanceOf(ride(k))(1e-6, -G, 0).zf * 1000, 0, "mm");
const shakes = (k: number) => { const [a, b] = bump(ride(k), BUMPS.find((b) => b.id === "rough")!).variation; return share((a + b) / 2); };
/** 后弹簧开到极限时压得最短，换成 n 圈：钢丝里的剪应力、一根多重 */
const deepest = once(() => (cornerMass("r") * G * RATIO.r) / (STOCK.r * 1000) + atLimit(at()).travel[3] / RATIO.r);
const coils = (n: number) => { const s = { ...spec, active: n, turns: n + 2 }, d = wireOf(s, STOCK.r * 1000); return { stress: num(springState(s, STOCK.r * 1000, deepest()).shear / 1e6, 0, "MPa"), mass: num(7850 * (Math.PI / 4) * d ** 2 * Math.PI * (s.id + d) * s.turns, 1, "kg") }; };
const real = (setup: object, radius: number) => pct(engine(at(setup, REF, radius)).balance), limit = (setup: object, radius: number) => num(engine(at(setup, REF, radius)).limit, 2);
/** 没见过的那辆车：前轴压着六成重量 */
const byHertz = (w: number, a: number, b: number) => num((w * a ** 2) / (w * a ** 2 + (1 - w) * b ** 2), 2);
/** 车身歪出去的那一份和侧倾刚度比，只有弹簧时：只看高、宽、频率 */
const lean = (h: number, T: number, hz: number) => (4 * G * h) / (T * 2 * Math.PI * hz) ** 2;

export const numbers = {
  ksF: () => rate(STOCK.f * 1000), ksR: () => rate(STOCK.r * 1000), kwF: () => rate(wheelRateOf("f")), msF: () => num(cornerMass("f"), 0, "kg"), hzF: () => num(hertzOf("f"), 2, "Hz"), hzR: () => num(hertzOf("r"), 2, "Hz"), sagF: () => sag(hertzOf("f")),
  brake: () => num(brakeOf(), 2), brakeSag: () => num((brakeLoad() / wheelRateOf("f")) * 1000, 0, "mm"), brakeTyre: () => num((brakeLoad() / TYRE_RATE) * 1000, 0, "mm"),
  inner: () => num(spec.id * 1000, 0, "mm"), wireR: () => num(wireOf(spec, STOCK.r * 1000) * 1000, 1, "mm"), stiffer: () => num(STOCK.f / STOCK.r, 1), thicker: () => share(WIRE / wireOf(spec, STOCK.r * 1000) - 1), twist: () => `${degree(twistPerTurn()).toFixed(1)}°`,
  few: () => coils(4).stress, fewKg: () => coils(4).mass, now: () => coils(8).stress, nowKg: () => coils(8).mass, many: () => coils(12).stress, manyKg: () => coils(12).mass,
  i: () => num(RATIO.f, 3), i2: () => num(RATIO.f ** 2, 2), goal: () => num(GOAL, 1, "Hz"), goalK: () => num(goalRate(), 0, "N/mm"), softK: () => rate(SOFT * 1000), square: () => num((GOAL / hertzOf("f")) ** 2, 2),
  splitHz: () => num((REF.frontWeight * hertzOf("f") ** 2) / (REF.frontWeight * hertzOf("f") ** 2 + (1 - REF.frontWeight) * hertzOf("r") ** 2), 2), other: () => byHertz(0.6, 2.2, 2.6), otherUp: () => byHertz(0.6, 2.2, 2.9),
  kt: () => rate(TYRE_RATE), Kt: () => roll(tyreRoll()), KF: () => roll(f.both), KR: () => roll(r.both), KxF: () => roll(f.real), KxR: () => roll(r.real), leftF: () => share(f.real / f.both), leftR: () => share(r.real / r.both), lamX: () => num(shareOf(), 3),
  squash: () => pct(simple({}, REF, false).balance), lift: () => num((REF.mass * G * REF.cgHeight) / 1000, 1), sumX: () => roll(f.real + r.real), extra: () => share(extraOf() - 1, 1), B: () => pct(simple().balance), leanBy: () => pts(simple().balance - simple({}, REF, false).balance, 2), roll1: () => `${degree(rollAngle(1)).toFixed(2)}°`,
  leanRef: () => share(lean(REF.cgHeight, REF.track, (hertzOf("f") + hertzOf("r")) / 2), 1), leanSuv: () => share(lean(0.7, 1.6, 1.3)),
  // 第二个实验
  softB: () => pct(simple(soft).balance), softLam: () => num(shareOf(soft), 3), fixB: () => pct(simple(fixed).balance), need: () => num((f.both - rollStiffness("f", soft).spring) / 1000, 0), KsF: () => roll(f.spring), KsSoft: () => roll(rollStiffness("f", soft).spring), KbF: () => roll(f.bar), KbHard: () => roll(rollStiffness("f", fixed).bar),
  a20: () => real({}, 20), a55: () => real({}, 55), a130: () => real({}, 130), b20: () => real(soft, 20), b55: () => real(soft, 55), b130: () => real(soft, 130), c20: () => real(fixed, 20), c55: () => real(fixed, 55), c130: () => real(fixed, 130),
  la20: () => limit({}, 20), la55: () => limit({}, 55), la130: () => limit({}, 130), lb20: () => limit(soft, 20), lb55: () => limit(soft, 55), lb130: () => limit(soft, 130), ld20: () => limit(softest, 20), ld55: () => limit(softest, 55), ld130: () => limit(softest, 130),
  // 弹簧管、杆不管的
  kLow: () => rate(low * 1000), kHigh: () => rate(high * 1000), hzLow: () => num(hertzOf("f", { "spring.f": low }), 2, "Hz"), hzHigh: () => num(hertzOf("f", { "spring.f": high }), 2, "Hz"),
  sinkLow: () => sinks(low), sinkNow: () => sinks(STOCK.f), sinkHigh: () => sinks(high), diveLow: () => dives(low), diveNow: () => dives(STOCK.f), diveHigh: () => dives(high), shakeLow: () => shakes(low), shakeNow: () => shakes(STOCK.f), shakeHigh: () => shakes(high),
  springLow: () => pct(simple({ "spring.f": low, "spring.r": REACH.r[1] }).balance), springHigh: () => pct(simple({ "spring.f": high, "spring.r": REACH.r[0] }).balance), barLow: () => pct(simple({ "arb.f": SWING.f, "arb.r": SWING.r }).balance), barHigh: () => pct(simple({ "arb.f": STEPS.f, "arb.r": 1 }).balance),
  bothRoll: () => `${degree(rollAngle(1, { "spring.f": 380, "spring.r": 210 })).toFixed(2)}°`,
  // 试验台：松手前从停着的位置再压短多少，两根一样
  swing: () => num((press(STOCK.f, 0) - rest(STOCK.f)) * 1000, 0, "mm"),
  // 只有一侧抬起来时，杆在那个车轮处的刚度，占弹簧的几成
  oneSide: () => share(barK("f", STOCK.barF) / REF.track ** 2 / wheelRateOf("f")),
  slowHard: () => real({ "spring.f": high }, 20),
};
