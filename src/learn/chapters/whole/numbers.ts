import { num, once, pct, share } from "../../kit/format.ts";
import { balance, limits, plain } from "../../model/car.ts";
import { at, atLimit } from "../../model/gap.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { axleGrip, grip } from "../../model/tyre.ts";
import { neutralShare } from "./start.ts";

const a = TYRE.mu0 * (1 + TYRE.s), b = (TYRE.mu0 * TYRE.s) / TYRE.N0, Wf = REF.mass * G * REF.frontWeight;
const sum = plain(REF, 0).moved(1), star = once(neutralShare);
/** 平均每个轮子压着 N 牛时的摩擦系数 */
const mu = (N: number) => num(grip(TYRE, N) / N, 2);

/*
 * 正文里引用的每一个算出来的数。正文不手写数字，都从这里取，所以不会和计算对不上；
 * 测试另外把每一个写出来的样子钉死：车或算法一变，就提醒去重读那段文字。
 */
export const numbers = {
  n100: () => num((100 / 3.6) ** 2 / RADIUS / G, 2), v100: () => "100 km/h", radius: () => num(RADIUS, 0, "m"),
  ninety: () => `${(8 * (1 - 0.1 ** (1 / 3))).toFixed(1)}°`, trackOverR: () => share(REF.track / RADIUS), mu0: () => `${TYRE.mu0}`, s: () => `${TYRE.s}`,
  a: () => num(a, 2), bk: () => num(b * 1000, 3), peak: () => num(a / (2 * b), 0, "N"), heavy: () => num(Math.max(...atLimit(at()).load), 0, "N"),
  muLight: () => mu(1000), muHeavy: () => mu(6000),
  Wf: () => num(Wf, 0, "N"), evenF: () => num(axleGrip(TYRE, Wf, 0), 0, "N"), delta5: () => num(Math.sqrt((0.05 * axleGrip(TYRE, Wf, 0)) / (2 * b)), 0, "N"),
  sum1: () => num(sum, 0, "N"), sum1kg: () => num(sum / G, 0, "kg"),
  star: () => num(star(), 2), starLimit: () => num(limits(plain(REF, star())).f, 2), flat: () => pct(balance(limits(plain({ ...REF, cgHeight: 1e-6 }, 0.5)))),
};
