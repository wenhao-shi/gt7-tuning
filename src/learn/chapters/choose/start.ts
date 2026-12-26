import { DEFAULT_SETUP } from "../../../library/index.ts";
import type { Better, Set, Who } from "./model.ts";

/** 跑在哪条赛道上：home 是这一页的，away 是只有四个弯的 */
export type Place = "home" | "away";
export interface Hands {
  /** 赛道图上看哪一样好 1%（where） */
  what: Better;
  /** 前防倾杆几档（single） */
  front: number;
  /** 平面上亮着哪一家（plane） */
  family: "bars" | "springs" | "height" | "air" | "brakes";
  /** 后下压力 %，后防倾杆几档（pair） */
  aero: number; bar: number;
  /** 随手调的时候，每个滑块最多动全程的几成（trust） */
  size: number;
  /** 哪辆车，哪条赛道，四个滑块（stranger） */
  who: Who; place: Place; set: Set;
  /** 刚刚跑完一圈的是哪一套。只用来叫醒画面，圈速从记住的那些圈里取，认的是车、赛道和设定 */
  ran: string;
}
export const start: Hands = {
  what: "grip", front: DEFAULT_SETUP["arb.f"], family: "bars", aero: DEFAULT_SETUP["aero.r"], bar: DEFAULT_SETUP["arb.r"], size: 0.1, who: "light", place: "away",
  set: { "brake.front": DEFAULT_SETUP["brake.front"], "arb.f": DEFAULT_SETUP["arb.f"], "arb.r": DEFAULT_SETUP["arb.r"], "diff.accel": DEFAULT_SETUP["diff.accel"] }, ran: "",
};
