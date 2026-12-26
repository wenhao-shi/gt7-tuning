import { DEG } from "../../../engine/index.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { shareOf, STOCK } from "../arb/index.ts";
import { slipFor } from "../tyre/index.ts";

export const lr = WHEELBASE * REF.frontWeight, lf = WHEELBASE - lr;
/** 两根轴停着时压着多少 N */
export const WEIGHT = { f: REF.mass * G * REF.frontWeight, r: REF.mass * G * (1 - REF.frontWeight) };
/** 横向 n 个 g 时，一根轴的外侧轮多压多少 N */
export const moved = (axle: "f" | "r", n: number) => (axle === "f" ? shareOf(STOCK) : 1 - shareOf(STOCK)) * ((REF.mass * G * REF.cgHeight) / REF.track) * n;

/** 一根轴压着 W，外侧轮多压 D：两个轮子各自最多能出多少侧向力 */
export const most = (W: number, D: number) => ({ out: grip(TYRE, W / 2 + D), in: grip(TYRE, W / 2 - D) });

/** [whole/brush] 斜 angle 时用掉几成。朝另一边斜，力就朝另一边 */
export const bite = (angle: number) => Math.sign(angle) * slipUse(TYRE, Math.abs(angle));

/** [toe/slip] 整根轴斜 al，束角是 toe：两个轮子各出多少侧向力 */
export const each = (m: { out: number; in: number }, al: number, toe: number) => ({ out: m.out * bite(al + toe), in: m.in * bite(al - toe) });

/** [toe/gain] 束角让这根轴多出多少侧向力。load 是左右压得不一样带来的，bend 是曲线变弯扣掉的 */
export function gain(m: { out: number; in: number }, al: number, toe: number) {
  const x = toe / TYRE.full, t = al / TYRE.full;
  return { load: 3 * x * (1 - t) ** 2 * (m.out - m.in), bend: -3 * x ** 2 * (1 - t) * (m.out + m.in) };
}

/** 稳稳地过弯，横向 n 个 g：后轴斜多少，两个后轮最多能出多少 */
export function rear(n: number) {
  const m = most(WEIGHT.r, moved("r", n));
  return { most: m, al: slipFor((n * WEIGHT.r) / (m.out + m.in)) };
}

/** 后轴在几个 g 时用满 */
export function rearLimit() {
  let lo = 0, hi = 2;
  for (let i = 0; i < 40; i++) { const n = (lo + hi) / 2, m = most(WEIGHT.r, moved("r", n)); if (n * WEIGHT.r < m.out + m.in) lo = n; else hi = n; }
  return lo;
}

/** 稳稳地过弯，横向 n 个 g，后束角 toe 度：每个轮子、整根轴比两轮平行时多出多少 N */
export function extra(n: number, toe: number) {
  const r = rear(n), now = each(r.most, r.al, toe * DEG), was = each(r.most, r.al, 0), out = now.out - was.out, inn = now.in - was.in;
  return { out, in: inn, all: out + inn };
}
