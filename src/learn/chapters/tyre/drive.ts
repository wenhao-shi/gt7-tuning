import { G } from "../../../engine/index.ts";
import { at } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import arb from "../arb/index.ts";
import { airDrag, dragArea, sideLeft, slipFor } from "./model.ts";
import { reach } from "./reach.ts";

/** 参考车，防倾杆已经算好；中速弯 */
const here = at(), base = grow([arb.model], here), area = dragArea(here);

/** 横向 n 个 g、同时向前加速 a 个 g：每个轮子最多能出多少，两根轴要出多少，后轮要推多少。a = 0 就是匀速 */
function asked(n: number, a: number) {
  // [tyre/shift] 加速时，后轴多压 lift，前轴少压 lift
  const lift = (REF.mass * a * G * REF.cgHeight) / WHEELBASE, all = base.moved(n);
  const Wf = base.weight("f", n) - lift, Wr = base.weight("r", n) + lift, Df = Math.min(base.share(n) * all, Wf / 2), Dr = Math.min(all - Df, Wr / 2);
  const most = { fi: grip(TYRE, Wf / 2 - Df), fo: grip(TYRE, Wf / 2 + Df), ri: grip(TYRE, Wr / 2 - Dr), ro: grip(TYRE, Wr / 2 + Dr) };
  const Ff = base.demand("f", n), Fr = base.demand("r", n), useF = Ff / (most.fi + most.fo), alf = slipFor(useF);
  const air = airDrag(area, n * G * here.radius), front = Ff * Math.sin(alf), speedUp = REF.mass * a * G;
  /** 后轮斜 al 时，一共要推多少 */
  const push = (al: number) => air + front + Fr * Math.sin(al) + speedUp;
  return { most, Ff, Fr, useF, alf, air, front, speedUp, push };
}

/** 四个轮子此刻各出多少力。useR 按后轮斜到底（8°）算，和实验室一样 */
export function wheels(n: number, a = 0) {
  const { push, ...now } = asked(n, a), { most, Fr } = now, room = (P: number) => sideLeft(most.ri, P / 2) + sideLeft(most.ro, P / 2);
  // 斜得越多，拖拽越大，要推得越多，剩下的越少，又得再斜一点。从 0 开始反复代入，直到不再变
  let al = 0;
  for (let i = 0; i < 400; i++) { const next = slipFor(Fr / room(push(al))), done = Math.abs(next - al) < 1e-9; al = next; if (done) break; }
  const P = push(al);
  return { n, a, ...now, useR: Fr / room(push(TYRE.full)), alr: al, rear: Fr * Math.sin(al), P, use: slipUse(TYRE, al) };
}

/** 要出的是能出的几成。后轴能出的，按它斜到最合适的角度算 */
export function need(n: number, a = 0) {
  const { most, Ff, Fr, push } = asked(n, a);
  return reach({ side: { f: Ff, r: Fr }, front: most.fi + most.fo, circles: [most.ri, most.ro], push });
}

/** 加速 a 个 g 时，两根轴各在横向几个 g 用满 */
export function ends(a: number) {
  const find = (axle: "front" | "rear") => { let lo = 0, hi = 2; for (let i = 0; i < 30; i++) { const n = (lo + hi) / 2; if (need(n, a)[axle] < 1) lo = n; else hi = n; } return lo; };
  return { f: find("front"), r: find("rear") };
}
/** 横向是 n 个 g 时，加速到几个 g，这根轴用满。后轴的就是它最多还能给多少加速 */
export function spare(n: number, axle: "front" | "rear" = "rear") {
  let lo = 0, hi = 1.5;
  for (let i = 0; i < 30; i++) { const a = (lo + hi) / 2; if (need(n, a)[axle] < 1) lo = a; else hi = a; }
  return lo;
}
/** 和实验室一样，后轮一律斜到底时，前轴、后轴各在横向几个 g 用满 */
export function edge(a: number, axle: "f" | "r") {
  let lo = 0, hi = 2;
  for (let i = 0; i < 30; i++) { const n = (lo + hi) / 2, w = wheels(n, a); if ((axle === "f" ? w.useF : w.useR) < 1) lo = n; else hi = n; }
  return lo;
}
/** 油门全松、只靠拖拽慢下来时，向前的加速度（负的）。发动机的拖拽没有算 */
export function coasting(n: number) {
  let a = 0;
  for (let i = 0; i < 40; i++) { const w = wheels(n, a); a = -(w.P - w.speedUp) / (REF.mass * G); }
  return a;
}
/** 油门全松时，两根轴各在几个 g 用满 */
export function coastEdge(axle: "f" | "r") {
  let lo = 0.8, hi = 1.8;
  for (let i = 0; i < 25; i++) { const n = (lo + hi) / 2, w = wheels(n, coasting(n)); if ((axle === "f" ? w.useF : w.useR) < 1) lo = n; else hi = n; }
  return lo;
}
