import type { Axle } from "../../../engine/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, GT3, type Setup } from "../../../library/index.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import { barK, STOCK, type Bars } from "../arb/index.ts";
import { ARM, LUMP } from "../ballast/index.ts";
import { CORNER, type Valve } from "../damper/index.ts";
import { usedAt, type Pair } from "./model.ts";

/*
 * 同一辆小车，不再求稳态，而是把方向打过去以后的每一刻按时间算出来：
 * 四个轮子各出各的力，车身有自己的惯量，减振器用实验室里那条弯的曲线。
 */
const W: Pair = { f: REF.mass * G * REF.frontWeight, r: REF.mass * G * (1 - REF.frontWeight) }, half = REF.track / 2;
/** 车身绕地面上的纵轴歪过去有多难 kg·m²：自己的惯量，加上重心离转轴有一段高 */
const { rollInertia } = GT3.body.value, sprung = 2 * (CORNER.f.ms + CORNER.r.ms), high = (REF.mass * REF.cgHeight) / sprung;
export const ROLL = rollInertia + sprung * high ** 2;
export const springRoll = (a: Axle) => (CORNER[a].kw * REF.track ** 2) / 2;

/** 每根轴的弹簧和防倾杆加起来，抵抗侧倾有多硬 N·m/rad */
export const rollK = (bars: Bars = STOCK): Pair => ({ f: springRoll("f") + barK("f", bars.f), r: springRoll("r") + barK("r", bars.r) });

export interface Way {
  /** 车速 m/s；方向打到多少 rad */
  v: number; steer: number;
  /** 用多久打过去 s */
  within?: number;
  bars?: Bars; valve?: Record<Axle, Valve>;
  /** 束角 rad，内束为正 */
  toe?: Pair;
  kappa?: number;
  /** 载荷不等车身，立刻到位 */
  instant?: boolean;
  time?: number;
}
export interface Moment { t: number; /** 车头转多快 rad/s */ turn: number; /** 前后轴各到几个 g */ front: number; rear: number; /** 车身歪了多少 rad */ roll: number; /** 搬走的载荷，前轴占几成 */ share: number; /** 往弯里挪了多少 m */ aside: number; slip: Pair; /** 前后轴各搬了多少载荷 N */ moved: Pair }

/** 方向打过去以后，车一步一步怎么走 */
export function drive({ v, steer, within = 0.05, bars = STOCK, valve, toe = { f: 0, r: 0 }, kappa = LUMP, instant = false, time = 1.5 }: Way): Moment[] {
  const setup: Setup = valve ? { ...DEFAULT_SETUP, "bump.f": valve.f.bump, "rebound.f": valve.f.rebound, "bump.r": valve.r.bump, "rebound.r": valve.r.rebound } : DEFAULT_SETUP, car = buildCar(setup);
  const K = rollK(bars);
  // 车身每秒歪 w 弧度：外侧压缩，内侧回弹，两边一起抵住它 N·m
  const hold = (a: Axle, w: number) => { const { damper, motionRatio: i } = car.axle[a], u = (half * w) / i; return ((damper(u) - damper(-u)) / i) * half; };
  const force = (a: Axle, slip: number, moved: number) => { const D = Math.max(-W[a] / 2, Math.min(W[a] / 2, moved)); return (grip(TYRE, W[a] / 2 + D) * usedAt(slip + toe[a]) + grip(TYRE, W[a] / 2 - D) * usedAt(slip - toe[a])) / W[a]; };
  const dt = 5e-4, out: Moment[] = [], more = (1 / kappa - 1) / WHEELBASE;
  let f = 0, r = 0, roll = 0, rate = 0, sideways = 0, aside = 0, before = 0, D: Pair = { f: 0, r: 0 };
  for (let i = 0; i * dt <= time; i++) {
    const t = i * dt, wheel = steer * Math.min(1, t / within);
    f += wheel - before; before = wheel;
    const turn = (v * (wheel - f + r)) / WHEELBASE, front = force("f", f, D.f), rear = force("r", r, D.r), n = REF.frontWeight * front + (1 - REF.frontWeight) * rear;
    const lift = REF.mass * G * n * REF.cgHeight;
    if (instant) { roll = lift / (K.f + K.r); D = { f: (K.f * roll) / REF.track, r: (K.r * roll) / REF.track }; }
    else {
      const M = { f: K.f * roll + hold("f", rate), r: K.r * roll + hold("r", rate) };
      rate += ((lift - M.f - M.r) / ROLL) * dt; roll += rate * dt; D = { f: M.f / REF.track, r: M.r / REF.track };
    }
    if (i % 10 === 0) out.push({ t, turn, front, rear, roll, share: D.f + D.r > 1 ? D.f / (D.f + D.r) : NaN, aside, slip: { f, r }, moved: D });
    const push = more * (front - rear);
    f += (turn - (G * (front + push * ARM.f)) / v) * dt; r += (turn - (G * (rear - push * ARM.r)) / v) * dt;
    sideways += G * n * dt; aside += sideways * dt;
  }
  return out;
}
/** 车头转到最后快慢的九成，用了几秒 */
export const ninety = (all: Moment[]) => { const end = all.at(-1)!.turn, i = all.findIndex((m) => m.turn >= 0.9 * end), a = all[i - 1], b = all[i]!; return a ? a.t + ((0.9 * end - a.turn) / (b.turn - a.turn)) * (b.t - a.t) : b.t; };
export const when = (all: Moment[], t: number) => all.find((m) => m.t >= t - 1e-9) ?? all.at(-1)!;
/** 调方向，让车最后稳稳地停在 n 个 g */
export function reachIn(n: number, way: Omit<Way, "steer">): Moment[] {
  let a = 0.015, b = 0.03, run = drive({ time: 2.5, ...way, steer: b }), fa = drive({ time: 2.5, ...way, steer: a }).at(-1)!.rear - n, fb = run.at(-1)!.rear - n;
  for (let i = 0; i < 8 && Math.abs(fb) > 1e-4; i++) { const c = b - (fb * (b - a)) / (fb - fa); a = b; fa = fb; b = c; run = drive({ time: 2.5, ...way, steer: b }); fb = run.at(-1)!.rear - n; }
  return run;
}
