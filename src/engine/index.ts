/*
 * 引擎：给一辆车和一个弯（或一段颠簸），算出它怎么动。
 * 不认识具体零件、调校项、界面，也不依赖任何第三方库。其他模块只能从这个文件导入。
 */
export { AIR_DENSITY, DEG, G } from "./model.ts";
export type { AeroAreas, AeroModel, Axle, AxleModel, Body, CarModel, DriveModel, Four, Law, TyreModel } from "./model.ts";
export type { DiffModel } from "./diff.ts";
export { rates } from "./rates.ts";
export { partMotion, sample, sampleAt } from "./pose.ts";
export type { PartMotion, Pose, Replay, WheelPose } from "./pose.ts";
/* 过弯 */
export { buildPath, PHASES } from "./path.ts";
export type { CornerShape, Phase, TrackPath } from "./path.ts";
export { compare, drive, PACE } from "./run.ts";
export type { Comparison, Frame, Run, WheelState } from "./run.ts";
export { balanceTable } from "./balance.ts";
export type { BalanceCell, BalanceRow } from "./balance.ts";
export { assess } from "./assess.ts";
export type { Assessment } from "./assess.ts";
export { causes } from "./causes.ts";
export type { Cause } from "./causes.ts";
export { downforce, NEUTRAL, straightDrag } from "./wheels.ts";
export type { AxleLoad, AxleMargin, LimitReason, Verdict } from "./wheels.ts";
/* 过颠簸 */
export { bump, dampingSweep, roadHeight } from "./bump.ts";
export type { BumpCase, BumpFrame, BumpRun, BumpWheel, DampingPoint, RoadShape, Side } from "./bump.ts";
/* 一个时刻的内部状态：车身停在哪、四个轮胎各剩多少、按时间算到停稳。给整车的测试核对用；空力试验台也用 stanceOf 取车身高度。界面读上面的结果 */
export { stanceOf } from "./stance.ts";
export { tyresOf } from "./wheels.ts";
export { simulate } from "./bump.ts";
/* 直道 */
export { straight } from "./straight.ts";
export type { Straight, StraightFrame } from "./straight.ts";
