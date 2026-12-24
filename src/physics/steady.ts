import { CAR, G, TIRE, axleMass, rollArm, type Axle, type Setup } from "./car.ts";
import { rollStiffness } from "./rates.ts";
import { tireCapacity } from "./tire.ts";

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

/** 含纵向载荷转移的轴荷 */
export function axleWeights(ax: number) {
  const shift = (CAR.mass * ax * CAR.cgHeight) / CAR.wheelbase;
  return { f: axleMass.f * G - shift, r: axleMass.r * G + shift };
}

/** 纵向力占用后的剩余侧向能力（摩擦圆） */
export function lateralCapacity(load: AxleLoad, fx: number): number {
  const total = tireCapacity(load.inner) + tireCapacity(load.outer);
  return Math.sqrt(Math.max(total ** 2 - fx ** 2, (0.05 * total) ** 2));
}

export function axleFx(ax: number, a: Axle): number {
  const fx = CAR.mass * ax;
  if (ax < 0) return fx * (a === "f" ? CAR.brakeFront : 1 - CAR.brakeFront);
  return a === "r" ? fx : 0;
}

export interface SteadyState {
  roll: number;
  load: { f: AxleLoad; r: AxleLoad };
  transfer: { f: number; r: number };
  capacity: { f: number; r: number };
  usage: { f: number; r: number };
}

export function steadyState(s: Setup, ay: number, ax = 0): SteadyState {
  const kF = rollStiffness(s, "f"), kR = rollStiffness(s, "r");
  const roll = (CAR.mass * ay * rollArm) / (kF + kR - CAR.mass * G * rollArm);
  const w = axleWeights(ax);
  const d = (k: number, a: Axle) =>
    (k * roll + axleMass[a] * ay * CAR.rollCenter[a]) / CAR.track;
  const load = distributeTransfer(w.f, w.r, d(kF, "f"), d(kR, "r"));
  const capacity = {
    f: lateralCapacity(load.f, axleFx(ax, "f")),
    r: lateralCapacity(load.r, axleFx(ax, "r")),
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
      f: (axleMass.f * ay) / capacity.f,
      r: (axleMass.r * ay) / capacity.r,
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

export function limit(s: Setup, phase: Phase): Limit {
  const ax = PHASE_AX[phase] * G;
  let lo = 0, hi = 2 * TIRE.mu0 * G;
  for (let i = 0; i < 40; i++) {
    const ay = (lo + hi) / 2;
    const { usage } = steadyState(s, ay, ax);
    if (Math.max(usage.f, usage.r) < 1) lo = ay; else hi = ay;
  }
  const state = steadyState(s, lo, ax);
  return { g: lo / G, balance: state.usage.f - state.usage.r, state };
}

export type Verdict = "understeer" | "neutral" | "oversteer";
export const verdictOf = (balance: number): Verdict =>
  balance > 0.012 ? "understeer" : balance < -0.012 ? "oversteer" : "neutral";

/** 前轴承担的侧倾刚度比例 */
export const frontRollShare = (s: Setup) => {
  const f = rollStiffness(s, "f");
  return f / (f + rollStiffness(s, "r"));
};
