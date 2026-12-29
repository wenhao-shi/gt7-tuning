import { assess, G, type CarModel } from "../../../engine/index.ts";
import { buildCar, solve, type Solved } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, GT3, type Setup } from "../../../library/index.ts";
import { steady } from "../../model/gap.ts";
import { RADIUS, REF, TYRE } from "../../model/reference.ts";
import { downAreas } from "../air/index.ts";
import { perNewton, settle, type Ride } from "./settle.ts";
import { swap, WAYS, type Way } from "./swap.ts";

/** 滑块上的数 mm */
export const STOCK: Ride = { f: DEFAULT_SETUP["ride.f"], r: DEFAULT_SETUP["ride.r"] };
/** 滑块能走多远，和实验室一样（假设） */
export const RANGE = { f: [40, 90], r: [60, 120] } as const;
export const CORNERS = [20, RADIUS, 130] as const, SLOW = 20, FAST = 130;
export const setupOf = (h: Ride): Setup => ({ ...DEFAULT_SETUP, "ride.f": h.f, "ride.r": h.r });
export const moved = (f: number, r = f): Ride => ({ f: STOCK.f + f, r: STOCK.r + r });
/** 正文里一直拿来比的一步：降 15 毫米 */
export const STEP = 15;
export const BOTH = moved(-STEP), NOSE = moved(-STEP, 0), TAIL = moved(0, -STEP), RISE = moved(STEP, 0), TEN = moved(-10, 0);

const memo = <T,>(make: (h: Ride) => T) => { const known = new Map<string, T>(); return (h: Ride): T => { const k = `${h.f} ${h.r}`; if (!known.has(k)) known.set(k, make(h)); return known.get(k)!; }; };
export const carAt = memo((h) => buildCar(setupOf(h)));
/** 实验室的整套结果：平衡表、回放、颠簸 */
export const lab = memo((h): Solved => solve(setupOf(h)));
export interface Answer { balance: number; limit: number }
const cars = new WeakMap<CarModel, Map<number, Answer>>();
function ask(car: CarModel, radius: number): Answer {
  let known = cars.get(car); if (!known) cars.set(car, (known = new Map()));
  let x = known.get(radius); if (!x) { const { balance, limit } = assess(car, 1, radius); known.set(radius, (x = { balance, limit })); }
  return x;
}
/** 完整计算：这样的车高，稳定过一个弯。重心高也跟着车高走 */
export const full = (h: Ride, radius: number = RADIUS) => ask(carAt(h), radius);
/** 比原始车高，极限多了几成、平衡多了多少 */
const against = (a: Answer, b: Answer) => ({ limit: a.limit / b.limit - 1, balance: a.balance - b.balance });
export const change = (h: Ride, radius: number = RADIUS) => against(full(h, radius), full(STOCK, radius));
/** 只让几件事跟着车高变 */
const mixed = memo((h) => new Map<string, CarModel>());
export function part(h: Ride, on: readonly Way[], radius: number = RADIUS) {
  const cars = mixed(h), key = WAYS.filter((w) => on.includes(w)).join(); let car = cars.get(key);
  if (!car) cars.set(key, (car = swap(carAt(STOCK), carAt(h), on)));
  return against(ask(car, radius), full(STOCK, radius));
}

/* ---------- 重心 ---------- */
/** [height/mass] ξ：开到 n 个 g 时，这根轴的载荷转移扣掉的，占极限的几成。D 是载荷转移 N */
export const loss = (D: number, W: number, n: number) => (2 * ((TYRE.mu0 * TYRE.s) / TYRE.N0) * D ** 2) / (n * W);
export const gain = (xi: number, dh: number, h = REF.cgHeight) => ((-2 * xi) / (1 + 2 * xi)) * (dh / h);

/* ---------- 空气 ---------- */
const { best, shareRate, frontShare, shareAt } = GT3.wing.value;
export const BEST: Ride = { f: best.f * 1000, r: best.r * 1000 };
/** 底板各动 1 mm，前轴占的一份多多少 */
export const RATE: Ride = { f: shareRate.f / 1000, r: shareRate.r / 1000 };
/** 底板在这两个高度时，下压力里前轴占几成。mm */
export const shareAtHeight = (H: Ride) => { const a = downAreas(H.f / 1000, H.r / 1000); return a.f / (a.f + a.r); };
export const shareMoved = (f: number, r: number) => RATE.f * f + RATE.r * r;
/** 开到这个车高的极限时，两根轴各被空气压多少 N、底板在哪 mm、车速 km/h */
export function atLimit(radius: number, h = STOCK) {
  const car = carAt(h), n = full(h, radius).limit, s = steady(car, radius, n);
  return { Z: { f: s.downF, r: s.downR }, H: { f: h.f + s.zf * 1000, r: h.r + s.zr * 1000 }, kmh: Math.sqrt(n * G * radius) * 3.6, roll: s.roll };
}
/** 车高改成 h 以后，这个弯开到极限时，前轴占的那一份比原始多了多少。两辆车各沉各的：沉得不一样多，和停着时按 [height/share] 算的就不一样 */
export const carried = (h: Ride, radius: number = FAST) => shareAtHeight(atLimit(radius, h).H) - shareAtHeight(atLimit(radius).H);
/** 停着时，每根轴压着的重量 N */
export const own: Ride = { f: REF.mass * G * REF.frontWeight, r: REF.mass * G * (1 - REF.frontWeight) };
/** [height/tip] 前轴多分到 dη，平衡动多少 */
export function tip(dEta: number, radius: number) { const { Z } = atLimit(radius); return -(Z.f + Z.r) * (1 / (own.f + Z.f) + 1 / (own.r + Z.r)) * dEta; }
/** [height/tip] 在滑块的全部范围里，和完整计算最多差多少 */
export const WITHIN = 0.05;
/** 把“前后分配随车高变多少”乘 k 倍，再算一遍。0 是完全不变 */
export function withRate(h: Ride, k: number): CarModel {
  const car = carAt(h);
  return { ...car, aero: { ...car.aero, areas: (f, r) => { const a = car.aero.areas(f, r), all = a.f + a.r, part = frontShare + k * (shareRate.f * (f - shareAt.f) + shareRate.r * (r - shareAt.r)); return { ...a, f: all * part, r: all * (1 - part) }; } } };
}
export const rated = (h: Ride, k: number, radius: number) => { const { balance, limit } = assess(withRate(h, k), 1, radius), was = assess(withRate(STOCK, k), 1, radius); return against({ balance, limit }, was); };
/** 完全没有下压力的车 */
export const airless = (h: Ride, radius: number) => { const off = (c: CarModel): CarModel => ({ ...c, aero: { ...c.aero, areas: (f, r) => ({ ...c.aero.areas(f, r), f: 0, r: 0 }) } }); const a = assess(off(carAt(h)), 1, radius), b = assess(off(carAt(STOCK)), 1, radius); return against(a, b); };

/* ---------- 第一个实验 ---------- */
/** 时速两百公里 */
export const AT = 200;
/** 跑到 kmh 时，底板在哪 mm、多压多少 N */
export function running(h: Ride, kmh: number) { const { H, Z } = settle({ f: h.f / 1000, r: h.r / 1000 }, kmh / 3.6); return { H: { f: H.f * 1000, r: H.r * 1000 }, Z }; }
/** 停着时前面该多高 mm，跑到时速两百公里正好在最好的高度 */
export function parkFor(goal = BEST.f, kmh = AT) { let lo = RANGE.f[0] as number, hi = RANGE.f[1] as number; for (let i = 0; i < 40; i++) { const f = (lo + hi) / 2; if (running({ f, r: STOCK.r }, kmh).H.f < goal) lo = f; else hi = f; } return lo; }
export const FOUND = Math.round(parkFor());
/** level 的滑块能放到多低：比实验室的最低档还低，好让读者看到放得太低会怎样 */
export const LOW = 35;
/** level 里放的前车高交给 pair：实验室最低只到 RANGE.f[0] */
export const handed = (park: number) => Math.max(RANGE.f[0], park);
/** 车速 kmh 时，两根轴一共压多少 N；这个车速下，换一个前车高最多能压多少 N */
const total = (f: number, kmh: number) => { const { Z } = running({ f, r: STOCK.r }, kmh); return Z.f + Z.r; };
const most = new Map<number, number>();
export function pressed(park: number, kmh: number) {
  let top = most.get(kmh); if (top === undefined) { top = 0; for (let f = 30; f <= 80; f += 0.25) top = Math.max(top, total(f, kmh)); most.set(kmh, top); }
  return { all: total(park, kmh), most: top };
}
export { perNewton, type Ride };

/* ---------- 第二个实验 ---------- */
/** 三个弯的极限都要比原始高千分之二 */
export const GOAL = 0.002;
/** [height/keep] 前面动多少，后面动它的几倍，分配才不变 */
export const TIMES = -RATE.f / RATE.r;
export const KEPT: Ride = { f: FOUND, r: Math.round(STOCK.r + TIMES * (FOUND - STOCK.f)) };
export const better = (h: Ride) => CORNERS.every((R) => change(h, R).limit >= GOAL);
/* ---------- 太低 ---------- */
/** 底板半宽 m，从画出来的底板量 */
export const HALF_FLOOR = 0.91;
/** 快弯前的重刹车里，车头最低的那一刻 */
export const dive = memo((h) => {
  const f = lab(h).run(2).frames.reduce((a, b) => (b.ride.f < a.ride.f ? b : a));
  return { height: f.ride.f * 1000, kmh: f.speed * 3.6, g: -f.ax / G, stop: Math.max(f.wheels[0].stop, f.wheels[1].stop) };
});
