import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { RADIUS, REF } from "../../model/reference.ts";
import { hookAt, K, legTime, OMEGA, powerAt, peakRpm, REDLINE, WHEEL } from "../power/index.ts";

/** 六个挡的齿比，默认的“最高速度”km/h，后轮半径 m */
export const RATIOS = ([1, 2, 3, 4, 5, 6] as const).map((n) => DEFAULT_SETUP[`gear.${n}`]), TOP = DEFAULT_SETUP["gear.top"], RW = GT3.gearbox.value.wheelRadius;

/** 每个转速有最大功率的几成。先列成表，后面要查几十万次 */
const TABLE = (() => { const most = powerAt(peakRpm()); return Float64Array.from({ length: REDLINE + 2 }, (_, n) => (n > REDLINE ? 0 : powerAt(n) / most)); })();
export const shareAt = (rpm: number) => { const n = Math.floor(rpm); return rpm > REDLINE ? 0 : TABLE[n]! + (TABLE[n + 1]! - TABLE[n]!) * (rpm - n); };

/** 一只箱子就是一串数：每个挡转到最高转速时，车速是多少 km/h */
export type Box = readonly number[];
export const boxOf = (top: number, ratios: readonly number[] = RATIOS): Box => ratios.map((i) => (top * GT3.gearbox.value.topRatio) / i);
export const STOCK_BOX = boxOf(TOP);
/** 车速 v（km/h）时，到顶车速是 tip 的那个挡让发动机转多快 [gearbox/lock] */
export const rpmIn = (tip: number, v: number) => (v / tip) * REDLINE;

/** 车手挑此刻功率最大的挡。返回第几个（从 0 数）和功率有几成 */
export function pick(box: Box, v: number) {
  let gear = 0, share = 0;
  box.forEach((tip, k) => { const s = shareAt(rpmIn(tip, v)); if (s > 0 && s >= share) { gear = k; share = s; } });
  return { gear, share, rpm: rpmIn(box[gear]!, v) };
}

/** 从这一挡换到高一挡，转速除以 step。换以前转多快，前后的功率正好一样 [gearbox/cross] */
export function evenRpm(step: number) {
  let lo = peakRpm(), hi = peakRpm() * step;
  for (let i = 0; i < 40; i++) { const n = (lo + hi) / 2; if (trueShare(n) > shareAt(n / step)) lo = n; else hi = n; }
  return Math.min(lo, REDLINE);
}
/** 红线以上也接着算，只用来找交点 */
const trueShare = (rpm: number) => powerAt(rpm) / powerAt(peakRpm());

/** 真车要多付的两笔：每次换挡断开几秒，发动机转起来的惯量 kg·m²。实验室里都是零 */
export interface Real { /** s */ pause: number; /** kg·m² */ inertia: number }
export const FREE: Real = { pause: 0, inertia: 0 }, REAL: Real = { pause: 0.05, inertia: 0.15 };
const HOOK = hookAt(0, 0);

/** 挂着到顶车速是 tip 的挡，车速 v（km/h）时能加速多快 m/s²。发动机也要跟着转起来，好像车重了一点 */
export function pull(tip: number, v: number, { inertia } = FREE) {
  const share = shareAt(rpmIn(tip, v)), ms = v / 3.6, heavy = REF.mass + inertia * ((REDLINE * OMEGA) / (tip / 3.6)) ** 2;
  return share ? (Math.min((share * WHEEL) / ms, HOOK * (heavy / REF.mass)) - K * ms ** 2) / heavy : 0;
}

/** 从 from 加到 to（km/h）要几秒，总用最有力的挡，或者每个挡都拉到 shift 转才换 */
export function sprint(box: Box, from: number, to: number, real = FREE, shift?: number) {
  const steps = 600, dv = (to - from) / steps;
  let t = 0, last = -1;
  for (let i = 0; i < steps; i++) {
    const v = from + (i + 0.5) * dv, k = shift ? box.findIndex((tip) => rpmIn(tip, v) <= shift) : pick(box, v).gear, gear = k < 0 ? box.length - 1 : k, a = pull(box[gear]!, v, real);
    if (a <= 0) return Infinity;
    if (last >= 0 && gear > last) t += real.pause * (1 + (K * (v / 3.6) ** 2) / REF.mass / a); // 断开的时候空气还在拖，补回来也要时间
    last = gear; t += dv / 3.6 / a;
  }
  return t;
}

/** 从中速弯出来，方向回正，这时的车速 km/h */
export const EXIT = (((Math.PI / 2) * RADIUS) / legTime({ power: WHEEL, kg: 0 }, { radius: RADIUS, straight: 100 }).corner) * 3.6;
/** 从弯里出来，踩到底跑 length 米：花几秒，末端多快，挂几挡，转多少转 */
export function run(box: Box, length: number, real = FREE, from = EXIT) {
  const steps = 250, ds = length / steps, end = box.at(-1)!;
  let v = from / 3.6, t = 0, last = -1;
  for (let i = 0; i < steps; i++) {
    const { gear } = pick(box, v * 3.6), a = Math.max(pull(box[gear]!, v * 3.6, real), 0);
    if (last >= 0 && gear > last) { t += real.pause; v -= ((K * v ** 2) / REF.mass) * real.pause; }
    last = gear;
    const next = Math.min(Math.sqrt(v ** 2 + 2 * a * ds), (end * 0.99999) / 3.6); // 到了红线就不能再快
    t += (2 * ds) / (v + next); v = next;
  }
  const { gear, rpm } = pick(box, v * 3.6);
  return { t, end: v * 3.6, gear: gear + 1, rpm };
}

/** “最高速度”滑块的每一格 */
export const TOPS = Array.from({ length: 25 }, (_, i) => 220 + i * 5);
/** 可以忍受亏多少秒 */
export const LEAST = 0.02;
const sweeps = new Map<string, number[]>();
/** 这么长的直道，每一格比最好的那一格慢几秒 */
export function lostBy(length: number, real = FREE) {
  const key = `${length} ${real.pause} ${real.inertia}`;
  let r = sweeps.get(key);
  if (!r) { const t = TOPS.map((top) => run(boxOf(top), length, real).t), best = Math.min(...t); sweeps.set(key, (r = t.map((x) => x - best))); }
  return r;
}
/** 亏得不超过 LEAST 的几格里，最低的一格 */
export const lowest = (length: number, real = FREE) => TOPS[lostBy(length, real).findIndex((x) => x <= LEAST)]!;

/** 收尾那一章用的规则：直道末端 kmh，“最高速度”就定在它的 1.1 倍 */
export const MARGIN = 1.1;
export const topFor = (kmh: number) => kmh * MARGIN;
/** 直道末端看一眼转速表：贴着红线是短了，没挂上最高挡或者还没过功率最高点是长了 */
export const readEnd = ({ gear, rpm }: { gear: number; rpm: number }) => (gear === RATIOS.length && rpm > REDLINE * 0.98 ? "short" : gear < RATIOS.length || rpm < peakRpm() ? "long" : "right");

/** 第一挡和最后一挡不动，中间怎么分。even 是 0：每步的倍数一样；是 1：每步的车速差一样 [gearbox/spacing] */
export function spread(even: number, first = STOCK_BOX[0]!, last = TOP, count = 6): Box {
  return Array.from({ length: count }, (_, i) => { const x = i / (count - 1), same = first * (last / first) ** x; return same + (first + (last - first) * x - same) * even; });
}

/* 轮齿。GAP、WIDE、MODULE 是画面上那只箱子的尺寸，见 parts/gearbox/view.tsx */
/** 两轴相距 m，齿宽 m，模数 m */
export const GAP = 0.072, WIDE = 0.02;
/** 小齿轮最少做几个齿；再少，齿根会被切细 */
export const TEETH = 12;
/** 最好的渗碳合金钢，齿根长期受力的上限 Pa。设计时还要除以安全系数 MARGIN，过载另算 */
export const STEEL = 510e6;
/** 手册要的安全系数：上限至少是应力的这么多倍 */
export const SAFE = 1.2;
/** 齿比是 ratio 的一对：小齿轮半径 m，咬合处的力 N，模数 m，齿根的应力 Pa */
export function tooth(ratio: number, gap = GAP, wide = WIDE) {
  const r = gap / (1 + ratio), force = GT3.engine.value.torque / r, module = (2 * r) / TEETH; // [gearbox/contact]
  return { r, force, module, stress: (3.4 * force) / (wide * module) }; // [gearbox/root]
}
