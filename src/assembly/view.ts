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
export { AntiRollBar } from "./anti-roll-bar.tsx";
export { LoadArrows } from "./arrows.tsx";
export { Shell } from "./shell.tsx";
export { Chassis, Sprung } from "./suspension.tsx";
export { CORNERS, Wheel } from "./wheel.tsx";
