import type { SimpleCar } from "../../model/car.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";

/** 一块配重：多重 kg，在原来的重心后面多远 m（往前是负的），离地多高 m */
export interface Block { kg: number; back: number; height: number }

/** [ballast/place] 装上配重以后的车：总重、前后怎么分、重心高，三个数一起变 */
export function laden(car: SimpleCar, { kg, back, height }: Block): SimpleCar {
  const mass = car.mass + kg, part = kg / mass; // 重心朝配重挪过去，挪的是这么几成
  return { ...car, mass, frontWeight: car.frontWeight - (part * back) / WHEELBASE, cgHeight: car.cgHeight + part * (height - car.cgHeight) };
}

/** [ballast/loss] 开到 n 个 g 时，一根轴搬走几成，亏掉多少：自己的重量扣一份，左右压得不匀再扣一份 */
export function loss(car: SimpleCar, axle: "f" | "r", share: number, n: number) {
  const front = axle === "f", W = car.mass * G * (front ? car.frontWeight : 1 - car.frontWeight), b = (car.tyre.mu0 * car.tyre.s) / car.tyre.N0;
  const moved = (((front ? share : 1 - share) * car.mass * G * n * car.cgHeight) / car.track) * (2 / W);
  return { moved, own: (b * W) / 2, uneven: (b * W * moved ** 2) / 2 };
}

/** [ballast/even] 放在多高，左右压得不匀的那一份正好和不加时一样 */
export const evenHeight = (car: SimpleCar, kg: number) => (car.cgHeight * (Math.sqrt(car.mass * (car.mass + kg)) - car.mass)) / kg;

/** [ballast/parallel] 装上配重以后的横摆惯量 */
export const yawOf = (yaw: number, mass: number, kg: number, back: number) => yaw + ((mass * kg) / (mass + kg)) * back ** 2;

/** [ballast/turn] 车头每秒多转 spin 弧度每秒，前轴要多出多少侧向力，后轴少出同样多 */
export const turnForce = (yaw: number, spin: number) => (yaw * spin) / WHEELBASE;

/** 原来的重心离前轴、后轴多远 m */
export const ARM = { f: WHEELBASE * (1 - REF.frontWeight), r: WHEELBASE * REF.frontWeight };
