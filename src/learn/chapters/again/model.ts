import { engine } from "../../model/gap.ts";
import type { SimpleCar } from "../../model/car.ts";
import { REF } from "../../model/reference.ts";
import { withBars, type Bars } from "../arb/index.ts";

/** 实验室的完整计算，弯中 */
export const full = (b: Bars, car = REF) => engine(withBars(b, car));
/** 没见过的那辆车：一辆高一点、窄一点、重一点、车头更重的轿跑 */
export const COUPE: SimpleCar = { ...REF, mass: 1600, frontWeight: 0.54, cgHeight: 0.5, track: 1.6 };
/** 重心高到这里，防倾杆就不灵了 */
export const TALL: SimpleCar = { ...COUPE, cgHeight: 0.62 };
/** 完整模型里，两根轴差不多同时用满 */
export const level = (b: Bars) => Math.abs(full(b).balance) <= 0.0025;
