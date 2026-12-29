import { DEG } from "../../../engine/index.ts";
import { once } from "../../kit/format.ts";
import { limits } from "../../model/car.ts";
import { at } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { turning } from "../../model/turn.ts";
import arb, { shareOf, STOCK } from "../arb/index.ts";
import tyre, { airDrag, dragArea, slipFor } from "../tyre/index.ts";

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

/** 四个轮子都平行的小模型，讲到车头和车轮斜着为止：后轮要推车，还没有差速器和下压力 */
const parallel = once(() => { const where = at({ "toe.f": 0, "toe.r": 0 }), m = grow([arb.model, ...tyre.model], where), area = dragArea(where); return { limits: limits(m), now: turning(m.turn!.base, where, (n) => airDrag(area, n * G * where.radius), m.turn!.ways) }; });

/** 稳稳地过弯，横向 n 个 g：后轴斜多少，两个后轮推着车还能往侧面出多少。算 now 时两个轮子斜得差一点点，这里取成一样 */
export function rear(n: number) {
  const { need, wheels, each } = parallel().now(Math.max(n, 0.001), "now").r, m = { out: wheels.out / bite(each.out), in: wheels.in / bite(each.in) };
  return { most: m, al: n ? slipFor(need / (m.out + m.in)) : 0 };
}

/** 后轴自己在几个 g 时用满 */
export const rearLimit = () => parallel().limits.r;
/** 前轴在几个 g 时用满。它比后轴早，所以车最多只能到这里 */
export const carLimit = () => parallel().limits.f;

/** 稳稳地过弯，横向 n 个 g，后束角 toe 度：每个轮子、整根轴比两轮平行时多出多少 N */
export function extra(n: number, toe: number) {
  const r = rear(n), now = each(r.most, r.al, toe * DEG), was = each(r.most, r.al, 0), out = now.out - was.out, inn = now.in - was.in;
  return { out, in: inn, all: out + inn };
}
