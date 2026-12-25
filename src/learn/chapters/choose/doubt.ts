import type { CarModel } from "../../../engine/index.ts";
import { GT3 } from "../../../library/index.ts";
import { tyre } from "../../../parts/index.ts";
import { carOf, lapOf, type Set, type Who } from "./model.ts";
import { TRACK, type Foot, type Piece } from "./lap.ts";

/** 换掉一个没有实测的数 */
export type Shift = (c: CarModel) => CarModel;
const DEG = Math.PI / 180;
const rubber = (o: Partial<typeof GT3.tyre.value>): Shift => (c) => ({ ...c, tyre: tyre({ ...GT3.tyre.value, ...o }).model("f", { camber: 0, toe: 0 }) });
const down = (k: number): Shift => (c) => ({ ...c, aero: { ...c.aero, areas: (f, r) => { const a = c.aero.areas(f, r); return { ...a, f: k * a.f, r: k * a.r }; } } });
const body = (of: (b: CarModel["body"]) => Partial<CarModel["body"]>): Shift => (c) => ({ ...c, body: { ...c.body, ...of(c.body) } });
const diff = (lock: number, preload: number): Shift => (c) => { const d = c.drive.diff; return { ...c, drive: { ...c.drive, diff: { preload: preload * d.preload, power: lock * d.power, coast: lock * d.coast } } }; };

/** 最要紧的一个：轮胎倒多少度最好，倒对了多抓几成。换成这样，低速弯的入弯整个变样 */
export const LEAN = rubber({ camberBest: 1.5 * DEG, camberGain: 0.1 });
/** 差速器的预紧大一倍 */
export const TIGHT = diff(1, 2);
/** 没有实测的数，各挪到合理范围的两头。车身的几个数在原来那辆车上加减，所以两辆车都能用 */
export const SHIFTS: Record<string, Shift> = {
  "下压力 ×0.8": down(0.8), "下压力 ×1.2": down(1.2),
  "重心低 35 mm": body((b) => ({ cgHeight: b.cgHeight - 0.035 })), "重心高 35 mm": body((b) => ({ cgHeight: b.cgHeight + 0.035 })),
  "前轴轻 2%": body((b) => ({ frontWeight: b.frontWeight - 0.02 })), "前轴重 2%": body((b) => ({ frontWeight: b.frontWeight + 0.02 })),
  "横摆惯量 ×0.85": body((b) => ({ yawInertia: 0.85 * b.yawInertia })), "横摆惯量 ×1.2": body((b) => ({ yawInertia: 1.2 * b.yawInertia })),
  "重载敏感 0.09": rubber({ sensitivity: 0.09 }), "重载敏感 0.19": rubber({ sensitivity: 0.19 }),
  "斜 5° 用满": rubber({ slipPeak: 5 * DEG }), "斜 10° 用满": rubber({ slipPeak: 10 * DEG }),
  "倒了没用": rubber({ camberGain: 0 }), "倒 5° 最好，多 10%": rubber({ camberBest: 5 * DEG, camberGain: 0.1 }), "倒 1.5° 最好，多 10%": LEAN,
  "锁止 ×0.6": diff(0.6, 1), "锁止 ×1.4": diff(1.4, 1), "预紧 ×0.5": diff(1, 0.5), "预紧 ×2": TIGHT,
};
const cars = new WeakMap<Shift, Map<CarModel, CarModel>>();
/** 换了假设的那辆车。换过的记住 */
export function shifted(by: Shift, set: Set = {}, who: Who = "ref"): CarModel {
  let known = cars.get(by); if (!known) cars.set(by, (known = new Map()));
  const stock = carOf(set, who); let car = known.get(stock);
  if (!car) known.set(stock, (car = by(stock)));
  return car;
}
/** 换了假设以后，这一套让一圈慢几毫秒，负的是快了 */
export const lostIf = (by: Shift, set: Set, who: Who = "ref", track: readonly Piece[] = TRACK, foot: Foot = "share") => (lapOf(shifted(by, set, who), track, foot).time - lapOf(shifted(by, {}, who), track, foot).time) * 1e3;
