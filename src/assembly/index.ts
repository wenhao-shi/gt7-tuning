/*
 * 整车：把零件按悬挂几何装到参考车上，交给引擎计算。
 * 这里是计算部分，可以脱离浏览器运行；画面组件从 view.ts 导入。
 */
export { benchOf, buildCar, PARTS, settingOf } from "./assemble.ts";
export { solve } from "./solve.ts";
export type { Solved } from "./solve.ts";
export { actual, channel, follow, measure, place } from "./measure.ts";
export { AXLE_Z, HALF } from "./linkage.ts";
export { LOWER, solveCorner, UPPER } from "./linkage.ts";
export { camberGainAt } from "./geometry.ts";
export { floorEdge, magnify, stance, WHEELS } from "./stance.ts";
export type { Magnify, Stance } from "./stance.ts";
