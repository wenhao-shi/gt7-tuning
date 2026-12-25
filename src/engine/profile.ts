import { AIR_DENSITY, type CarModel } from "./model.ts";
import type { TrackPath } from "./path.ts";
import { lastBelow, tyresOf, type Moment, type Tyres } from "./wheels.ts";

/** 没有阻力的车会无限加速，封顶 100 m/s（360 km/h）。参考车有阻力，用不到 */
const V2_CAP = 100 ** 2;

/** 超出极限多少：四个摩擦圆和发动机功率，取最紧张的一个。不大于 0 就是做得到。按上限排除不可能最紧张的，省下反复代入 */
function overLimit({ drive }: CarModel, t: Tyres, v2: number) {
  const { slide, wheel, push } = t.most, first = slide.f > slide.r ? "f" : "r", second = first === "f" ? "r" : "f";
  const limit = drive.power * drive.efficiency, speed = Math.sqrt(v2);
  let use = t.slide(first);
  if (slide[second] > use) use = Math.max(use, t.slide(second));
  if (wheel.f > use) use = Math.max(use, t.wheel("f"));
  if (wheel.r > use) use = Math.max(use, t.wheel("r"));
  if ((push * speed) / limit > use) { const { fx } = t.now; use = Math.max(use, ((fx[0] + fx[1] + fx[2] + fx[3]) * speed) / limit); }
  return use - 1;
}

/** 功率刚好抵消阻力时的车速平方 */
export function topSpeed2({ aero, drive }: CarModel): number {
  const drag = 0.5 * AIR_DENSITY * aero.dragArea;
  return Math.min(V2_CAP, ((drive.power * drive.efficiency) / drag) ** (2 / 3));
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
  return lastBelow(over, lo, hi, fLo, fHi);
}

export interface LimitProfile {
  /** 每个点的里程 m。弯道分段处和平衡表的读数点都正好落在点上 */
  s: Float64Array;
  curvature: Float64Array;
  curvatureRate: Float64Array;
  /** 极限车速的平方 */
  v2: Float64Array;
  /** 从这个点到下一个点的加速度 m/s² */
  ax: Float64Array;
}

/** 路线上任意里程的值，在相邻两点之间插值 */
export function along(path: TrackPath, values: Float64Array, s: number): number {
  const p = s / path.step, i = Math.min(Math.floor(p), values.length - 2);
  return values[i] + (values[i + 1] - values[i]) * (p - i);
}

function stations({ marks: m, read, length }: TrackPath, points: number): Float64Array {
  const cuts = [0, m.turnIn, read.entry, m.mid, read.mid, m.exit, read.exit, m.end, length], s = [0];
  for (let c = 1; c < cuts.length; c++) {
    const from = cuts[c - 1], span = cuts[c] - from, n = Math.max(1, Math.round((span / length) * points));
    for (let i = 1; i <= n; i++) s.push(from + (span * i) / n);
  }
  return Float64Array.from(s);
}

/** 一个弯大约取多少个点。加到十倍，平衡表的变化不到 0.2 个百分点 */
const POINTS = 400;

/**
 * 沿固定路线，四个摩擦圆允许的极限车速。
 *
 * 1. 每一点先问：不加速不减速，最快能开多少。车速不超过它
 * 2. 从终点往回走：为了在下一点慢得下来，这一点最快能是多少（刹车尽量晚、尽量狠，自然带进弯里）
 * 3. 从起点往前走：四个圆和发动机功率允许时，尽量加速（自然在方向回正之前就开始加油）
 *
 * 第 1 步让弯心成为稳定过弯，这样弯中的平衡只反映设定。边减速边过弯心还能快 0.2%–2%，这里没有用
 */
export function limitProfile(car: CarModel, path: TrackPath, points = POINTS): LimitProfile {
  const tyres = tyresOf(car), { body, drive } = car, top = topSpeed2(car);
  const s = stations(path, points), n = s.length;
  const curvature = s.map((x) => along(path, path.curvature, x)), curvatureRate = s.map((x) => along(path, path.curvatureRate, x));
  const steady = new Float64Array(n), most = new Float64Array(n), v2 = new Float64Array(n), ax = new Float64Array(n);

  for (let i = 0; i < n; i++)
    steady[i] = i && curvature[i] === curvature[i - 1] && curvatureRate[i] === curvatureRate[i - 1] ? steady[i - 1]
      : steadyLimit2(car, tyres, curvature[i], curvatureRate[i], i && steady[i - 1] < top ? steady[i - 1] : 0);

  /** 在第 i 点车速平方是 v2，到下一点变成 next，超出极限多少 */
  const over = (i: number, v2: number, next: number) =>
    overLimit(car, tyres({ curvature: curvature[i], curvatureRate: curvatureRate[i], v2, ax: (next - v2) / (2 * (s[i + 1] - s[i])) }), v2);

  most[n - 1] = steady[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    const cap = steady[i], next = most[i + 1];
    if (cap <= next) { most[i] = cap; continue; }
    const f = (x: number) => over(i, x, next);
    // 从上一步的减速度猜起，猜不够再放宽
    let lo = next, fLo = f(lo), hi = lo, fHi = fLo, grow = i + 2 < n ? Math.max(next - most[i + 2], s[i + 1] - s[i]) * 1.05 : 1;
    while (fHi <= 0 && hi < cap) { lo = hi; fLo = fHi; hi = Math.min(cap, hi + grow); grow *= 2; fHi = f(hi); }
    most[i] = fHi <= 0 ? cap : lastBelow(f, lo, hi, fLo, fHi);
  }

  v2[0] = most[0];
  for (let i = 0; i < n - 1; i++) {
    const now = v2[i], gap = s[i + 1] - s[i];
    // 不算阻力时功率能给的加速度，只用来缩小搜索范围
    let next = Math.min(most[i + 1], now + (2 * gap * drive.power * drive.efficiency) / (Math.sqrt(now) * body.mass));
    if (next > now) {
      const f = (x: number) => over(i, now, x), fHi = f(next);
      if (fHi > 0) next = lastBelow(f, now, next, Math.min(f(now), 0), fHi);
    }
    v2[i + 1] = next; ax[i] = (next - now) / (2 * gap);
  }
  // 终点没有“下一个点”，加速度无从谈起，不收
  const trim = (a: Float64Array) => a.subarray(0, n - 1);
  return { s: trim(s), curvature: trim(curvature), curvatureRate: trim(curvatureRate), v2: trim(v2), ax: trim(ax) };
}
