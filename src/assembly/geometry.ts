import { DEG, type Axle, type AxleModel } from "../engine/index.ts";
import { DEFAULT_SETUP, GT3, type Setup } from "../library/index.ts";
import { bumpStop } from "../parts/index.ts";
import { ARB_TRAVEL, CAMBER_GAIN, MOTION_RATIO } from "./linkage.ts";

/** 这根轴比默认车高高多少 m */
const raised = (s: Setup, a: Axle) => (s[`ride.${a}`] - DEFAULT_SETUP[`ride.${a}`]) / 1000;

/** 车高、外倾、束角决定的那一部分悬挂。目前车高只改变离地高度和缓冲块间隙，侧倾中心和运动比仍取默认车高时的 */
export function geometryOf(s: Setup, a: Axle): Omit<AxleModel, "spring" | "bar" | "damper"> {
  const stop = GT3.bumpStop[a].value;
  return {
    rollCenter: GT3.rollCenter.value[a], motionRatio: MOTION_RATIO[a], barTravel: ARB_TRAVEL, camberGain: CAMBER_GAIN,
    rideHeight: s[`ride.${a}`] / 1000, camber: s[`camber.${a}`] * DEG, toe: s[`toe.${a}`] * DEG,
    // 车身降低多少，车轮就先收进去多少，离缓冲块更近
    bumpStop: bumpStop(stop, Math.max(0, stop.gap + raised(s, a) / MOTION_RATIO[a])),
  };
}
/** 车身高度让重心升高多少 m：前后底板各升高多少，按重心离两轴的远近折算 */
export const cgRise = (s: Setup, frontWeight: number) => raised(s, "f") * frontWeight + raised(s, "r") * (1 - frontWeight);
