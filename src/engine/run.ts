import type { Axle, CarModel, Four } from "./model.ts";
import { buildPath, type CornerShape, type TrackPath } from "./path.ts";
import type { Pose, Replay, WheelPose } from "./pose.ts";
import { along, limitProfile } from "./profile.ts";
import { rates } from "./rates.ts";
import { axleMargin, balanceOf, tyresOf, type AxleMargin, type Moment, type Tyres } from "./wheels.ts";

/** 过弯时一个车轮的状态 */
interface WheelState extends WheelPose {
  /** 摩擦椭圆的纵向、侧向半轴 N：这个载荷和倾斜下，单独出一种力最多多大 */
  gripX: number;
  gripY: number;
  /** 车轮相对路面的倾斜 rad，顶部朝弯内倒为正 */
  lean: number;
  /** 纵向力 N，驱动为正，刹车为负 */
  fx: number;
  /** 侧向力 N，指向弯内为正 */
  fy: number;
  /** 合力用到椭圆边的几成，0–1 */
  use: number;
}

/** 过弯时某一刻的整车状态 */
export interface Frame extends Pose<WheelState> {
  x: number;
  y: number;
  /** 车头朝向。和路线方向差一个小角度，因为后轮也有侧偏角 */
  heading: number;
  ax: number;
  ay: number;
  /** 车身转动的加减速 rad/s² */
  yawAccel: number;
  /** 空气阻力加侧偏拖拽 N */
  drag: number;
  /** 前后轴各被空气往下压多少 N。按车身此刻的高度算 */
  downforce: Record<Axle, number>;
  /** 底板碰地时，地面在前后轴处各撑住多少 N。没碰到是 0；撑住多少，轮胎就少压多少 */
  floor: Record<Axle, number>;
  gear: number;
  /** 发动机转速，转/分 */
  rpm: number;
  /** 前后轴各还能加多少。要反复试算，读到哪帧才算哪帧 */
  margin: Record<Axle, AxleMargin>;
  /** 后轴倍数 ÷ 前轴倍数 − 1。正 = 推头，负 = 甩尾 */
  balance: number;
}
/** 过一个弯的全过程。帧相隔 0.1 秒左右；不在两帧之间取平均，否则位置和显示的车速对不上 */
export type Run = Replay<Frame>;
/** 离某一帧这么近（s 或 m），就是那一帧 */
const SAME = 1e-9;

/** 回放车速的平方是极限的多少。所有弯、所有设定都相同 */
export const PACE = 0.85;

function wheelsOf({ axle, body }: CarModel, { stance: { load, travel, roll, zf, zr }, lean, gripX, gripY, now: { fx, side } }: Tyres, piston: Four): Four<WheelState> {
  const swing = (roll * body.track) / 2;
  const one = (i: number): WheelState => {
    const { bumpStop, motionRatio } = i < 2 ? axle.f : axle.r;
    return {
      load: load[i], gripX: gripX[i], gripY: gripY[i], lean: lean[i], fx: fx[i], fy: side[i],
      use: gripX[i] > 0 && gripY[i] > 0 ? Math.hypot(fx[i] / gripX[i], side[i] / gripY[i]) : 0,
      rise: travel[i] + (i < 2 ? zf : zr) + (i % 2 ? -swing : swing), travel: travel[i], piston: piston[i], stop: bumpStop(travel[i] / motionRatio),
    };
  };
  return [one(0), one(1), one(2), one(3)];
}

function build(car: CarModel, path: TrackPath, pace: number): Run {
  const p = limitProfile(car, path), n = p.s.length, tyres = tyresOf(car), { cgTo } = rates(car);
  const moment = (s: number, v2: number, ax: number): Moment => ({ curvature: along(path, path.curvature, s), curvatureRate: along(path, path.curvatureRate, s), v2, ax });
  /** 车在里程 s、以这个车速和加速度经过时的整车状态。计算时和查询时都用它，所以查到的每一刻自己都对得上 */
  const at = (t: number, s: number, v2: number, ax: number, piston: Four, m = moment(s, v2, ax), state = tyres(m)): Frame => {
    const { slip, drag } = state.now, speed = Math.sqrt(v2), { zf, zr, downF, downR, floorF, floorR } = state.stance;
    let margin: Frame["margin"] | undefined;
    return {
      t, s, x: along(path, path.x, s), y: along(path, path.y, s),
      heading: along(path, path.heading, s) + slip.r - cgTo.r * m.curvature,
      roll: state.roll, steer: Math.atan(car.body.wheelbase * m.curvature) + slip.f - slip.r,
      speed, ax, ay: state.ay, yawAccel: state.yawAccel, drag, downforce: { f: downF, r: downR }, floor: { f: floorF, r: floorR }, ...car.drive.gearAt(speed),
      ride: { f: car.axle.f.rideHeight + zf, r: car.axle.r.rideHeight + zr }, wheels: wheelsOf(car, state, piston),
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
  // 每一帧的受力只解一次：行程、载荷和侧向力是同一组平衡里的数
  const solved: { m: Moment; state: Tyres }[] = [], settled = (i: number) => (solved[i] ??= (() => { const m = moment(p.s[i], p.v2[i] * pace, p.ax[i] * pace); return { m, state: tyres(m) }; })());
  const travel = (i: number) => settled(i).state.stance.travel;
  /**
   * 每个活塞此刻走多快：前后两帧车轮行程的差 ÷ 时间差 ÷ 运动比。车身当作时刻都停稳，减振器不出力，这个速度只用来看它在往哪边走、走多快。
   * 真车点头、侧倾要零点几秒才到位，刚踩刹车那一下会比这里慢
   */
  const piston = (i: number): Four => {
    const a = Math.max(i - 1, 0), b = Math.min(i + 1, n - 1), from = travel(a), to = travel(b), dt = t[b] - t[a], { f, r } = car.axle;
    const one = (k: 0 | 1 | 2 | 3, ratio: number) => (to[k] - from[k]) / dt / ratio;
    return [one(0, f.motionRatio), one(1, f.motionRatio), one(2, r.motionRatio), one(3, r.motionRatio)];
  };
  const known: Frame[] = [], frame = (i: number) => (known[i] ??= at(t[i], p.s[i], p.v2[i] * pace, p.ax[i] * pace, piston(i), settled(i).m, settled(i).state));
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
      const from = piston(lo), to = piston(hi);
      // 车速按不变的加速度走，和里程严格对得上。受力用的加速度在两帧之间渐变，否则载荷和抓地每过一段就跳一下
      return at(t[i] + dt, s, v * v + 2 * a * ds, (p.ax[lo] + (p.ax[hi] - p.ax[lo]) * k) * pace, from.map((x, j) => x + (to[j] - x) * k) as Four);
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

interface Comparison { path: TrackPath; pace: number; a: Run; b: Run }
/** 两辆车走同一条路线，各自用自己极限的同一个比例 */
export const compare = (a: CarModel, b: CarModel, corner: CornerShape, pace = PACE): Comparison =>
  ({ path: buildPath(corner), pace, a: drive(a, corner, pace), b: drive(b, corner, pace) });
