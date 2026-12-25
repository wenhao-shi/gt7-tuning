import { DEG, type Axle, type Four, type Pose } from "../engine/index.ts";
import type { Setup } from "../library/index.ts";
import * as THREE from "three";
import { floorLine } from "./body-shape.ts";
import { camberGainAt, raised } from "./geometry.ts";
import { align, AXLE_Z, CAMBER_GAIN, HALF, ROLL_AXIS_Y, solveFrames, type Alignment, type Frames } from "./linkage.ts";

/*
 * 引擎的姿态 → 画面上的车怎么摆。
 *
 * 真实的变形太小，画面要放大。放大多少写在 Magnify 里，界面必须把它标出来。
 * 摆出来的姿态不会超出 LIMIT：assembly.test.ts 在这个范围里检查过零件不穿插、不脱开。
 */
/** 与 Pose.wheels 同序：左前、右前、左后、右后 */
export const WHEELS = [
  { side: -1, axle: "f" }, { side: 1, axle: "f" }, { side: -1, axle: "r" }, { side: 1, axle: "r" },
] as const;

export interface Magnify {
  /** 车身侧倾放大几倍 */
  roll: number;
  /** 车轮和车身的上下起伏、路面的高低放大几倍。静止时的车高不放大 */
  bounce: number;
}
/** 侧倾 rad、车轮往上收 m、车身比车轮升降 m 的上限；车轮往下伸的上限随外倾角变，见 droopLimit */
export const LIMIT = { roll: 8.5 * DEG, bump: 0.13, heave: 0.13 };
/** 车轮往下伸多少 m，上叉臂就会碰到弹簧。外倾角越大，上叉臂越短，碰得越早。后轴更早。camber 是参考车高时的外倾角 rad */
export const droopLimit = (a: Axle, camber: number) => Math.min(0.14, (a === "f" ? 0.187 : 0.176) - (0.0195 * camber) / DEG);

const droopOf = (s: Setup, a: Axle) => droopLimit(a, s[`camber.${a}`] * DEG + CAMBER_GAIN * raised(s, a));
export const alignmentOf = (s: Setup, a: Axle): Alignment => align(s[`camber.${a}`] * DEG, s[`toe.${a}`] * DEG, raised(s, a));

/**
 * 想放大到的倍数，和零件要给多大的真实变形留出余量。
 * 侧倾最大 1.83°：弹簧、防倾杆最软，下压力最大，再加配重（stance.test.ts）。放大 4 倍时，再极端的组合也不会被 LIMIT 截住，
 * 所以画面上谁倾得多就是真的倾得多。起伏的余量取四种颠簸和极端设定里最大的，再多一点。
 */
const WANT = { roll: 4, bounce: 2 }, ROOM = { roll: 1.85 * DEG * HALF, bounce: 0.048 };
/** 这套设定能放大几倍。外倾角很大时悬挂的余地变小，倍数跟着变小，但播放中不变 */
export function magnify(s: Setup): Magnify {
  const free = Math.min(...(["f", "r"] as const).map((a) => droopOf(s, a) - raised(s, a)));
  const fit = (k: "roll" | "bounce") => Math.max(1, Math.min(WANT[k], Math.floor((free / ROOM[k]) * 2) / 2));
  return { roll: fit("roll"), bounce: fit("bounce") };
}

export interface Stance {
  /** 画面上的侧倾 rad，向右为正 */
  roll: number;
  /** 整车（连同悬挂）绕 x 轴转多少 rad，原点升高多少 m：两根轴各升降多少都在里面 */
  pitch: number;
  y: number;
  /** 每个车轮上方，车身比参考车高多少 m，从车轮的接地点量起 */
  heave: Four;
  /** 每个车轮的顶部朝车身中线倒多少 rad，相对路面。从不放大，和引擎算抓地用的是同一个角度 */
  lean: Four;
}
const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), hi);

export function stance(pose: Pose, s: Setup, by: Magnify, out: Stance = { roll: 0, pitch: 0, y: 0, heave: [0, 0, 0, 0], lean: [0, 0, 0, 0] }): Stance {
  const bumpy = pose.wheels.some((w) => "road" in w), up = bumpy ? by.bounce : 1;
  const lift = (a: Axle) => raised(s, a) + up * (pose.ride[a] - s[`ride.${a}`] / 1000), f = lift("f"), r = lift("r");
  out.roll = clamp(pose.roll * (bumpy ? by.bounce : by.roll), -LIMIT.roll, LIMIT.roll);
  out.pitch = (f - r) / (AXLE_Z.r - AXLE_Z.f);
  out.y = f + AXLE_Z.f * out.pitch;
  WHEELS.forEach(({ side, axle }, i) => {
    // 车身往哪边倒，哪边的车轮就往上收
    const lean = side * out.roll * HALF, body = axle === "f" ? f : r;
    out.heave[i] = clamp(clamp(body - up * pose.wheels[i].rise - lean, -LIMIT.bump, droopOf(s, axle)) + lean, -LIMIT.heave, LIMIT.heave);
    // 车身往外倒，车轮跟着往外倒；车轮往上收，顶部往里倒
    out.lean[i] = s[`camber.${axle}`] * DEG + camberGainAt(raised(s, axle)) * pose.wheels[i].travel - side * pose.roll;
  });
  return out;
}

/** 整车怎么摆：先点头，再升高。所有零件都在它里面 */
export const carMatrix = ({ pitch, y }: Stance, out: THREE.Matrix4) => out.makeRotationX(pitch).setPosition(0, y, 0);
/** 车身再绕侧倾轴往外倒 */
const bodyMatrix = ({ roll }: Stance, out: THREE.Matrix4) => out.makeTranslation(0, ROLL_AXIS_Y, 0).multiply(new THREE.Matrix4().makeRotationZ(-roll)).multiply(new THREE.Matrix4().makeTranslation(0, -ROLL_AXIS_Y, 0));
/**
 * 画出来的底板边缘，此刻最低的一点在哪里 m。y 小于 0 就是画到了路面下面。
 * 引擎只看前后轴正中的底板离地多高，不算边先碰地，所以画面要用字说清楚
 */
export function floorEdge(s: Stance): THREE.Vector3 {
  const m = carMatrix(s, new THREE.Matrix4()).multiply(bodyMatrix(s, new THREE.Matrix4())), p = new THREE.Vector3(), low = new THREE.Vector3(0, Infinity, 0);
  for (const q of floorLine()) if (p.copy(q).applyMatrix4(m).y < low.y) low.copy(p);
  return low;
}
/** 第 i 个车轮的那一角放在整车的哪里。悬挂只做了右侧，左侧是镜像；车轮往上收多少，这一角就整个升高多少 */
export const cornerMatrix = ({ heave }: Stance, i: number, out: THREE.Matrix4) => out.makeScale(WHEELS[i].side, 1, 1).setPosition(0, -heave[i], AXLE_Z[WHEELS[i].axle]);
/**
 * 把四个车轮和悬挂摆好。steer 是前轮转向角，向左为正；toe 是束角 rad，前端朝里为正，左右两轮各朝自己的里面转。
 * 车轮朝哪、倒多少都是真实角度，侧倾放大几倍都不变
 */
export function poseWheels({ roll, pitch, heave, lean }: Stance, steer: number, fit: Record<Axle, Alignment>, toe: Record<Axle, number>, out: Frames[]) {
  WHEELS.forEach(({ side, axle }, i) => solveFrames(axle, side * roll, toe[axle] + (axle === "f" ? side * steer : 0), out[i], heave[i], fit[axle], { lean: lean[i], pitch }));
}
