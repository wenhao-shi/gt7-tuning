import { num, once, pct, radian, share } from "../../kit/format.ts";
import { balance, limits, plain } from "../../model/car.ts";
import { at, atLimit } from "../../model/gap.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { axleGrip, grip, slipUse } from "../../model/tyre.ts";
import { neutralShare } from "./start.ts";

const a = TYRE.mu0 * (1 + TYRE.s), b = (TYRE.mu0 * TYRE.s) / TYRE.N0, Wf = REF.mass * G * REF.frontWeight;
const sum = plain(REF, 0).moved(1), star = once(neutralShare);
/** 平均每个轮子压着 N 牛时的摩擦系数 */
const mu = (N: number) => num(grip(TYRE, N) / N, 2);
/** 用掉几成：式子里用 tan，实验室的轮胎用角度本身（slipUse） */
export const byTan = (alpha: number) => 1 - (1 - Math.min(Math.tan(alpha) / Math.tan(TYRE.full), 1)) ** 3;
/** 8° 以内两种算法最多差出最大力的几成 */
const tanGap = once(() => Math.max(...Array.from({ length: 801 }, (_, i) => Math.abs(slipUse(TYRE, radian(i / 100)) - byTan(radian(i / 100))))));
/** 轴的中点侧偏角是 alpha 时，内侧轮比外侧轮多歪多少：侧着走的速度一样，往前走的速度差 T/R */
export const slipGap = (alpha: number) => { const e = REF.track / RADIUS / 2; return Math.atan(Math.tan(alpha) / (1 - e)) - Math.atan(Math.tan(alpha) / (1 + e)); };

/*
 * 正文里引用的每一个算出来的数。正文不手写数字，都从这里取，所以不会和计算对不上；
 * 测试另外把每一个写出来的样子钉死：车或算法一变，就提醒去重读那段文字。
 */
export const numbers = {
  n100: () => num((100 / 3.6) ** 2 / RADIUS / G, 2), v100: () => "100 km/h", radius: () => num(RADIUS, 0, "m"),
  ninety: () => `${(8 * (1 - 0.1 ** (1 / 3))).toFixed(1)}°`, trackOverR: () => share(REF.track / RADIUS), slipGap: () => `${((slipGap(radian(4)) * 180) / Math.PI).toFixed(2)}°`,
  byAngle: () => num(slipUse(TYRE, radian(1)) * grip(TYRE, 3500), 0, "N"), byTan: () => num(byTan(radian(1)) * grip(TYRE, 3500), 0, "N"), tanGap: () => `${(tanGap() * 100).toFixed(1)}%`,
  muDrop: () => share(1 - grip(TYRE, 6000) / 6000 / (grip(TYRE, 1000) / 1000)),
  mu0: () => `${TYRE.mu0}`, s: () => `${TYRE.s}`,
  a: () => num(a, 2), bk: () => num(b * 1000, 3), peak: () => num(a / (2 * b), 0, "N"), heavy: () => num(Math.max(...atLimit(at()).load), 0, "N"),
  muLight: () => mu(1000), muHeavy: () => mu(6000),
  Wf: () => num(Wf, 0, "N"), evenF: () => num(axleGrip(TYRE, Wf, 0), 0, "N"), delta5: () => num(Math.sqrt((0.05 * axleGrip(TYRE, Wf, 0)) / (2 * b)), 0, "N"),
  sum1: () => num(sum, 0, "N"), sum1kg: () => num(sum / G, 0, "kg"),
  star: () => num(star(), 2), starLimit: () => num(limits(plain(REF, star())).f, 2), flat: () => pct(balance(limits(plain({ ...REF, cgHeight: 1e-6 }, 0.5)))),
};
