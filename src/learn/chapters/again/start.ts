import type { CauseId } from "../../model/gap.ts";
import { REF } from "../../model/reference.ts";
import { STOCK, type Bars } from "../arb/index.ts";

export interface Hands {
  /** 在差速器之前先打开的几件事，按原来的次序写（order） */
  on: CauseId[];
  /** 两根杆的档位（retry）。和防倾杆那一章是同一对数，见 figures.tsx 的 Carry */
  bars: Bars;
  /** 没见过的那辆车：质量 kg、重心高 m、轮距 m、前轴的重量占几成（stranger） */
  mass: number; h: number; track: number; front: number;
  /** 那辆轿跑的重心高 m（taller） */
  cg: number;
}
export const start: Hands = { on: [], bars: STOCK, mass: REF.mass, h: REF.cgHeight, track: REF.track, front: REF.frontWeight, cg: 0.5 };
