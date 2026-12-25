import { box, merge, once, rod } from "../kit/geometry.ts";

/** 曲轴离地多高 m。变速箱和它同轴，坐标和整车一致，车头在 −z */
export const CRANK_Y = 0.335;
const shell = once(() => merge([
  rod([0, CRANK_Y, -0.31], [0, CRANK_Y, -0.285], 0.148, 0.148, 48),
  rod([0, CRANK_Y, -0.286], [0, CRANK_Y, -0.13], 0.143, 0.092, 48),
  rod([0, CRANK_Y, -0.135], [0, CRANK_Y, 0.2], 0.092, 0.084, 8),
  ...Array.from({ length: 5 }, (_, i) => rod([0, CRANK_Y, -0.1 + i * 0.065], [0, CRANK_Y, -0.088 + i * 0.065], 0.1, 0.1, 8)),
  rod([0, CRANK_Y, 0.195], [0, CRANK_Y, 0.36], 0.07, 0.042, 32),
  rod([0, CRANK_Y, 0.35], [0, CRANK_Y, 0.385], 0.034, 0.034, 32),
  box([0, 0.252, 0.13], [0.07, 0.04, 0.05], 0.008),
]));
const rubber = once(() => rod([0, 0.198, 0.13], [0, 0.235, 0.13], 0.024, 0.024, 28));
/** 变速箱的全部形状，整车和试验台共用 */
export const gearboxShape = { case: shell, rubber };
