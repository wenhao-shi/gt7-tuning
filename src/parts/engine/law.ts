import type { PowerCurve, Setting } from "../types.ts";

export interface EngineSpec { /** 最大功率 W */ power: number; /** 最高转速 rpm */ redline: number }
/** 目前当作任何转速都能给出最大功率，两项设定都直接按比例减小它 */
export const powerCurve = ({ power, redline }: EngineSpec, { output, restrictor }: Setting<"engine">): PowerCurve =>
  ({ redline, power: () => (power * output * restrictor) / 1e4 });
