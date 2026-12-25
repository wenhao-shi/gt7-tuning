/* 零件库的三维形状：只依赖 three，不含 React。装配测试从这里导入 */
export { barShape, EYE_HALF } from "./arb/shape.ts";
export { buildSpring } from "./spring/shape.ts";
export { tyreShape } from "./tyre/shape.ts";
export { brakeShape } from "./brake/shape.ts";
export { engineShape } from "./engine/shape.ts";
export { NECK_FOOT, SPLITTER, splitterReach, WING, wingShape, wingTilt } from "./wing/shape.ts";
export { ball, bellows, bolt, box, forged, lathe, merge, once, rod } from "./kit/geometry.ts";
export type { P3 } from "./kit/geometry.ts";
export { M } from "./kit/materials.ts";
export type { MaterialId } from "./kit/materials.ts";
export { C } from "./kit/palette.ts";
