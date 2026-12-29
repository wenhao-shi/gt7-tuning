import { num, once, pct, pts, share } from "../../kit/format.ts";
import { at, engine } from "../../model/gap.ts";
import { REF, TYRE } from "../../model/reference.ts";
import { centreAt, simple as before, tiltAt } from "../links/index.ts";
import { timesLong } from "./lean.ts";
import { againstBody, axleMost, bestOf, cancel, DEG, design, EDGE, found, leanAt, limitOf, most, outerOnly, perDegree, ROWS, rollOf, SET, short, simple, STOCK, topOf, type LawId } from "./model.ts";

const deg = (rad: number, digits = 1) => `${num(rad / DEG, digits)}°`, d = (x: number, digits = 1) => `${num(x, digits)}°`, axleGain = (a: "f" | "r") => { const F = most(a); return axleMost(a, SET[a]) / (F.out + F.in) - 1; };
const HALF = REF.track / 2, half = 2 * tiltAt(), none = once(cancel);
const lose = (k: LawId, f: number, r: number) => share(short(k, f, r), 1), pair = (k: LawId) => `${num(found[k]().f, 1)}° / ${num(found[k]().r, 1)}°`;
const peak = () => { const w = axleMost("f", bestOf("f")); return share(1 - Math.min(axleMost("f", bestOf("f") - 1), axleMost("f", bestOf("f") + 1)) / w, 1); };

export const numbers = {
  // 倾斜
  setF: () => d(SET.f, 0), setR: () => d(SET.r), perDeg: () => num(perDegree() * 1000, 0, "mm"), giving: () => num(HALF * tiltAt(), 3), edge: () => num(EDGE, 2), roll: () => deg(rollOf("f", EDGE).roll, 2), lost: () => deg(rollOf("f", EDGE).lost, 2), per: () => d(rollOf("f", 1).lost / rollOf("f", 1).roll, 2),
  outF: () => deg(leanAt("f", EDGE).out), inF: () => deg(-leanAt("f", EDGE).in), outR: () => deg(leanAt("r", EDGE).out), inR: () => deg(-leanAt("r", EDGE).in), outer: () => d(outerOnly()), best: () => deg(STOCK.best, 0),
  bodyOut: () => deg(againstBody("f", EDGE).out), bodyIn: () => deg(againstBody("f", EDGE).in),
  // 刷毛
  thrust: () => d((0.15 / (6 * 0.33)), 2),
  // 压力
  more: () => share(STOCK.more), third: () => share(TYRE.s / 3, 1), skew: () => num(Math.sqrt((STOCK.more * 3) / TYRE.s), 1), sixLong: () => share(1 - timesLong(STOCK, 6 * DEG)), stockLong: () => share(1 - timesLong(STOCK, SET.f * DEG)),
  // 整根轴
  bestF: () => d(bestOf("f")), bestR: () => d(bestOf("r")), within1: peak, topF: () => d(topOf()),
  // 放回整车
  was: () => pct(before().balance), B: () => pct(simple().balance), by: () => pts(engine(at(), ["squash", "lean", "links", "camber"]).balance - engine(at(), ["squash", "lean", "links"]).balance), gainF: () => pct(axleGain("f")), gainR: () => pct(axleGain("r")),
  // 假设换一个数
  pMid: () => pair("mid"), pLow: () => pair("low"), pHigh: () => pair("high"), pFlat: () => pair("flat"), pSteep: () => pair("steep"), pWorst: () => pair("worst"),
  zMid: () => lose("mid", 0, 0), zLow: () => lose("low", 0, 0), zHigh: () => lose("high", 0, 0), zFlat: () => lose("flat", 0, 0), zSteep: () => lose("steep", 0, 0), zWorst: () => lose("worst", 0, 0),
  fLow: () => d(found.low().f), fHigh: () => d(found.high().f), rough: () => share(Math.max(...(Object.keys(found) as LawId[]).map((k) => short(k, 3, 2))), 1),
  sMid: () => lose("mid", SET.f, SET.r), sLow: () => lose("low", SET.f, SET.r), sHigh: () => lose("high", SET.f, SET.r), sFlat: () => lose("flat", SET.f, SET.r), sSteep: () => lose("steep", SET.f, SET.r), sWorst: () => lose("worst", SET.f, SET.r),
  // 设计
  xO: () => num(centreAt().tilt ** -1, 1, "m"), xHalf: () => num(1 / half, 1, "m"), xNone: () => num(1 / none(), 2, "m"),
  l0: () => deg(design(0).lost), lNow: () => deg(design(tiltAt()).lost), lHalf: () => deg(design(half).lost), lNone: () => deg(Math.abs(design(none()).lost)),
  j0: () => deg(design(0).bump), jNow: () => deg(design(tiltAt()).bump), jHalf: () => deg(design(half).bump), jNone: () => deg(design(none()).bump), h0: () => num(0, 0, "mm"), hNow: () => num(centreAt().push * HALF * 1000, 0, "mm"), hHalf: () => num(2 * centreAt().push * HALF * 1000, 0, "mm"), hNone: () => num((none() / tiltAt()) * centreAt().push * HALF * 1000, 0, "mm"),
  // 坐进 GT7
  ...Object.fromEntries((["a", "b", "c", "d", "e"] as const).flatMap((k) => [[`${k}1`, () => pct(ROWS[k]().entry)], [`${k}2`, () => pct(ROWS[k]().mid)], [`${k}3`, () => pct(ROWS[k]().exit)]])) as Record<`${"a" | "b" | "c" | "d" | "e"}${1 | 2 | 3}`, () => string>,
  aL: () => num(limitOf(SET.f, SET.r), 3), bL: () => num(limitOf(0, SET.r), 3), cL: () => num(limitOf(5, SET.r), 3), dL: () => num(limitOf(SET.f, 0), 3), eL: () => num(limitOf(SET.f, 5), 3),
};
