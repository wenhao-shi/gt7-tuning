import type { CarModel } from "./model.ts";
import type { TrackPath } from "./path.ts";
import { stanceOf } from "./stance.ts";
import { earlier, lastBelow, straightDrag, tyresOf, type Moment, type Tyres } from "./wheels.ts";

/** 没有阻力的车会无限加速，封顶 100 m/s（360 km/h）。参考车有阻力，用不到 */
const V2_CAP = 100 ** 2;

/** 一根轴用量不到 90%，就不可能因为另一根轴滑得多一点或少一点而用满。所有测试设定里，这种影响最多两三个百分点 */
const NEAR = 0.9;
/** 超出极限多少：四个摩擦椭圆和发动机，取最紧张的一个。不大于 0 就是做得到。不可能最紧张的就不细算 */
function overLimit({ drive }: CarModel, t: Tyres, v2: number) {
  const { slide, push } = t.most, first = slide.f > slide.r ? "f" : "r", second = first === "f" ? "r" : "f";
  let use = t.use(first);
  if (use < 1 && (t.last(second) > NEAR || t.most.wheel[second] > use)) use = Math.max(use, t.use(second));
  const limit = drive.push(Math.sqrt(v2));
  if (use < 1 && push > use * limit && t.mostPush > use * limit) use = Math.max(use, t.push / Math.max(limit, 1e-9));
  return use - 1;
}

const tops = new WeakMap<CarModel, number>();
/** 找最高车速时，从静止往上每隔多少 m/s 看一次 */
const LOOK = 0.5;
/**
 * 从静止一直加速，最后能到的车速的平方：推力第一次小于阻力的地方。可能是阻力追上了，也可能是最高挡转到头，推力断了。
 * 有了挡位，推力不再是一路平滑地减小，所以不能在整个范围里对半找：先从慢往快看，找到第一处推不动的，再在那一小格里细找
 */
export function topSpeed2(car: CarModel): number {
  const known = tops.get(car);
  if (known !== undefined) return known;
  const pulls = (v2: number) => car.drive.push(Math.sqrt(v2)) >= straightDrag(car, v2);
  let lo = 0, hi = 0;
  while (hi < V2_CAP && pulls(hi)) { lo = hi; hi = Math.min((Math.sqrt(hi) + LOOK) ** 2, V2_CAP); }
  if (pulls(hi)) lo = hi;
  while (hi - lo > 1e-9 * hi) { const m = (lo + hi) / 2; if (pulls(m)) lo = m; else hi = m; }
  tops.set(car, lo);
  return lo;
}

/**
 * 这个车速下，在直道上踩满油门的加速度 m/s²：两个后轮都用满，或者发动机用满，取较小的。
 * 直道上左右载荷相同，所以弹簧和防倾杆改变不了它，两套设定用的是同一把尺子
 */
export function fullThrottle(car: CarModel, v2: number): number {
  const { body, drive, axle, tyre } = car, engine = drive.push(Math.sqrt(v2)), drag = straightDrag(car, v2), stance = stanceOf(car);
  /** 这样加速时，两个后轮合计最多推多少 N */
  const grip = (ax: number) => { const { load, travel } = stance(v2, ax, 0); return 2 * tyre.gripX(load[2], axle.r.camber + axle.r.camberGain * travel[2]); };
  // 加速把车重往后压，后轮抓地变大，又能加得更快。每代入一次误差缩小到五分之一左右，8 次足够。车速高时发动机先用满，一次就够
  let ax = 0;
  for (let i = 0; i < 8; i++) {
    const most = grip(ax);
    ax = Math.max(0, (Math.min(most, engine) - drag) / body.mass);
    if (most >= engine) break;
  }
  return ax;
}

/** 不加速也不减速时，这个曲率下最快的车速平方 */
export function steadyLimit2(car: CarModel, tyres: (m: Moment) => Tyres, curvature: number, curvatureRate = 0, guess = 0): number {
  const top = topSpeed2(car), over = (v2: number) => overLimit(car, tyres({ curvature, curvatureRate, v2, ax: 0 }), v2);
  if (curvature === 0) return top;
  let lo = 0, fLo = -1, hi = Math.min(top, guess || (15 / curvature)), fHi = over(hi);
  while (fHi <= 0) {
    if (hi >= top) return top;
    lo = hi; fLo = fHi; hi = Math.min(top, hi * 1.05); fHi = over(hi);
  }
  const most = lastBelow(over, lo, hi, fLo, fHi);
  // 只有前轴会先用满又松开。方向正在变的地方很少由这个车速封顶，不用细看
  const sooner = curvatureRate === 0 && tyres({ curvature, curvatureRate, v2: most, ax: 0 }).slide("f") > NEAR && earlier(over, most);
  return sooner ? lastBelow(over, sooner.lo, sooner.hi, sooner.fLo, sooner.fHi) : most;
}

/** 把路线切成小段，每段里加速度不变，所以车速的平方沿里程直线变化。下面每个数组都是一段一个数，除了 ends */
export interface LimitProfile {
  /** 每段正中的里程 m。平衡表的读数点都正好落在某一段正中 */
  s: Float64Array;
  /** 每段正中的曲率和曲率变化 */
  curvature: Float64Array;
  curvatureRate: Float64Array;
  /** 每段正中极限车速的平方 */
  v2: Float64Array;
  /** 这一段的加速度 m/s² */
  ax: Float64Array;
  /** 各段两端极限车速的平方，比段数多一个 */
  ends: Float64Array;
}

/** 路线上任意里程的值，在相邻两点之间插值 */
export function along(path: TrackPath, values: Float64Array, s: number): number {
  const p = s / path.step, i = Math.min(Math.floor(p), values.length - 2);
  return values[i] + (values[i + 1] - values[i]) * (p - i);
}

/**
 * 弯道里大约切成多少段。加到近四十倍，试过的三套设定里平衡表的变化不到 0.4 个百分点。
 * 只有默认设定的中速弯入弯例外，差 1.8 个百分点：那里前后轴几乎同时用满，差一点就换一根轴先到。两种切法都判为中性
 */
const POINTS = 80;
/** 前后直道各切成弯道段数的这个比例。直道上受力变化慢，不用切那么细 */
const STRAIGHT = 0.15;

/** 各段的端点。弯道分段处是端点；读数点在一段的正中，正好能读到算出来的那一刻，不用插值 */
function stations({ marks: m, read, length }: TrackPath, points: number): Float64Array {
  const bend = m.end - m.turnIn, half = bend / points / 2, around = (x: number) => [x - half, x + half];
  const cuts = [0, m.turnIn, ...around(read.entry), m.mid, ...around(read.mid), m.exit, ...around(read.exit), m.end, length], s = [0];
  for (let c = 1; c < cuts.length; c++) {
    const from = cuts[c - 1], span = cuts[c] - from, straight = c === 1 || c === cuts.length - 1;
    const n = Math.max(1, Math.round(straight ? points * STRAIGHT : (span / bend) * points));
    for (let i = 1; i <= n; i++) s.push(from + (span * i) / n);
  }
  return Float64Array.from(s);
}

/**
 * 沿固定路线，四个摩擦椭圆允许的极限车速。
 *
 * 1. 每一段先问：不加速不减速，最快能开多少。车速不超过它
 * 2. 从终点往回走：为了在下一个端点慢得下来，这里最快能是多少（刹车尽量晚、尽量狠，自然带进弯里）
 * 3. 从起点往前走：方向回掉几成，油门就给几成（fullThrottle 的几成），但不超过四个椭圆和发动机允许的
 *
 * 第 3 步的油门是对车手的假设，来自驾驶教学（出处见 docs/architecture.md）。不能让车手尽量加油：
 * 只有后轮驱动，一直加到用满，先用满的必然是后轴，出弯那一格就只反映油门，反映不出设定。
 * 刹车没有这个问题：四个车轮都刹车，刹到极限时哪根轴先用满都有可能，所以入弯仍然刹到极限
 *
 * 每一段是否超出极限，都用这一段正中的车速、曲率和加速度来量。量在起点的话，加速度会偏晚半段，要多切好几倍才一样准。
 * 第 1 步让弯心成为稳定过弯，这样弯中的平衡只反映设定。边减速边过弯心还能快 0.2%–2%，这里没有用
 */
export function limitProfile(car: CarModel, path: TrackPath, points = POINTS): LimitProfile {
  const tyres = tyresOf(car), top = topSpeed2(car);
  const at = stations(path, points), n = at.length - 1;
  const s = new Float64Array(n), ax = new Float64Array(n), v2 = new Float64Array(n);
  for (let i = 0; i < n; i++) s[i] = (at[i] + at[i + 1]) / 2;
  const curvature = s.map((x) => along(path, path.curvature, x)), curvatureRate = s.map((x) => along(path, path.curvatureRate, x));
  const steady = new Float64Array(n + 1), most = new Float64Array(n + 1), ends = new Float64Array(n + 1);

  // 力在每段正中量，所以封顶的车速也在正中算；端点取两边较低的
  for (let i = 0, last = top; i < n; i++) {
    if (!i || curvature[i] !== curvature[i - 1] || curvatureRate[i] !== curvatureRate[i - 1])
      last = steadyLimit2(car, tyres, curvature[i], curvatureRate[i], last < top ? last : 0);
    steady[i] = i ? Math.min(steady[i], last) : last; steady[i + 1] = last;
  }

  /** 第 i 段两端车速平方是 a 和 b，超出极限多少 */
  const over = (i: number, a: number, b: number) => {
    const mid = (a + b) / 2;
    return overLimit(car, tyres({ curvature: curvature[i], curvatureRate: curvatureRate[i], v2: mid, ax: (b - a) / (2 * (at[i + 1] - at[i])) }), mid);
  };

  most[n] = steady[n];
  for (let i = n - 1; i >= 0; i--) {
    const cap = steady[i], next = most[i + 1];
    if (cap <= next) { most[i] = cap; continue; }
    const f = (x: number) => over(i, x, next);
    // 从上一段的减速度猜起，猜不够再放宽
    let lo = next, fLo = f(lo), hi = lo, fHi = fLo, grow = i + 2 <= n ? Math.max(next - most[i + 2], at[i + 1] - at[i]) * 1.05 : 1;
    while (fHi <= 0 && hi < cap) { lo = hi; fLo = fHi; hi = Math.min(cap, hi + grow); grow *= 2; fHi = f(hi); }
    most[i] = fHi <= 0 ? cap : lastBelow(f, lo, hi, fLo, fHi);
  }

  ends[0] = most[0];
  for (let i = 0; i < n; i++) {
    const now = ends[i], gap = at[i + 1] - at[i];
    let next = Math.min(most[i + 1], now + 2 * gap * Math.max(0, 1 - curvature[i] * path.radius) * fullThrottle(car, now));
    if (next > now) {
      const f = (x: number) => over(i, now, x), fHi = f(next);
      if (fHi > 0) next = lastBelow(f, now, next, Math.min(f(now), 0), fHi);
    }
    ends[i + 1] = next; ax[i] = (next - now) / (2 * gap); v2[i] = (now + next) / 2;
  }
  return { s, curvature, curvatureRate, v2, ax, ends };
}
