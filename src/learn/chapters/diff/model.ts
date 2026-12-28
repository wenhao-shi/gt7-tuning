import { G, type Axle } from "../../../engine/index.ts";
import type { Term } from "../../chapter.ts";
import { loadsWith, type Terms } from "../../model/car.ts";
import { at, carOf, type At } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { CALM } from "../../model/turn.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import arb from "../arb/index.ts";
import { airDrag, dragArea, sideLeft, slipFor, turnWith, wider } from "../tyre/index.ts";
import { clutch, gap, STIFFER, welded, weldedEach } from "./axle.ts";

/** 离合片最多能扛住左右差多少 N（在轮子处），P 是发动机一共推多少，往回拖是负的 */
export type Hold = (P: number) => number;
/** [diff/hold] 除以轮子的半径，扭矩就换成轮子处的力。没有人推时，坡道那一份是零，预紧那一份还在 */
export function holdOf(where: At): Hold {
  const { wheelRadius: r, engineBrake, diff } = carOf(where).drive;
  return (P) => diff.preload / r + (P > 0 ? diff.power * P : diff.coast * Math.min(-P, engineBrake / r));
}
/** OPEN：预紧和坡道都没有，才是开放式 */
export const WELDED: Hold = () => Infinity, OPEN: Hold = () => 0;

/** 问的是哪件事。now：此刻真的是什么样。f、r：前轴、后轴撑不撑得住，问哪根轴，就当它已经整块在滑 */
type Ask = "now" | Axle;

/** 一根后轴此刻的样子 */
export interface Rear {
  /** 两个后轮一共推多少；内侧比外侧多推多少；焊死的话会多推多少 */
  P: number; Pd: number; weld: number;
  /** 后轮的侧偏角；两个后轮各自的圆有多大；各自此刻的侧向力 */
  al: number; most: { in: number; out: number }; side: { in: number; out: number };
  /** 两根轴各要出多少侧向力，各用掉几成 */
  F: Record<Axle, number>; use: Record<Axle, number>;
}
/** 压着 N 的一个后轮，朝一个方向最多能出多少力。circle 是往侧面，along 是往前；轮子立直时两样一样 */
type Most = (N: number, side: "in" | "out", n: number) => number;
/** 页面上的图用的，车头当作正对着路线；换进小模型的那一项（term）已经不用它。后轮斜多少、一共推多少、左右差多少，三样互相牵着，反复代入，直到不再变。左右差多少又改变两根轴的侧向力，摆臂传走的载荷跟着变，所以四个轮子压着多少也在里面 */
export function rearAxle(m: Terms, where: At, { hold = holdOf(where), stiffer = STIFFER, speedUp = 0, circle = (N) => grip(TYRE, N), along = circle }: { hold?: Hold; stiffer?: number; speedUp?: number; circle?: Most; along?: Most } = {}) {
  const { radius: R, car: { track: T } } = where, area = dragArea(where);
  return (n: number, ask: Ask = "now"): Rear => {
    const air = airDrag(area, n * G * R);
    let P = air, Pd = 0, al = ask === "r" ? TYRE.full : 0.02, last!: Rear;
    for (let i = 0; i < 400; i++) {
      // [diff/yaw] 左右推得不一样，两根轴的侧向力就要重新分
      const swap = (Pd * T) / (2 * WHEELBASE), F = { f: m.demand("f", n) + swap, r: m.demand("r", n) - swap }, N = loadsWith(m, n, swap);
      const most = { in: circle(N.ri, "in", n), out: circle(N.ro, "out", n) }, ahead = { in: along(N.ri, "in", n), out: along(N.ro, "out", n) }, front = m.grip("f", "in", N.fi, n) + m.grip("f", "out", N.fo, n);
      const alf = ask === "f" ? TYRE.full : slipFor(F.f / front);
      const push = F.f * Math.sin(alf) + F.r * Math.sin(al) + air + speedUp, bent = slipUse(TYRE, al); // [tyre/push]
      const weld = welded(push, ahead, gap(T, R, al, stiffer), bent), apart = clutch(weld, hold(push));
      const room = { in: sideLeft(most.in, ((push + apart) / 2) * wider(most.in, ahead.in)), out: sideLeft(most.out, ((push - apart) / 2) * wider(most.out, ahead.out)) }, use = { f: F.f / front, r: F.r / (room.in + room.out) };
      const lean = ask === "r" ? TYRE.full : Math.min(Math.max(slipFor(use.r), 1e-4), ask === "f" ? CALM * TYRE.full : TYRE.full);
      last = { P: push, Pd: apart, weld, al, most, side: { in: room.in * bent, out: room.out * bent }, F, use };
      if (Math.abs(push - P) + Math.abs(apart - Pd) + 1e4 * Math.abs(lean - al) < 1e-4) break;
      const step = i < 20 ? 0.7 : 0.35; P += step * (push - P); Pd += step * (apart - Pd); al += step * (lean - al);
    }
    return last;
  };
}

/** 这一章讲细了哪一项：两个后轮不再各推一半。左右推得不一样，两根轴要出的侧向力变了，两个后轮剩下的抓地也变了 */
export const termFor = (stiffer = STIFFER, hold?: Hold): Term => ({
  covers: ["diff"], needs: ["push"], within: 0.001,
  replace: (before, where) => {
    const most = hold ?? holdOf(where), { radius: R, car: { track: T } } = where;
    return turnWith(before, where, { apart: (P, { along, slip }) => clutch(weldedEach(P, along, slip, T / R, stiffer, before.turn?.ways.full), most(P)) });
  },
});
export const term = termFor();
export interface Case { /** 横向几个 g */ n: number; /** 弯的半径 m */ R: number; /** 向前加速几个 g */ a?: number }
/** 半径 R 的弯，横向 n 个 g，向前加速 a 个 g：后轴此刻的样子 */
export function state({ n, R, a = 0 }: Case, hold: Hold, stiffer = STIFFER, ask: Ask = "now") {
  const where = at({}, REF, R), base = grow([arb.model], where), lift = (REF.mass * a * G * REF.cgHeight) / WHEELBASE;
  // [tyre/shift] 加速时后轴多压一点
  return rearAxle({ ...base, weight: (axle, x) => base.weight(axle, x) + (axle === "r" ? lift : -lift) }, where, { hold, stiffer, speedUp: REF.mass * a * G })(n, ask);
}
/** 向前加速 a 个 g 时，一根轴在横向几个 g 用满 */
export function edge(axle: Axle, { R, a = 0 }: Omit<Case, "n">, hold: Hold) {
  let lo = 0.3, hi = 2;
  for (let i = 0; i < 24; i++) { const n = (lo + hi) / 2, { use } = state({ n, R, a }, hold, STIFFER, axle); if (use[axle] < 1) lo = n; else hi = n; }
  return lo;
}
/** [diff/apart] 的两项：路不一样长的，和压得不一样重的。加起来就是焊死时的 Pd */
export function halves({ P, al, side: { in: i, out: o } }: Rear, R: number, stiffer = STIFFER) {
  return { path: ((2 * i * o) / (i + o)) * gap(REF.track, R, al, stiffer), weight: (-P * (o - i)) / (i + o) };
}
/** 焊死要多少，离合片在这一刻扛得住多少，锁不锁得住 */
export function standing({ n, R }: Case, hold: Hold) {
  const { P, Pd } = state({ n, R }, WELDED), can = hold(P);
  return { P, want: Pd, can, locked: can >= Math.abs(Pd) };
}
/** 焊死的后轴此刻的样子，连同 [diff/apart] 的两项 */
export function weldedAt(c: Case) { const s = state(c, WELDED); return { ...s, ...halves(s, c.R) }; }
