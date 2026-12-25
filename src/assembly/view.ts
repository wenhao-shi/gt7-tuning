/* 整车的画面部分：装在车上的零件、车身、车轮，以及试验台用的零件视图 */
import { GT3 } from "../library/index.ts";
import type { PartId } from "../parts/index.ts";
import { arbView, pendingView, springView, type PartView } from "../parts/view.ts";

export const VIEWS: { [K in PartId]: PartView<K> } = {
  arb: arbView({ f: GT3.arb.f.value, r: GT3.arb.r.value }),
  spring: springView(GT3.spring.value),
  damper: pendingView(),
  tyre: pendingView(),
  diff: pendingView(),
  wing: pendingView(),
  brake: pendingView(),
  gearbox: pendingView(),
  engine: pendingView(),
  ballast: pendingView(),
};
export { Car, type CarPose } from "./car.tsx";
export { GLASS_LAYER, glassInput } from "./glass.ts";
export { AERO_AT, floorLine } from "./body-shape.ts";
