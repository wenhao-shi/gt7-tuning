import type { Axle } from "../../../engine/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, GT3, type Setup } from "../../../library/index.ts";
import type { Term } from "../../chapter.ts";
import { balance, limits, type SimpleCar } from "../../model/car.ts";
import { at, has, type At, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import arb, { barK, STEPS } from "../arb/index.ts";
import { extra, hertz, rollPerG, toWheel, withTyre } from "./rates.ts";

const { axle } = buildCar(DEFAULT_SETUP);
/** 弹簧每走 1，车轮走几。由连杆几何算出，前后几乎一样 */
export const RATIO: Record<Axle, number> = { f: axle.f.motionRatio, r: axle.r.motionRatio };
/** 一条轮胎上下方向有多硬 N/m */
export const TYRE_RATE = GT3.tyre.value.verticalRate;
const full = (setup: Partial<Setup>): Setup => ({ ...DEFAULT_SETUP, ...setup });

/** 压在一根弹簧上的车身 kg：这根轴的一半，减去车轮那一头自己的重量 */
export const cornerMass = (a: Axle, car: SimpleCar = REF) => (car.mass * (a === "f" ? car.frontWeight : 1 - car.frontWeight)) / 2 - GT3.body.value.unsprung;
/** 折算到车轮处的弹簧刚度 N/m */
export const wheelRateOf = (a: Axle, setup: Partial<Setup> = {}) => toWheel(full(setup)[`spring.${a}`] * 1000, RATIO[a]);
/** 自然频率 Hz，不含轮胎，和实验室显示的一样 */
export const hertzOf = (a: Axle, setup: Partial<Setup> = {}, car: SimpleCar = REF) => hertz(wheelRateOf(a, setup), cornerMass(a, car));
/** 刹车 1 g，前轴一侧多压多少 N；它让前弹簧压下去的，是竖直 1 g 的几倍 */
export const brakeLoad = (car: SimpleCar = REF) => (car.mass * G * car.cgHeight) / (2 * WHEELBASE);
export const brakeOf = (car: SimpleCar = REF) => brakeLoad(car) / (cornerMass("f", car) * G);
/** 一条轮胎当弹簧用，在一根轴上相当于多大的侧倾刚度 N·m/rad */
export const tyreRoll = (track = REF.track) => (TYRE_RATE * track ** 2) / 2;
/** 硬到几乎不动，和 gap.ts 里关掉“重心跟着歪出去”的办法一样 */
const RIGID = 1e4;
/** 一根轴的侧倾刚度，只算打开的几件事：轮胎不会被压扁，就只剩弹簧和杆；重心不歪出去，就是三样一起硬到几乎不动，互相的比例不变 */
export function stiffnessOn(a: Axle, setup: Partial<Setup> = {}, track = REF.track, on?: readonly CauseId[]) {
  const { both, real } = rollStiffness(a, setup, track), k = has(on, "lean") ? 1 : RIGID;
  return { K: k * both, Kx: k * (has(on, "squash") ? real : both), wheel: k * wheelRateOf(a, setup), tyre: has(on, "squash") ? k * tyreRoll(track) : Infinity };
}
/** 一根轴的侧倾刚度 N·m/rad，分成弹簧和防倾杆；both 是两样加起来，real 是再串上轮胎 */
export function rollStiffness(a: Axle, setup: Partial<Setup> = {}, track = REF.track) {
  const spring = (wheelRateOf(a, setup) * track ** 2) / 2, bar = barK(a, full(setup)[`arb.${a}`]), both = spring + bar;
  return { spring, bar, both, real: withTyre(both, tyreRoll(track)) };
}
/** 两根轴加起来的侧倾刚度（含轮胎），和车身的重量乘重心高 */
const whole = (setup: Partial<Setup>, car: SimpleCar) => ({ K: rollStiffness("f", setup, car.track).real + rollStiffness("r", setup, car.track).real, lift: car.mass * G * car.cgHeight });
/** 横向加速度是 n 个 g 时车身歪多少 rad。侧向力当作在地面的高度传给车身 */
export const rollAngle = (n: number, setup: Partial<Setup> = {}, car: SimpleCar = REF) => { const { K, lift } = whole(setup, car); return n * rollPerG(lift, K); };
/** 重心跟着歪出去以后，要搬的载荷是原来的几倍 */
export const extraOf = (setup: Partial<Setup> = {}, car: SimpleCar = REF) => { const { K, lift } = whole(setup, car); return extra(lift, K); };
/** 前轴分走几成 */
export const shareOf = (setup: Partial<Setup> = {}, track = REF.track) => { const f = rollStiffness("f", setup, track).real, r = rollStiffness("r", setup, track).real; return f / (f + r); };

/** 这一章讲细了哪两项：前轴分走几成（串上轮胎）、一共搬多少（重心跟着歪出去） */
export const term: Term = {
  covers: ["squash", "lean"], within: 0.001,
  replace: (before, { setup, car }, on) => {
    const f = stiffnessOn("f", setup, car.track, on).Kx, r = stiffnessOn("r", setup, car.track, on).Kx, more = extra(car.mass * G * car.cgHeight, f + r);
    return { share: () => f / (f + r), moved: (n) => before.moved(n) * more };
  },
};
/** 读到这一页为止的小模型 */
export function simple(setup: Partial<Setup> = {}, car: SimpleCar = REF, lean = true) {
  const where: At = at(setup, car), ends = limits(grow([arb.model!, term], where, lean ? undefined : ["squash"]));
  return { ...ends, balance: balance(ends), limit: Math.min(ends.f, ends.r) };
}

/** 四个滑块：两根弹簧 N/mm，两根防倾杆的档位 */
export interface Pick { f: number; r: number; barF: number; barR: number }
export const STOCK: Pick = { f: DEFAULT_SETUP["spring.f"], r: DEFAULT_SETUP["spring.r"], barF: DEFAULT_SETUP["arb.f"], barR: DEFAULT_SETUP["arb.r"] };
export const toSetup = (p: Pick): Partial<Setup> => ({ "spring.f": p.f, "spring.r": p.r, "arb.f": p.barF, "arb.r": p.barR });
/** 弹簧的滑块能走多远 N/mm，和实验室一样 */
export const REACH = { f: [160, 380], r: [160, 280], step: 10 } as const;
/** 第一个实验要把前轴降到几赫兹；最接近的一档弹簧 */
export const GOAL = 3;
export const goalRate = () => toWheel(1, 1 / RATIO.f) * cornerMass("f") * (2 * Math.PI * GOAL) ** 2 / 1000;
export const SOFT = Math.round(goalRate() / REACH.step) * REACH.step;
/** 第二个实验的结果：前弹簧软了，前杆拧到最硬来补 */
export const FIXED: Pick = { ...STOCK, f: SOFT, barF: STEPS.f };
