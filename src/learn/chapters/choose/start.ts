import { DEFAULT_SETUP } from "../../../library/index.ts";
import type { Better, Set } from "./model.ts";

export interface Hands {
  /** 赛道图上看哪一样好 1%（where） */
  what: Better;
  /** 平面上亮着哪一家（plane） */
  family: "bars" | "springs" | "height" | "air" | "brakes";
  /** 后下压力 %，后防倾杆几档（pair） */
  aero: number; bar: number;
  /** 随手调的时候，每个滑块最多动全程的几成（trust） */
  size: number;
  /** 小跑车上现在摆着的四个滑块，和已经算过的每一套（stranger） */
  set: Set; tries: Set[];
  /** 跑之前自己加出来的：高速弯入弯会是百分之几。只记最近一次跑的，没有填就是空的 */
  bet: number | null;
}
export const start: Hands = {
  what: "grip", family: "bars", aero: DEFAULT_SETUP["aero.r"], bar: DEFAULT_SETUP["arb.r"], size: 0.1,
  set: { "brake.front": DEFAULT_SETUP["brake.front"], "arb.f": DEFAULT_SETUP["arb.f"], "arb.r": DEFAULT_SETUP["arb.r"], "diff.accel": DEFAULT_SETUP["diff.accel"] }, tries: [], bet: null,
};
