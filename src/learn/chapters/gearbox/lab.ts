import { straight, type CarModel } from "../../../engine/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, type Setup } from "../../../library/index.ts";

/* 同样的问题交给实验室的完整计算。算过的车记住 */
const cars = new Map<string, CarModel>();
export function labCar(set: Partial<Setup> = {}): CarModel {
  const key = JSON.stringify(set);
  let c = cars.get(key);
  if (!c) cars.set(key, (c = buildCar({ ...DEFAULT_SETUP, ...set })));
  return c;
}
export const topKmh = (c: CarModel) => straight(c).topSpeed * 3.6;
export const between = (c: CarModel, from: number, to: number) => straight(c).time(from / 3.6, to / 3.6);
/** 从 from（km/h）起踩到底跑 length 米，要几秒，末端多快 */
export function labRun(c: CarModel, from: number, length: number) {
  const { frames } = straight(c), a = frames.findIndex((f) => f.speed >= from / 3.6), first = frames[a]!, last = frames.at(-1)!;
  const i = frames.findIndex((f) => f.s - first.s >= length);
  if (i >= 0) { const [p, q] = [frames[i - 1]!, frames[i]!], x = (length - (p.s - first.s)) / (q.s - p.s); return { t: p.t + (q.t - p.t) * x - first.t, end: (p.speed + (q.speed - p.speed) * x) * 3.6 }; }
  return { t: last.t - first.t + (length - (last.s - first.s)) / last.speed, end: last.speed * 3.6 }; // 已经加不动了，剩下的路匀速走完
}
