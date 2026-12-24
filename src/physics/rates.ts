import { arbRate } from "../components/arb.ts";
import { CAR, G, axleMass, rollArm, type Axle, type Setup } from "./car.ts";
import { ARB_TRAVEL, MOTION_RATIO } from "./linkage.ts";

/*
 * 把零件刚度换算到车轮和整车。换算比例来自悬挂几何，不是手填的。
 * 未计入轮胎自身的压缩。
 */
const springOf = (s: Setup, a: Axle) => (a === "f" ? s.springF : s.springR) * 1000;
const stepOf = (s: Setup, a: Axle) => (a === "f" ? s.arbF : s.arbR);

/** 车轮处的弹簧刚度 N/m = 弹簧刚度 / 运动比² */
export const wheelRate = (s: Setup, a: Axle) => springOf(s, a) / MOTION_RATIO[a] ** 2;
export const cornerMass = (a: Axle) => axleMass[a] / 2 - CAR.unsprung;
/** 自然频率 Hz，GT7 用它来表示弹簧软硬 */
export const rideFrequency = (s: Setup, a: Axle) =>
  Math.sqrt(wheelRate(s, a) / cornerMass(a)) / (2 * Math.PI);
/** 静止时弹簧被压缩多少 m */
export const staticCompression = (s: Setup, a: Axle) =>
  (cornerMass(a) * G * MOTION_RATIO[a]) / springOf(s, a);

export const springRoll = (s: Setup, a: Axle) => 0.5 * wheelRate(s, a) * CAR.track ** 2;
/** 两个杆端各储存 ½kx²，x 与侧倾角成正比 */
export const arbRoll = (s: Setup, a: Axle) => 2 * arbRate(a, stepOf(s, a)) * ARB_TRAVEL ** 2;
export const rollStiffness = (s: Setup, a: Axle) => springRoll(s, a) + arbRoll(s, a);

/** 单侧车轮压过凸起时，这个车轮有多硬 N/m */
export const singleWheelRate = (s: Setup, a: Axle) => wheelRate(s, a) + arbRoll(s, a) / CAR.track ** 2;

/** 侧倾自然频率 Hz：越高，车身建立侧倾越快 */
export const rollFrequency = (s: Setup) =>
  Math.sqrt((rollStiffness(s, "f") + rollStiffness(s, "r") - CAR.mass * G * rollArm) / CAR.rollInertia) / (2 * Math.PI);
