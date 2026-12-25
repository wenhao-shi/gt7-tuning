/*
 * 引擎：给一辆车和一个弯，算出它怎么动。
 * 不认识具体零件、调校项、界面，也不依赖任何第三方库。其他模块只能从这个文件导入。
 */
export { AIR_DENSITY, DEG, G } from "./model.ts";
export type { AeroModel, Axle, AxleModel, Body, CarModel, DriveModel, Law, TyreModel } from "./model.ts";
export type { DiffModel } from "./diff.ts";
export { assess } from "./assess.ts";
export type { Assessment } from "./assess.ts";
export { balanceTable } from "./balance.ts";
export type { BalanceCell, BalanceRow } from "./balance.ts";
export { causes } from "./causes.ts";
export type { Cause } from "./causes.ts";
export { PHASES } from "./path.ts";
export type { CornerShape, Phase, TrackPath } from "./path.ts";
export { compare, drive, PACE, partMotion, sample, sampleAt } from "./run.ts";
export type { Comparison, Frame, PartMotion, Run, WheelState } from "./run.ts";
export { NEUTRAL } from "./wheels.ts";
export type { AxleLoad, AxleMargin, LimitReason, Verdict } from "./wheels.ts";
