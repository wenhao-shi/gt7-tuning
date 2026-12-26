import { downforce, DEG } from "../../../engine/index.ts";
import { GT3 } from "../../../library/index.ts";
import { at, carOf } from "../../model/gap.ts";
import { G, REF } from "../../model/reference.ts";
import { arm } from "./model.ts";
import { each, lf, lr, most, moved, WEIGHT } from "./pair.ts";

/** 直着开 200 km/h，车被推歪了 1° */
export const SPEED = 200, KNOCK = DEG;
/** 前轴、后轴各一个数 */
type Two = { f: number; r: number };
/** 开到 kmh 时，前后轴各压着多少 N：车重加空气 */
const pressed = (kmh: number): Two => { const air = downforce(carOf(at()), kmh / 3.6); return { f: WEIGHT.f + air.f, r: WEIGHT.r + air.r }; };
const sum = (x: { out: number; in: number }) => x.out + x.in, W = pressed(SPEED);

/** 两根轴各斜 al，载荷搬完以后横向有几个 g。力让载荷搬过去，载荷又改变力，从 n 猜起，反复代入到不再变 */
function settled(toe: Two, al: Two, n = 0, w = W) {
  for (let i = 0; i < 40; i++) { const { F } = push(toe, n, al, w), next = (F.f + F.r) / (REF.mass * G), still = Math.abs(next - n) < 1e-10; n = next; if (still) break; }
  return n;
}

/** [toe/back] 载荷搬了 n 个 g 那么多，两根轴各斜 al：各出多少侧向力，合起来有多大的力矩把车头转回去。束角的单位是 rad */
export function push(toe: Two, n: number, al: Two, w = W) {
  const m = { f: most(w.f, moved("f", n)), r: most(w.r, moved("r", n)) }, F = { f: sum(each(m.f, al.f, toe.f)), r: sum(each(m.r, al.r, toe.r)) };
  return { n, most: m, F, M: F.r * (lr + arm(toe.r)) - F.f * (lf - arm(toe.f)) };
}
/** 刚歪了 al，车头还没有转起来。over 是载荷搬完了没有。搬多少按没有束角的车算，这样各种束角比的是同样的载荷 */
export const back = (toe: Two, over: boolean, al = KNOCK) => push(toe, over ? settled({ f: 0, r: 0 }, { f: al, r: al }) : 0, { f: al, r: al });

/** 被推歪以后的一刻。角度 rad，都从原来的方向量起，朝歪的那一边为正 */
export interface Moment { t: number; /** 车头朝着哪里 */ nose: number; /** 车往哪里走 */ path: number; /** 车头转得多快，rad/s */ spin: number }
const INERTIA = GT3.body.value.yawInertia;
/** [toe/turn] 从歪了 KNOCK 起，一小步一小步往下算，到两个方向对齐为止。方向盘不动，车速不变。late 是载荷慢几秒才跟上，0 就是立刻搬完 */
export function after(toe: Two, late = 0, step = 0.01, kmh = SPEED): Moment[] {
  const V = kmh / 3.6, w = kmh === SPEED ? W : pressed(kmh);
  type State = [nose: number, path: number, spin: number, n: number];
  let guess = 0;
  const rate = ([nose, path, spin, n]: State): State => {
    // 车头在转，前轴和后轴就斜得不一样
    const al = { f: nose - path - (lf * spin) / V, r: nose - path + (lr * spin) / V }, all = (guess = settled(toe, al, guess, w)), { F, M } = push(toe, late ? n : all, al, w);
    return [spin, (F.f + F.r) / (REF.mass * V), -M / INERTIA, late ? (all - n) / late : 0];
  };
  const go = (x: State, k: State, h: number): State => [x[0] + h * k[0], x[1] + h * k[1], x[2] + h * k[2], x[3] + h * k[3]], out: Moment[] = [];
  let x: State = [KNOCK, 0, 0, 0];
  for (let i = 0; ; i++) {
    out.push({ t: i * step, nose: x[0], path: x[1], spin: x[2] });
    if (i * step >= SHOWN && Math.abs(x[0] - x[1]) + Math.abs(x[2]) < 1e-6 || i * step > 12) return out;
    const a = rate(x), b = rate(go(x, a, step / 2)), c = rate(go(x, b, step / 2)), d = rate(go(x, c, step));
    x = go(x, [a[0] + 2 * b[0] + 2 * c[0] + d[0], a[1] + 2 * b[1] + 2 * c[1] + d[1], a[2] + 2 * b[2] + 2 * c[2] + d[2], a[3] + 2 * b[3] + 2 * c[3] + d[3]], step / 6);
  }
}
/** 图里画到第几秒 */
export const SHOWN = 2;
/** 两个方向的夹角只剩这么几成，就算对齐了 */
export const LEFT = 0.1;
/** 一次的结果：几秒对齐，车最后偏出去几度 */
export function outcome(run: Moment[]) {
  const gap = (m: Moment) => Math.abs(m.nose - m.path), line = LEFT * gap(run[0]!), i = run.findLastIndex((m) => gap(m) > line), a = run[i]!, b = run[i + 1]!;
  return { run, time: a.t + ((b.t - a.t) * (gap(a) - line)) / (gap(a) - gap(b)), end: run.at(-1)!.nose / DEG };
}
const seen = new Map<string, ReturnType<typeof outcome>>();
/** 后束角、前束角是几度时，被推歪以后怎么走。滑块每动一下，图、读数和那句话都来问，所以记住 */
export function course(rear: number, front: number) {
  const key = `${rear.toFixed(3)} ${front.toFixed(3)}`; let x = seen.get(key);
  if (!x) { if (seen.size > 400) seen.clear(); seen.set(key, (x = outcome(after({ f: front * DEG, r: rear * DEG })))); }
  return x;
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
