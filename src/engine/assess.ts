import { G, type Axle, type CarModel } from "./model.ts";
import { steadyLimit2 } from "./profile.ts";
import { rates } from "./rates.ts";
import type { Off } from "./tyres.ts";
import { axleMargin, balanceOf, asker, verdictOf, type AxleLoad, type Moment, type Verdict } from "./wheels.ts";

/** 一辆车稳定过一个弯时的全部结论：不加速、不减速，方向不动 */
interface Assessment {
  /** 以给定的横向加速度过这个弯，车速是多少 m/s */
  speed: number;
  /** 车身侧倾 rad */
  roll: number;
  /** 前轴承担的侧倾刚度比例 0–1 */
  frontRollShare: number;
  /** 从内侧轮转移到外侧轮的载荷 N */
  transfer: Record<Axle, number>;
  /** 一根轴两个轮子的合计侧向抓地 N */
  capacity: Record<Axle, number>;
  load: Record<Axle, AxleLoad>;
  /** 这个弯最多能承受多少横向加速度 g */
  limit: number;
  /** 极限时的平衡，和平衡表同一个定义。正 = 推头，负 = 甩尾 */
  balance: number;
  verdict: Verdict;
  /** Hz */
  rideFrequency: Record<Axle, number>;
}
/**
 * 横向加速度单位 g，弯道半径单位 m。
 * 两者一起决定车速，也就决定下压力，所以不用另外给车速。侧倾和载荷按给定的横向加速度算，极限和平衡按这个弯的极限车速算。
 * off：轮胎斜着的两半影响，只关掉一半再算，和 causes 里同名的两件是同一回事
 */
export function assess(car: CarModel, lateralG: number, radius: number, off?: Off): Assessment {
  const tyres = asker(car, off), r = rates(car);
  const steady = (v2: number): Moment => ({ curvature: 1 / radius, curvatureRate: 0, v2, ax: 0 });
  const v2 = lateralG * G * radius, { roll, load: [fi, fo, ri, ro], gripY: grip } = tyres(steady(v2));
  const most = steady(steadyLimit2(car, tyres, 1 / radius));
  const balance = balanceOf({ f: axleMargin(tyres, most, "f"), r: axleMargin(tyres, most, "r") });
  return {
    speed: Math.sqrt(v2), roll, frontRollShare: r.frontRollShare, rideFrequency: r.rideFrequency,
    load: { f: { inner: fi, outer: fo }, r: { inner: ri, outer: ro } },
    transfer: { f: (fo - fi) / 2, r: (ro - ri) / 2 },
    capacity: { f: grip[0] + grip[1], r: grip[2] + grip[3] },
    limit: (most.v2 * most.curvature) / G, balance, verdict: verdictOf(balance),
  };
}
