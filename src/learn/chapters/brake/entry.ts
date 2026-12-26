import type { CarModel } from "../../../engine/index.ts";
import { once } from "../../kit/format.ts";
import { turnBalance } from "./corner.ts";
import { carAt, entry, entryOf, moment, STOCK } from "./model.ts";

/** 完整计算里拿掉空气 */
export const still = (c: CarModel): CarModel => ({ ...c, aero: { ...c.aero, areas: () => ({ f: 0, r: 0, drag: 0 }) } });
/** 拿掉横摆惯量：车头想转就转，不要额外的力矩 */
export const light = (c: CarModel): CarModel => ({ ...c, body: { ...c.body, yawInertia: 1e-6 } });
const apart = (e: number[]) => (e[0]! - e[2]!) * 100;
/** 低速弯和高速弯的入弯差几个百分点，一件件拿掉以后还剩多少 */
export const gaps = once(() => [
  { name: "完整计算", v: apart(entry(STOCK)) }, { name: "拿掉空气", v: apart(entryOf(still(carAt(STOCK)))) },
  { name: "拿掉转动惯量", v: apart(entryOf(light(carAt(STOCK)))) }, { name: "两样都拿掉", v: apart(entryOf(light(still(carAt(STOCK))))) },
]);
/** 默认比例下，三个弯入弯的平衡和减速 */
export const bends = once(() => entry(STOCK).map((b, i) => ({ b, d: moment(STOCK, i).d })));

export const GRID = [50, 55, 60, 65, 70, 75, 80, 85];
/** 三个弯在完整计算里的线，和小模型算的中速弯 */
export const lines = once(() => ({ lab: [0, 1, 2].map((c) => GRID.map((f) => entry(f)[c]!)), mine: GRID.map((f) => { const { d, n } = moment(f, 1); return turnBalance(f / 100, d, n); }) }));
