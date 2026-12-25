import { brakeShape, tyreShape } from "../parts/shape.ts";

/** 跟着轮毂自转的零件，以及固定在转向节上的卡钳。坐标原点在轮心 */
export const wheelParts = { ...tyreShape, ...brakeShape };
