import { GT3 } from "../../../library/index.ts";
import { wireOf } from "../../../parts/index.ts";
import type { P3, View } from "../../three/camera.ts";
import type { Stroke } from "../../three/strokes.ts";
import { cornerMass, RATIO, STOCK } from "./model.ts";

/*
 * 图“弹簧是盘起来的扭杆”：从前弹簧上取一圈，再把它拉直。只有数，三维画面和线条图都从这里取。
 * 钢丝的中线每走一步，转多少由两个数决定：弯多少（曲率）、拧多少（挠率）。把它们一步步加起来，形状就出来了。
 * 所以“拧一下钢丝，盘着的那一圈就缩短”是算出来的，不是画上去的。
 */
export type Act = "spring" | "ring" | "bar";
export const ACTS: { id: Act; name: string; label: string }[] = [
  { id: "spring", name: "整根弹簧", label: "弹簧套在减振器外面，上下两头被压着" },
  { id: "ring", name: "取一圈", label: "取出一圈钢丝，从两头各伸一条胳膊到中线，力沿着中线压" },
  { id: "bar", name: "拉直", label: "把这一圈拉直，变成一根两头带胳膊的扭杆，两条胳膊往相反的方向转" },
];

export const SPEC = GT3.spring.value, RATE = STOCK.f * 1000, WIRE = wireOf(SPEC, RATE), RADIUS = (SPEC.id + WIRE) / 2;
/** 整根弹簧画多长 m，被压短多少 */
export const TALL = 0.32, PRESS = 0.035;
/** 车停着时，前弹簧受的力 N；一圈钢丝因此拧过去多少 rad */
export const FORCE = cornerMass("f") * 9.81 * RATIO.f;
const TURN = 2 * Math.PI * RADIUS;
export const twistPerTurn = (F = FORCE) => (F * RADIUS * TURN) / (79.3e9 * (Math.PI / 32) * WIRE ** 4);
/** 画面里把拧的角度放大几倍 */
export const TIMES = 10;

/** 一圈画出来的这一段钢丝有多长：留一点缺口，看得出两头 */
export const LENGTH = 0.88 * TURN;
const RISE = (TALL - 2 * WIRE) / SPEC.active / (2 * Math.PI), BEND = RADIUS / (RADIUS ** 2 + RISE ** 2), SPIRAL = RISE / (RADIUS ** 2 + RISE ** 2);

/** curl 盘起来几成，load 压了几份（一份就是画面里的 TIMES 倍）。拉直以后没有别的参照，拧一点点看不出来，所以再放大到三倍 */
export interface Motion { curl: number; load: number }
export const GOAL: Record<Act, Motion> = { spring: { curl: 1, load: 0 }, ring: { curl: 1, load: 1 }, bar: { curl: 0, load: 3 } };
export interface Wire { at: P3[]; /** 朝着中线的方向 */ inward: P3[]; /** 和上面垂直的方向 */ side: P3[]; /** 两条胳膊的尖端 */ tips: [P3, P3] }

const add = (a: P3, b: P3, k: number): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** 绕 axis（长度就是角度）转过去 */
function spin(v: P3, axis: P3): P3 {
  const a = Math.hypot(...axis); if (a < 1e-12) return v;
  const u: P3 = [axis[0] / a, axis[1] / a, axis[2] / a], c = Math.cos(a), dot = v[0] * u[0] + v[1] * u[1] + v[2] * u[2];
  return add(add([v[0] * c, v[1] * c, v[2] * c], cross(u, v), Math.sin(a)), u, dot * (1 - c));
}
/** 从中点向两头，一小步一小步走出整段钢丝。n 是一半分成几步 */
export function wire({ curl, load }: Motion, n = 48, times = TIMES): Wire {
  const bend = BEND * curl, twist = SPIRAL * curl - (load * times * twistPerTurn()) / TURN, h = LENGTH / 2 / n;
  // 盘着的时候，让中线竖直
  const tilt = curl * Math.atan2(twist, BEND), go = (dir: 1 | -1) => {
    let p: P3 = [0, 0, 0], t: P3 = spin([1, 0, 0], [0, 0, -tilt]), i: P3 = [0, 0, 1];
    const out = [{ p, i, b: cross(t, i) }];
    for (let k = 0; k < n; k++) {
      const b = cross(t, i), axis: P3 = add([t[0] * twist, t[1] * twist, t[2] * twist], b, bend), step = add([0, 0, 0], axis, dir * h), half = add([0, 0, 0], axis, (dir * h) / 2);
      p = add(p, spin(t, half), dir * h); t = spin(t, step); i = spin(i, step); out.push({ p, i, b: cross(t, i) });
    }
    return out;
  };
  const all = [...go(-1).slice(1).reverse(), ...go(1)].map((x) => ({ ...x, p: add(x.p, [0, 0, 1], -RADIUS * curl) })), tip = (x: (typeof all)[number]) => add(x.p, x.i, RADIUS);
  return { at: all.map((x) => x.p), inward: all.map((x) => x.i), side: all.map((x) => x.b), tips: [tip(all[0]!), tip(all.at(-1)!)] };
}

const VIEW: Record<Act, View> = {
  spring: { from: [0.35, 0.3, 1], at: [0, -0.01, 0], half: [0.29, 0.29] },
  ring: { from: [0.35, 0.62, 1], at: [0, 0, 0], half: [0.1, 0.098] },
  bar: { from: [0.3, 0.6, 1], at: [0, 0, 0.02], half: [0.16, 0.1] },
};
export const viewOf = (act: Act) => VIEW[act];
const between = (t: number) => { const i = Math.min(ACTS.length - 1, Math.max(0, Math.floor(t))); return [ACTS[i]!.id, ACTS[Math.min(i + 1, ACTS.length - 1)]!.id, Math.min(1, Math.max(0, t - i))] as const; }, mix = (a: number, b: number, u: number) => a + (b - a) * u;
/** 读到第 t 屏时：钢丝盘起来几成、压了几份，镜头在哪里。过了半路，整根弹簧换成取出来的那一圈 */
export function motionAt(t: number): Motion { const [a, b, u] = between(t), x = GOAL[a], y = GOAL[b]; return { curl: mix(x.curl, y.curl, u), load: mix(x.load, y.load, u) }; }
export function viewAt(t: number): View { const [a, b, u] = between(t), x = VIEW[a], y = VIEW[b], all = (p: number[], q: number[]) => p.map((v, i) => mix(v, q[i]!, u)); return { from: all(x.from, y.from) as P3, at: all(x.at, y.at) as P3, half: all(x.half, y.half) as [number, number] }; }
export const WHOLE_UNTIL = 0.5;
/** 整根弹簧往下放这么多，正中间的那一圈就在取出来的那一圈的位置 */
export const LOW = -TALL / 2;
/** 钢丝表面画线的地方：截面上从朝中线的方向转过去多少。取正对镜头的一条 */
export const FACE = -Math.PI / 6;
/** 拉直以后，没拧时的那条线，分成一段一段的虚线。中间不动，两头和拧了的线岔开 */
export const DASHES: [P3, P3][] = Array.from({ length: 13 }, (_, i) => { const r = (WIRE / 2) * 1.05, x = ((i - 6) * LENGTH) / 13, y = -Math.sin(FACE) * r, z = Math.cos(FACE) * r, half = LENGTH / 13 / 3.4; return [[x - half, y, z], [x + half, y, z]]; });
/** 力的箭头画多长 m */
export const ARROW = 0.05;

/** 同一样东西的线条版 */
export function strokes(act: Act): Stroke[] {
  if (act === "spring") {
    const N = SPEC.turns * 20, at = Array.from({ length: N + 1 }, (_, i): P3 => { const a = (i / 20) * 2 * Math.PI; return [RADIUS * Math.cos(a), LOW + (TALL * i) / N, RADIUS * Math.sin(a)]; });
    return [{ at: [[0, LOW - 0.02, 0], [0, LOW + TALL + 0.03, 0]], size: 0.03 }, { at, as: "part", size: WIRE * 0.7 }];
  }
  const { at, inward, side, tips } = wire(GOAL[act]), ends = [at[0]!, at.at(-1)!];
  return [
    { at, as: "part", size: WIRE },
    ...(act === "bar" ? [...DASHES.map((d): Stroke => ({ at: d, as: "was", size: 0.002 })), { at: at.map((p, k) => add(add(p, inward[k]!, (Math.cos(FACE) * WIRE) / 2), side[k]!, (Math.sin(FACE) * WIRE) / 2)), size: 0.002 }] : []),
    ...tips.map((tip, k): Stroke => ({ at: [ends[k]!, tip], size: 0.004 })),
    ...tips.map((tip, k): Stroke => ({ at: [[tip[0], tip[1] + (k ? -ARROW : ARROW), tip[2]], tip], as: "force", size: 0.004 })),
  ];
}
