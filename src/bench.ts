import { ARB, arbRate, arbState } from "./components/arb.ts";
import { springState } from "./components/spring.ts";
import { CAR, type Axle, type Setup } from "./physics/car.ts";
import { ARB_TRAVEL, MOTION_RATIO } from "./physics/linkage.ts";
import { staticCompression } from "./physics/rates.ts";
import { clock, sample, useLab, type Item } from "./store.ts";

/** 试验台上弹簧的自由长度 m */
export const FREE_LENGTH = 0.34;
/** 手动加载的范围：防倾杆给两端位移 mm，弹簧给载荷 kN */
export const MANUAL = { arb: { min: -15, max: 15, unit: "mm", start: 10 }, spring: { min: 0, max: 16, unit: "kN", start: 8 } } as const;

export const stepOf = (s: Setup, x: Axle) => (x === "f" ? s.arbF : s.arbR);
export const rateOf = (s: Setup, x: Axle) => (x === "f" ? s.springF : s.springR) * 1000;
export const itemRate = (item: Item, s: Setup, x: Axle) =>
  item === "arb" ? arbRate(x, stepOf(s, x)) : rateOf(s, x);

/** 位移 m、力 N */
export interface Point { x: number; force: number }
/**
 * 试验台此刻的受力点。手动时两个零件受同样的位移（防倾杆）或同样的载荷（弹簧）；
 * 跟随过弯时用各自整车算出的侧倾。弹簧取弯外侧的车轮。
 */
export function benchPoint(which: "a" | "b"): Point {
  const lab = useLab.getState(), s = lab[which], { axle, follow, load } = lab.bench;
  const roll = sample(lab.cmp[which], clock.t).roll;
  if (lab.item === "arb") {
    const x = follow ? roll * ARB_TRAVEL : load.arb / 1000;
    return { x, force: arbState(axle, stepOf(s, axle), x).force };
  }
  const k = rateOf(s, axle);
  const x = follow
    ? Math.max(0, staticCompression(s, axle) + (roll * CAR.track) / 2 / MOTION_RATIO[axle])
    : (load.spring * 1000) / k;
  return { x, force: springState(k, x).force };
}
export const arbSteps = (x: Axle) => Array.from({ length: ARB[x].steps }, (_, i) => arbRate(x, i + 1));
