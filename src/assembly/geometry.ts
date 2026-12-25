import { DEG, type Axle, type AxleModel } from "../engine/index.ts";
import { DEFAULT_SETUP, GT3, type Setup } from "../library/index.ts";
import { bumpStop } from "../parts/index.ts";
import { ARB_TRAVEL, HALF, LOWER, MOTION_RATIO, solveCorner, UPPER } from "./linkage.ts";

/** 这根轴比默认车高高多少 m */
export const raised = (s: Setup, a: Axle) => (s[`ride.${a}`] - DEFAULT_SETUP[`ride.${a}`]) / 1000;

/**
 * 车身比默认高 up m 时，由叉臂的位置算出的侧倾中心高 m。
 * 上下叉臂的延长线交于一点，车轮此刻正绕它转；从轮胎接地点到它连一条线，和车身中线相交的高度就是侧倾中心
 */
function rollCenterAt(up: number): number {
  const { lower, upper } = solveCorner(0, up), a = Math.tan(lower), b = Math.tan(upper);
  const [lx, ly, ux, uy] = [LOWER.inner[0], LOWER.inner[1] + up, UPPER.inner[0], UPPER.inner[1] + up];
  const x = (ly - uy + b * ux - a * lx) / (b - a), y = ly + a * (x - lx);
  return (y * HALF) / (HALF - x);
}
const DESIGN = rollCenterAt(0), STEP = 1e-4;
/** 车身在这个高度时，车轮每向上收 1 m，外倾角增加多少 rad。车身越低，叉臂越往上斜，加得越快 */
export const camberGainAt = (up: number) => (solveCorner(0, up - STEP).camber - solveCorner(0, up + STEP).camber) / (2 * STEP);

/**
 * 车高、外倾、束角决定的那一部分悬挂。
 * 车身降低 1 mm，侧倾中心约降低 1.4 mm，比重心降得多：侧倾的力臂反而变长一点。运动比几乎不变（±20 mm 内差不到 1%），取默认车高时的。
 * 侧倾中心的高低用资料库的数，它随车高怎么变用叉臂算
 */
export function geometryOf(s: Setup, a: Axle): Omit<AxleModel, "spring" | "bar" | "damper"> {
  const stop = GT3.bumpStop[a].value, up = raised(s, a);
  return {
    rollCenter: GT3.rollCenter.value[a] + rollCenterAt(up) - DESIGN, motionRatio: MOTION_RATIO[a], barTravel: ARB_TRAVEL, camberGain: camberGainAt(up),
    rideHeight: s[`ride.${a}`] / 1000, camber: s[`camber.${a}`] * DEG, toe: s[`toe.${a}`] * DEG,
    // 车身降低多少，车轮就先收进去多少，离缓冲块更近
    bumpStop: bumpStop(stop, Math.max(0, stop.gap + up / MOTION_RATIO[a])),
  };
}
/** 车身高度让重心升高多少 m：前后底板各升高多少，按重心离两轴的远近折算 */
export const cgRise = (s: Setup, frontWeight: number) => raised(s, "f") * frontWeight + raised(s, "r") * (1 - frontWeight);
