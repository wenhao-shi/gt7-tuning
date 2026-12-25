/* 整车的画面部分：装在车上的零件、车身、车轮，以及试验台用的零件视图 */
import { GT3 } from "../library/index.ts";
import type { PartId } from "../parts/index.ts";
import {
  arbView, ballastView, brakeView, damperView, diffView, engineView, gearboxView, springView, tyreView, wingView, type PartView,
} from "../parts/view.ts";
import { DAMPER_SEATS } from "./chassis-parts.ts";
import { DAMPER_LEN } from "./linkage.ts";

export const VIEWS: { [K in PartId]: PartView<K> } = {
  arb: arbView({ f: GT3.arb.f.value, r: GT3.arb.r.value }),
  spring: springView(GT3.spring.value),
  damper: damperView(DAMPER_SEATS, DAMPER_LEN),
  tyre: tyreView(GT3.tyre.value),
  diff: diffView(GT3.diff.value),
  wing: wingView(GT3.wing.value),
  brake: brakeView(),
  gearbox: gearboxView(GT3.gearbox.value),
  engine: engineView(GT3.engine.value),
  ballast: ballastView(GT3.ballast.value),
};
export { Car, type CarPose } from "./car.tsx";
export { GLASS_LAYER, glassInput } from "./glass.ts";
/* 学习部分画“前唇和尾翼装在哪里”时用 */
export { AERO_AT, cabin, hull } from "./body-shape.ts";
/** 一个车轮周围的悬挂零件，和它们每一刻的位置。讲摆臂的那一章直接用车上的这一份 */
export { bodyParts, cornerParts } from "./chassis-parts.ts";
export { newFrames, solveFrames, springLength } from "./linkage.ts";
