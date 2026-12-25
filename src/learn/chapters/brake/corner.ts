import { G, REF, TYRE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import { shareOf, STOCK } from "../arb/index.ts";
import { loadAt } from "./straight.ts";

/** 一边刹车一边拐弯：减速 d 个 g、横向 n 个 g 时，一根轴用掉几成 */
export function turnUse(axle: "f" | "r", beta: number, d: number, n: number) {
  const W = loadAt(d)[axle], own = axle === "f" ? REF.frontWeight : 1 - REF.frontWeight, lam = shareOf(STOCK);
  // 侧向要出多少看质量，不看压得多重，所以刹车不改它 [whole/demand]
  const Y = n * REF.mass * G * own, X = ((axle === "f" ? beta : 1 - beta) * REF.mass * G * d) / 2;
  const D = Math.min(((axle === "f" ? lam : 1 - lam) * REF.mass * G * n * REF.cgHeight) / REF.track, W / 2);
  // 左右两个轮子刹得一样重，剩下多少给侧向，各算各的 [brake/left]
  const most = [grip(TYRE, W / 2 - D), grip(TYRE, W / 2 + D)], left = most.map((F) => Math.sqrt(Math.max(F ** 2 - X ** 2, 0)));
  return Math.max(Y / Math.max(left[0]! + left[1]!, 1e-6), X / Math.max(most[0]!, 1e-6));
}

/** 刹车和拐弯按同样的比例一起加，每根轴加到几倍用满，再比较 [whole/balance] */
export function turnBalance(beta: number, d: number, n: number) {
  const times = (axle: "f" | "r") => { let lo = 0, hi = 5; for (let i = 0; i < 45; i++) { const k = (lo + hi) / 2; if (turnUse(axle, beta, k * d, k * n) < 1) lo = k; else hi = k; } return lo; };
  return times("r") / times("f") - 1;
}
