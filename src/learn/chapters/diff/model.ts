import { G, type Axle } from "../../../engine/index.ts";
import type { Term } from "../../chapter.ts";
import type { Terms } from "../../model/car.ts";
import { at, carOf, type At } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF } from "../../model/reference.ts";
import { turning } from "../../model/turn.ts";
import arb from "../arb/index.ts";
import tyre, { airDrag, dragArea, turnWith } from "../tyre/index.ts";
import { clutch, STIFFER, welded } from "./axle.ts";

/** 离合片最多能扛住左右差多少 N（在轮子处），P 是发动机一共推多少，往回拖是负的 */
export type Hold = (P: number) => number;
/** [diff/hold] 除以轮子的半径，扭矩就换成轮子处的力。没有人推时，坡道那一份是零，预紧那一份还在 */
export function holdOf(where: At): Hold {
  const { wheelRadius: r, engineBrake, diff } = carOf(where).drive;
  return (P) => diff.preload / r + (P > 0 ? diff.power * P : diff.coast * Math.min(-P, engineBrake / r));
}
/** OPEN：预紧和坡道都没有，才是开放式 */
export const WELDED: Hold = () => Infinity, OPEN: Hold = () => 0;

/** 问的是哪件事。now：此刻真的是什么样。f、r：前轴、后轴撑不撑得住，问哪根轴，就看它斜到最好的角度时 */
type Ask = "now" | Axle;

/** 一根后轴此刻的样子 */
export interface Rear {
  /** 两个后轮一共推多少；内侧比外侧多推多少；焊死的话会多推多少 */
  P: number; Pd: number; weld: number;
  /** 后轴的侧偏角，和两个后轮各自的；两个后轮各自的圆有多大；各自此刻的侧向力 */
  al: number; slip: { in: number; out: number }; most: { in: number; out: number }; side: { in: number; out: number };
  /** 两根轴各要出多少侧向力，是拿得出的几倍。问 now 时，超过 1 才是撑不住 */
  F: Record<Axle, number>; use: Record<Axle, number>;
}
/** 差速器装上以后，后轴的样子。车头和车轮斜着，照 [tyre/tug] 和 [tyre/shift] 解；m 是还没有装差速器的小模型。ahead 是沿着路线还在加速几个 g */
export function rearAxle(m: Terms, where: At, { hold = holdOf(where), stiffer = STIFFER, ahead = 0 }: { hold?: Hold; stiffer?: number; ahead?: number } = {}) {
  const { radius: R, car: { track: T } } = where, area = dragArea(where), { base, ways } = m.turn!, known = new Map<string, Rear>();
  let seen!: { most: Rear["most"]; weld: number };
  const solve = turning(base, where, (n) => airDrag(area, n * G * R), { ...ways, ahead, apart: (P, { side, along, slip }) => { const weld = welded(P, along, slip, T / R, stiffer, ways.full); seen = { most: side, weld }; return clutch(weld, hold(P)); } });
  return (n: number, ask: Ask = "now"): Rear => {
    const key = `${ask}${n}`; let x = known.get(key); if (x) return x;
    const { push: P, apart: Pd, f, r } = solve(n, ask);
    known.set(key, (x = { P, Pd, ...seen, al: r.slip, slip: r.each, side: r.wheels, F: { f: f.need, r: r.need }, use: { f: f.need / f.have, r: r.need / r.have } })); return x;
  };
}

/** 这一章讲细了哪一项：两个后轮不再各推一半。左右推得不一样，两根轴要出的侧向力变了，两个后轮剩下的抓地也变了 */
export const termFor = (stiffer = STIFFER, hold?: Hold): Term => ({
  covers: ["diff"], needs: ["push"], within: 0.001,
  replace: (before, where) => {
    const most = hold ?? holdOf(where), { radius: R, car: { track: T } } = where;
    return turnWith(before, where, { apart: (P, { along, slip }) => clutch(welded(P, along, slip, T / R, stiffer, before.turn?.ways.full), most(P)) });
  },
});
export const term = termFor();
export interface Case { /** 横向几个 g */ n: number; /** 弯的半径 m */ R: number; /** 向前加速几个 g */ a?: number }
/** 半径 R 的弯，横向 n 个 g，向前加速 a 个 g：后轴此刻的样子 */
export function state({ n, R, a = 0 }: Case, hold: Hold, stiffer = STIFFER, ask: Ask = "now") {
  const where = at({}, REF, R); return rearAxle(grow([arb.model, ...tyre.model], where), where, { hold, stiffer, ahead: a })(n, ask);
}
/** 此刻哪根轴撑不住了：要出的比拿得出的多。差不到百分之一牛的，是反复代入剩下的误差 */
export const spent = ({ F, use }: Rear) => ((["f", "r"] as const).find((a) => F[a] - F[a] / use[a] > 0.01));
/** 向前加速 a 个 g 时，一根轴在横向几个 g 用满 */
export function edge(axle: Axle, { R, a = 0 }: Omit<Case, "n">, hold: Hold) {
  const where = at({}, REF, R), rear = rearAxle(grow([arb.model, ...tyre.model], where), where, { hold, ahead: a }); let lo = 0.3, hi = 2;
  for (let i = 0; i < 24; i++) { const n = (lo + hi) / 2; if (rear(n, axle).use[axle] < 1) lo = n; else hi = n; }
  return lo;
}
/** [diff/apart] 的两项：路不一样长的，和压得不一样重的。加起来就是焊死时的 Pd。两个后轮斜得差一点点，也算在第一项里 */
export function halves({ P, weld, side: { in: i, out: o } }: Rear) { const weight = (-P * (o - i)) / (i + o); return { path: weld - weight, weight }; }
/** 焊死要多少，离合片在这一刻扛得住多少，锁不锁得住 */
export function standing({ n, R }: Case, hold: Hold) {
  const { P, Pd } = state({ n, R }, WELDED), can = hold(P);
  return { P, want: Pd, can, locked: can >= Math.abs(Pd) };
}
/** 焊死的后轴此刻的样子，连同 [diff/apart] 的两项 */
export function weldedAt(c: Case) { const s = state(c, WELDED); return { ...s, ...halves(s) }; }
