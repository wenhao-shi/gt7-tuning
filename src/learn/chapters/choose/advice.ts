import { DEFAULT_SETUP } from "../../../library/index.ts";
import { AWAY, ceilingOf, TRACK } from "./lap.ts";
import { carOf, FAST_IN, FAST_MID, lapOf, type Set, type Who } from "./model.ts";
import type { Hands } from "./start.ts";

export const TRACKS = { home: TRACK, away: AWAY } as const;
/** 最值钱的弯：只让它的抓地多 1%，一圈省得最多。两辆车、两条赛道上都是第二个高速弯，测试核对 */
export const BEST = { home: 4, away: 1 } as const;
export type Lap4 = Pick<Hands, "who" | "place" | "set">;

const ran = new Map<string, number>(), key = ({ who, place, set }: Lap4) => `${who} ${place} ${Object.values(set).join(" ")}`;
/** 这一套一圈比原始设定慢几毫秒，负的是快了。还没有跑过就是 undefined，不会拿别的设定的来充数 */
export const known = (h: Lap4) => (Object.entries(h.set).every(([k, v]) => v === DEFAULT_SETUP[k as keyof Set]) ? 0 : ran.get(key(h)));
/** 跑一圈，拆成几小块，一块不到十几毫秒 */
export function pieces({ who, place, set }: Lap4, done: (key: string) => void = () => {}): (() => void)[] {
  const car = carOf(set, who), stock = carOf({}, who), track = TRACKS[place];
  return [...[stock, car].flatMap((c) => (["slow", "medium", "fast"] as const).map((id) => () => void ceilingOf(c, id))), () => { ran.set(key({ who, place, set }), (lapOf(car, track).time - lapOf(stock, track).time) * 1e3); done(key({ who, place, set })); }];
}
export type Tip = "b+" | "b-" | "d+" | "d-" | "r+" | "f-" | "none";
/**
 * 先动哪一个：两辆车最值钱的弯里都是前轴先用满，所以都在帮前轴，一步省得多的先动：后杆调硬，前杆调软，制动往后，松开差速器。
 * 制动退得太多（参考车不到 66%，小跑车不到 65%），直着刹车时不管多快都是后轴先锁，先挪回来。参考车的高速弯这时已经治得差不多，差速器再松就只剩坏处，停在一半；小跑车可以松到底。
 * 每一条都由完整的一圈核对过：往那边动一步，圈速不会变慢。只有一处是平手，见 even
 */
export function tip(who: Who, set: Set): Tip {
  const b = set["brake.front"]!, d = set["diff.accel"]!, tight = who === "ref" ? 25 : 5;
  return b < (who === "ref" ? 66 : 65) ? "b+" : set["arb.r"]! < 7 ? "r+" : set["arb.f"]! > 1 ? "f-" : b > 68 ? "b-" : d > tight ? "d-" : who === "ref" && d < 12 ? "d+" : "none";
}
/** 平手：小跑车的加速灵敏度从 55 以上往下减，头一步快慢差不到 6 毫秒，有时还慢一点点，再往下才省 */
export const even = (who: Who, set: Set) => who === "light" && tip(who, set) === "d-" && set["diff.accel"]! >= 55;
/** 照 tip 动一步以后是哪一套 */
export function follow(set: Set, t: Tip): Set {
  const by: Record<Tip, [keyof Set, number]> = { "b+": ["brake.front", 1], "b-": ["brake.front", -1], "d+": ["diff.accel", 10], "d-": ["diff.accel", -10], "r+": ["arb.r", 1], "f-": ["arb.f", -1], none: ["arb.r", 0] }, [k, n] = by[t];
  return { ...set, [k]: Math.max(k === "diff.accel" ? 5 : 1, set[k]! + n) };
}
/** 高速弯的入弯、弯中，各是哪根轴先用满 */
export const firsts = (cells: readonly number[]) => [FAST_IN, FAST_MID].map((i) => (cells[i]! > 0 ? "f" : "r")) as ("f" | "r")[];
