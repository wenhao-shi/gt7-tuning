import type { CarModel } from "./model.ts";
import type { TrackPath } from "./path.ts";
import { stanceOf } from "./stance.ts";
import { Chain } from "./tyres.ts";
import { asker, earlier, lastBelow, straightDrag, type Ask, type Moment, type Tyres } from "./wheels.ts";

/** 没有阻力的车会无限加速，封顶 100 m/s（360 km/h）。参考车有阻力，用不到 */
const V2_CAP = 100 ** 2;

/** 问一根轴时，另一根的用量不到 90%，它自己就不可能用满：换一根轴来问，用量只差几个百分点 */
const NEAR = 0.9;
/** 求极限时，推力只算准到零点几 N。留出这么多 N，算准以后也不会超过发动机给得出的 */
const SPARE = 0.3;
/** 同样，边走边刹、边加油时，用量只算准到万分之一左右，留出这么多，回放里算准以后不会超过抓地 */
const ROOM = 2e-5;
/** 超出极限多少：四个摩擦椭圆和发动机，取最紧张的一个。不大于 0 就是做得到。不可能最紧张的就不细算 */
function overLimit({ drive }: CarModel, t: Tyres, v2: number) {
  let use = t.strain("f");
  if (use < 1 && (t.other("f") > NEAR || t.mayLock("r", use))) use = Math.max(use, t.strain("r"));
  const limit = drive.push(Math.sqrt(v2));
  if (use < 1) use = Math.max(use, ((t.pushSeen > NEAR * limit ? t.push : t.pushSeen) + SPARE) / Math.max(limit, 1e-9));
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

/**
 * f 在 from 处当作做得到（不用算），从 guess 起找一头做得到、一头做不到的一小段。一直到 to 都做得到，就返回 to，fHi 不大于 0。
 * 用量大致和离 from 多远成正比，所以差几成就挪几成，再多挪一点，好跨过去；还没跨过去，每步放大三倍
 */
function around(f: (x: number) => number, from: number, to: number, guess: number) {
  let x = Math.min(Math.max(guess, from), to), y = f(x), far = Math.min(Math.max(1.8 * Math.abs(y), 0.002), 0.3);
  const down = y > 0;
  for (; ; far *= 3) {
    const move = Math.max(far * (x - from), 1e-5 * to), next = down ? Math.max(x - move, from) : Math.min(x + move, to);
    if (!down && x >= to) return { lo: x, hi: x, fLo: y, fHi: y };
    const z = down && next <= from ? -1 : f(next);
    if (down ? z <= 0 : z > 0) return down ? { lo: next, hi: x, fLo: z, fHi: y } : { lo: x, hi: next, fLo: y, fHi: z };
    x = next; y = z;
  }
}

/** 从头算准以后，用量最多超出 1 这么多，算计算误差 */
const HAIR = 1e-4;
/** 离极限还有这么多，就不用再核对 */
const CLEAR = 0.1;
/** 这一刻真的做得到吗：和回放一样从头解、算准，四个车轮都不超过抓地，发动机也推得动 */
function holds({ drive }: CarModel, t: Tyres, v2: number): boolean {
  const { use, push } = t.afresh;
  return use <= 1 + HAIR && push <= drive.push(Math.sqrt(v2)) * (1 + HAIR);
}
/**
 * 找的时候一刻接一刻地猜，一次只问一根轴，偶尔会停在回放不会走到的那种停法上。所以选定以前用 ok 核对一次：
 * 做得到就用 x；做不到就往 safe 退，每次多退一倍，直到做得到，再对半往回找，免得退多了
 */
function backOff(ok: (x: number) => boolean, x: number, safe: number): number {
  if (ok(x)) return x;
  let no = x, yes = safe;
  for (let part = 1e-4; part < 1; part *= 2) { const y = x + (safe - x) * part; if (ok(y)) { yes = y; break; } no = y; }
  for (let i = 0; i < 6; i++) { const y = (no + yes) / 2; if (ok(y)) yes = y; else no = y; }
  return yes;
}

/** 不加速也不减速时，这个曲率下最快的车速平方 */
export function steadyLimit2(car: CarModel, tyres: Ask, curvature: number, curvatureRate = 0, guess = 0, chain = new Chain()): number {
  const top = topSpeed2(car), over = (v2: number) => overLimit(car, tyres({ curvature, curvatureRate, v2, ax: 0 }, chain), v2);
  if (curvature === 0) return top;
  const { lo, hi, fLo, fHi } = around(over, 0, top, guess || 15 / curvature);
  if (fHi <= 0) return top;
  const most = lastBelow(over, lo, hi, fLo, fHi);
  // 只有前轴会先用满又松开。方向正在变的地方很少由这个车速封顶，不用细看
  const sooner = curvatureRate === 0 && tyres({ curvature, curvatureRate, v2: most, ax: 0 }, chain).slide("f") > NEAR && earlier(over, most);
  const found = sooner ? lastBelow(over, sooner.lo, sooner.hi, sooner.fLo, sooner.fHi) : most;
  // 方向正在变的地方，这个车速多半用不上；用上了，limitProfile 会自己核对
  return curvatureRate ? found : backOff((v2) => holds(car, tyres({ curvature, curvatureRate, v2, ax: 0 }), v2), found, 0);
}

/** 把路线切成小段，每段里加速度不变，所以车速的平方沿里程直线变化。下面每个数组都是一段一个数，除了 ends */
interface LimitProfile {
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

/** 弯道里大约切成多少段。加到二十倍，试过的四套设定里，平衡表的变化不到 0.2 个百分点 */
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
  const tyres = asker(car), chain = new Chain(), top = topSpeed2(car);
  const at = stations(path, points), n = at.length - 1;
  const s = new Float64Array(n), ax = new Float64Array(n), v2 = new Float64Array(n);
  for (let i = 0; i < n; i++) s[i] = (at[i] + at[i + 1]) / 2;
  const curvature = s.map((x) => along(path, path.curvature, x)), curvatureRate = s.map((x) => along(path, path.curvatureRate, x));
  const steady = new Float64Array(n + 1), most = new Float64Array(n + 1), ends = new Float64Array(n + 1);

  // 力在每段正中量，所以封顶的车速也在正中算；端点取两边较低的
  for (let i = 0, last = top, off = 1; i < n; i++) {
    // 弯越缓，极限车速的平方大致按半径变大：从上一段的答案照这样猜起，再乘上一次猜偏了多少
    if (!i || curvature[i] !== curvature[i - 1] || curvatureRate[i] !== curvatureRate[i - 1]) {
      const plain = last < top ? (last * curvature[i - 1]) / curvature[i] : 0;
      last = steadyLimit2(car, tyres, curvature[i], curvatureRate[i], plain * off, chain); off = plain && last < top ? last / plain : 1;
    }
    steady[i] = i ? Math.min(steady[i], last) : last; steady[i + 1] = last;
  }

  /** 第 i 段两端车速平方是 a 和 b，超出极限多少 */
  const moment = (i: number, a: number, b: number): Moment => ({ curvature: curvature[i], curvatureRate: curvatureRate[i], v2: (a + b) / 2, ax: (b - a) / (2 * (at[i + 1] - at[i])) });
  const over = (i: number, a: number, b: number) => overLimit(car, tyres(moment(i, a, b), chain), (a + b) / 2) + ROOM;

  /** 照这样走过第 i 段，回放里那一帧真的做得到吗 */
  const fits = (i: number, a: number, b: number) => holds(car, tyres(moment(i, a, b)), (a + b) / 2);

  most[n] = steady[n];
  for (let i = n - 1; i >= 0; i--) {
    const cap = steady[i], next = most[i + 1];
    if (cap <= next) { most[i] = curvatureRate[i] ? backOff((x) => fits(i, x, x), cap, 0) : cap; continue; }
    // 从上一段的减速度猜起
    const gap = at[i + 1] - at[i], slower = i + 2 <= n ? Math.max((next - most[i + 2]) / (at[i + 2] - at[i + 1]), 1) * gap : gap;
    const f = (x: number) => over(i, x, next), { lo, hi, fLo, fHi } = around(f, next, cap, next + slower);
    let v = fHi <= 0 ? cap : lastBelow(f, lo, hi, fLo, fHi);
    // 上面各问一根轴。两根轴都照实放在一起，再核对一次：有没有车轮先抱死，两根轴能不能同时撑住
    if (curvatureRate[i] > 0 && v > next) {
      const both = (x: number) => tyres(moment(i, x, next), chain).locked - 1, y = both(v);
      if (y > 1e-5) v = lastBelow(both, next, v, -1, y);
    }
    // 车轮几乎都抱死时，车速差千分之几就会换一种停法。回放是从头解的，按它的来，不行就少刹一点
    v = backOff((x) => fits(i, x, next), v, next);
    // 一点也刹不了：下一个端点的车速，这里匀速也撑不住，就从这里慢下来
    most[i] = v > next ? v : backOff((x) => fits(i, x, x), next, 0);
  }

  ends[0] = most[0];
  let part = 1;
  for (let i = 0; i < n; i++) {
    const now = ends[i], gap = at[i + 1] - at[i];
    let next = Math.min(most[i + 1], now + 2 * gap * Math.max(0, 1 - curvature[i] * path.radius) * fullThrottle(car, now));
    if (next > now) {
      // 从上一段用了 fullThrottle 的几成猜起
      const f = (x: number) => over(i, now, x), { lo, hi, fLo, fHi } = around(f, now, next, now + (next - now) * part);
      if (fHi > 0) { const most = lastBelow(f, lo, hi, fLo, fHi); part = Math.min((1.005 * (most - now)) / (next - now), 1); next = most; } else part = 1;
      if (fHi > -CLEAR) next = backOff((x) => fits(i, now, x), next, now);
    }
    ends[i + 1] = next; ax[i] = (next - now) / (2 * gap); v2[i] = (now + next) / 2;
  }
  return { s, curvature, curvatureRate, v2, ax, ends };
}
