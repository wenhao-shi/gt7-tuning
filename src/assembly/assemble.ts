import type { Axle, AxleModel, CarModel } from "../engine/index.ts";
import { GT3, type Setup } from "../library/index.ts";
import { antiRollBar, coilSpring, tyre, type Part, type PartId } from "../parts/index.ts";
import { ARB_TRAVEL, MOTION_RATIO } from "./linkage.ts";

/** 按参考车尺寸做出的零件 */
export const PARTS: Record<PartId, Part> = {
  arb: antiRollBar({ f: GT3.arb.f.value, r: GT3.arb.r.value }),
  spring: coilSpring(GT3.spring.value),
};
const TYRE = tyre(GT3.tyre.value);

/** 装车：调校数值 → 零件受力规律 + 悬挂几何 → 引擎能算的车。唯一知道哪个零件接在哪里的地方 */
export function buildCar(s: Setup): CarModel {
  const axle = (a: Axle): AxleModel => ({
    rollCenter: GT3.rollCenter.value[a],
    motionRatio: MOTION_RATIO[a],
    barTravel: ARB_TRAVEL,
    spring: PARTS.spring.law(a, s[`spring.${a}`]),
    bar: PARTS.arb.law(a, s[`arb.${a}`]),
  });
  return {
    body: GT3.body.value, aero: GT3.aero.value, drive: { ...GT3.drive.value, diff: GT3.diff.value },
    axle: { f: axle("f"), r: axle("r") }, tyre: TYRE,
  };
}
