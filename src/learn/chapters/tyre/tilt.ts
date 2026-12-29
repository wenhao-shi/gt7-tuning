import { at, type At } from "../../model/gap.ts";
import { balance, limits, type Terms } from "../../model/car.ts";
import { grow } from "../../model/grow.ts";
import { G, RADIUS, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { turned, turning, type Now, type Ways } from "../../model/turn.ts";
import arb from "../arb/index.ts";
import { airDrag, dragArea } from "./model.ts";

/*
 * 第二步以后的车：车头和车轮斜着，力也跟着歪。角度、载荷和力互相决定，一起解（model/turn.ts），这里只管问。
 * 出弯和松油门也在这里：沿着路线再加速 ahead 个 g，负的是慢下来。
 */
export interface Case extends Partial<Pick<Ways, "slant" | "spare" | "ahead" | "full">> { /** 弯的半径 m */ radius?: number }
const made = new Map<string, { base: Terms; ask: ReturnType<typeof turning> }>(), known = new Map<string, { f: number; r: number }>();
const name = ({ radius = RADIUS, full = TYRE.full, slant = true, ahead = 0, spare }: Case) => [radius, full, slant, ahead, spare].join();
function solved(c: Case) {
  const key = name(c), { radius = RADIUS, full = TYRE.full, slant = true, ahead, spare } = c; let x = made.get(key);
  if (!x) { const where: At = at({}, REF, radius), base = grow([arb.model], where), area = dragArea(where); made.set(key, (x = { base, ask: turning(base, where, (n) => airDrag(area, n * G * radius), { full, slant, ahead, spare, driven: "r", push: true, toe: { f: 0, r: 0 } }) })); }
  return x;
}
/** 横向 n 个 g 的那一刻。ask 是问哪根轴撑不撑得住，now 是此刻真的什么样 */
export const moment = (n: number, ask: "f" | "r" | "now", c: Case = {}) => solved(c).ask(n, ask);
/** 两根轴各在横向几个 g 用满 */
export function ends(c: Case = {}) {
  const key = name(c); let x = known.get(key);
  if (!x) { const { base, ask } = solved(c); known.set(key, (x = limits({ ...base, ...turned(base, ask) }))); }
  return x;
}
export const tilts = (c: Case = {}) => balance(ends(c));

/** 要出的是能出的几成，按斜到最合适的角度算。三样都不超过 1，车才走得成这样；spin 是推力占内侧后轮的几成，超过 1 就空转 */
export function need(n: number, ahead = 0) {
  const { base, ask } = solved({ ahead }), { f } = ask(n, "f"), { r, N, push } = ask(n, "r"), spin = push / 2 / base.grip("r", "in", N.ri, n, N.ri + N.ro);
  return { front: f.need / f.have, rear: r.have > 0 && spin <= 1 ? r.need / r.have : Infinity, spin };
}
/** 横向是 n 个 g 时，加速到几个 g，这根轴用满。后轴的就是它最多还能给多少加速 */
export function spare(n: number, axle: "front" | "rear" = "rear") {
  let lo = 0, hi = 1.2;
  for (let i = 0; i < 18; i++) { const a = (lo + hi) / 2; if (need(n, a)[axle] < 1) lo = a; else hi = a; }
  return lo;
}
/** 油门全松、只靠拖拽慢下来时，沿着路线的加速度，几个 g（负的）。发动机往回拖没有算 */
export function coasting(n: number) {
  let lo = -0.6, hi = 0;
  for (let i = 0; i < 18; i++) { const a = (lo + hi) / 2; if (moment(n, "now", { ahead: a }).push < 0) lo = a; else hi = a; }
  return hi;
}
/** 在极限上把油门全松，那时两根轴各在几个 g 用满 */
export const coastEnds = () => ends({ ahead: coasting(ends().f) });

/** [tyre/tug] 外侧前轮比内侧多往后拽的那一份，要前轴多出、后轴少出多少侧向力 N */
export const tug = ({ f, steer }: Now) => { const back = (f.wheels.out - f.wheels.in) * Math.sin(steer); return { back, more: (back * REF.track) / 2 / WHEELBASE }; };
/** [tyre/ahead]、[tyre/shift] 过弯的加速度落在车头方向上几个 g，因此从前轴搬到后轴多少 N。车头朝弯外时两个都是负的：载荷往前搬 */
export const lift = (n: number, { nose }: Now) => { const g = n * Math.sin(nose); return { g, moved: PER_G * g }; };
/** 往前每加速 1 g，从前轴搬到后轴多少 N */
export const PER_G = (REF.mass * G * REF.cgHeight) / WHEELBASE;

/** 一步一步加上去，平衡走到哪里：推车之前、后轮还要推车、外侧前轮拽车头、车头斜着让载荷前后搬 */
export function stairs({ radius = RADIUS, full = TYRE.full }: Pick<Case, "radius" | "full"> = {}) {
  const from = balance(limits(solved({ radius, full }).base)), push = tilts({ radius, full, slant: false }), tugged = tilts({ radius, full, spare: "lift" }), all = tilts({ radius, full });
  return { from, push, tugged, all };
}
