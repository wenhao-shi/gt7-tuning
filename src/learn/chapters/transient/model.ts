import type { Axle } from "../../../engine/index.ts";
import { limits, plain, used, type SimpleCar } from "../../model/car.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import { slipUse } from "../../model/tyre.ts";
import type { Root } from "../damper/index.ts";
import { HELD } from "./start.ts";

/** 前后两根轴各一个数 */
export type Pair = Record<Axle, number>;

/** [transient/need] 稳稳地开到 n 个 g，前后轴各要斜多少 rad。share 是前轴分走几成。车尾要的 g 和车头不一样时，写在 rear 里 */
export function need(share: number, n: number, car: SimpleCar = REF, rear = n): Pair {
  // 载荷搬多少只看整车，也就是两头按重量取平均
  const all = car.frontWeight * n + (1 - car.frontWeight) * rear, use = used(plain(car, share), all);
  const angle = (u: number) => car.tyre.full * (1 - Math.cbrt(1 - Math.min(u, 1)));
  return { f: angle((use.f * n) / all), r: angle((use.r * rear) / all) };
}

/** [transient/need] 再多斜 1 弧度，那一头多出多少横向加速度 m/s²。curve 是一条“几个 g 要斜多少”的曲线 */
export function grips(curve: (n: number) => Pair, n: number, by = 1e-4): Pair {
  const more = curve(n + by), less = curve(n - by), one = (a: Axle) => (2 * by * G) / (more[a] - less[a]);
  return { f: one("f"), r: one("r") };
}

/** [transient/joint] 前后轴各多斜 1 弧度，车头、车尾各多出多少加速度 m/s²。slips 是“两头各要几个 g，前后轴各斜多少”，n 是此刻的 g */
export function joint(slips: (front: number, rear: number) => Pair, n: number, by = 1e-4): number[][] {
  const per = (more: Pair, less: Pair) => [(more.f - less.f) / (2 * by * G), (more.r - less.r) / (2 * by * G)] as const;
  const [a, c] = per(slips(n + by, n), slips(n - by, n)), [b, d] = per(slips(n, n + by), slips(n, n - by)), det = a * d - b * c;
  return [[d / det, -b / det], [-c / det, a / det]];
}
/** 小模型的 J */
export const stiff = (share: number, n: number, car: SimpleCar = REF) => joint((front, rear) => need(share, front, car, rear), n);

/** [transient/critical] 从多快开始，车不再自己回来 m/s。后轴不比前轴软，就没有这样的车速 */
export const critical = ({ f, r }: Pair) => (f > r ? Math.sqrt((WHEELBASE * f * r) / (f - r)) : Infinity);

/** [transient/matrix] 偏离稳态多少，每秒怎么变。两个数依次是前、后轴多斜了多少；kappa 是横摆惯量是两团质量的几倍 */
export function matrix(J: number[][], v: number, kappa = 1, L = WHEELBASE, lf = L * (1 - REF.frontWeight)): number[][] {
  const [[a, b], [c, d]] = J as [[number, number], [number, number]], turn = v / L;
  const f = (lf * (1 / kappa - 1)) / L, r = ((L - lf) * (1 / kappa - 1)) / L; // 惯量正好等于两团质量时，前轮的力只推车头，后轮的力只推车尾，这两个数是零
  return [
    [-turn - (a + f * (a - c)) / v, turn - (b + f * (b - d)) / v],
    [-turn - (c - r * (a - c)) / v, turn - (d - r * (b - d)) / v],
  ];
}

/** [transient/roots] 二阶矩阵的两个特征值，1/s。回得慢的在前 */
export function roots([[a, b], [c, d]]: number[][]): [Root, Root] {
  const half = (a! + d!) / 2, inside = half ** 2 - (a! * d! - b! * c!), w = Math.sqrt(Math.abs(inside));
  return inside >= 0 ? [{ re: half + w, im: 0 }, { re: half - w, im: 0 }] : [{ re: half, im: w }, { re: half, im: -w }];
}

/** 被碰歪以后 t 秒，前后轴各还多斜多少。from 是刚碰完时的样子 */
export function after(A: number[][], from: Pair, t: number): Pair {
  const [[a, b], [c, d]] = A as [[number, number], [number, number]], half = (a + d) / 2, q = half ** 2 - (a * d - b * c), w = Math.sqrt(Math.abs(q));
  const [even, odd] = q > 1e-9 ? [Math.cosh(w * t), Math.sinh(w * t) / w] : q < -1e-9 ? [Math.cos(w * t), Math.sin(w * t) / w] : [1, t], e = Math.exp(half * t);
  return { f: e * (even * from.f + odd * ((a - half) * from.f + b * from.r)), r: e * (even * from.r + odd * (c * from.f + (d - half) * from.r)) };
}

/** 碰歪以后 t 秒，车尾还多斜几成 */
export const left = (share: number, radius: number, t: number, n = HELD) => after(matrix(stiff(share, n), speedAt(n, radius)), { f: 1, r: 1 }, t).r;

export const speedAt = (n: number, radius: number) => Math.sqrt(n * G * radius);
export const topOf = (share: number, car: SimpleCar = REF) => { const l = limits(plain(car, share)); return Math.min(l.f, l.r); };

/** comeback 把极限分成这么多格，从四分之一处往上查 */
const CELLS = 250;
/** 最后查的那一点，离极限还差几成：正好半格。它和极限之间没有查 */
export const UNSEEN = 0.5 / CELLS;
/** 半径不变，一点一点加快：到几个 g 开始不再自己回来。查到离极限 UNSEEN 的地方都回得来，就是空的 */
export function comeback(curve: (n: number) => Pair, limit: number, radius: number, by = 1e-4, cells = CELLS): number | null {
  const lost = (n: number) => critical(grips(curve, n, by)) < speedAt(n, radius), step = limit / cells;
  for (let n = limit / 4; n < limit - 2 * by; n += step) if (lost(n)) {
    let lo = n - step, hi = n;
    for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (lost(m)) hi = m; else lo = m; }
    return hi;
  }
  return null;
}
export const smallEdge = (share: number, radius: number, car: SimpleCar = REF) => comeback((n) => need(share, n, car), topOf(share, car), radius);
/** 同一件事，查得细二十倍，差不多查到极限跟前 */
export const fineEdge = (share: number, radius: number) => comeback((n) => need(share, n), topOf(share), radius, 1e-5, CELLS * 20);

/** 直着走、方向只打一点点时，前后轴合用的那一个 c，m/s² 每弧度 */
export const CALM = (() => { const { f, r } = grips((n) => need(0.5, n), 0.001); return Math.round((f + r) / 10) * 5; })();
/** [transient/first] 车头的快慢追上方向，要花的时间 s */
export const lag = (v: number, c = CALM) => v / c;
/** [transient/rear] 方向一下打过去以后 t 秒：车头转动、前轴、后轴各到了最后的几成 */
export function step(v: number, t: number, c = CALM) {
  const x = (t * c) / v, turn = 1 - Math.exp(-x), rear = 1 - (1 + x) * Math.exp(-x);
  // 前轴多出来的那一份，正是让车头转得更快的
  return { turn, rear, front: rear + (WHEELBASE * c * Math.exp(-x)) / v ** 2 };
}
/** 用掉几成抓地，侧偏角的反函数 */
export const usedAt = (alpha: number) => Math.sign(alpha) * slipUse(REF.tyre, Math.abs(alpha));
