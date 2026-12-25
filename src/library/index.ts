/*
 * 资料库：参考车数据、赛道、调校项说明和出处。
 * 只有数据和文字，不做计算；对引擎和零件库只引用类型。其他模块只能从这个文件导入。
 */
export { GT3 } from "./car.ts";
export type { CarSheet } from "./car.ts";
export { DEFAULT_SETUP, sameSetup } from "./setup.ts";
export type { Setup, SetupKey } from "./setup.ts";
export { ITEM_IDS, ITEMS, MENU } from "./items/index.ts";
export type { ItemId } from "./items/index.ts";
export type { Control, TuningItem } from "./items/types.ts";
export { CORNERS } from "./corners.ts";
export type { Corner } from "./corners.ts";
export { TRACKS } from "./tracks.ts";
export type { Track, TrackCorner } from "./tracks.ts";
export { SOURCES } from "./source.ts";
export type { Origin, Sourced, SourceId } from "./source.ts";
export { PHASE, REASON, VERDICT } from "./wording.ts";
