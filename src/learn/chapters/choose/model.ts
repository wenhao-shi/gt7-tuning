import { assess, balanceTable, PHASES, type CarModel } from "../../../engine/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP, ITEMS, type CornerId, type Setup } from "../../../library/index.ts";
import { cornerOf, lap, TRACK, type Foot, type Lap, type Piece } from "./lap.ts";

/** 动了哪几个滑块。没写的都在原来的位置 */
export type Set = { -readonly [K in keyof Setup]?: number };
/** 没见过的那辆车：轻，小，车尾一片固定的大翼，车头几乎没有下压力。power 是引擎的力，down 是前后下压力，都是参考车的几成。全是假设的 */
export const LIGHT = { mass: 1150, frontWeight: 0.46, cgHeight: 0.47, track: 1.55, wheelbase: 2.45, yawInertia: 1650, power: 0.65, down: { f: 0.2, r: 1 } };
export type Who = "ref" | "light";

const cars = new Map<string, CarModel>();
/** 一辆装好的车。算过的记住 */
export function carOf(set: Set = {}, who: Who = "ref"): CarModel {
  const key = who + JSON.stringify(Object.entries(set).filter(([k, v]) => v !== DEFAULT_SETUP[k as keyof Setup]).sort());
  let car = cars.get(key);
  if (!car) {
    car = buildCar({ ...DEFAULT_SETUP, ...set });
    if (who === "light") {
      const { down, power, ...body } = LIGHT, { areas } = car.aero, { push } = car.drive;
      car = { ...car, body: { ...car.body, ...body }, drive: { ...car.drive, push: (v) => power * push(v) }, aero: { ...car.aero, areas: (f, r) => { const a = areas(f, r); return { ...a, f: down.f * a.f, r: down.r * a.r }; } } };
    }
    cars.set(key, car);
  }
  return car;
}

type Track = readonly Piece[];
const laps = { share: new WeakMap<Track, WeakMap<CarModel, Lap>>(), limit: new WeakMap<Track, WeakMap<CarModel, Lap>>() }, tables = new WeakMap<CarModel, number[]>();
export function lapOf(car: CarModel, track: Track = TRACK, foot: Foot = "share"): Lap {
  let here = laps[foot].get(track); if (!here) laps[foot].set(track, (here = new WeakMap()));
  let l = here.get(car); if (!l) here.set(car, (l = lap(car, track, foot)));
  return l;
}
/** 实验室的“转向特性”表，九格连着写：低速弯入弯、弯中、出弯，中速弯……。单位是百分点 */
export function cellsOf(car: CarModel): number[] {
  let t = tables.get(car);
  if (!t) tables.set(car, (t = balanceTable(car, CORNERS).flatMap((r) => PHASES.map((p) => r.cells[p].balance * 100))));
  return t;
}
/** 一圈比原来慢几毫秒，负的是快了 */
export const lost = (set: Set, who: Who = "ref", track: Track = TRACK, foot: Foot = "share") => (lapOf(carOf(set, who), track, foot).time - lapOf(carOf({}, who), track, foot).time) * 1e3;

/** 三样东西各变好 1% */
export const BETTER = {
  grip: (c: CarModel): CarModel => ({ ...c, tyre: { ...c.tyre, gripX: (N, lean) => 1.01 * c.tyre.gripX(N, lean), gripY: (N, lean) => 1.01 * c.tyre.gripY(N, lean) } }),
  power: (c: CarModel): CarModel => ({ ...c, drive: { ...c.drive, push: (v) => 1.01 * c.drive.push(v) } }),
  drag: (c: CarModel): CarModel => ({ ...c, aero: { ...c.aero, areas: (f, r) => { const a = c.aero.areas(f, r); return { ...a, drag: 0.99 * a.drag }; } } }),
};
export type Better = keyof typeof BETTER;
const better = new WeakMap<CarModel, Partial<Record<Better, CarModel>>>();
/** 从 a 换到 b，每一小步省下几毫秒，每一格省下几毫秒，一共省下几毫秒 */
export function saved(a: CarModel, b: CarModel, track: Track = TRACK) {
  const was = lapOf(a, track), now = lapOf(b, track), each = was.dt.map((t, i) => (t - now.dt[i]!) * 1e3), cells = Array<number>(9).fill(0);
  each.forEach((t, i) => { cells[was.cell[i]!]! += t; });
  return { each, cells, all: (was.time - now.time) * 1e3, parts: was.parts.map((p, i) => ({ corner: (p.corner - now.parts[i]!.corner) * 1e3, straight: (p.straight - now.parts[i]!.straight) * 1e3 })) };
}
/** [choose/lap] 某一样东西好 1%，这一圈省在哪里 */
export function worth(car: CarModel, what: Better, track: Track = TRACK) {
  let known = better.get(car); if (!known) better.set(car, (known = {}));
  return saved(car, (known[what] ??= BETTER[what](car)), track);
}

/** [choose/carry] 出弯快了 dv，后面的直道省几秒：v0 是出弯的车速，a 是那一刻的加速度，peak 是直道上最快的车速 */
export const carry = (dv: number, v0: number, a: number, peak: number) => (dv / a) * (1 - v0 / peak);

/** [choose/first] 弯中，两根轴各在几个 g 时用满。整车的极限是小的那一个 */
export function ends(car: CarModel, corner: CornerId) {
  const { limit, balance: B } = assess(car, 1, cornerOf(corner).radius);
  return B < 0 ? { f: limit / (1 + B), r: limit, B: B * 100 } : { f: limit, r: limit * (1 + B), B: B * 100 };
}

/** 一列：一个滑块动一步，两个抱怨各变几点。一步取全程的十分之一左右；防倾杆只能一档一档地动 */
export interface Move { id: keyof Setup; name: string; step: number; unit: string }
export const MOVES: readonly Move[] = [
  { id: "arb.f", name: "前防倾杆", step: 1, unit: "档" }, { id: "arb.r", name: "后防倾杆", step: 1, unit: "档" },
  { id: "spring.f", name: "前弹簧", step: 20, unit: "N/mm" }, { id: "spring.r", name: "后弹簧", step: 10, unit: "N/mm" },
  { id: "ride.f", name: "前车高", step: 5, unit: "mm" }, { id: "ride.r", name: "后车高", step: 5, unit: "mm" },
  { id: "aero.f", name: "前下压力", step: 10, unit: "%" }, { id: "aero.r", name: "后下压力", step: 10, unit: "%" },
  { id: "brake.front", name: "前轴制动力", step: 3, unit: "%" }, { id: "diff.brake", name: "减速灵敏度", step: 5, unit: "" },
];
/** 两个抱怨在九格里的位置：低速弯入弯，高速弯弯中 */
export const SLOW_IN = 0, FAST_MID = 7, FAST_IN = 6;
/** 滑块动 k 步以后，九格各变几点 */
export function change(id: keyof Setup, by: number, who: Who = "ref") {
  const was = cellsOf(carOf({}, who)), now = cellsOf(carOf({ [id]: DEFAULT_SETUP[id] + by }, who));
  return now.map((b, i) => b - was[i]!);
}
/** 一步的那一列。用往上走一步量出来的 */
export const column = (id: keyof Setup, who: Who = "ref") => change(id, MOVES.find((m) => m.id === id)!.step, who);

/** [choose/pair] 两个滑块各动几步，才能让两格正好变这么多。a、b 是两列，want 是要变的量 */
export function pair(a: readonly number[], b: readonly number[], want: readonly [number, number]) {
  const det = a[0]! * b[1]! - b[0]! * a[1]!;
  return { x: (want[0] * b[1]! - b[0]! * want[1]) / det, y: (a[0]! * want[1] - want[0] * a[1]!) / det, det };
}
/** 高速弯弯中要从现在调到 GOAL %，低速弯入弯一点不动 */
export const GOAL = -2;
export const wanted = () => GOAL - cellsOf(carOf())[FAST_MID]!;
export const solution = () => pair([column("aero.r")[SLOW_IN]!, column("aero.r")[FAST_MID]!], [column("arb.r")[SLOW_IN]!, column("arb.r")[FAST_MID]!], [0, wanted()]);

/** 只在一个阶段动手的两样，参考车的答案 */
export const RECIPE: Set = { "brake.front": 68, "diff.accel": 5 };
/** 三种办法治同一个毛病：高速弯弯中后轴先用满 */
export const WAYS = {
  help: { name: "帮后轴", set: { "aero.r": 120 }, path: [100, 110, 120, 126, 130, 135, 140].map((r): Set => ({ "aero.r": r })) },
  shift: { name: "从前轴挪给后轴", set: { "arb.f": 6, "arb.r": 1 }, path: [[3, 4], [4, 4], [5, 4], [6, 4], [6, 3], [6, 2], [6, 1]].map(([f, r]): Set => ({ "arb.f": f!, "arb.r": r! })) },
  weaken: { name: "削弱前轴", set: { "aero.f": 80 }, path: [100, 90, 80, 70, 65, 60].map((f): Set => ({ "aero.f": f })) },
} as const;

/** 几个滑块一起动，照列加起来，九格各变几点 [choose/add] */
export const predict = (set: Set) => Object.entries(set).reduce((sum, [k, v]) => { const id = k as keyof Setup, c = column(id), steps = (v - DEFAULT_SETUP[id]) / MOVES.find((m) => m.id === id)!.step; return sum.map((b, i) => b + c[i]! * steps); }, Array<number>(9).fill(0));
/** 一种随手的调法：挑三个滑块，各动全程的 size 以内。同一个 no 每次都一样 */
export function trial(no: number, size: number): Set {
  const rnd = (k: number) => { const x = Math.sin(no * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }, ids = MOVES.map((m) => m.id).filter((id) => id !== "diff.brake"), out: Set = {};
  for (let k = 0; Object.keys(out).length < 3; k++) {
    const id = ids[Math.floor(rnd(k) * ids.length)]!, { min, max, step } = RANGE[id]!;
    if (id in out) continue;
    out[id] = Math.min(max, Math.max(min, DEFAULT_SETUP[id] + Math.round(((2 * rnd(k + 50) - 1) * size * (max - min)) / step) * step));
  }
  return out;
}
const RANGE = Object.fromEntries(Object.values(ITEMS).flatMap((i) => i.controls).map((c) => [c.key, c]));
