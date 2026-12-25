import { causes, drive, G, sampleAt, tyresOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { once } from "../../kit/format.ts";
import { airDrag, dragArea, sideLeft, wider } from "./model.ts";
import { at, carOf } from "../../model/gap.ts";
import { RADIUS, REF } from "../../model/reference.ts";

/* 实验室里出弯那一格：完整计算，八件事全开，外加加速和车头停转 */
const car = once(() => carOf(at())), corner = CORNERS.find((c) => c.id === "medium")!;
/** 换几个滑块以后，三个弯出弯的平衡 */
export const exits = (setup: Partial<Setup> = {}) => solve({ ...DEFAULT_SETUP, ...setup }).table.map((r) => r.cells.exit.balance);
/** 中速弯的入弯、弯中、出弯，平衡各是多少 */
export const medium = (setup: Partial<Setup> = {}) => { const { entry, mid, exit } = solve({ ...DEFAULT_SETUP, ...setup }).table[1]!.cells; return { entry: entry.balance, mid: mid.balance, exit: exit.balance }; };
/** 中速弯出弯，每次只关掉一件事，平衡差多少 */
export const why = once(() => causes(car(), corner, "exit"));
type Moment = Parameters<ReturnType<typeof tyresOf>>[0];
/** 后轴用到多满，算作“用满” */
const FULL = 0.999;
/** 从 v2 开始加快，直到后轴用满。这一刻两个后轮各推多少 N、朝前最多各能推多少，侧面一共因此少出多少 N：每个轮子按自己的圆扣，再加起来 */
export function rearFull(at: (v2: number) => Moment, from: number, on = car()) {
  const tyres = tyresOf(on); let lo = from / 9, hi = from * 9;
  for (let i = 0; i < 50; i++) { const v2 = (lo + hi) / 2; if (tyres(at(v2)).slide("r") < FULL) lo = v2; else hi = v2; }
  return { v2: lo, ...rearNow(at(lo), on) };
}
export function rearNow(m: Moment, on = car()) {
  const t = tyresOf(on)(m), { fx, drag } = t.now, lost = (i: 2 | 3) => t.gripY[i] - sideLeft(t.gripY[i], fx[i] * wider(t.gripY[i], t.gripX[i]));
  return { push: { in: fx[2], out: fx[3] }, most: { in: t.gripX[2], out: t.gripX[3] }, total: fx[2] + fx[3], drag, lost: lost(2) + lost(3) };
}
/** 中速弯出弯那一刻：弯多急、方向回得多快、加速多少都不变，只让车速变 */
export const exitMoment = once(() => {
  const f = sampleAt(drive(car(), corner), solve(DEFAULT_SETUP).table[1]!.cells.exit.at), was = f.speed ** 2, curvature = f.ay / was;
  return { from: was, ax: f.ax, at: (v2: number): Moment => ({ curvature, curvatureRate: (f.yawAccel - f.ax * curvature) / was, v2, ax: f.ax }) };
});
/** 同样的加速度，加快到后轴用满：后轮要推的三份 */
export const atExit = once(() => {
  const { from, ax, at: moment } = exitMoment(), full = rearFull(moment, from), air = airDrag(dragArea(at()), full.v2);
  return { ...full, speedUp: REF.mass * ax, air, scrub: full.drag - air };
});
/** 同一套计算，匀速过中速弯，后轴用满 */
export const atSteady = once(() => rearFull((v2) => ({ curvature: 1 / RADIUS, curvatureRate: 0, v2, ax: 0 }), G * RADIUS));
