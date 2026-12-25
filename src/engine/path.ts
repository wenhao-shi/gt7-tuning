import { DEG } from "./model.ts";

export interface CornerShape {
  /** 弯心半径 m */
  radius: number;
  /** 总转角 deg */
  angle: number;
  /** 方向从回正打到最急要走多远 m，出弯回正也走这么远。越短，车头转起来和停下来越急。不能超过 半径 × 转角 */
  ease: number;
}

/** 三个阶段：方向越打越多、方向不动、方向越回越正 */
export type Phase = "entry" | "mid" | "exit";
export const PHASES: Phase[] = ["entry", "mid", "exit"];

/** 一条固定路线，每隔 step 米一个点。所有弯都是左弯，所以内侧是左边 */
export interface TrackPath {
  step: number;
  x: Float64Array;
  y: Float64Array;
  heading: Float64Array;
  /** 曲率 1/m */
  curvature: Float64Array;
  /** 曲率每米变化多少 1/m² */
  curvatureRate: Float64Array;
  /** 入弯开始、弯心段开始、出弯开始、弯道结束的里程 */
  marks: { turnIn: number; mid: number; exit: number; end: number };
  /** 平衡表在每个阶段读哪一点，里程 m */
  read: Record<Phase, number>;
  length: number;
  /** 弯心半径 m */
  radius: number;
  /** 路面半宽 m（到白线外沿） */
  halfWidth: number;
  /** 白线外的路肩宽 m */
  kerb: number;
}

/** 路面全宽 12 m、路肩 0.9 m，是假设的典型赛道宽度，所有弯相同。只用于画面 */
const HALF_WIDTH = 6, KERB = 0.9;

/**
 * 平衡表的读数点：入弯时弯度打到四分之三、弯心正中、出弯时弯度回掉四分之一。
 * 这时弯还很急，同时还在刹车或已经在加油，两种力叠在一起。再往后弯就缓了，看的是牵引力，不是转弯。
 * 出弯的数字对这个位置很敏感：读得越晚，后轴越先用满（见 docs/architecture.md）。
 * 位置只由路线决定，所以改设定时读数点不会跳，两套设定比的也是同一个地方
 */
const READ_BEND = 0.75;

const clamp = (t: number) => Math.min(Math.max(t, 0), 1);
const smooth = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x); };
/** smooth 的反函数 */
const unsmooth = (y: number) => 0.5 - Math.sin(Math.asin(1 - 2 * y) / 3);
const smoothRate = (t: number) => { const x = clamp(t); return 6 * x * (1 - x); };

function build({ radius, angle, ease }: CornerShape): TrackPath {
  // 缓和段平均曲率为一半，所以两段合起来转过的角度等于一段走完整的弯
  const arc = angle * DEG * radius - ease;
  if (!(ease > 0 && arc > 0)) throw new Error(`缓和段 ${ease} m 放不进半径 ${radius} m、转 ${angle}° 的弯`);
  const lead = 38 + radius * 0.35;
  const tail = 45 + radius * 0.5;
  const marks = {
    turnIn: lead,
    mid: lead + ease,
    exit: lead + ease + arc,
    end: lead + 2 * ease + arc,
  };
  const into = ease * unsmooth(READ_BEND);
  const read = { entry: lead + into, mid: lead + ease + arc / 2, exit: marks.end - into };
  const length = marks.end + tail;
  const step = 0.25;
  const n = Math.ceil(length / step) + 1;
  const [x, y, heading, curvature, curvatureRate] = Array.from({ length: 5 }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    const s = i * step, into = (s - marks.turnIn) / ease, out = (s - marks.exit) / ease;
    curvature[i] = (smooth(into) - smooth(out)) / radius;
    curvatureRate[i] = (smoothRate(into) - smoothRate(out)) / (radius * ease);
    if (i > 0) {
      heading[i] = heading[i - 1] + ((curvature[i] + curvature[i - 1]) / 2) * step;
      const h = (heading[i] + heading[i - 1]) / 2;
      x[i] = x[i - 1] + Math.cos(h) * step;
      y[i] = y[i - 1] + Math.sin(h) * step;
    }
  }
  return { step, x, y, heading, curvature, curvatureRate, marks, read, length, radius, halfWidth: HALF_WIDTH, kerb: KERB };
}

const cache = new WeakMap<CornerShape, TrackPath>();
/** 直道 → 缓和曲线 → 圆弧 → 缓和曲线 → 直道。同一个弯只算一次，因此弯道数据不可修改 */
export function buildPath(corner: CornerShape): TrackPath {
  let p = cache.get(corner);
  if (!p) cache.set(corner, (p = build(corner)));
  return p;
}
