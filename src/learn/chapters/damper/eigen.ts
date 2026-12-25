/** 一个特征值 s = re + i·im，单位 1/s。运动随时间按 e^{st} 变：re 管消失得多快，im 管来回得多快 */
export interface Root { re: number; im: number }

/** 方阵的全部特征值，几阶都行，有没有来回都行。先写出特征多项式，再同时逼近它的每一个根 */
export function eigen(A: readonly (readonly number[])[]): Root[] {
  const n = A.length, poly = characteristic(A), size = Math.max(1e-9, ...poly.map((p, i) => (i ? Math.abs(p) ** (1 / i) : 0)));
  // 各项缩放到差不多大，再从一个圆上的 n 个点出发
  const p = poly.map((x, i) => x / size ** i);
  let z: Root[] = Array.from({ length: n }, (_, i) => ({ re: Math.cos(0.4 + (2 * Math.PI * i) / n), im: Math.sin(0.4 + (2 * Math.PI * i) / n) }));
  for (let round = 0; round < 400; round++) {
    let moved = 0;
    z = z.map((x, i) => {
      const value = p.reduce<Root>((v, c) => ({ re: v.re * x.re - v.im * x.im + c, im: v.re * x.im + v.im * x.re }), { re: 0, im: 0 });
      const away = z.reduce<Root>((v, y, j) => (j === i ? v : times(v, { re: x.re - y.re, im: x.im - y.im })), { re: 1, im: 0 }), step = over(value, away);
      moved = Math.max(moved, Math.hypot(step.re, step.im));
      return { re: x.re - step.re, im: x.im - step.im };
    });
    if (moved < 1e-14) break;
  }
  return z.map(({ re, im }) => ({ re: re * size, im: Math.abs(im) < 1e-6 ? 0 : im * size })).sort((a, b) => Math.hypot(a.re, a.im) - Math.hypot(b.re, b.im) || a.im - b.im);
}

/** det(sI − A) 的系数，从最高次写起 */
function characteristic(A: readonly (readonly number[])[]): number[] {
  const n = A.length, poly = [1];
  let M = A.map((row) => row.map(() => 0));
  for (let k = 1; k <= n; k++) {
    M = A.map((_, i) => A.map((_, j) => A.reduce((s, _, l) => s + A[i]![l]! * M[l]![j]!, 0) + (i === j ? poly[k - 1]! : 0)));
    poly.push(-A.reduce((s, _, i) => s + A.reduce((t, _, l) => t + A[i]![l]! * M[l]![i]!, 0), 0) / k);
  }
  return poly;
}

export const times = (a: Root, b: Root): Root => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
export const over = (a: Root, b: Root): Root => { const n = b.re ** 2 + b.im ** 2; return { re: (a.re * b.re + a.im * b.im) / n, im: (a.im * b.re - a.re * b.im) / n }; };

/** 一个特征值说的是怎样的晃：每秒来回几次；阻尼比，1 是刚好不来回 */
export const hz = ({ im }: Root) => Math.abs(im) / (2 * Math.PI);
export const zeta = ({ re, im }: Root) => -re / Math.hypot(re, im);
/** 会来回的那几个，共轭的一对只留一个，慢的在前 */
export const swings = (all: readonly Root[]) => all.filter((s) => s.im > 0);
