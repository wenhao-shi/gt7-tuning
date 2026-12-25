import type { Axle, CarModel } from "./model.ts";
import { buildPath, type CornerShape, type TrackPath } from "./path.ts";
import { along, limitProfile } from "./profile.ts";
import { rates } from "./rates.ts";
import { axleMargin, balanceOf, tyresOf, type AxleMargin, type Moment, type Tyres } from "./wheels.ts";

/** 一个车轮此刻的状态 */
export interface WheelState {
  /** 垂直载荷 N */
  load: number;
  /** 摩擦圆半径 N：这个载荷下，纵向和侧向的合力最多多大 */
  grip: number;
  /** 纵向力 N，驱动为正，刹车为负 */
  fx: number;
  /** 侧向力 N，指向弯内为正 */
  fy: number;
  /** 合力 ÷ 摩擦圆半径，0–1 */
  use: number;
}

/** 某一刻的整车状态 */
export interface Frame {
  t: number;
  /** 里程 m */
  s: number;
  x: number;
  y: number;
  /** 车头朝向。和路线方向差一个小角度，因为后轮也有侧偏角 */
  heading: number;
  roll: number;
  /** 前轮转向角 rad，向左为正 */
  steer: number;
  speed: number;
  ax: number;
  ay: number;
  /** 车身转动的加减速 rad/s² */
  yawAccel: number;
  /** 空气阻力加侧偏拖拽 N */
  drag: number;
  /** 左前、右前、左后、右后。都是左弯，左边是内侧 */
  wheels: [WheelState, WheelState, WheelState, WheelState];
  /** 前后轴各还能加多少 */
  margin: Record<Axle, AxleMargin>;
  /** 后轴倍数 ÷ 前轴倍数 − 1。正 = 推头，负 = 甩尾 */
  balance: number;
}
/** 过一个弯的全过程。里程和时间都一直增加，所以按哪个都能查，见 sample 和 sampleAt */
export interface Run { frames: Frame[] }

/** 回放车速的平方是极限的多少。所有弯、所有设定都相同 */
export const PACE = 0.85;

function wheelsOf({ load, grip, now: { fx, fy, room } }: Tyres): Frame["wheels"] {
  const used = (a: Axle) => (room[a] > 0 ? fy[a] / room[a] : 0), f = used("f"), r = used("r");
  const one = (i: number, share: number): WheelState => {
    // 同一根轴的两个车轮侧偏角相同，各自按剩下的能力出侧向力
    const side = share * Math.sqrt(Math.max(grip[i] ** 2 - fx[i] ** 2, 0));
    return { load: load[i], grip: grip[i], fx: fx[i], fy: side, use: grip[i] > 0 ? Math.hypot(fx[i], side) / grip[i] : 0 };
  };
  return [one(0, f), one(1, f), one(2, r), one(3, r)];
}

function build(car: CarModel, path: TrackPath, pace: number): Run {
  const p = limitProfile(car, path), tyres = tyresOf(car), { cgTo } = rates(car);
  const frames: Frame[] = [];
  // 一帧在一段的正中。段内加速度不变，所以半段的时间 = 路程 ÷ 两头车速的平均
  for (let i = 0, t = 0, from = 0; i < p.s.length; i++) {
    const m: Moment = { curvature: p.curvature[i], curvatureRate: p.curvatureRate[i], v2: p.v2[i] * pace, ax: p.ax[i] * pace };
    const state = tyres(m), { slip, drag } = state.now, speed = Math.sqrt(m.v2), half = p.s[i] - from;
    const enter = Math.sqrt(p.ends[i] * pace), leave = Math.sqrt(p.ends[i + 1] * pace);
    if (i > 0) t += (2 * half) / (enter + speed);
    const now = t;
    t += (2 * half) / (speed + leave); from += 2 * half;
    let margin: Frame["margin"] | undefined;
    frames.push({
      t: now, s: p.s[i], x: along(path, path.x, p.s[i]), y: along(path, path.y, p.s[i]),
      heading: along(path, path.heading, p.s[i]) + slip.r - cgTo.r * m.curvature,
      roll: state.roll, steer: Math.atan(car.body.wheelbase * m.curvature) + slip.f - slip.r,
      speed, ax: m.ax, ay: state.ay, yawAccel: state.yawAccel, drag,
      wheels: wheelsOf(state),
      // 倍数要反复试算，比这一帧的其余部分贵十几倍。平衡表只读其中三帧，所以读到哪帧才算哪帧，算完记住
      get margin() { return (margin ??= { f: axleMargin(tyres, m, state, "f"), r: axleMargin(tyres, m, state, "r") }); },
      get balance() { return balanceOf(this.margin); },
    });
  }
  return { frames };
}

const cache = new WeakMap<CarModel, WeakMap<CornerShape, Map<number, Run>>>();
/**
 * 一辆车沿固定路线过一个弯：每一点的车速平方 = 极限车速平方 × pace。
 * 路线固定，所以横向、纵向、转动的加速度和下压力都跟着确定。
 * 按车和弯记住结果：拖动滑块时原始车不变，不用重算；平衡表和回放读到的也是同一份
 */
export function drive(car: CarModel, corner: CornerShape, pace = PACE): Run {
  let own = cache.get(car);
  if (!own) cache.set(car, (own = new WeakMap()));
  let runs = own.get(corner);
  if (!runs) own.set(corner, (runs = new Map()));
  let run = runs.get(pace);
  if (!run) runs.set(pace, (run = build(car, buildPath(corner), pace)));
  return run;
}

export interface Comparison { path: TrackPath; pace: number; a: Run; b: Run }
/** 两辆车走同一条路线，各自用自己极限的同一个比例 */
export const compare = (a: CarModel, b: CarModel, corner: CornerShape, pace = PACE): Comparison =>
  ({ path: buildPath(corner), pace, a: drive(a, corner, pace), b: drive(b, corner, pace) });

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const NUMBERS = ["t", "s", "x", "y", "heading", "roll", "steer", "speed", "ax", "ay", "yawAccel", "drag"] as const;
const WHEEL = ["load", "grip", "fx", "fy", "use"] as const;

/** 按时间或里程查，在相邻两帧之间插值；超出范围时停在首尾 */
function find({ frames }: Run, by: "t" | "s", at: number): Frame {
  let lo = 0, hi = frames.length - 1;
  if (at <= frames[0][by]) return frames[0];
  if (at >= frames[hi][by]) return frames[hi];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (frames[m][by] <= at) lo = m; else hi = m; }
  const a = frames[lo], b = frames[hi], k = (at - a[by]) / (b[by] - a[by]);
  if (k === 0) return a;
  const out = { ...a };
  for (const key of NUMBERS) out[key] = mix(a[key], b[key], k);
  out.wheels = a.wheels.map((w, i) => {
    const wheel = { ...w };
    for (const key of WHEEL) wheel[key] = mix(w[key], b.wheels[i][key], k);
    return wheel;
  }) as Frame["wheels"];
  // 原因和车轮不能取平均，取离得近的那一帧
  const near = (k < 0.5 ? a : b).margin, axle = (x: Axle) => ({ ...near[x], factor: mix(a.margin[x].factor, b.margin[x].factor, k) });
  out.margin = { f: axle("f"), r: axle("r") };
  out.balance = balanceOf(out.margin);
  return out;
}
/** 时刻 t（s）的状态 */
export const sample = (run: Run, t: number) => find(run, "t", t);
/** 里程 s（m）处的状态 */
export const sampleAt = (run: Run, s: number) => find(run, "s", s);

/** 某一时刻各类零件的变形，也就是引擎喂给受力规律的 x */
export interface PartMotion {
  /** 防倾杆每端的位移 m，正负表示方向 */
  bar: number;
  /** 弯道外侧弹簧的压缩量 m，含静止时已有的压缩 */
  spring: number;
}
export function partMotion(car: CarModel, frame: Frame, a: Axle): PartMotion {
  const { barTravel, motionRatio } = car.axle[a];
  return {
    bar: frame.roll * barTravel,
    spring: Math.max(0, rates(car).staticCompression[a] + (frame.roll * car.body.track) / 2 / motionRatio),
  };
}
