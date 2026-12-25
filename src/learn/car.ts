import { rates, type Axle } from "../engine/index.ts";
import { buildCar } from "../assembly/index.ts";
import { DEFAULT_SETUP, GT3 } from "../library/index.ts";
import { arbRate } from "../parts/index.ts";
import { barRoll, frontShare, springRoll } from "./sim/roll.ts";
import { balance, limits, type SimpleCar } from "./sim/car.ts";

/* 正文里的那辆车：全部取自实验室的参考车，不另写一份数 */
const { mu0, sensitivity: s, fz0: N0, slipPeak: full } = GT3.tyre.value, { mass, frontWeight, cgHeight, track, wheelbase } = GT3.body.value;
export const TYRE = { mu0, s, N0, full };
export const REF: SimpleCar = { mass, frontWeight, cgHeight, track, tyre: TYRE };
export const G = 9.81, WHEELBASE = wheelbase;

/** 两根防倾杆各在第几档 */
export type Bars = Record<Axle, number>;
export const STOCK: Bars = { f: DEFAULT_SETUP["arb.f"], r: DEFAULT_SETUP["arb.r"] };
export const STEPS: Bars = { f: GT3.arb.f.value.steps, r: GT3.arb.r.value.steps };
export const setupOf = (b: Bars) => ({ ...DEFAULT_SETUP, "arb.f": b.f, "arb.r": b.r });

const stock = buildCar(DEFAULT_SETUP);
/** 弹簧折算到车轮处有多硬 N/m */
export const WHEEL_RATE = rates(stock).wheel;
/** 车身每侧倾 1 rad，防倾杆端头走多远 m。由连杆几何逐根算出 */
export const BAR_ARM = stock.axle.f.barTravel;

export const barRate = (a: Axle, step: number) => arbRate(GT3.arb[a].value, step);
export const springK = (a: Axle, T = track) => springRoll(WHEEL_RATE[a], T);
export const barK = (a: Axle, step: number) => barRoll(barRate(a, step), BAR_ARM);
/** 第二页的结果：由两根杆的档位算出前轴分走几成 */
export const shareOf = (b: Bars, T = track) => frontShare(springK("f", T) + barK("f", b.f), springK("r", T) + barK("r", b.r));
/** 第三页：把它放回第一页的模型 */
export function simple(b: Bars, car: SimpleCar = REF) {
  const ends = limits(car, shareOf(b, car.track));
  return { ...ends, balance: balance(ends), limit: Math.min(ends.f, ends.r) };
}

/** 两根轴同时用满时的 λ */
export function neutralShare(car: SimpleCar = REF) {
  let lo = 0.3, hi = 0.8;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (balance(limits(car, m)) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
