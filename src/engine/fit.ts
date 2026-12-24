import { G, type CarModel } from "./model.ts";
import { rates } from "./rates.ts";
import type { CornerShape } from "./sim.ts";
import { limit } from "./steady.ts";

export interface CornerTraits extends CornerShape {
  /** 路肩与颠簸 0–1 */
  bump: number;
  /** 紧接着反向变向的程度 0–1 */
  flow: number;
}

export type Factor = "grip" | "balance" | "traction" | "kerb" | "response";
export type Parts = Record<Factor, number>;

/** 0 = 慢弯，1 = 高速弯 */
export const fastness = (radius: number) => Math.min(Math.max((radius - 30) / 80, 0), 1);

/** 权重是为了让五个因素量级可比而选的，得分只有相对意义。 */
function score(s: CarModel, c: CornerTraits): Parts {
  const entry = limit(s, "entry"), mid = limit(s, "mid"), exit = limit(s, "exit");
  const fast = fastness(c.radius), k = rates(s);
  // 高速弯希望带一点推头求稳，慢弯希望接近中性
  const error = mid.balance - (0.005 + 0.03 * fast);
  const innerRear = exit.state.load.r.inner / ((k.mass.r * G) / 2);
  return {
    grip: 100 * (0.25 * entry.g + 0.45 * mid.g + 0.3 * exit.g),
    balance: -Math.abs(error) * (error > 0 ? 60 : 60 * (1 + 2 * fast)),
    traction: 14 * (1 - fast) * innerRear,
    kerb: -c.bump * ((k.singleWheel.f + k.singleWheel.r) / 2) * 5e-5,
    response: c.flow * 6 * k.rollFrequency,
  };
}

export interface CornerFit<C = CornerTraits> { corner: C; delta: number; parts: Parts }

/** 正值：B 更适合这个弯；负值：A 更适合 */
export function cornerFit<C extends CornerTraits>(a: CarModel, b: CarModel, corner: C): CornerFit<C> {
  const sa = score(a, corner), sb = score(b, corner);
  const parts = {} as Parts;
  let delta = 0;
  for (const k of Object.keys(sa) as Factor[]) delta += parts[k] = sb[k] - sa[k];
  return { corner, parts, delta };
}

/** 整条赛道取各弯平均 */
export function trackFit<C extends CornerTraits>(a: CarModel, b: CarModel, track: C[]) {
  const corners = track.map((x) => cornerFit(a, b, x));
  const delta = corners.reduce((n, x) => n + x.delta, 0) / corners.length;
  const parts = {} as Parts;
  for (const k of Object.keys(corners[0].parts) as Factor[])
    parts[k] = corners.reduce((n, x) => n + x.parts[k], 0) / corners.length;
  return { corners, delta, parts };
}
