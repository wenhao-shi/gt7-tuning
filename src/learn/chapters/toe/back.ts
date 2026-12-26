import { downforce, DEG } from "../../../engine/index.ts";
import { at, carOf } from "../../model/gap.ts";
import { G, REF } from "../../model/reference.ts";
import { arm } from "./model.ts";
import { each, lf, lr, most, moved, WEIGHT } from "./pair.ts";

/** 直着开 200 km/h，车被推歪了 1° */
export const SPEED = 200, KNOCK = DEG;
const press = downforce(carOf(at()), SPEED / 3.6), W = { f: WEIGHT.f + press.f, r: WEIGHT.r + press.r };
const sum = (x: { out: number; in: number }) => x.out + x.in;

/** 没有束角时，载荷搬完以后横向有几个 g。力让载荷搬过去，载荷又改变力，反复代入 */
function settled(al: number) {
  let n = 0;
  for (let i = 0; i < 40; i++) n = (sum(each(most(W.f, moved("f", n)), al, 0)) + sum(each(most(W.r, moved("r", n)), al, 0))) / (REF.mass * G);
  return n;
}

/** [toe/back] 车歪了 al，两根轴各出多少侧向力，合起来有多大的力矩把车头转回去。over 是载荷搬完了没有，束角的单位是 rad */
export function back(toe: { f: number; r: number }, over: boolean, al = KNOCK) {
  const n = over ? settled(al) : 0, m = { f: most(W.f, moved("f", n)), r: most(W.r, moved("r", n)) };
  const F = { f: sum(each(m.f, al, toe.f)), r: sum(each(m.r, al, toe.r)) };
  return { n, most: m, F, M: F.r * (lr + arm(toe.r)) - F.f * (lf - arm(toe.f)) };
}

/** 前轮刚打过 steer，车还没有动：前轴出多少侧向力。over 是前轴自己的载荷搬完了没有 */
export function turnIn(steer: number, toe: number, over: boolean) {
  const first = sum(each(most(WEIGHT.f, 0), steer, 0));
  return sum(each(most(WEIGHT.f, over ? moved("f", first / WEIGHT.f) : 0), steer, toe));
}

/** 后束角、前束角是几度时，回正的力矩 N·m。over 是载荷搬完了没有 */
export const righting = (rear: number, front: number, over: boolean) => back({ f: front * DEG, r: rear * DEG }, over).M;
/** 前轮束角是 toe 度时，要打几度方向，载荷搬完以后前轴才出得了 F 牛 */
export function steerFor(F: number, toe: number) {
  let lo = 0, hi = 4;
  for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (turnIn(mid * DEG, toe * DEG, true) < F) lo = mid; else hi = mid; }
  return lo;
}
