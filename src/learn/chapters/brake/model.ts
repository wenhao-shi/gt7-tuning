import { balanceTable, buildPath, drive, G as g, tyresOf, type CarModel } from "../../../engine/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import { hardest } from "./straight.ts";

/** 实验室滑块的默认值和两头，% */
export const STOCK = DEFAULT_SETUP["brake.front"], MIN = 50, MAX = 85;
/** 雨天的抓地是干地的几成。假设的数，光头胎换雨胎大致在这个量级 */
export const WET = 0.6;
/** 重心高比轴距：每减速 1 g，前轴多分几成 */
export const TILT = REF.cgHeight / WHEELBASE;

/** 摩擦系数当成常数时，减速 d 个 g，前轴该出几成 [brake/ideal] */
export const idealShare = (d: number) => REF.frontWeight + TILT * d;
/** 固定出 beta 成时，减速几个 g 两根轴正好一样吃力 [brake/cross] */
export const crossing = (beta: number) => (beta - REF.frontWeight) / TILT;
/** 比例从头到尾，哪一个刹得最狠。算上摩擦系数随载荷下降 */
export function bestShare(wet = 1) {
  let best = { beta: MIN / 100, d: 0 };
  for (let p = MIN; p <= MAX; p += 0.1) { const { d } = hardest(p / 100, wet); if (d > best.d) best = { beta: p / 100, d }; }
  return best;
}

/* ---- 实验室的完整计算 ---- */
const cars = new Map<number, CarModel>();
export const carAt = (front: number) => { let c = cars.get(front); if (!c) cars.set(front, (c = buildCar({ ...DEFAULT_SETUP, "brake.front": front }))); return c; };
const known = new Map<number, number[]>();
/** 三个弯入弯那一格的平衡，慢、中、快。算过就记住，拖滑块不会重算 */
export function entry(front: number) {
  let e = known.get(front);
  if (!e) known.set(front, (e = entryOf(carAt(front))));
  return e;
}
export const entryOf = (car: CarModel) => balanceTable(car, CORNERS).map((r) => r.cells.entry.balance);
/** 入弯读数的那一刻：开到极限时减速、横向各几个 g */
export function moment(front: number, corner: number, car = carAt(front)) {
  const c = CORNERS[corner]!, p = drive(car, c, 1).find("s", buildPath(c).read.entry);
  return { d: -p.ax / g, n: p.ay / g, frame: p };
}
/** 完整计算：以车速 v（m/s）直着刹车，最多减速几个 g，两根轴各用掉几成。算上下压力、阻力、外倾角、差速器 */
export function hardestLab(car: CarModel, v: number) {
  const tyres = tyresOf(car);
  const at = (d: number) => { const t = tyres({ curvature: 0, curvatureRate: 0, v2: v * v, ax: -d * g }), { fx } = t.now, use = (i: 0 | 1 | 2 | 3) => -fx[i] / t.gripX[i]; return { f: Math.max(use(0), use(1)), r: Math.max(use(2), use(3)) }; };
  let lo = 0, hi = 4;
  for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2, u = at(d); if (Math.max(u.f, u.r) < 1) lo = d; else hi = d; }
  return { d: lo, use: at(lo) };
}
/** 让三个弯的入弯都不甩尾，前轴最少要刹几成 */
export function safeShare(edge = -0.02) { for (let f = MIN; f <= MAX; f++) if (Math.min(...entry(f)) >= edge) return f; return MAX; }

/* ---- 零件 ---- */
const DISC = { outer: 0.176, inner: 0.104, plates: 0.016, vane: 40 * 0.012 * 0.066 * 0.003 };
/** 铸铁的密度 kg/m³ 和比热 J/(kg·K)，手册上的常用数 */
const IRON = { density: 7200, heat: 500 };
/** 一片制动盘的摩擦环多重 kg。尺寸和三维零件画的一样，孔不计 */
export const discMass = IRON.density * (Math.PI * (DISC.outer ** 2 - DISC.inner ** 2) * DISC.plates + DISC.vane);
export const DISC_SIZE = DISC;
/** 从 from 刹到 to（km/h），整车少了多少动能 J */
export const shed = (from: number, to: number) => (0.5 * REF.mass * (from ** 2 - to ** 2)) / 3.6 ** 2;
/** 这一脚让一片前盘热多少 K：全部动能当作进了制动盘，一点也没散掉 */
export const warm = (from: number, to: number, beta = STOCK / 100) => (shed(from, to) * beta) / 2 / (discMass * IRON.heat);

/** 发动机制动在地面处拖住后轴多少 N（假设值） */
export const DRAGGED = GT3.engineBrake.value.torque / GT3.gearbox.value.wheelRadius;
/** 轮胎的力前面占 beta 时，只算制动器，前面占几成 [brake/hardware] */
export const hardware = (beta: number, d: number) => { const X = REF.mass * G * d; return (beta * X) / (X - DRAGGED); };
/** 反过来：制动器固定分 hard 给前面，轮胎的力前面占几成 */
export const atTyres = (hard: number, d: number) => { const X = REF.mass * G * d; return hard * (1 - DRAGGED / X); };

