import { assess, DEG, downforce, G, AIR_DENSITY, partMotion, type Frame, type BumpFrame, type Axle, type CarModel, type Pose } from "../engine/index.ts";
import { GT3, type ChannelId, type MeasureId } from "../library/index.ts";
import type { PartId } from "../parts/index.ts";
import { settingOf } from "./assemble.ts";
import type { Solved } from "./solve.ts";

const KMH = 3.6, AT = 200 / KMH, kg = (n: number) => n / G;
const damping = (k: "bump" | "rebound", a: "f" | "r") => ({ setup }: Solved) => { const d = settingOf("damper", setup, a); return (d.critical * d[k]) / 1e5; };
const limit = (corner: 0 | 1 | 2) => ({ car, corners }: Solved) => assess(car, 1, corners[corner].radius).limit;
/** 过颠簸的数字都来自默认情形，取被压到的那一侧（右侧）更糟的车轮 */
const right = (four: readonly number[]) => Math.max(four[1], four[3]);

/** library/measures.ts 里每个数字怎么算，单位和那边写的一致 */
const MEASURE: Record<MeasureId, (x: Solved) => number> = {
  "hz.f": ({ rates }) => rates.rideFrequency.f, "hz.r": ({ rates }) => rates.rideFrequency.r,
  "bar.f": ({ car }) => car.axle.f.bar(1) / 1000, "bar.r": ({ car }) => car.axle.r.bar(1) / 1000,
  "bump.f": damping("bump", "f"), "bump.r": damping("bump", "r"), "rebound.f": damping("rebound", "f"), "rebound.r": damping("rebound", "r"),
  "roll": ({ car }) => assess(car, 1, 55).roll / DEG, "rollShare": ({ rates }) => rates.frontRollShare * 100,
  "cg": ({ car }) => car.body.cgHeight * 1000, "mass": ({ car }) => car.body.mass, "frontWeight": ({ car }) => car.body.frontWeight * 100,
  "down.f": ({ car }) => kg(downforce(car, AT).f), "down.r": ({ car }) => kg(downforce(car, AT).r),
  "drag": ({ car: { aero, axle } }) => kg(0.5 * AIR_DENSITY * aero.areas(axle.f.rideHeight, axle.r.rideHeight).drag * AT ** 2),
  "diff.initial": ({ car }) => car.drive.diff.preload, "diff.accel": ({ car }) => car.drive.diff.power * 100, "diff.brake": ({ car }) => car.drive.diff.coast * 100,
  "power": ({ setup }) => { const { engine } = settingOf("gearbox", setup, "r"); let most = 0; for (let n = 1000; n <= engine.redline; n += 100) most = Math.max(most, engine.power(n)); return most / 1000; },
  "topSpeed": ({ straight }) => straight.topSpeed * KMH, "accel": ({ straight }) => straight.time(100 / KMH, 200 / KMH),
  "accel.50": ({ straight }) => straight.time(50 / KMH, 100 / KMH), "accel.100": ({ straight }) => straight.time(100 / KMH, 150 / KMH), "accel.150": ({ straight }) => straight.time(150 / KMH, 200 / KMH),
  "limit.slow": limit(0), "limit.medium": limit(1), "limit.fast": limit(2),
  "variation": (x) => right(x.bump(0).variation) * 100, "airborne": (x) => right(x.bump(0).airborne) * 1000,
  "settle": (x) => x.bump(0).settle ?? 0, "jolt": (x) => x.bump(0).jolt / G,
};
export const measure = (x: Solved, id: MeasureId) => MEASURE[id](x);

const grip = (f: Pose, first: 0 | 2) => { const w = (f as Frame).wheels; return Math.max(w[first].use, w[first + 1].use) * 100; };
/** library/measures.ts 里每条曲线读回放的哪个量 */
const CHANNEL: Record<ChannelId, (car: CarModel, f: Pose) => number> = {
  steer: (_, f) => (f.steer / DEG) * GT3.steering.value.ratio, speed: (_, f) => f.speed * KMH, roll: (_, f) => f.roll / DEG,
  gripF: (_, f) => grip(f, 0), gripR: (_, f) => grip(f, 2), loadOuter: (_, f) => kg(f.wheels[1].load),
  downforce: (_, f) => { const d = (f as Frame).downforce; return kg(d.f + d.r); }, rpm: (car, f) => car.drive.gearAt(f.speed).rpm, gear: (car, f) => car.drive.gearAt(f.speed).gear,
  contactF: (_, f) => kg(f.wheels[1].load), contactR: (_, f) => kg(f.wheels[3].load), road: (_, f) => (f as BumpFrame).wheels[1].road * 1000,
  bodyF: (_, f) => f.ride.f * 1000, bodyR: (_, f) => f.ride.r * 1000, pistonF: (car, f) => partMotion(car, f, "f").damper * 1000, stopF: (_, f) => f.wheels[1].stop / 1000,
};
/** 一条曲线在某一刻的值。gripF、gripR 只有过弯时有，road 只有过颠簸时有 */
export const channel = (id: ChannelId, car: CarModel, f: Pose) => CHANNEL[id](car, f);

/** 试验台“跟随回放”时，每个零件主曲线的 x 此刻是多少，单位和它的 Bench 一致。轮胎和悬挂零件读右侧。过颠簸时没有的量返回 undefined */
const FOLLOW: { [K in PartId]?: (car: CarModel, f: Pose, a: Axle, item?: string) => number | undefined } = {
  arb: (car, f, a) => partMotion(car, f, a).bar,
  spring: (car, f, a) => partMotion(car, f, a).spring,
  damper: (car, f, a) => partMotion(car, f, a).damper,
  // 束角那张台放大了 10 倍，弯里的角度画不下，只留手动加载
  tyre: (_, f, a, item) => (item === "toe" ? undefined : (f as Frame).wheels[a === "f" ? 1 : 3].lean),
  // 发动机经差速器传到后轴的扭矩。刹车不经过差速器，所以减速时最多只有发动机能拖住的那么多。过颠簸不算驱动力，没有这个数
  diff: (car, f) => {
    const { wheels: [, , l, r] } = f as Frame, { wheelRadius, engineBrake } = car.drive;
    return l.fx === undefined ? undefined : Math.max((l.fx + r.fx) * wheelRadius, -engineBrake);
  },
  wing: (_, f) => f.speed,
  brake: (_, f) => { const x = (f as Frame).wheels.reduce((n, w) => n - w.fx, 0); return Number.isFinite(x) ? Math.max(x, 0) : undefined; },
  gearbox: (_, f) => f.speed,
  engine: (car, f) => car.drive.gearAt(f.speed).rpm,
};
/** item 是正在讲的调校项，只有几项共用的零件（轮胎）要看它。没有意义的零件返回 undefined，试验台就只留手动加载 */
export const follow = (id: PartId, car: CarModel, f: Pose, a: Axle, item?: string) => FOLLOW[id]?.(car, f, a, item);
/** 空力此刻真实的下压力 N。车身高度除了车速还跟着刹车、加速和侧倾变，主曲线只按直线匀速算，所以不能从曲线上读。过颠簸时没有这个数 */
const ACTUAL: { [K in PartId]?: (f: Pose, a: Axle) => number | undefined } = { wing: (f, a) => (f as Partial<Frame>).downforce?.[a] };
/** 跟随回放时读数不在主曲线上的零件，此刻真实的值；其余零件返回 undefined，照主曲线读 */
export const actual = (id: PartId, f: Pose, a: Axle) => ACTUAL[id]?.(f, a);
/** 主曲线的 x 是速度的零件，此刻的位置 m：减振器比静止时多压了多少。见 Reading.place */
const PLACE: { [K in PartId]?: (car: CarModel, f: Pose, a: Axle) => number } = {
  damper: (car, f, a) => f.wheels[a === "f" ? 1 : 3].travel / car.axle[a].motionRatio,
};
export const place = (id: PartId, car: CarModel, f: Pose, a: Axle) => PLACE[id]?.(car, f, a);
