import { axleGrip, type Rubber } from "./tyre.ts";

/** 第一页的车：四个数，加一种轮胎 */
export interface SimpleCar {
  mass: number;
  /** 前轴的重量占几成 */
  frontWeight: number;
  cgHeight: number;
  track: number;
  tyre: Rubber;
}
const g = 9.81;

/** [transfer] 横向加速度是 n 个 g 时，两根轴一共搬多少载荷 */
export const moved = (car: SimpleCar, n: number) => (car.mass * g * n * car.cgHeight) / car.track;

/** 前轴分走 share 时，前后轴各用掉了几成抓地。1 就是用满 */
export function used(car: SimpleCar, share: number, n: number) {
  const Wf = car.mass * g * car.frontWeight, Wr = car.mass * g - Wf, all = moved(car, n);
  // [split] 按比例分。内侧轮离了地，这根轴就分不到更多，剩下的归另一根
  const Df = Math.min(Math.max(share * all, all - Wr / 2), Wf / 2), Dr = all - Df;
  // [demand] 每根轴要出的侧向力，是它压着的重量的 n 倍
  return { f: (Wf * n) / axleGrip(car.tyre, Wf, Df), r: (Wr * n) / axleGrip(car.tyre, Wr, Dr) };
}

/** [limit] 每根轴在几个 g 时正好用满：从 0 到整车侧翻之间，对半找 */
export function limits(car: SimpleCar, share: number) {
  const find = (axle: "f" | "r") => {
    let lo = 0, hi = car.track / (2 * car.cgHeight);
    for (let i = 0; i < 40; i++) { const n = (lo + hi) / 2; if (used(car, share, n)[axle] < 1) lo = n; else hi = n; }
    return lo;
  };
  return { f: find("f"), r: find("r") };
}

/** [balance] 平衡。正：前轴先用满，转向不足；负：后轴先用满，转向过度 */
export const balance = ({ f, r }: { f: number; r: number }) => r / f - 1;
