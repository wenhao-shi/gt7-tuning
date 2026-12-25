import { AIR_DENSITY, G, type Axle } from "../../../engine/index.ts";
import type { Term } from "../../chapter.ts";
import { used, type Terms } from "../../model/car.ts";
import { carOf, type At } from "../../model/gap.ts";
import { TYRE } from "../../model/reference.ts";

/** [tyre/side] 最多能出 most 牛的一块接地面，朝前用掉 fx 以后，侧面最多还剩多少 */
export const sideLeft = (most: number, fx: number) => Math.sqrt(Math.max(most ** 2 - fx ** 2, 0));

/** [whole/brush] 倒过来用：要用掉侧向力的几成，轮子就得斜多少 rad */
export const slipFor = (use: number, full = TYRE.full) => full * (1 - Math.cbrt(1 - Math.min(use, 1)));

/** [tyre/air] 空气往后拖多少 N。area 是阻力面积，v2 是车速的平方 */
export const airDrag = (area: number, v2: number) => 0.5 * AIR_DENSITY * area * v2;
/** 这套设定的阻力面积 m² */
export function dragArea(at: At) { const { aero, axle } = carOf(at); return aero.areas(axle.f.rideHeight, axle.r.rideHeight).drag; }

/** [tyre/push] 匀速过弯，驱动轮一共要往前推多少 N。算的是驱动轴正好用满的那一刻，所以它斜到整块滑动，另一根轴照实算 */
export function pushNeeded(m: Terms, at: At, full = TYRE.full, driven: Axle = "r") {
  const area = dragArea(at);
  return (n: number) => {
    const u = used(m, n), drag = (axle: Axle) => m.demand(axle, n) * Math.sin(axle === driven ? full : slipFor(u[axle], full));
    return { air: airDrag(area, n * G * at.radius), front: drag("f"), rear: drag("r") };
  };
}
export const total = (p: { air: number; front: number; rear: number }) => p.air + p.front + p.rear;

/** 往前最多能推 along、往侧面最多能拐 most，圆就成了椭圆：先把往前的力按比例换到圆上。立直的轮子两样一样多，还是圆 */
export const wider = (most: number, along = most) => (along > 0 ? most / along : 1);

/** 这一章讲细了哪一项：后轮的抓地先拿一份去推车，剩下的才用来拐弯。左右各推一半。driven 是哪根轴在推 */
export const termFor = (full = TYRE.full, driven: Axle = "r"): Term => ({
  covers: ["push"], within: 0.001,
  replace: (before, at) => {
    const need = pushNeeded(before, at, full, driven), known = new Map<number, number>();
    // 同一个 n 要问四次，记住就好
    const each = (n: number) => { let p = known.get(n); if (p === undefined) known.set(n, (p = total(need(n)) / 2)); return p; };
    return { grip: (axle: Axle, side, N, n) => { const most = before.grip(axle, side, N, n); return axle === driven ? sideLeft(most, each(n) * wider(most, before.along?.(axle, side, N, n))) : most; } };
  },
});
export const term = termFor();
