/*
 * 引擎的输入：一辆装好的车。
 * 引擎不知道零件叫什么、调校项有几个，只认识这里的数值和受力规律。
 * 单位一律 SI：m、kg、s、N、rad。
 */
import type { DiffModel } from "./diff.ts";

export const G = 9.81;
export const DEG = Math.PI / 180;
/** 空气密度 kg/m³：国际标准大气，海平面、15 °C */
export const AIR_DENSITY = 1.225;
export type Axle = "f" | "r";
/** 四个车轮的顺序：左前、右前、左后、右后。路线都是左弯，左边是内侧 */
export type Four<T = number> = [T, T, T, T];

/** 受力规律：变形 m（减振器是速度 m/s）→ 力 N。必须过原点、单调不减、没有副作用 */
export type Law = (x: number) => number;

export interface Body {
  /** 含燃油和车手 kg */
  mass: number;
  wheelbase: number;
  track: number;
  /** 前轴重量占比 0–1 */
  frontWeight: number;
  cgHeight: number;
  /** 每个车轮的簧下质量 kg */
  unsprung: number;
  /** 车身绕竖直轴转动的惯量 kg·m²：入弯要让车头转起来，出弯要让它停下来 */
  yawInertia: number;
  /** 车身点头、侧倾的惯量 kg·m²，只有过颠簸用 */
  pitchInertia: number;
  rollInertia: number;
  /** 减速时轮胎出的力，前轴占多少 0–1。后轴那一份里包含发动机制动 */
  brakeFront: number;
}

export interface AxleModel {
  /** 侧倾中心高 m */
  rollCenter: number;
  /** 车轮行程 / 弹簧行程。减振器和缓冲块与弹簧同轴，用同一个比 */
  motionRatio: number;
  /** 车身每侧倾 1 rad，防倾杆每端移动多少 m */
  barTravel: number;
  /** 一个车轮的弹簧 */
  spring: Law;
  /** 防倾杆的一端，两端反向移动 */
  bar: Law;
  /** 一个车轮的减振器：活塞速度 m/s → N，压缩为正 */
  damper: Law;
  /** 一个车轮的缓冲块：弹簧比静止时多压缩了多少 m → N。间隙算在里面，没碰到之前是 0 */
  bumpStop: Law;
  /** 静止时底板离地 m，在轴的正上方量 */
  rideHeight: number;
  /** 静止时的外倾角 rad，车轮顶部朝车身中线倒为正（GT7 的“负外倾角”） */
  camber: number;
  /** 车轮每向上收 1 m，外倾角增加多少 rad */
  camberGain: number;
  /** 静止时的束角 rad，车轮前端朝里为正（内束） */
  toe: number;
}

export interface TyreModel {
  /**
   * 摩擦椭圆的两个半轴：这个载荷下，单独出纵向力、单独出侧向力，各自最多多大 N。
   * lean 是车轮相对路面的倾斜 rad，顶部朝弯内倒为正
   */
  gripX: (load: number, lean: number) => number;
  gripY: (load: number, lean: number) => number;
  /** 要用掉侧向能力的多少（−1..1），就需要多大的侧偏角 rad */
  slip: (use: number) => number;
  /** slip 的反函数：侧偏角 rad（不为负）→ 用掉侧向能力的多少 0–1 */
  grab: (angle: number) => number;
  /** 完全打滑时的滑移率：车轮比路面快或慢的比例。只用来算差速器两边的转速差 */
  slipRatio: number;
  /** 轮胎上下压缩的刚度 N/m 和阻尼 N·s/m */
  verticalRate: number;
  verticalDamping: number;
}

/** 面积乘系数，单位 m²。力 = 0.5 × 空气密度 × 面积乘系数 × 车速² */
export interface AeroAreas {
  /** 压在前轴、后轴上的下压力，不可为负 */
  f: number;
  r: number;
  /** 阻力 */
  drag: number;
}
/** 空气动力 */
export interface AeroModel {
  /** 前、后离地高度 m（底板，轴的正上方）→ 三个面积。目前引擎只代入静止时的高度，车身下沉、点头还不会改变下压力 */
  areas: (front: number, rear: number) => AeroAreas;
}

/** 后轮驱动。左右怎么分见 diff.ts */
export interface DriveModel {
  /** 这个车速（m/s）下，发动机最多能让两个后轮合计推多少 N。随车速一段一段地变，不保证单调；最高挡转到头以后是 0 */
  push: (speed: number) => number;
  /** 这个车速用几挡（1 起）、发动机多少转 rpm */
  gearAt: (speed: number) => { gear: number; rpm: number };
  /** 后轮半径 m，把扭矩换成力 */
  wheelRadius: number;
  /** 松油门时发动机最多把两个后轮往回拖多少 N·m（合计，在车轮处） */
  engineBrake: number;
  diff: DiffModel;
}

/** 建好后不可修改：引擎按对象记住算过的结果 */
export interface CarModel {
  body: Body;
  aero: AeroModel;
  drive: DriveModel;
  axle: Record<Axle, AxleModel>;
  tyre: TyreModel;
}
