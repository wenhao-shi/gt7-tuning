/* 零件库的三维形状：只依赖 three，不含 React。装配测试从这里导入 */
export { barShape, EYE_HALF } from "./arb/shape.ts";
export { buildSpring } from "./spring/shape.ts";
export { damperShape } from "./damper/shape.ts";
export type { DamperSeats } from "./damper/shape.ts";
export { diffShape } from "./diff/shape.ts";
export { CRANK_Y, gearboxShape } from "./gearbox/shape.ts";
export { ball, bellows, bolt, both, box, forged, lathe, merge, once, pin, rod, sleeve } from "./kit/geometry.ts";
export type { P3 } from "./kit/geometry.ts";
export { clear, glow, M } from "./kit/materials.ts";
export type { MaterialId } from "./kit/materials.ts";
export { C } from "./kit/palette.ts";
