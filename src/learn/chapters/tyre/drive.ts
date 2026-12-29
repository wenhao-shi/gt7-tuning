import { G } from "../../../engine/index.ts";
import { at } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { TYRE } from "../../model/reference.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import arb from "../arb/index.ts";
import { airDrag, dragArea, sideLeft, slipFor } from "./model.ts";

/*
 * 第一步，匀速过弯：轮子斜着只算它拖慢车的那一份，每个力都还当作正对着弯心。
 * 力也跟着歪以后的样子在 tilt.ts。
 */
/** 参考车，防倾杆已经算好；中速弯 */
const here = at(), base = grow([arb.model], here), area = dragArea(here);

/** 横向 n 个 g：每个轮子最多能出多少，两根轴要出多少，后轮要推多少 */
function asked(n: number) {
  const all = base.moved(n), Wf = base.weight("f", n), Wr = base.weight("r", n), Df = Math.min(base.share(n) * all, Wf / 2), Dr = Math.min(all - Df, Wr / 2);
  const most = { fi: grip(TYRE, Wf / 2 - Df), fo: grip(TYRE, Wf / 2 + Df), ri: grip(TYRE, Wr / 2 - Dr), ro: grip(TYRE, Wr / 2 + Dr) };
  const Ff = base.demand("f", n), Fr = base.demand("r", n), useF = Ff / (most.fi + most.fo), alf = slipFor(useF);
  const air = airDrag(area, n * G * here.radius), front = Ff * Math.sin(alf);
  /** 后轮斜 al 时，一共要推多少 [tyre/push] */
  const push = (al: number) => air + front + Fr * Math.sin(al);
  return { most, Ff, Fr, useF, alf, air, front, push };
}

/** 四个轮子此刻各出多少力。useR 按后轮斜到底（8°）算 */
export function wheels(n: number) {
  const { push, ...now } = asked(n), { most, Fr } = now, room = (P: number) => sideLeft(most.ri, P / 2) + sideLeft(most.ro, P / 2);
  // 斜得越多，拖拽越大，要推得越多，剩下的越少，又得再斜一点。从 0 开始反复代入，直到不再变
  let al = 0;
  for (let i = 0; i < 400; i++) { const next = slipFor(Fr / room(push(al))), done = Math.abs(next - al) < 1e-9; al = next; if (done) break; }
  const P = push(al);
  return { n, ...now, useR: Fr / room(push(TYRE.full)), alr: al, rear: Fr * Math.sin(al), P, use: slipUse(TYRE, al) };
}
/** 前轴在横向几个 g 用满 */
export function frontEdge() {
  let lo = 0, hi = 2;
  for (let i = 0; i < 40; i++) { const n = (lo + hi) / 2; if (wheels(n).useF < 1) lo = n; else hi = n; }
  return lo;
}
