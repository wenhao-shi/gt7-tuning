import { CAR, DEG, G, axleMass, cgTo, rollArm, type Setup } from "./car.ts";
import { rollStiffness } from "./rates.ts";
import {
  axleFx, axleWeights, distributeTransfer, lateralCapacity, limit,
} from "./steady.ts";
import { slipToUsage } from "./tire.ts";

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
}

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
  return { step, x, y, heading, curvature, marks, length };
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
 * 模拟过弯。不传 replay 时由“车手”循线驾驶；
 * 传入 replay 时逐步重放同样的方向盘和踏板，得到“同样操作，不同设定”的对比。
 */
export function simulate(setup: Setup, path: TrackPath, vMid: number, replay?: Input[]): Run {
  const kF = rollStiffness(setup, "f"), kR = rollStiffness(setup, "r");
  let x = 0, y = 0, psi = 0, vx = entrySpeed(path, vMid), vy = 0, r = 0;
  let phi = 0, phiDot = 0, steer = 0, ay = 0, idx = 0, slipDiff = 0;
  const frames: Frame[] = [], inputs: Input[] = [];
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
      const want = Math.atan((2 * CAR.wheelbase * Math.sin(beta)) / ld) + slipDiff;
      const target = Math.max(-0.5, Math.min(0.5, want));
      steer += Math.max(-2.2 * DT, Math.min(2.2 * DT, (target - steer) * 14 * DT));
    }
    inputs.push({ steer, ax });

    // 轴荷与横向转移：弹簧/防倾杆 + 减振器 + 侧倾中心
    const w = axleWeights(ax);
    const damp = (CAR.rollDamping / 2) * phiDot;
    const dF = (kF * phi + damp + axleMass.f * ay * CAR.rollCenter.f) / CAR.track;
    const dR = (kR * phi + damp + axleMass.r * ay * CAR.rollCenter.r) / CAR.track;
    const side = Math.sign(dF + dR) || 1;
    const load = distributeTransfer(w.f, w.r, dF * side, dR * side);
    const capF = lateralCapacity(load.f, axleFx(ax, "f"));
    const capR = lateralCapacity(load.r, axleFx(ax, "r"));

    const alphaF = steer - Math.atan2(vy + cgTo.f * r, vx);
    const alphaR = -Math.atan2(vy - cgTo.r * r, vx);
    // 低通，避免车手模型和轮胎互相激振
    slipDiff += (alphaF - alphaR - slipDiff) * 5 * DT;
    const uF = slipToUsage(alphaF), uR = slipToUsage(alphaR);
    const fyF = uF * capF, fyR = uR * capR;

    if (i % LOG_EVERY === 0) {
      const h = path.heading[idx];
      const [left, right] = side > 0 ? (["inner", "outer"] as const) : (["outer", "inner"] as const);
      frames.push({
        t: i * DT, s, x, y, heading: psi, roll: phi, steer, speed: Math.hypot(vx, vy), ay,
        loads: [load.f[left], load.f[right], load.r[left], load.r[right]],
        usageF: Math.abs(uF), usageR: Math.abs(uR),
        offset: -(x - path.x[idx]) * Math.sin(h) + (y - path.y[idx]) * Math.cos(h),
      });
    }

    ay = (fyF * Math.cos(steer) + fyR) / CAR.mass;
    const phiAcc =
      (CAR.mass * ay * rollArm - (kF + kR - CAR.mass * G * rollArm) * phi -
        CAR.rollDamping * phiDot) / CAR.rollInertia;
    phiDot += phiAcc * DT;
    phi += phiDot * DT;
    vy += (ay - vx * r) * DT;
    vx = Math.max(6, vx + (ax + vy * r) * DT);
    r += ((cgTo.f * fyF * Math.cos(steer) - cgTo.r * fyR) / CAR.yawInertia) * DT;
    psi += r * DT;
    x += (vx * Math.cos(psi) - vy * Math.sin(psi)) * DT;
    y += (vx * Math.sin(psi) + vy * Math.cos(psi)) * DT;
  }
  return { frames, inputs, dt: FRAME_DT };
}

export interface Comparison { path: TrackPath; a: Run; b: Run; vMid: number }

/** A 由车手循线驾驶，B 重放 A 的全部操作 */
export function compare(a: Setup, b: Setup, corner: CornerShape): Comparison {
  const path = buildPath(corner);
  const vMid = Math.sqrt(pace(corner.radius) * limit(a, "mid").g * G * corner.radius);
  const runA = simulate(a, path, vMid);
  return { path, vMid, a: runA, b: simulate(b, path, vMid, runA.inputs) };
}
