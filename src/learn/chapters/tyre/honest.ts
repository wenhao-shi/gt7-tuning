import { G } from "../../../engine/index.ts";
import { at } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF, TYRE, WHEELBASE as L } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import arb from "../arb/index.ts";
import { both } from "./bristle.ts";
import { airDrag, dragArea, slipFor } from "./model.ts";

/*
 * 不省略任何角度，再算一遍匀速过弯，用来看正文的近似差多少。
 * 车头朝里歪着走，前轮又打着方向，每个力都按自己真正的方向分到车的前后和左右；后轮在圆里面也用刷毛一根根算，不用捷径。
 */
const lr = L * REF.frontWeight, lf = L - lr;

/** 横向 n 个 g，后轮斜 alr：两根轴各要出多少力，各还剩多少 */
export function planar(n: number, alr: number, radius: number) {
  const where = at({}, REF, radius), m = grow([arb.model], where), ma = REF.mass * n * G, air = airDrag(dragArea(where), n * G * radius);
  // 车头比重心走的方向朝里多歪 th。后轴走的方向要和 alr 对得上
  let th = alr - lr / radius; for (let i = 0; i < 20; i++) th = Math.asin(Math.tan(alr) * Math.cos(th) - lr / radius);
  const all = m.moved(n), Df = m.share(n) * all, most = (W: number, D: number) => [grip(TYRE, W / 2 - D), grip(TYRE, W / 2 + D)] as const;
  const f = most(m.weight("f", n), Df), r = most(m.weight("r", n), all - Df), across = ma * Math.cos(th) - air * Math.sin(th);
  // 前轮打的方向 st 由前轴走的方向加上前轮的侧偏角定出，侧偏角又由它要出的力定出
  let st = 0, Ff = 0; for (let i = 0; i < 60; i++) { Ff = (across * lr) / L / Math.cos(st); st = Math.atan((lf / radius - Math.sin(th)) / Math.cos(th)) + slipFor(Ff / (f[0] + f[1])); }
  const P = ma * Math.sin(th) + Ff * Math.sin(st) + air * Math.cos(th), fits = P / 2 < r[0];
  return { th, st, Ff, across, air, useF: Ff / (f[0] + f[1]), spare: fits ? r.reduce((s, g) => s + g * both(alr, P / 2 / g).y, 0) - (across * lf) / L : -1, P };
}
const DEG = Math.PI / 180;
/** 在这个 n，后轮最少要斜多少度才撑得住。撑不住返回 undefined */
function lean(n: number, radius: number) { for (let d = 3; d <= 9; d += 0.05) if (planar(n, d * DEG, radius).spare >= 0) return d; return undefined; }
/** 两根轴各在几个 g 用满，后轴用满时斜多少度 */
export function honest(radius: number) {
  const find = (ok: (n: number) => boolean) => { let lo = 1, hi = 1.6; for (let i = 0; i < 16; i++) { const n = (lo + hi) / 2; if (ok(n)) lo = n; else hi = n; } return lo; };
  const r = find((n) => lean(n, radius) !== undefined), f = find((n) => planar(n, (lean(n, radius) ?? 7) * DEG, radius).useF < 1), angle = lean(r, radius)!;
  return { f, r, angle, P: planar(r, angle * DEG, radius).P };
}
