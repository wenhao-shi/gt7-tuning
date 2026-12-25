import type { DiffModel } from "../../engine/index.ts";
import type { Setting } from "../types.ts";

/** GT7 的一级相当于多少。GT7 没有公布，按默认级数对上参考车的数值来定 */
export interface DiffSpec { /** N·m */ preload: number; /** 锁止比例 */ lock: number }
export const diffModel = ({ preload, lock }: DiffSpec, { initial, accel, brake }: Setting<"diff">): DiffModel =>
  ({ preload: initial * preload, power: accel * lock, coast: brake * lock });
