import { assess, G, stanceOf, type AxleModel, type CarModel } from "../engine/index.ts";
import { buildCar } from "../assembly/index.ts";
import { setupOf, REF, TYRE, type Bars } from "./car.ts";
import { grip } from "./sim/tyre.ts";
import type { SimpleCar } from "./sim/car.ts";

/*
 * 简单模型和完整模型差在哪里。
 * 做法：拿完整的引擎，把简单模型没有的每一件事都关掉，得到的应当就是简单模型；再一件一件打开，看平衡每次动多少。
 * 几件事互相影响，换个顺序每一项会不一样，两头不变。
 */
/** 中速弯的半径 m */
export const RADIUS = 55;

type Change = (c: CarModel) => CarModel;
const eachAxle = (c: CarModel, f: (a: AxleModel) => AxleModel): CarModel => ({ ...c, axle: { f: f(c.axle.f), r: f(c.axle.r) } });
/** 硬到几乎不动 */
const RIGID = 1e4;
const upright = (load: number) => (load > 0 ? grip(TYRE, load) : 0);

export type CauseId = "links" | "squash" | "lean" | "camber" | "push" | "diff" | "air" | "toe";
/** 每件事怎么关掉 */
const OFF: Record<CauseId, Change> = {
  // 侧倾中心放到地面：没有哪一份载荷由叉臂直接传过去
  links: (c) => eachAxle(c, (a) => ({ ...a, rollCenter: 0 })),
  squash: (c) => ({ ...c, tyre: { ...c.tyre, verticalRate: 1e13 } }),
  // 弹簧、防倾杆、轮胎一起硬一万倍：互相的比例不变，车身不再倾斜
  lean: (c) => { const k = eachAxle(c, (a) => ({ ...a, spring: (x) => RIGID * a.spring(x), bar: (x) => RIGID * a.bar(x), bumpStop: () => 0 })); return { ...k, tyre: { ...k.tyre, verticalRate: RIGID * k.tyre.verticalRate } }; },
  camber: (c) => ({ ...c, tyre: { ...c.tyre, gripX: upright, gripY: upright } }),
  // 匀速过弯时后轮要抵消的两样：轮胎斜着滚的拖拽、空气阻力
  push: (c) => ({ ...c, tyre: { ...c.tyre, slip: () => 0, grab: () => 1 }, aero: { ...c.aero, areas: (f, r) => ({ ...c.aero.areas(f, r), drag: 0 }) } }),
  diff: (c) => ({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }),
  air: (c) => ({ ...c, aero: { ...c.aero, areas: (f, r) => ({ ...c.aero.areas(f, r), f: 0, r: 0 }) } }),
  toe: (c) => eachAxle(c, (a) => ({ ...a, toe: 0 })),
};
/** 打开的先后：先是载荷怎么分，再是每个轮子能出多少力，最后是后轮还要做的事和空气 */
export const CAUSES: CauseId[] = ["links", "squash", "lean", "camber", "push", "diff", "air", "toe"];

/** 装上这两档防倾杆的车。body 换掉质量、重心这几个数，就是另一辆车 */
export function carOf(bars: Bars, { mass, frontWeight, cgHeight, track }: SimpleCar = REF): CarModel {
  const car = buildCar(setupOf(bars));
  return { ...car, body: { ...car.body, mass, frontWeight, cgHeight, track } };
}
export interface Answer {
  balance: number;
  /** 最多几个 g */
  limit: number;
  /** 载荷转移前轴实际分走几成 */
  share: number;
  /** 极限时内侧前轮还压着多少 N */
  inner: number;
}
function answer(car: CarModel, radius = RADIUS): Answer {
  const { balance, limit } = assess(car, 1, radius), { load: [fi, fo, ri, ro] } = stanceOf(car)(limit * G * radius, 0, limit * G);
  return { balance, limit, share: (fo - fi) / (fo - fi + ro - ri), inner: fi };
}
const known = new Map<string, Answer>();
/** 实验室的完整计算，弯中 */
export function full(bars: Bars, body: SimpleCar = REF, radius = RADIUS): Answer {
  const key = [bars.f, bars.r, body.mass, body.frontWeight, body.cgHeight, body.track, radius].join();
  let a = known.get(key);
  if (!a) known.set(key, (a = answer(carOf(bars, body), radius)));
  return a;
}
/** 一件一件打开。from 是全部关掉时，steps 的最后一步就是完整模型 */
export function ladder(bars: Bars, order: readonly CauseId[] = CAUSES): { from: Answer; steps: (Answer & { id: CauseId; by: number })[] } {
  const base = carOf(bars), at = (on: readonly CauseId[]) => answer(CAUSES.filter((c) => !on.includes(c)).reduce((c, id) => OFF[id](c), base));
  const from = at([]);
  let last = from.balance;
  return { from, steps: order.map((id, i) => { const now = at(order.slice(0, i + 1)), by = now.balance - last; last = now.balance; return { ...now, id, by }; }) };
}
