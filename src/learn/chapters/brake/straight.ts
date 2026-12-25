import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { axleGrip } from "../../model/tyre.ts";

const weight = REF.mass * G;

/** [brake/loads] 减速度是 d 个 g 时，前后轴各压着多少 N。后轴离了地就不能再轻 */
export function loadAt(d: number, car = REF, wheelbase = WHEELBASE) {
  const all = car.mass * G, f = Math.min(all * (car.frontWeight + (car.cgHeight / wheelbase) * d), all);
  return { f, r: all - f };
}

/** 直着刹车，前轴出 beta 成，两根轴各用掉几成抓地。wet 是路面的抓地打几折 */
export function brakeUse(beta: number, d: number, wet = 1) {
  const N = loadAt(d), X = weight * d;
  // 直着刹车时左右压得一样重，所以 Δ = 0，用 [whole/axle]
  return { f: (beta * X) / (wet * axleGrip(TYRE, N.f, 0)), r: ((1 - beta) * X) / (wet * axleGrip(TYRE, N.r, 0)) };
}

/** 一直加力，直到有一根轴用满：最多减速几个 g，哪一头先锁 */
export function hardest(beta: number, wet = 1) {
  let lo = 0, hi = 3;
  for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2, u = brakeUse(beta, d, wet); if (Math.max(u.f, u.r) < 1) lo = d; else hi = d; }
  const use = brakeUse(beta, lo, wet);
  return { d: lo, use, first: use.f > use.r ? ("f" as const) : ("r" as const) };
}
