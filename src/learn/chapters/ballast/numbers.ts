import { GT3 } from "../../../library/index.ts";
import { num, once, pct, pts, share } from "../../kit/format.ts";
import { withBars, EVERY } from "../arb/index.ts";
import { engine } from "../../model/gap.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import { backOf, brakeFollows, byHand, full, fullSwing, HEIGHT, KG, labCar, LAM, LUMP, pull, put, small, smallSwing, steps, table, withYaw, YAW, yawPart } from "./lab.ts";
import { ARM, laden, loss, turnForce, yawOf } from "./model.ts";

const under = (height: number, kg = KG) => laden(REF, { kg, back: 0, height }), FLOOR = 0.1, R = { slow: 20, mid: 55, fast: 130 };
const was = small(REF), front = loss(REF, "f", LAM, was.f), alike = under(REF.cgHeight), floor = under(FLOOR);
const cost = (x: number, from: number) => share(1 - x / from, 1), g = (x: number) => num(x, 3);
/** 放到底板上，少亏了几成 */
const back = (f: (c: typeof REF) => number) => share((f(floor) - f(alike)) / (f(REF) - f(alike)));
const tables = once(() => { const [none, mid, fore, aft] = [labCar(0), labCar(KG), labCar(KG, -50), labCar(KG, 50)]; return { none: table(none), mid: table(mid), fore: table(fore), aft: table(aft), foreB: table(brakeFollows(fore)), aftB: table(brakeFollows(aft)), foreI: table(withYaw(mid, fore.body.yawInertia)) }; });
const wave = once(() => steps(R.mid));
/** 只把下压力加到小模型上，“推到最前”多值多少平衡 */
const airOnly = (radius: number) => fullSwing(radius, ["air"]) - fullSwing(radius, []);
const bars = once(() => EVERY.map((b) => engine(withBars(b)).balance));
/** 实验室里加 200 kg，推到最前 */
const heavy = () => engine({ setup: {}, car: put(-50, 200, REF.cgHeight), radius: R.mid });
/** 国际汽联图 257A-1 的钢板：一块多大 m²，四个角各切掉一个小三角 */
const PLATE = 0.25 * 0.18 - 2 * 0.015 ** 2, thick = (kg: number, density: number) => kg / (density * PLATE);
const STEEL = 7850, TUNGSTEN = 19300;
/** 方向在 ease 米里打到底：车头转动平均每秒快多少 */
const spin = (speed: number, radius: number, ease: number) => speed ** 2 / (radius * ease), ease = { slow: 20, mid: 39, fast: 92 };

export const numbers = {
  /* 放在哪里 */
  lf: () => num(ARM.f, 2, "m"), fwas: () => share(REF.frontWeight, 1), fFore: () => share(put(-50).frontWeight, 1), fAft: () => share(put(50).frontWeight, 1),
  /* 只加重量 */
  gap: () => num(REF.tyre.mu0 * (1 + REF.tyre.s) - was.f, 2), own: () => num(front.own, 2), uneven: () => num(front.uneven, 2), etaF: () => num(front.moved, 2),
  part: () => share(KG / REF.mass, 1), guess: () => num((KG / REF.mass) * (REF.tyre.mu0 * (1 + REF.tyre.s) - was.f), 3), real: () => num(was.limit - small(alike).limit, 3), limit0: () => g(was.limit), limit1: () => g(small(alike).limit),
  t0: () => num(pull(0), 2, "s"), t1: () => num(pull(KG), 2, "s"), t2: () => num(pull(200), 2, "s"),
  /* 放低 */
  even: () => num(HEIGHT, 2, "m"), costSmall: () => cost(small(alike).limit, was.limit), costLow: () => cost(small(floor).limit, was.limit), backSmall: () => back((c) => small(c).limit),
  backFull: () => back((c) => full(c).limit), costSlow: () => cost(full(alike, R.slow).limit, full(REF, R.slow).limit), costFull: () => cost(full(alike).limit, full(REF).limit), costFast: () => cost(full(alike, R.fast).limit, full(REF, R.fast).limit),
  lowMid: () => cost(full(floor).limit, full(REF).limit),
  /* 前后挪 */
  dW: () => num(byHand().dW, 0, "N"), eF: () => num(byHand().f, 2), b: () => num(((REF.tyre.mu0 * REF.tyre.s) / REF.tyre.N0) * 1e5, 2), eR: () => num(byHand().r, 2), nMid: () => num(byHand().n, 2), hand: () => pts(byHand().shift), smallBy: () => pts(smallSwing()),
  foreHalf: () => pts(byHand().shift - byHand().rearOnly), aftHalf: () => pts(byHand().rearOnly),
  fullSlow: () => pts(fullSwing(R.slow)), fullMid: () => pts(fullSwing(R.mid)), fullFast: () => pts(fullSwing(R.fast)),
  /* 不跟着重量走的 */
  chores: () => pts(wave().rows[1]!.to - wave().rows[1]!.from), before: () => pts(wave().rows[1]!.to), airSlow: () => pts(airOnly(R.slow)), airMid: () => pts(airOnly(R.mid)), airFast: () => pts(airOnly(R.fast)),
  kinkA: () => pct(engine({ setup: {}, car: put(-30, KG, REF.cgHeight), radius: R.slow }).balance), kinkB: () => pct(engine({ setup: {}, car: put(-50, KG, REF.cgHeight), radius: R.slow }).balance), kinkC: () => pct(engine({ setup: {}, car: put(50, KG, REF.cgHeight), radius: R.slow }).balance),
  /* 横摆惯量 */
  lump: () => num(LUMP, 2), yaw: () => num(YAW, 0, "kg·m²"), two: () => num(REF.mass * ARM.f * ARM.r, 0, "kg·m²"), yawFore: () => num(yawOf(YAW, REF.mass, KG, backOf(-50)), 0), yawMore: () => share(yawOf(YAW, REF.mass, KG, backOf(-50)) / YAW - 1),
  carPart: () => num(yawOf(YAW, REF.mass, KG, backOf(-50)) - YAW, 0),
  spin: () => num(spin(100 / 3.6, R.mid, ease.mid), 2, "rad/s²"), extra: () => num(turnForce(YAW, spin(100 / 3.6, R.mid, ease.mid)), 0, "N"),
  rMid: () => share((LUMP * ARM.f) / ease.mid, 1),
  bSlow: () => pts((LUMP * WHEELBASE) / ease.slow), bMid: () => pts((LUMP * WHEELBASE) / ease.mid), bFast: () => pts((LUMP * WHEELBASE) / ease.fast),
  ySlow: () => pts(yawPart(0, "entry")), yMid: () => pts(yawPart(1, "entry")), yFast: () => pts(yawPart(2, "entry")), yExit: () => pts(yawPart(1, "exit")),
  apart: () => num(Math.sqrt((0.1 * YAW) / KG), 2, "m"), apartMore: () => share((KG * 1.2 ** 2) / YAW),
  iSlow: () => pts(tables().foreI[0]!.entry - tables().mid[0]!.entry), iMid: () => pts(tables().foreI[1]!.entry - tables().mid[1]!.entry),
  /* 入弯 */
  split: () => share(labCar(0).body.brakeFront), midIn: () => pct(tables().mid[1]!.entry), foreIn: () => pct(tables().fore[1]!.entry), aftIn: () => pct(tables().aft[1]!.entry), foreMid: () => pct(tables().fore[1]!.mid), aftMid: () => pct(tables().aft[1]!.mid),
  foreB: () => pct(tables().foreB[1]!.entry), aftB: () => pct(tables().aftB[1]!.entry),
  /* 为什么做成这样 */
  one: () => num(thick(10, STEEL) * 1000, 0, "mm"), stackS: () => num(thick(KG, STEEL) * 100, 0, "cm"), stackW: () => num(thick(KG, TUNGSTEN) * 100, 0, "cm"), midS: () => num((thick(KG, STEEL) / 2) * 100, 0, "cm"), midW: () => num((thick(KG, TUNGSTEN) / 2) * 100, 0, "cm"),
  shove: () => num(KG * G * full(under(REF.cgHeight)).limit, 0, "N"),
  /* 用 */
  b0: () => pct(full(REF).balance), b200: () => pct(heavy().balance), lim200: () => num(heavy().limit, 3), lim0: () => num(full(REF).limit, 3), barLow: () => pct(Math.min(...bars())), barHigh: () => pct(Math.max(...bars())),
  reach: () => num(GT3.ballast.value.reach, 1, "m"),
};
