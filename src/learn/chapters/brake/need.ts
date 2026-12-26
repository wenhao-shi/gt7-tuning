import { TYRE } from "../../model/reference.ts";
import { idealShare, STOCK } from "./model.ts";

/** 实验里“轻刹”的那一下，几个 g */
export const START = 0.4;
/** 减速 d 个 g 时，两根轴每压 1 N 各要出几 N 制动力。摩擦系数先当成常数 [brake/ideal] */
export function needs(d: number, beta = STOCK / 100) {
  const front = Math.min(idealShare(d), 1); // 前轴压着全车的几成
  return { f: (beta * d) / front, r: ((1 - beta) * d) / (1 - front) };
}
/** 摩擦系数当成常数 mu 时，刹到几个 g 有一根轴先用满，是哪一根 */
export function ends(beta: number, mu: number = TYRE.mu0) {
  let lo = 0, hi = 3;
  for (let i = 0; i < 45; i++) { const d = (lo + hi) / 2, n = needs(d, beta); if (Math.max(n.f, n.r) < mu) lo = d; else hi = d; }
  const n = needs(lo, beta);
  return { d: lo, first: n.f > n.r ? ("f" as const) : ("r" as const) };
}
