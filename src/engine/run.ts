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
/** 过一个弯的全过程 */
export interface Run {
  /** 计算时停下来看的那些时刻，相隔 0.1 秒左右。要连续播放，用 sample */
  readonly frames: Frame[];
  /**
   * 任意时刻或里程的状态，超出范围时停在首尾。里程和时间都一直增加，所以按哪个都能查。
   * 不在两帧之间取平均：帧太疏，位置取平均的话，车会每帧变一次速度，和显示的车速对不上
   */
  find(by: "t" | "s", at: number): Frame;
}
/** 离某一帧这么近（s 或 m），就是那一帧 */
const SAME = 1e-9;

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
  const p = limitProfile(car, path), n = p.s.length, tyres = tyresOf(car), { cgTo } = rates(car);
  /** 车在里程 s、以这个车速和加速度经过时的整车状态。计算时和查询时都用它，所以查到的每一刻自己都对得上 */
  const at = (t: number, s: number, v2: number, ax: number): Frame => {
    const m: Moment = { curvature: along(path, path.curvature, s), curvatureRate: along(path, path.curvatureRate, s), v2, ax };
    const state = tyres(m), { slip, drag } = state.now;
    let margin: Frame["margin"] | undefined;
    return {
      t, s, x: along(path, path.x, s), y: along(path, path.y, s),
      heading: along(path, path.heading, s) + slip.r - cgTo.r * m.curvature,
      roll: state.roll, steer: Math.atan(car.body.wheelbase * m.curvature) + slip.f - slip.r,
      speed: Math.sqrt(v2), ax, ay: state.ay, yawAccel: state.yawAccel, drag,
      wheels: wheelsOf(state),
      // 倍数要反复试算，比其余部分贵十几倍。平衡表只读其中三帧，所以读到哪帧才算哪帧，算完记住
      get margin() { return (margin ??= { f: axleMargin(tyres, m, state, "f"), r: axleMargin(tyres, m, state, "r") }); },
      get balance() { return balanceOf(this.margin); },
    };
  };

  // 每帧在一段的正中。段内加速度不变，所以半段的时间 = 路程 ÷ 两头车速的平均
  const speed = p.v2.map((v2) => Math.sqrt(v2 * pace)), t = new Float64Array(n);
  /** 每段终点的里程和时刻，加速度在这里换 */
  const ends = new Float64Array(n), switches = new Float64Array(n);
  for (let i = 0, from = 0; i < n; i++) {
    const half = p.s[i] - from, leave = Math.sqrt(p.ends[i + 1] * pace);
    if (i > 0) t[i] = switches[i - 1] + (2 * half) / (Math.sqrt(p.ends[i] * pace) + speed[i]);
    from = ends[i] = p.s[i] + half; switches[i] = t[i] + (2 * half) / (speed[i] + leave);
  }
  const known: Frame[] = [], frame = (i: number) => (known[i] ??= at(t[i], p.s[i], p.v2[i] * pace, p.ax[i] * pace));
  let all: Frame[] | undefined;
  return {
    get frames() { return (all ??= Array.from({ length: n }, (_, i) => frame(i))); },
    find(by, want) {
      const line = by === "t" ? t : p.s;
      let lo = 0, hi = n - 1;
      if (want <= line[0]) return frame(0);
      if (want >= line[hi]) return frame(hi);
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (line[m] <= want) lo = m; else hi = m; }
      // 平衡表的读数点就是某一帧，只差计算误差，直接用那一帧
      if (want - line[lo] < SAME) return frame(lo);
      if (line[hi] - want < SAME) return frame(hi);
      // 从最近的一帧出发，按那一段不变的加速度走过去
      const i = want < (by === "t" ? switches : ends)[lo] ? lo : hi, a = p.ax[i] * pace, v = speed[i];
      let dt = want - t[i], ds = want - p.s[i];
      if (by === "t") ds = (v + (a * dt) / 2) * dt; else dt = (2 * ds) / (v + Math.sqrt(v * v + 2 * a * ds));
      const s = p.s[i] + ds, k = (s - p.s[lo]) / (p.s[hi] - p.s[lo]);
      // 车速按不变的加速度走，和里程严格对得上。受力用的加速度在两帧之间渐变，否则载荷和抓地每过一段就跳一下
      return at(t[i] + dt, s, v * v + 2 * a * ds, (p.ax[lo] + (p.ax[hi] - p.ax[lo]) * k) * pace);
    },
  };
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

/** 时刻 t（s）的状态 */
export const sample = (run: Run, t: number) => run.find("t", t);
/** 里程 s（m）处的状态 */
export const sampleAt = (run: Run, s: number) => run.find("s", s);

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
