import { AIR_DENSITY, type Axle } from "../../../engine/index.ts";
import { downAreas } from "../air/index.ts";
import { TYRE_RATE, wheelRateOf } from "../spring/index.ts";

export type Ride = Record<Axle, number>;

/** [height/sink] 一根轴每多压 1 N，底板沉多少 m：弹簧和轮胎串联，左右各一套 */
export const perNewton = (a: Axle) => (1 / wheelRateOf(a) + 1 / TYRE_RATE) / 2;

/** 停着时底板离地 park（m），以 v（m/s）跑起来以后停在哪，两根轴各被压多少 N */
export function settle(park: Ride, v: number) {
  let H = park, Z: Ride = { f: 0, r: 0 };
  // 压得越低，下压力又变一点。来回代几次就不动了
  for (let k = 0; k < 40; k++) {
    const A = downAreas(H.f, H.r), q = 0.5 * AIR_DENSITY * v ** 2;
    Z = { f: q * A.f, r: q * A.r };
    H = { f: park.f - Z.f * perNewton("f"), r: park.r - Z.r * perNewton("r") };
  }
  return { H, Z };
}
