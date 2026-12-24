import { G, type Axle, type CarModel } from "./model.ts";
import { rates } from "./rates.ts";
import { limit, steadyState, verdictOf, type AxleLoad, type Verdict } from "./steady.ts";

/** 一辆车以固定横向加速度过弯时的全部结论，界面只读这个 */
export interface Assessment {
  /** 车身侧倾 rad */
  roll: number;
  /** 前轴承担的侧倾刚度比例 0–1 */
  frontRollShare: number;
  /** 从内侧轮转移到外侧轮的载荷 N */
  transfer: Record<Axle, number>;
  /** 一根轴两个轮子的合计抓地 N */
  capacity: Record<Axle, number>;
  load: Record<Axle, AxleLoad>;
  /** 弯中极限 g */
  limit: number;
  /** 极限时前轴用量减后轴用量。正 = 推头，负 = 甩尾 */
  balance: number;
  verdict: Verdict;
  /** Hz */
  rideFrequency: Record<Axle, number>;
}
export function assess(car: CarModel, lateralG: number): Assessment {
  const { roll, transfer, capacity, load } = steadyState(car, lateralG * G), mid = limit(car, "mid"), r = rates(car);
  return {
    roll, transfer, capacity, load, frontRollShare: r.frontRollShare, rideFrequency: r.rideFrequency,
    limit: mid.g, balance: mid.balance, verdict: verdictOf(mid.balance),
  };
}
