import { downforce, roadHeight, type Axle, type BumpCase, type Law } from "../../../engine/index.ts";
import { caseOf, critical, stateOf, STOCK, weightOn, wheelDamping, type Corner } from "./model.ts";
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

/** 路面按一个频率起伏，每起伏 1 m：车身和车轮各动多少，连同慢了多少，写成复数。ratio 是滑块的 ζ，不是百分数 */
export function shaken(x: Corner, ratio: number, hz: number): { z: Root; y: Root } {
  const { ms, mu, kw, kt } = x, w = 2 * Math.PI * hz, link: Root = { re: kw, im: critical(x) * ratio * w };
  const up: Root = { re: kw - ms * w * w, im: link.im }, down: Root = { re: kw + kt - mu * w * w, im: link.im };
  const a = times(up, down), b = times(link, link), det = { re: a.re - b.re, im: a.im - b.im };
  return { y: over({ re: up.re * kt, im: up.im * kt }, det), z: over({ re: link.re * kt, im: link.im * kt }, det) };
}
/** 同上，只要大小：车身动多少 m，接地力变多少 N */
export function answer(x: Corner, ratio: number, hz: number): { body: number; force: number } {
  const { z, y } = shaken(x, ratio, hz);
  return { body: Math.hypot(z.re, z.im), force: x.kt * Math.hypot(1 - y.re, y.im) };
}
/** 接着上面的，第 t 秒各在哪里：路面是 sin ωt */
export const swing = ({ re, im }: Root, hz: number, t: number) => { const a = 2 * Math.PI * hz * t; return re * Math.sin(a) + im * Math.cos(a); };

/** 把车身往下压 1 再松手，路面是平的：车身和车轮以后每一毫秒在哪里。percent 是滑块的百分数 */
export const DROP = 1.2;
const drops = new Map<string, { z: number[]; y: number[] }>();
export function drop(x: Corner, percent: number) {
  const key = `${x.ms}/${percent}`; let run = drops.get(key); if (run) return run;
  const A = stateOf(x, wheelDamping(x, percent)), rate = (v: number[]) => A.map((row) => row.reduce((s, a, i) => s + a * v[i]!, 0)), add = (v: number[], d: number[], h: number) => v.map((a, i) => a + d[i]! * h), h = 2.5e-4;
  // 压住车身的时候，车轮停在弹簧和轮胎互相顶住的地方
  let v = [-1, -x.kw / (x.kw + x.kt), 0, 0]; run = { z: [], y: [] };
  for (let n = 0; n <= DROP * 1000; n++) {
    run.z.push(v[0]!); run.y.push(v[1]!);
    for (let k = 0; k < 4; k++) { const a = rate(v), b = rate(add(v, a, h / 2)), c = rate(add(v, b, h / 2)), d = rate(add(v, c, h)); v = v.map((q, i) => q + ((a[i]! + 2 * b[i]! + 2 * c[i]! + d[i]!) * h) / 6); }
  }
  drops.set(key, run); return run;
}
/** 第 t 秒的值，两格之间按直线算 */
export const read = (list: readonly number[], t: number) => { const u = Math.min(list.length - 1, Math.max(0, t * 1000)), i = Math.min(list.length - 2, Math.floor(u)); return list[i]! + (list[i + 1]! - list[i]!) * (u - i); };
