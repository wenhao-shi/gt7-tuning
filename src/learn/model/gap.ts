import { assess, G, tyresOf, type AxleModel, type CarModel } from "../../engine/index.ts";
import { buildCar } from "../../assembly/index.ts";
import { DEFAULT_SETUP, type Setup } from "../../library/index.ts";
import type { SimpleCar } from "./car.ts";
import { RADIUS, REF, TYRE } from "./reference.ts";
import { grip } from "./tyre.ts";

/*
 * 简单模型和完整模型差在哪里。
 * 做法：拿完整的引擎，把简单模型没有的每一件事都关掉，得到的应当就是简单模型；再一件一件打开，看平衡每次动多少。
 * 几件事互相影响，换个顺序每一项会不一样，两头不变。
 */
type Change = (c: CarModel) => CarModel;
const eachAxle = (c: CarModel, f: (a: AxleModel) => AxleModel): CarModel => ({ ...c, axle: { f: f(c.axle.f), r: f(c.axle.r) } });
/** 硬到几乎不动 */
const RIGID = 1e4;
const upright = (load: number) => (load > 0 ? grip(TYRE, load) : 0);

export type CauseId = "links" | "squash" | "lean" | "camber" | "push" | "slant" | "diff" | "air" | "toe";
/** 每件事叫什么、怎么关掉。写的先后就是打开的先后：先是载荷怎么分，再是每个轮子能出多少力，最后是后轮还要做的事和空气 */
const ALL: Record<CauseId, { name: string; off: Change }> = {
  // 侧倾中心放到地面，车轮也没有质量：没有哪一份载荷不经过弹簧和杆就传过去
  links: { name: "摆臂直接传走一份", off: (c) => eachAxle({ ...c, body: { ...c.body, unsprung: 0 } }, (a) => ({ ...a, rollCenter: 0 })) },
  squash: { name: "轮胎也会被压扁", off: (c) => ({ ...c, tyre: { ...c.tyre, verticalRate: 1e13 } }) },
  // 弹簧、防倾杆、轮胎一起硬一万倍：互相的比例不变，车身不再倾斜
  lean: { name: "重心跟着歪出去", off: (c) => { const k = eachAxle(c, (a) => ({ ...a, spring: (x) => RIGID * a.spring(x), bar: (x) => RIGID * a.bar(x), bumpStop: () => 0 })); return { ...k, tyre: { ...k.tyre, verticalRate: RIGID * k.tyre.verticalRate } }; } },
  camber: { name: "轮子立不直", off: (c) => ({ ...c, tyre: { ...c.tyre, gripX: upright, gripY: upright } }) },
  // 匀速过弯时后轮要抵消的两样：轮胎斜着滚的拖拽、空气阻力。这里只关空气阻力，轮胎的那一样见 carWith
  push: { name: "后轮还要推车", off: (c) => ({ ...c, aero: { ...c.aero, areas: (f, r) => ({ ...c.aero.areas(f, r), drag: 0 }) } }) },
  // 侧向力跟着车头和车轮歪。和拖拽一样来自轮胎斜着，怎么关掉见 carWith
  slant: { name: "车头和车轮斜着", off: (c) => c },
  diff: { name: "差速器", off: (c) => ({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }) },
  air: { name: "下压力", off: (c) => ({ ...c, aero: { ...c.aero, areas: (f, r) => ({ ...c.aero.areas(f, r), f: 0, r: 0 }) } }) },
  toe: { name: "束角", off: (c) => eachAxle(c, (a) => ({ ...a, toe: 0 })) },
};
export const CAUSES = Object.keys(ALL) as CauseId[];
export const CAUSE = Object.fromEntries(CAUSES.map((id) => [id, ALL[id].name])) as Record<CauseId, string>;

/** 这件事开没开。没有说打开了哪几件，就是都开着 */
export const has = (on: readonly CauseId[] | undefined, id: CauseId) => !on || on.includes(id);

/** 说的是哪一种情况：和默认不同的滑块、哪辆车、多急的弯。车只换质量、重心这几个数 */
export interface At { setup: Partial<Setup>; car: SimpleCar; radius: number }
export const at = (setup: Partial<Setup> = {}, car = REF, radius = RADIUS): At => ({ setup, car, radius });

export function carOf({ setup, car: { mass, frontWeight, cgHeight, track } }: At): CarModel {
  const car = buildCar({ ...DEFAULT_SETUP, ...setup });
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
/** 匀速过弯，横向 n 个 g：车身停在哪、四个轮子各压多重。每根轴真正的侧向力已经算在里面，所以不直接问 stanceOf */
export const steady = (car: CarModel, radius: number, n: number) => tyresOf(car)({ curvature: 1 / radius, curvatureRate: 0, v2: n * G * radius, ax: 0 }).stance;
function answer(car: CarModel, radius: number): Answer {
  const { balance, limit } = assess(car, 1, radius), { load: [fi, fo, ri, ro] } = steady(car, radius, limit);
  return { balance, limit, share: (fo - fi) / (fo - fi + ro - ri), inner: fi };
}
/** 轮胎斜着的两半只开了一半 */
const halved = (on: readonly CauseId[]) => on.includes("push") !== on.includes("slant");
/** 不用斜着就有侧向力的假想轮胎：没有拖拽，车头和车轮也不斜 */
const upended = (c: CarModel): CarModel => ({ ...c, tyre: { ...c.tyre, slip: () => 0, grab: () => 1 } });
/**
 * 只打开 on 里几件事的整车，给要看四个轮子的测试用。
 * 推车和斜着是同一个角度的两半，只开一半的车造不出来，要的只是平衡就用 engine
 */
export function carWith(where: At, on: readonly CauseId[]): CarModel {
  if (halved(on)) throw new Error("推车和斜着只开一半，造不出这样的车");
  const car = CAUSES.filter((c) => !on.includes(c)).reduce((c, id) => ALL[id].off(c), carOf(where));
  return on.includes("push") ? car : upended(car);
}
/** 推车和斜着只开了一半：车还是两半都开的那一辆，再请引擎少算另一半 */
function half(where: At, on: readonly CauseId[]): Answer {
  const push = on.includes("push"), both = carWith(where, [...on, push ? "slant" : "push"]), car = push ? both : ALL.push.off(both), off = push ? "slant" : "slipDrag";
  const { balance, limit } = assess(car, 1, where.radius, off), { load: { f, r } } = assess(car, limit, where.radius, off), front = f.outer - f.inner;
  return { balance, limit, share: front / (front + r.outer - r.inner), inner: f.inner };
}
const known = new Map<string, Answer>();
/** 完整计算，但是只打开 on 里的几件事。全部打开就是实验室弯中那一格 */
export function engine(where: At, on: readonly CauseId[] = CAUSES): Answer {
  const key = JSON.stringify([where, CAUSES.map((c) => on.includes(c))]);
  let a = known.get(key);
  if (!a) known.set(key, (a = halved(on) ? half(where, on) : answer(carWith(where, on), where.radius)));
  return a;
}
/** 一件一件打开。from 是全部关掉时，steps 的最后一步就是完整模型 */
export function ladder(where: At, order: readonly CauseId[] = CAUSES): { from: Answer; steps: (Answer & { id: CauseId; by: number })[] } {
  const from = engine(where, []);
  let last = from.balance;
  return { from, steps: order.map((id, i) => { const now = engine(where, order.slice(0, i + 1)), by = now.balance - last; last = now.balance; return { ...now, id, by }; }) };
}
/** 开到极限时，车身停在哪、四个轮子各压多重 */
export const atLimit = (where: At) => steady(carOf(where), where.radius, engine(where).limit);
