import type { Bars } from "../arb/index.ts";

export interface Hands {
  /** 在 retry 里用完整模型算过的档位 */
  tries: Bars[];
  /** 那辆轿跑的重心高 m（stranger） */
  cg: number;
}
export const start: Hands = { tries: [], cg: 0.5 };
