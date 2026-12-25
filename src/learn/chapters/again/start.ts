import type { CauseId } from "../../model/gap.ts";
import type { Bars } from "../arb/index.ts";

export interface Hands {
  /** 在差速器之前先打开的几件事（order） */
  on: CauseId[];
  /** 在 retry 里用完整模型算过的档位 */
  tries: Bars[];
  /** 那辆轿跑的重心高 m（stranger） */
  cg: number;
}
export const start: Hands = { on: [], tries: [], cg: 0.5 };
