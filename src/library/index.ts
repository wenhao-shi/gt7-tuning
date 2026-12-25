/*
 * 资料库：参考车数据、代表弯、颠簸、调校项说明和出处。
 * 只有数据和文字，不做计算；对引擎和零件库只引用类型。其他模块只能从这个文件导入。
 */
export { ASSUMPTIONS } from "./assumptions.ts";
export { GT3 } from "./car.ts";
export type { CarSheet } from "./car.ts";
export { DEFAULT_SETUP, sameSetup, SETUP_KEYS } from "./setup.ts";
export type { Setup, SetupKey } from "./setup.ts";
export { ABSENT, ITEM_IDS, ITEMS } from "./items/index.ts";
export type { ItemId } from "./items/index.ts";
export { PENDING } from "./items/types.ts";
export type { Control, GlowId, ItemText, Preset, TuningItem } from "./items/types.ts";
export { CHANNELS, CHARTS, MEASURES } from "./measures.ts";
export type { ChannelId, MeasureId, MeasureInfo } from "./measures.ts";
export { CORNERS } from "./corners.ts";
export type { Corner, CornerId } from "./corners.ts";
export { BUMPS } from "./bumps.ts";
export type { Bump, BumpId } from "./bumps.ts";
export { SOURCES } from "./source.ts";
export type { Origin, Sourced, SourceId } from "./source.ts";
export { CAUSE, EXIT_CAUSES, EXIT_WHY, PHASE, REASON, VERDICT } from "./wording.ts";
