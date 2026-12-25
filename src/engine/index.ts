/*
 * 引擎：给一辆车和一个弯，算出它怎么动。
 * 不认识具体零件、调校项、界面，也不依赖任何第三方库。其他模块只能从这个文件导入。
 */
export { AIR_DENSITY, DEG, G } from "./model.ts";
export type { AeroModel, Axle, AxleModel, Body, CarModel, Law, TyreModel } from "./model.ts";
export { assess } from "./assess.ts";
export type { Assessment } from "./assess.ts";
export type { AxleLoad, Verdict } from "./steady.ts";
export { compare, partMotion, sample } from "./sim.ts";
export type { Comparison, CornerShape, Frame, PartMotion, Run, TrackPath } from "./sim.ts";
export { cornerFit, trackFit } from "./fit.ts";
export type { CornerFit, CornerTraits, Factor } from "./fit.ts";
