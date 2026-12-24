/*
 * 零件库的计算部分：每个零件的受力规律和试验台描述，不含三维和界面。
 * 三维形状从 shape.ts 导入，React 组件从 view.ts 导入。
 * 零件不知道自己装在哪辆车的哪个位置。
 */
export type { BenchSpec, ChartAxis, Part, Reading } from "./types.ts";
export { antiRollBar } from "./arb/part.ts";
export type { ArbSpec } from "./arb/law.ts";
export { coilSpring } from "./spring/part.ts";
export type { SpringSpec } from "./spring/law.ts";
export { tyre } from "./tyre/law.ts";
export type { TyreSpec } from "./tyre/law.ts";
/** 有试验台的零件。新增零件：建一个文件夹，在这里和 view.ts 登记 */
export type PartId = "arb" | "spring";
