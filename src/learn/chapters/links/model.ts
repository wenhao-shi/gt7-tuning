import { assess, type Axle } from "../../../engine/index.ts";
import { buildCar, LOWER, solveCorner, UPPER } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, GT3, type Setup } from "../../../library/index.ts";
import type { Term } from "../../chapter.ts";
import { balance, limits, type SimpleCar } from "../../model/car.ts";
import { at, carOf, has, type At, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, REF } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import arb from "../arb/index.ts";
import spring, { stiffnessOn, wheelRateOf } from "../spring/index.ts";
import { centreOf, rollCentre, type Arm, type Centre, type Point } from "./arms.ts";
import { moment, movedPerNewton, rollPerG, shareWithArms, type Axle as Side } from "./split.ts";

const half = GT3.body.value.track / 2, AXLES = ["f", "r"] as const;
/** 两根轴的侧倾中心各多高 m */
export type Heights = Record<Axle, number>;

/* ---------- 摆臂 ---------- */
/** 实验室里那套摆臂的硬点。up 是车身比默认高多少 m：外端几乎不动，车身端跟着车身走 */
export function armsAt(up = 0): { lower: Arm; upper: Arm } {
  const c = solveCorner(0, up), arm = (inner: readonly [number, number], outer: readonly [number, number], angle: number): Arm => {
    const long = Math.hypot(outer[0] - inner[0], outer[1] - inner[1]), pivot = { across: half - inner[0], up: inner[1] + up };
    return { pivot, ball: { across: pivot.across - long * Math.cos(angle), up: pivot.up + long * Math.sin(angle) } };
  };
  return { lower: arm(LOWER.inner, LOWER.out, c.lower), upper: arm(UPPER.inner, UPPER.out, c.upper) };
}
/** 车身比默认高 up 米时的瞬心 */
export const centreAt = (up = 0): Centre => { const { lower, upper } = armsAt(up); return centreOf(lower, upper); };
/** 由硬点算出的侧倾中心高 m。实验室只取它随车高的变化，不取它本身，见 heightsOf */
export const drawnHeight = (up = 0, track = REF.track) => rollCentre(centreAt(up).push, track);
/** 车轮相对车身每抬 1 m，往车内倒多少 rad */
export const tiltAt = (up = 0) => centreAt(up).tilt;
/** 这根轴比默认车高高多少 m */
export const raisedBy = (a: Axle, setup: Partial<Setup> = {}) => ((setup[`ride.${a}`] ?? DEFAULT_SETUP[`ride.${a}`]) - DEFAULT_SETUP[`ride.${a}`]) / 1000;
/** 实验室用的侧倾中心高 m：默认车高时是假设的 50 和 80 mm，随车高的变化由硬点算 */
export function heightsOf(setup: Partial<Setup> = {}): Heights {
  const of = (a: Axle) => GT3.rollCenter.value[a] + drawnHeight(raisedBy(a, setup)) - drawnHeight();
  return { f: of("f"), r: of("r") };
}
export const STOCK: Heights = { f: GT3.rollCenter.value.f, r: GT3.rollCenter.value.r };

/** 车身已经歪了 roll，外侧或内侧车轮此刻的 η。车身端跟着车身转，所以两侧不再一样 */
export function pushRolled(roll: number, side: "out" | "in") {
  const c = solveCorner(side === "out" ? roll : -roll), cos = Math.cos(c.camber), sin = Math.sin(c.camber), foot = c.ball[0] + (half - LOWER.out[0]) * cos + LOWER.out[1] * sin;
  const at = (x: number, y: number) => { const dx = x - LOWER.out[0], dy = y - LOWER.out[1]; return { across: foot - (c.ball[0] + dx * cos - dy * sin), up: c.ball[1] + dx * sin + dy * cos }; };
  const arm = (ball: Point, angle: number): Arm => ({ ball, pivot: { across: ball.across + Math.cos(angle), up: ball.up - Math.sin(angle) } });
  return centreOf(arm(at(...LOWER.out), c.lower), arm(at(...UPPER.out), c.upper)).push;
}

/* ---------- 第一个实验：只挪上摆臂的车身端 ---------- */
const drawn = armsAt();
export const PIVOT = Math.round(drawn.upper.pivot.up * 1000);
export const withPivot = (mm: number) => ({ lower: drawn.lower, upper: { ...drawn.upper, pivot: { ...drawn.upper.pivot, up: mm / 1000 } } });
export const pivotCentre = (mm: number) => { const { lower, upper } = withPivot(mm); return centreOf(lower, upper); };
export const pivotHeight = (mm: number) => rollCentre(pivotCentre(mm).push, REF.track);
/** 后轴要的侧倾中心高 m */
export const GOAL = STOCK.r;
/** 上摆臂的车身端放到多高 mm，侧倾中心正好是 h m。下摆臂是平的，所以瞬心和它一样高 */
export function pivotFor(h: number, track = REF.track) {
  const { lower, upper } = drawn, far = (lower.ball.up * track) / 2 / h, drop = (upper.ball.up - lower.ball.up) / (far - upper.ball.across);
  return (upper.ball.up - drop * (upper.pivot.across - upper.ball.across)) * 1000;
}

/* ---------- 整车 ---------- */
export const weight = (a: Axle, car: SimpleCar = REF) => car.mass * G * (a === "f" ? car.frontWeight : 1 - car.frontWeight);
/** 车轮那一头（车轮、轮毂、刹车）的重心离地多高 m。假设，和引擎用的是同一个数 */
export const HUB = 0.35;
/** 每 1 g，一根轴两个车轮自己的离心力另外搬过去多少 N·m：它们的重心在 HUB，不在侧倾中心 */
export const ownOf = (hc: number) => 2 * GT3.body.value.unsprung * G * (HUB - hc);
export function sidesOf(hc: Heights, setup: Partial<Setup> = {}, car: SimpleCar = REF, on?: readonly CauseId[]): Record<Axle, Side> {
  const of = (a: Axle): Side => { const { K, Kx } = stiffnessOn(a, setup, car.track, on), arms = has(on, "links"); return { K, Kx, W: weight(a, car), hc: arms ? hc[a] : 0, own: arms ? ownOf(hc[a]) : 0 }; };
  return { f: of("f"), r: of("r") };
}
/** 每 1 g：车身歪多少 rad，前轴分走几成，每根轴搬多少 N，其中摆臂直接传走 arms，车轮自己搬走 own。每根轴的侧向力按它压着的重量算：匀速过弯、左右后轮推得一样时正好是这样 */
export function splitOf(hc: Heights = STOCK, setup: Partial<Setup> = {}, car: SimpleCar = REF, on?: readonly CauseId[]) {
  const { f, r } = sidesOf(hc, setup, car, on), roll = rollPerG(f, r, car.cgHeight), D = { f: moment(f, roll) / car.track, r: moment(r, roll) / car.track };
  return { roll, share: shareWithArms(f, r, car.cgHeight), moved: D, arms: { f: (f.W * f.hc) / car.track, r: (r.W * r.hc) / car.track }, own: { f: f.own! / car.track, r: r.own! / car.track }, all: D.f + D.r };
}
/** [links/part] 不经过弹簧和杆的两份，各占全部要顶住的力矩几成。都扣掉轮胎压扁以后弹簧和杆又接回去的 */
export function partOf(a: Axle, hc: Heights = STOCK) {
  const { K, Kx, W, hc: h, own } = sidesOf(hc)[a], k = Kx / K / (REF.mass * G * REF.cgHeight);
  return { arms: k * W * h, own: k * own!, Q: k * (W * h + own!) };
}
/** 摆臂一点都不传，只剩车轮自己那一份时，前轴分走几成 */
export const bare = () => splitOf({ f: 0, r: 0 }).share;
/** 横向加速度是 n 个 g 时车身歪多少 rad，摆臂传走的那一份已经扣掉 */
export const rollAngle = (n: number, setup: Partial<Setup> = {}, car: SimpleCar = REF) => n * splitOf(heightsOf(setup), setup, car).roll;
export const shareOf = (setup: Partial<Setup> = {}, car: SimpleCar = REF) => splitOf(heightsOf(setup), setup, car).share;

/**
 * 这一章讲细了哪一项：前轴分走几成。歪得少了，重心歪出去多搬的那一点也跟着变。
 * 后面的章会让两根轴要出的侧向力不再按重量分，摆臂传走的就跟着变。所以两项都多认一个数 extra：前轴比按重量分的多多少 N。由 grow 填，见那里
 */
const termWith = (heights: (setup: Partial<Setup>) => Heights): Term => ({
  covers: ["links"], needs: ["squash", "lean"], within: 0.0015,
  replace: (_before, { setup, car }, on) => {
    const hc = heights(setup), { moved: D } = splitOf(hc, setup, car, on), { f, r } = sidesOf(hc, setup, car, on), per = movedPerNewton(f, r, car.cgHeight, car.track);
    const front = (n: number, extra: number) => D.f * n + per.f * extra, moved = (n: number, extra = 0) => front(n, extra) + D.r * n + per.r * extra;
    return { moved, share: (n: number, extra = 0) => (n || extra ? front(n, extra) / moved(n, extra) : D.f / (D.f + D.r)) };
  },
});
export const term = termWith(heightsOf);
/** 读到这一页为止的小模型。侧倾中心可以自己给 */
export function simple(hc: Heights | undefined = undefined, setup: Partial<Setup> = {}, car: SimpleCar = REF) {
  const where: At = at(setup, car), ends = limits(grow([arb.model!, spring.model!, hc ? termWith(() => hc) : term], where));
  return { ...ends, balance: balance(ends), limit: Math.min(ends.f, ends.r) };
}
/** 实验室的完整计算，只换掉两个侧倾中心 */
export function full(hc: Heights, setup: Partial<Setup> = {}, radius?: number) {
  const where = at(setup, REF, radius), c = carOf(where), { balance, limit } = assess({ ...c, axle: { f: { ...c.axle.f, rollCenter: hc.f }, r: { ...c.axle.r, rollCenter: hc.r } } }, 1, where.radius);
  return { balance, limit };
}

/* ---------- 摆臂把车身往上抬 ---------- */
/** 横向加速度 n 个 g 时，一根轴的摆臂把车身往上抬多少 N，弹簧因此伸长多少 m。左右两个轮子按各自最多能出的力来分 */
export function jackOf(a: Axle, n: number, hc: Heights = STOCK, setup: Partial<Setup> = {}, car: SimpleCar = REF) {
  const W = weight(a, car), D = n * splitOf(hc, setup, car).moved[a], most = [W / 2 + D, Math.max(W / 2 - D, 0)].map((N) => grip(car.tyre, N)) as [number, number], F = n * W;
  const outer = (F * most[0]) / (most[0] + most[1]), inner = F - outer, push = (2 * hc[a]) / car.track, up = push * (outer - inner);
  return { outer, inner, load: W / 2 + D, push, up, rise: up / (2 * wheelRateOf(a, setup)) };
}

/** 外侧前轮开到极限时，下摆臂沿着自己顶多大的力 N，因此缩短多少 m。两条腿各 1 平方厘米的钢，对下球头取力矩先得到上摆臂的力 */
export function squeeze() {
  const { outer: F, load: N } = jackOf("f", simple().limit), { lower, upper } = drawn, dx = upper.ball.across - lower.ball.across, dy = upper.ball.up - lower.ball.up, lean = (upper.ball.up - upper.pivot.up) / (upper.pivot.across - upper.ball.across);
  const pull = (lower.ball.up * F - lower.ball.across * N) / (dy + lean * dx), force = F + pull;
  return { force, short: (force * (lower.pivot.across - lower.ball.across)) / (205e9 * 2e-4) };
}

/** 滑块一档多少 mm */
export const STEP = 1;
/** 摆臂不改变 λ 时，前轴的侧倾中心要多高 m：后轴是 r */
export const evenFront = (r = GOAL) => { const { f, r: b } = sidesOf(STOCK); return ((f.K / f.W) / (b.K / b.W)) * r; };
export const EVEN: Heights = { f: Math.round(evenFront() * 1000) / 1000, r: GOAL };
/** 只抬后轴，和两头一起抬而 λ 不变。前轴的高度从 λ 解出来 */
export const REAR: Heights = { f: STOCK.f, r: 0.15 };
export const TOGETHER: Heights = (() => { const r = 0.13, goal = splitOf().share; let lo = 0, hi = 0.43; for (let i = 0; i < 30; i++) { const f = (lo + hi) / 2; if (splitOf({ f, r }).share < goal) lo = f; else hi = f; } return { f: Math.round(lo * 1000) / 1000, r }; })();
/** 上摆臂挪到 mm 以后，交给图 height 的后轴高度 m。放在原处时用实验室假设的，挪动过就用画出来的，取整到 1 mm */
export const handed = (mm: number) => (mm === PIVOT ? STOCK.r : Math.round(pivotHeight(mm) * 1000) / 1000);
/** 前后车身都降 mm 以后，重心高 h 和按重量平均的侧倾中心高 hc，单位 m */
export function lowered(mm: number) {
  const setup = { "ride.f": DEFAULT_SETUP["ride.f"] - mm, "ride.r": DEFAULT_SETUP["ride.r"] - mm }, hc = heightsOf(setup);
  return { h: buildCar({ ...DEFAULT_SETUP, ...setup }).body.cgHeight, hc: hc.f * REF.frontWeight + hc.r * (1 - REF.frontWeight) };
}
export { AXLES };
