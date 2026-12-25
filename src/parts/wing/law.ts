import type { AeroModel } from "../../engine/index.ts";
import type { Setting } from "../types.ts";

/** 100% 时的整车数值，单位 m² */
export interface WingSpec { downforceArea: number; dragArea: number; /** 前轴占比 0–1 */ frontShare: number }
/** 目前只有下压力随设定变：阻力不变，也不管车高 */
export function wingModel({ downforceArea, dragArea, frontShare }: WingSpec, { front, rear }: Setting<"wing">): AeroModel {
  const areas = { f: (downforceArea * frontShare * front) / 100, r: (downforceArea * (1 - frontShare) * rear) / 100, drag: dragArea };
  return { areas: () => areas };
}
