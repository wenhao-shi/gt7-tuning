import { bump, rates, type Axle, type BumpRun, type CarModel } from "../../../engine/index.ts";
import { buildCar, settingOf } from "../../../assembly/index.ts";
import { BUMPS, DEFAULT_SETUP, GT3, type BumpId, type Setup } from "../../../library/index.ts";
import { G } from "../../model/reference.ts";
import { eigen, hz, swings, zeta, type Root } from "./eigen.ts";

/** 车的一个角：分给这个轮子的车身、车轮自己、弹簧、轮胎。单位 SI */
export interface Corner { ms: number; mu: number; kw: number; kt: number; /** 车轮走 1，减振器走 1/i */ i: number }
export function cornerOf(a: Axle, car: CarModel = STOCK): Corner {
  const { mass, wheel } = rates(car), mu = car.body.unsprung;
  return { ms: mass[a] / 2 - mu, mu, kw: wheel[a], kt: car.tyre.verticalRate, i: car.axle[a].motionRatio };
}
/** 减振器的滑块：压缩、回弹各占百分之几，前后一样 */
export interface Valve { bump: number; rebound: number }
export const VALVE: Valve = { bump: DEFAULT_SETUP["bump.f"], rebound: DEFAULT_SETUP["rebound.f"] };
export const setupOf = ({ bump, rebound }: Valve): Setup => ({ ...DEFAULT_SETUP, "bump.f": bump, "bump.r": bump, "rebound.f": rebound, "rebound.r": rebound });
export const STOCK = buildCar(DEFAULT_SETUP);
export const FRONT = cornerOf("f"), REAR = cornerOf("r"), CORNER: Record<Axle, Corner> = { f: FRONT, r: REAR };
/** 压缩和回弹平均占百分之几。两个方向走得一样快时，来回一趟收走多少能量只看这个数 */
export const meanOf = ({ bump, rebound }: Valve) => (bump + rebound) / 2;
export const MEAN = meanOf(VALVE);
/** 前面的角，车轮不动、不装减振器：每秒转过几弧度 */
export const OWN = Math.sqrt(FRONT.kw / FRONT.ms);

/** [damper/zeta] 车轮处的临界阻尼 N·s/m：一个质量压在弹簧上，刚好不来回。滑块的 100% 就是它 */
export const critical = ({ kw, ms }: Corner) => 2 * Math.sqrt(kw * ms);
/** 滑块的百分数 → 车轮处的阻尼 N·s/m */
export const wheelDamping = (x: Corner, percent: number) => (critical(x) * percent) / 100;
/** 松手以后，一个质量在 t 秒时还剩几成。ζ 从 0 到任意大 */
export function release(ratio: number, omega: number, t: number): number {
  const a = ratio * omega;
  if (Math.abs(ratio - 1) < 1e-6) return Math.exp(-omega * t) * (1 + omega * t);
  if (ratio < 1) { const w = omega * Math.sqrt(1 - ratio ** 2); return Math.exp(-a * t) * (Math.cos(w * t) + (a / w) * Math.sin(w * t)); }
  const w = omega * Math.sqrt(ratio ** 2 - 1), [p, q] = [-a + w, -a - w];
  return (p * Math.exp(q * t) - q * Math.exp(p * t)) / (p - q);
}
/** [damper/over] 第一次冲过头几成 */
export const overshoot = (ratio: number) => (ratio < 1 ? Math.exp((-Math.PI * ratio) / Math.sqrt(1 - ratio ** 2)) : 0);
const five = Math.log(20);
/** 正好冲过头 5% 时的阻尼 %：[damper/over] 等于 0.05，两边取对数、平方，解出 ζ */
export const solved = (100 * five) / Math.hypot(Math.PI, five);
/** 多久以后一直留在 5% 以内 s */
export function calm(ratio: number, omega: number): number {
  let last = 0;
  for (let t = 0; t < 12 / omega / Math.min(ratio, 1 / ratio); t += 2e-4) if (Math.abs(release(ratio, omega, t)) > 0.05) last = t;
  return last;
}

/** [damper/state] 一个角写成一阶的形式。四个数依次是车身位置、车轮位置、车身速度、车轮速度；c 是车轮处的阻尼 */
export function stateOf({ ms, mu, kw, kt }: Corner, c: number): number[][] {
  return [
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [-kw / ms, kw / ms, -c / ms, c / ms],
    [kw / mu, -(kw + kt) / mu, c / mu, -c / mu],
  ];
}


/** 不装减振器时的两种晃法。y 是车身动 1 时车轮动多少 */
export function modesOf(x: Corner) {
  const shape = (s: Root) => ({ hz: hz(s), y: 1 - (x.ms * s.im ** 2) / x.kw });
  const [slow, fast] = swings(eigen(stateOf(x, 0))) as [Root, Root];
  return { slow: shape(slow), fast: shape(fast) };
}

/** 装上减振器以后，车身那种晃的阻尼比；和车轮那种晃的。不再来回就算 1 */
export function ratios(x: Corner, percent: number): { body: number; wheel: number; hz: number; roots: Root[] } {
  const roots = eigen(stateOf(x, wheelDamping(x, percent))), [slow, fast] = swings(roots);
  return { body: slow ? zeta(slow) : 1, wheel: fast ? zeta(fast) : 1, hz: slow ? hz(slow) : 0, roots };
}
/** 车身那种晃，阻尼比最大能到多少，在百分之几 */
export function ceiling(x: Corner) {
  let best = { at: 0, body: 0 };
  for (let at = 5; at <= 150; at++) { const { body } = ratios(x, at); if (body > best.body) best = { at, body }; }
  return best;
}
/** 减振器锁死，车身和车轮一起在轮胎上晃，几赫兹 */
export const lockHz = ({ ms, mu, kt }: Corner) => Math.sqrt(kt / (ms + mu)) / (2 * Math.PI);
/** [damper/cross] 路面起伏比它慢，加阻尼车身变稳；比它快，变颠，一直到 endHz */
export const crossHz = ({ ms, kw, kt }: Corner) => { const both = (kw * kt) / (kw + kt); return Math.sqrt((2 * both * kt) / ((both + kt) * ms)) / (2 * Math.PI); };

/** 变颠到这里为止：车轮的惯性正好抵掉轮胎，传给车身的力和阻尼无关。再快，加阻尼对车身几乎没有作用 */
export const endHz = ({ mu, kt }: Corner) => Math.sqrt(kt / mu) / (2 * Math.PI);

/** 防倾杆那一章的道理照用：左右一高一低时，一根轴的减振器抵抗侧倾有多强 N·m·s/rad。percent 是压缩、回弹的平均 */
export const rollDamping = (a: Axle, percent = MEAN, track = GT3.body.value.track) => (wheelDamping(CORNER[a], percent) * track ** 2) / 2;

/* ── 实验室的过颠簸，算过的记住 ── */
const cars = new Map<string, CarModel>(), runs = new Map<string, BumpRun>();
export const caseOf = (id: BumpId) => BUMPS.find((b) => b.id === id)!;
export const CASES = BUMPS.map((b) => b.id);
export function carWith(v: Valve): CarModel {
  const key = `${v.bump}/${v.rebound}`;
  let car = cars.get(key);
  if (!car) cars.set(key, (car = buildCar(setupOf(v))));
  return car;
}
export function lab(v: Valve, id: BumpId): BumpRun {
  const key = `${v.bump}/${v.rebound}/${id}`;
  let run = runs.get(key);
  if (!run) runs.set(key, (run = bump(carWith(v), caseOf(id))));
  return run;
}
/** 左右两侧一起压上同样的路肩：车身没有办法歪过去让开 */
export const bothSides = (): BumpRun => { const on = caseOf("kerb"); return bump(STOCK, { ...on, road: { ...on.road, side: "both" } }); };
/** 这一段路上，前底板平均多高 m */
export const heightOf = (run: BumpRun) => run.frames.reduce((s, f) => s + f.ride.f, 0) / run.frames.length;
/** 这一段路上，右前减振器一共收走多少能量 J：力乘速度，对时间加起来 */
export function eaten(v: Valve, id: BumpId): number {
  const { frames } = lab(v, id), law = carWith(v).axle.f.damper;
  return frames.reduce((sum, { t, wheels: [, { piston }] }, i) => (i ? sum + law(piston) * piston * (t - frames[i - 1]!.t) : 0), 0);
}
/** 减振器处的临界阻尼 N·s/m */
export const criticalAt = (a: Axle) => settingOf("damper", DEFAULT_SETUP, a).critical;
export const weightOn = ({ ms, mu }: Corner) => (ms + mu) * G;
/** 阀门不打开的减振器：一直按慢速时的斜率涨。用来看那一折有什么用 */
export function unbent(id: BumpId): BumpRun {
  const one = (a: Axle) => ({ ...STOCK.axle[a], damper: (v: number) => (criticalAt(a) * (v > 0 ? VALVE.bump : VALVE.rebound) * v) / 100 });
  const key = `unbent/${id}`;
  let run = runs.get(key);
  if (!run) runs.set(key, (run = bump({ ...STOCK, axle: { f: one("f"), r: one("r") } }, caseOf(id))));
  return run;
}
