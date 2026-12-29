import { AIR_DENSITY, G, type Axle } from "../../../engine/index.ts";
import type { Term } from "../../chapter.ts";
import { used, type Terms } from "../../model/car.ts";
import { carOf, type At } from "../../model/gap.ts";
import { TYRE } from "../../model/reference.ts";
import { turned, turning, type Ways } from "../../model/turn.ts";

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

/** 在斜着的轮子上再加几样，重新解一遍，换掉小模型的各项。后面的章（差速器、束角）也用它 */
export function turnWith(before: Terms, at: At, more: Partial<Ways>): Partial<Terms> {
  const { base, ways } = before.turn ?? { base: before, ways: { full: TYRE.full, driven: "r" as const, push: false, slant: false, toe: { f: 0, r: 0 } } }, all = { ...ways, ...more }, area = dragArea(at);
  return { ...turned(base, turning(base, at, (n) => airDrag(area, n * G * at.radius), all)), turn: { base, ways: all } };
}
/** 第一步，后轮还要推车：轮子斜着滚，把车往后拖，空气也往后拖，后轮要拿出一份抓地推回去。车头和车轮还当作顺着路线。左右各推一半。driven 是哪根轴在推 */
export const pushTerm = (full = TYRE.full, driven: Axle = "r"): Term => ({
  covers: ["push"], within: 0.001,
  replace: (before, at) => turnWith(before, at, { full, driven, push: true }),
});
/** 第二步，车头和车轮斜着：侧向力跟着歪，外侧前轮把车头往弯外拽，过弯的加速度也有一份落在“往前”上 */
export const slantTerm: Term = { covers: ["slant"], needs: ["push"], within: 0.001, replace: (before, at) => turnWith(before, at, { slant: true }) };
/** 两步，按讲的先后 */
export const terms = [pushTerm(), slantTerm] as const;
/** 两步并成一步 */
export const termFor = (full = TYRE.full, driven: Axle = "r"): Term => ({
  covers: ["push", "slant"], within: 0.001,
  replace: (before, at) => turnWith(before, at, { full, driven, push: true, slant: true }),
});
export const term = termFor();
