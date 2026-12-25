/*
 * 零件库的计算部分：每个零件的受力规律和试验台描述，不含三维和界面。
 * 三维形状从 shape.ts 导入，React 组件从 view.ts 导入。
 * 零件不知道自己装在哪辆车的哪个位置。新增零件：在 types.ts 的 PartTypes 加一行，建一个文件夹，在这里和 view.ts 登记。
 */
export type { Bench, ChartAxis, Load, Part, PartId, PartTypes, Reading, Setting } from "./types.ts";
export { antiRollBar } from "./arb/part.ts";
export { arbPair, arbRate, arbState, bladeAngle } from "./arb/law.ts";
export type { ArbSpec } from "./arb/law.ts";
export { coilSpring } from "./spring/part.ts";
export { springState, wireOf } from "./spring/law.ts";
export type { SpringSpec } from "./spring/law.ts";
export { damper } from "./damper/part.ts";
export { bumpStop } from "./damper/law.ts";
export type { DamperSpec, StopSpec } from "./damper/law.ts";
export { tyre } from "./tyre/part.ts";
export type { TyreSpec } from "./tyre/law.ts";
export { differential } from "./diff/part.ts";
export type { DiffSpec } from "./diff/law.ts";
export { wing } from "./wing/part.ts";
export type { WingSpec } from "./wing/law.ts";
export { brake } from "./brake/part.ts";
export { gearbox } from "./gearbox/part.ts";
export type { GearboxSpec } from "./gearbox/law.ts";
export { engine } from "./engine/part.ts";
export type { EngineSpec } from "./engine/law.ts";
export { ballast } from "./ballast/part.ts";
export type { BallastSpec } from "./ballast/part.ts";
