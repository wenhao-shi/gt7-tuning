import { DEG, G, type Axle, type CarModel } from "./model.ts";
import { rates } from "./rates.ts";
import {
  axleFx, axleWeights, distributeTransfer, lateralCapacity, limit,
} from "./steady.ts";

export interface CornerShape {
  /** 弯心半径 m */
  radius: number;
  /** 总转角 deg */
  angle: number;
}

export interface TrackPath {
  step: number;
  x: Float64Array;
  y: Float64Array;
  heading: Float64Array;
  curvature: Float64Array;
  /** 入弯开始、弯心段开始、出弯开始、弯道结束的里程 */
  marks: { turnIn: number; mid: number; exit: number; end: number };
  length: number;
  /** 路面半宽 m（到白线外沿）。画面和“冲出路面”的判断都只用这里的数 */
  halfWidth: number;
  /** 白线外的路肩宽 m */
  kerb: number;
}

/** 路面全宽 12 m、路肩 0.9 m，是假设的典型赛道宽度，所有弯相同 */
const HALF_WIDTH = 6, KERB = 0.9;

const smooth = (t: number) => {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
};

/** 直道 → 缓和曲线 → 圆弧 → 缓和曲线 → 直道。左弯为正。 */
export function buildPath({ radius, angle }: CornerShape): TrackPath {
  const total = angle * DEG;
  // 缓和段平均曲率为一半，两段共占 0.45 的转角
  const ease = total * 0.45 * radius;
  const arc = total * 0.55 * radius;
  const lead = 38 + radius * 0.35;
  const tail = 45 + radius * 0.5;
  const marks = {
    turnIn: lead,
    mid: lead + ease,
    exit: lead + ease + arc,
    end: lead + 2 * ease + arc,
  };
  const length = marks.end + tail;
  const step = 0.25;
  const n = Math.ceil(length / step) + 1;
  const x = new Float64Array(n), y = new Float64Array(n);
  const heading = new Float64Array(n), curvature = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const s = i * step;
    curvature[i] =
      (smooth((s - marks.turnIn) / ease) - smooth((s - marks.exit) / ease)) / radius;
    if (i > 0) {
      heading[i] = heading[i - 1] + ((curvature[i] + curvature[i - 1]) / 2) * step;
      const h = (heading[i] + heading[i - 1]) / 2;
      x[i] = x[i - 1] + Math.cos(h) * step;
      y[i] = y[i - 1] + Math.sin(h) * step;
    }
  }
  return { step, x, y, heading, curvature, marks, length, halfWidth: HALF_WIDTH, kerb: KERB };
}

/** 每帧记录。车轮顺序：左前、右前、左后、右后 */
export interface Frame {
  t: number;
  s: number;
  x: number;
  y: number;
  heading: number;
  roll: number;
  steer: number;
  speed: number;
  ay: number;
  loads: [number, number, number, number];
  usageF: number;
  usageR: number;
  /** 相对参考线的横向偏移 m，正为弯内侧 */
  offset: number;
}

export interface Input { steer: number; ax: number }
export interface Run { frames: Frame[]; inputs: Input[]; dt: number }

const DT = 1 / 240;
const LOG_EVERY = 4;
export const FRAME_DT = DT * LOG_EVERY;

/** 用多少比例的极限过弯。弯越快余量留得越多，否则微小的平衡差异就会直接变成失控。 */
const pace = (radius: number) => 0.85 - 0.09 * smooth((radius - 20) / 110);
const BRAKE = 0.42 * G;
const THROTTLE = 0.2 * G;
/** 入弯那一刻仍保留的制动比例（循迹制动） */
const TRAIL = 0.4;

function nearest(path: TrackPath, x: number, y: number, hint: number): number {
  let best = hint, bestD = Infinity;
  const lo = Math.max(0, hint - 8), hi = Math.min(path.x.length - 1, hint + 24);
  for (let i = lo; i <= hi; i++) {
    const d = (path.x[i] - x) ** 2 + (path.y[i] - y) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}

/** 目标纵向加速度：直道制动，循迹松刹车，弯中匀速，出弯加油 */
function pedal(s: number, m: TrackPath["marks"]): number {
  const brakeStart = m.turnIn * 0.25;
  if (s < brakeStart) return 0;
  if (s < m.turnIn) {
    const release = 1 - (1 - TRAIL) * smooth((s - m.turnIn * 0.6) / (m.turnIn * 0.4));
    return -BRAKE * smooth((s - brakeStart) / 6) * release;
  }
  if (s < m.mid) return -BRAKE * TRAIL * (1 - smooth((s - m.turnIn) / ((m.mid - m.turnIn) * 0.8)));
  if (s < m.exit) return 0;
  return THROTTLE * smooth((s - m.exit) / (m.end - m.exit));
}

function entrySpeed(path: TrackPath, vMid: number): number {
  let v2 = vMid ** 2;
  for (let s = 0; s < path.marks.mid; s += path.step) v2 -= 2 * pedal(s, path.marks) * path.step;
  return Math.sqrt(v2);
}

/**
 * 逐步推进。每隔 LOG_EVERY 步调用一次 see，返回 true 就提前停下。
 * frame() 只在需要整帧时才建对象，只看偏离时很快。
 */
function drive(
  car: CarModel, path: TrackPath, vMid: number, replay: Input[] | undefined,
  see: (s: number, offset: number, frame: () => Frame) => boolean | void,
): Input[] {
  const { body, axle, tyre } = car, { roll: { f: kF, r: kR }, mass, cgTo, arm } = rates(car);
  let x = 0, y = 0, psi = 0, vx = entrySpeed(path, vMid), vy = 0, r = 0;
  let phi = 0, phiDot = 0, steer = 0, ay = 0, idx = 0, slipDiff = 0;
  const inputs = replay ?? [];
  const maxSteps = replay ? replay.length : Math.round(16 / DT);

  for (let i = 0; i < maxSteps; i++) {
    idx = nearest(path, x, y, idx);
    const s = idx * path.step;
    let ax: number;
    if (replay) {
      ({ steer, ax } = replay[i]);
    } else {
      if (s > path.length - 14) break;
      ax = pedal(s, path.marks);
      // 预瞄循迹 + 对侧偏角差的补偿（推头多打、甩尾反打）
      const look = 3 + 0.32 * vx;
      const j = Math.min(path.x.length - 1, idx + Math.round(look / path.step));
      const beta = Math.atan2(path.y[j] - y, path.x[j] - x) - psi;
      const ld = Math.hypot(path.x[j] - x, path.y[j] - y);
      const want = Math.atan((2 * body.wheelbase * Math.sin(beta)) / ld) + slipDiff;
      const target = Math.max(-0.5, Math.min(0.5, want));
      steer += Math.max(-2.2 * DT, Math.min(2.2 * DT, (target - steer) * 14 * DT));
    }
    if (!replay) inputs.push({ steer, ax });

    // 轴荷与横向转移：弹簧/防倾杆 + 减振器 + 侧倾中心
    // 车速先传 0（不计下压力）：这个过弯回放马上会被替换
    const w = axleWeights(car, ax, 0);
    const damp = (body.rollDamping / 2) * phiDot;
    const dF = (kF * phi + damp + mass.f * ay * axle.f.rollCenter) / body.track;
    const dR = (kR * phi + damp + mass.r * ay * axle.r.rollCenter) / body.track;
    const side = Math.sign(dF + dR) || 1;
    const load = distributeTransfer(w.f, w.r, dF * side, dR * side);
    const capF = lateralCapacity(car, load.f, axleFx(car, ax, "f"));
    const capR = lateralCapacity(car, load.r, axleFx(car, ax, "r"));

    const alphaF = steer - Math.atan2(vy + cgTo.f * r, vx);
    const alphaR = -Math.atan2(vy - cgTo.r * r, vx);
    // 低通，避免车手模型和轮胎互相激振
    slipDiff += (alphaF - alphaR - slipDiff) * 5 * DT;
    const uF = tyre.usage(alphaF), uR = tyre.usage(alphaR);
    const fyF = uF * capF, fyR = uR * capR;

    if (i % LOG_EVERY === 0) {
      const h = path.heading[idx];
      const offset = -(x - path.x[idx]) * Math.sin(h) + (y - path.y[idx]) * Math.cos(h);
      const stop = see(s, offset, () => {
        const [left, right] = side > 0 ? (["inner", "outer"] as const) : (["outer", "inner"] as const);
        return {
          t: i * DT, s, x, y, heading: psi, roll: phi, steer, speed: Math.hypot(vx, vy), ay,
          loads: [load.f[left], load.f[right], load.r[left], load.r[right]],
          usageF: Math.abs(uF), usageR: Math.abs(uR), offset,
        };
      });
      if (stop) break;
    }

    ay = (fyF * Math.cos(steer) + fyR) / body.mass;
    const phiAcc =
      (body.mass * ay * arm - (kF + kR - body.mass * G * arm) * phi -
        body.rollDamping * phiDot) / body.rollInertia;
    phiDot += phiAcc * DT;
    phi += phiDot * DT;
    vy += (ay - vx * r) * DT;
    vx = Math.max(6, vx + (ax + vy * r) * DT);
    r += ((cgTo.f * fyF * Math.cos(steer) - cgTo.r * fyR) / body.yawInertia) * DT;
    psi += r * DT;
    x += (vx * Math.cos(psi) - vy * Math.sin(psi)) * DT;
    y += (vx * Math.sin(psi) + vy * Math.cos(psi)) * DT;
  }
  return inputs;
}

/**
 * 模拟过弯。不传 replay 时由“车手”循线驾驶；
 * 传入 replay 时逐步重放同样的方向盘和踏板，得到“同样操作，不同设定”的对比。
 */
export function simulate(car: CarModel, path: TrackPath, vMid: number, replay?: Input[]): Run {
  const frames: Frame[] = [];
  const inputs = drive(car, path, vMid, replay, (_s, _offset, frame) => { frames.push(frame()); });
  return { frames, inputs, dt: FRAME_DT };
}

export interface Comparison { path: TrackPath; a: Run; b: Run; vMid: number }

interface Lead { path: TrackPath; vMid: number; run: Run }
const leads = new WeakMap<CarModel, WeakMap<CornerShape, Lead>>();
/** 原始车循线过一个弯。拖动滑块时原始车不变，所以按车和弯记住结果；弯道数据不可修改 */
function lead(car: CarModel, corner: CornerShape): Lead {
  let own = leads.get(car);
  if (!own) leads.set(car, (own = new WeakMap()));
  let l = own.get(corner);
  if (!l) {
    const path = buildPath(corner);
    // 车速先传 0（不计下压力），理由同上
    const vMid = Math.sqrt(pace(corner.radius) * limit(car, "mid", 0).g * G * corner.radius);
    own.set(corner, (l = { path, vMid, run: simulate(car, path, vMid) }));
  }
  return l;
}

/** A 由车手循线驾驶，B 重放 A 的全部操作 */
export function compare(a: CarModel, b: CarModel, corner: CornerShape): Comparison {
  const { path, vMid, run } = lead(a, corner);
  return { path, vMid, a: run, b: simulate(b, path, vMid, run.inputs) };
}

/** "corner" 弯里就冲出去；"after" 弯里还在路上，出弯后越走越偏才出去 */
export type Runoff = "corner" | "after";

/**
 * 和 compare 相同的过程，只问 B 有没有冲出路面：外侧车轮越过路肩外沿。
 * 一冲出去就停，也不记录每帧，比 compare 快。结果必须和 compare 的画面一致。
 */
export function runoff(a: CarModel, b: CarModel, corner: CornerShape): Runoff | null {
  const { path, vMid, run } = lead(a, corner), edge = path.halfWidth + path.kerb - b.body.track / 2;
  let off: Runoff | null = null;
  drive(b, path, vMid, run.inputs, (s, offset) => {
    if (Math.abs(offset) <= edge) return false;
    off = s <= path.marks.end ? "corner" : "after";
    return true;
  });
  return off;
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 任意时刻的状态，在相邻两帧之间插值；超出范围时停在首尾 */
export function sample(run: Run, t: number): Frame {
  const p = Math.min(Math.max(t / run.dt, 0), run.frames.length - 1);
  const i = Math.floor(p), k = p - i;
  const a = run.frames[i], b = run.frames[Math.min(i + 1, run.frames.length - 1)];
  const out = { ...a };
  for (const key of ["t", "s", "x", "y", "heading", "roll", "steer", "speed", "ay", "usageF", "usageR", "offset"] as const)
    out[key] = mix(a[key], b[key], k);
  out.loads = a.loads.map((v, j) => mix(v, b.loads[j], k)) as Frame["loads"];
  return out;
}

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
