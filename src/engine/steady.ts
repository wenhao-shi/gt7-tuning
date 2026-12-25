import { AIR_DENSITY, G, type Axle, type CarModel } from "./model.ts";
import { rates } from "./rates.ts";

export type Phase = "entry" | "mid" | "exit";
/** 三个阶段的纵向加速度（g）。负为制动，正为后轮驱动加速。 */
export const PHASE_AX: Record<Phase, number> = { entry: -0.3, mid: 0, exit: 0.22 };

/** inner/outer 指弯道内外侧 */
export interface AxleLoad { inner: number; outer: number }

/** 把两轴的横向载荷转移限制在物理范围内：内侧轮离地后，多余的力矩由另一轴承担。 */
export function distributeTransfer(
  wF: number, wR: number, dF: number, dR: number,
): { f: AxleLoad; r: AxleLoad } {
  const maxF = wF / 2, maxR = wR / 2;
  if (dF > maxF) { dR += dF - maxF; dF = maxF; }
  if (dR > maxR) { dF = Math.min(maxF, dF + dR - maxR); dR = maxR; }
  return {
    f: { inner: maxF - dF, outer: maxF + dF },
    r: { inner: maxR - dR, outer: maxR + dR },
  };
}

/** 这个车速下，空气把每根轴往下压多少 N。车速单位 m/s */
export function downforce({ aero }: CarModel, speed: number): Record<Axle, number> {
  const total = 0.5 * AIR_DENSITY * aero.downforceArea * speed ** 2;
  return { f: total * aero.frontShare, r: total * (1 - aero.frontShare) };
}

/** 轴荷：车重 + 纵向载荷转移 + 这个车速下的下压力 */
export function axleWeights(car: CarModel, ax: number, speed: number) {
  const { mass, cgHeight, wheelbase } = car.body, m = rates(car).mass;
  const shift = (mass * ax * cgHeight) / wheelbase;
  const air = downforce(car, speed);
  return { f: m.f * G - shift + air.f, r: m.r * G + shift + air.r };
}

/** 纵向力占用后的剩余侧向能力（摩擦圆） */
export function lateralCapacity({ tyre }: CarModel, load: AxleLoad, fx: number): number {
  const total = tyre.capacity(load.inner) + tyre.capacity(load.outer);
  return Math.sqrt(Math.max(total ** 2 - fx ** 2, (0.05 * total) ** 2));
}

export function axleFx({ body }: CarModel, ax: number, a: Axle): number {
  const fx = body.mass * ax;
  if (ax < 0) return fx * (a === "f" ? body.brakeFront : 1 - body.brakeFront);
  return a === "r" ? fx : 0;
}

export interface SteadyState {
  roll: number;
  load: { f: AxleLoad; r: AxleLoad };
  transfer: { f: number; r: number };
  capacity: { f: number; r: number };
  usage: { f: number; r: number };
}

/**
 * 以固定加速度稳定过弯时的状态。ay、ax 单位 m/s²，车速单位 m/s。
 * 下压力只增加轮胎的载荷，不增加要拐弯的质量，所以抓地变多而离心力不变
 */
export function steadyState(car: CarModel, ay: number, speed: number, ax = 0): SteadyState {
  const { body } = car, { roll: k, mass, arm } = rates(car);
  const roll = (body.mass * ay * arm) / (k.f + k.r - body.mass * G * arm);
  const w = axleWeights(car, ax, speed);
  const d = (k: number, a: Axle) =>
    (k * roll + mass[a] * ay * car.axle[a].rollCenter) / body.track;
  const load = distributeTransfer(w.f, w.r, d(k.f, "f"), d(k.r, "r"));
  const capacity = {
    f: lateralCapacity(car, load.f, axleFx(car, ax, "f")),
    r: lateralCapacity(car, load.r, axleFx(car, ax, "r")),
  };
  return {
    roll,
    load,
    transfer: {
      f: (load.f.outer - load.f.inner) / 2,
      r: (load.r.outer - load.r.inner) / 2,
    },
    capacity,
    usage: {
      f: (mass.f * ay) / capacity.f,
      r: (mass.r * ay) / capacity.r,
    },
  };
}

export interface Limit {
  /** 极限横向加速度 g */
  g: number;
  /** 极限时前轴用量减后轴用量。正 = 前轮先饱和（推头），负 = 后轮先饱和（甩尾） */
  balance: number;
  state: SteadyState;
}

/** 这个车速下的极限。车速是给定的，不会反过来核对它和弯道半径是否相配 */
export function limit(car: CarModel, phase: Phase, speed: number): Limit {
  const ax = PHASE_AX[phase] * G, rest = (car.body.mass * G) / 4;
  const air = downforce(car, speed), press = 1 + (air.f + air.r) / (car.body.mass * G);
  // 上限取静止载荷下摩擦系数的两倍，再按下压力让总载荷变成几倍来放大，必然超过真实极限
  let lo = 0, hi = ((2 * G * car.tyre.capacity(rest)) / rest) * press;
  for (let i = 0; i < 40; i++) {
    const ay = (lo + hi) / 2;
    const { usage } = steadyState(car, ay, speed, ax);
    if (Math.max(usage.f, usage.r) < 1) lo = ay; else hi = ay;
  }
  const state = steadyState(car, lo, speed, ax);
  return { g: lo / G, balance: state.usage.f - state.usage.r, state };
}

export type Verdict = "understeer" | "neutral" | "oversteer";
export const verdictOf = (balance: number): Verdict =>
  balance > 0.012 ? "understeer" : balance < -0.012 ? "oversteer" : "neutral";
