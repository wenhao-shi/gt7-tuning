import { assess, straight, tyresOf, type CarModel } from "../../../engine/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { G } from "../../model/reference.ts";
import { hardest } from "../brake/index.ts";
import { dash, evenLength, K, KG, LESS, type Leg, type Racer } from "./model.ts";

/* 同样的问题交给实验室的完整计算，拿来核对。算过的车记住 */
const cars = new Map<string, CarModel>();
export function labCar(set: Partial<Setup> = {}): CarModel {
  const key = JSON.stringify(set);
  let c = cars.get(key);
  if (!c) cars.set(key, (c = buildCar({ ...DEFAULT_SETUP, ...set })));
  return c;
}
export const OUT = (output: number) => labCar(output === 100 ? {} : { "power.output": output }), RES = (restrictor: number) => labCar({ "power.restrictor": restrictor });
export const topKmh = (c: CarModel) => straight(c).topSpeed * 3.6;
export const between = (c: CarModel, from: number, to: number) => straight(c).time(from / 3.6, to / 3.6);

const without = {
  air: (c: CarModel): CarModel => ({ ...c, aero: { ...c.aero, areas: (f, r) => ({ ...c.aero.areas(f, r), f: 0, r: 0 }) } }),
  diff: (c: CarModel): CarModel => ({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }),
};
/** 完整计算里的边界 km/h：横向 n 个 g，从快往慢找，后轮第一次接不住全部推力的车速。off 是先拿掉哪几样 */
export function labEdge(n: number, off: (keyof typeof without)[] = [], car = labCar()): number {
  const c = off.reduce((c, k) => without[k](c), car), tyres = tyresOf(c), top = straight(c).topSpeed;
  const over = (v: number) => {
    const all = c.drive.push(v), at = (ax: number) => tyres({ curvature: (n * G) / v ** 2, curvatureRate: 0, v2: v ** 2, ax });
    let lo = -3, hi = all / c.body.mass; // 发动机全用上时，能加速多快
    for (let i = 0; i < 20; i++) { const ax = (lo + hi) / 2; if (at(ax).push < all) lo = ax; else hi = ax; }
    return at(lo).use("r") >= 1;
  };
  // 先一大步一大步往慢里找，找到了再在那一步里对半找
  let v = top - 0.2;
  while (!over(v)) if ((v -= 1.5) < 8) return 0;
  let lo = v, hi = v + 1.5;
  for (let i = 0; i < 10; i++) { const mid = (lo + hi) / 2; if (over(mid)) lo = mid; else hi = mid; }
  return hi * 3.6;
}

const limits = new Map<string, number>();
/** 实验室里，这辆车在这个弯最多几个 g。算过就记住 */
function limitOf(c: CarModel, radius: number) {
  const key = `${c.body.mass} ${radius}`; // 直着加减功率不改变弯里的极限，这里只有重量会变
  let n = limits.get(key);
  if (n === undefined) limits.set(key, (n = assess(c, 1, radius).limit));
  return n;
}
/** 同一段路交给完整计算：弯里的极限、直道的推力都用实验室的，刹车还是同一个数 */
export function labLeg(c: CarModel, { radius, straight: length }: Leg) {
  const frames = straight(c).frames, v0 = Math.sqrt(limitOf(c, radius) * G * radius), d = hardest(DEFAULT_SETUP["brake.front"] / 100).d;
  const up = (v: number) => { const i = Math.ceil((v - frames[0]!.speed) / (frames[1]!.speed - frames[0]!.speed)); return i >= frames.length ? 0 : frames[Math.max(i, 0)]!.ax; };
  return ((Math.PI / 2) * radius) / v0 + dash(v0, length, 200, up, (v) => d * G + (K * v ** 2) / c.body.mass);
}
const way = (r: Racer) => (r.kg ? labCar({ "ballast.mass": KG }) : OUT(100 / LESS));
export const labCost = (r: Racer, leg: Leg) => labLeg(way(r), leg) - labLeg(labCar(), leg);
export const labEven = (radius: number) => evenLength(radius, labCost);
