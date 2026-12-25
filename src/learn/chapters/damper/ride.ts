import { downforce, roadHeight, type Axle, type BumpCase, type Law } from "../../../engine/index.ts";
import { caseOf, critical, STOCK, weightOn, type Corner } from "./model.ts";
import { over, times, type Root } from "./eigen.ts";
import type { BumpId } from "../../../library/index.ts";

/** 一个角开过一段路，接地力的波动占静载几成。减振器用真正的受力规律，从停稳开始 */
export function ride(x: Corner, law: Law, on: BumpCase, press = 0, late = 0): number {
  const { ms, mu, kw, kt, i } = x, dt = 1 / 2000, steps = Math.ceil(on.length / on.speed / dt), still = weightOn(x) + press;
  let z = 0, y = 0, vz = 0, vy = 0, az = 0, ay = 0, sum = 0, square = 0;
  for (let n = 0; n <= steps; n++) {
    z += (vz + (az * dt) / 2) * dt; y += (vy + (ay * dt) / 2) * dt;
    const push = kw * (y - z) + law((vy + ay * dt - vz - az * dt) / i) / i; // 弹簧和减振器往上推车身
    const load = Math.max(0, still + kt * (roadHeight(on.road, "right", on.speed * n * dt - late) - y)); // 轮胎只会推，不会拉
    const bz = push / ms, by = (load - still - push) / mu;
    vz += ((az + bz) * dt) / 2; vy += ((ay + by) * dt) / 2; az = bz; ay = by;
    sum += load; square += load ** 2;
  }
  return Math.sqrt(square / (steps + 1) - (sum / (steps + 1)) ** 2) / weightOn(x);
}
/** 和实验室同样的减振器、路面和下压力，只算一个角。scale 是阻尼调到原来的几倍 */
export const alone = (x: Corner, a: Axle, id: BumpId, scale: number) => { const on = caseOf(id); return ride(x, (v) => scale * STOCK.axle[a].damper(v), on, downforce(STOCK, on.speed)[a] / 2, a === "r" ? STOCK.body.wheelbase : 0); };

/** 路面按一个频率起伏，每起伏 1 m：车身动多少 m，接地力变多少 N。ratio 是滑块的 ζ，不是百分数 */
export function answer(x: Corner, ratio: number, hz: number): { body: number; force: number } {
  const { ms, mu, kw, kt } = x, w = 2 * Math.PI * hz, link: Root = { re: kw, im: critical(x) * ratio * w };
  const up: Root = { re: kw - ms * w * w, im: link.im }, down: Root = { re: kw + kt - mu * w * w, im: link.im };
  const a = times(up, down), b = times(link, link), det = { re: a.re - b.re, im: a.im - b.im };
  const y = over({ re: up.re * kt, im: up.im * kt }, det), z = over({ re: link.re * kt, im: link.im * kt }, det);
  return { body: Math.hypot(z.re, z.im), force: kt * Math.hypot(1 - y.re, y.im) };
}
