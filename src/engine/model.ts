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

/** 受力规律：变形 m → 力 N。必须过原点、单调不减、没有副作用 */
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
  /** 减速时轮胎出的力，前轴占多少 0–1。后轴那一份里包含发动机制动 */
  brakeFront: number;
}

export interface AxleModel {
  /** 侧倾中心高 m */
  rollCenter: number;
  /** 车轮行程 / 弹簧行程 */
  motionRatio: number;
  /** 车身每侧倾 1 rad，防倾杆每端移动多少 m */
  barTravel: number;
  /** 一个车轮的弹簧 */
  spring: Law;
  /** 防倾杆的一端，两端反向移动 */
  bar: Law;
}

export interface TyreModel {
  /** 摩擦圆半径，也就是这个载荷下纵向和侧向的合力最多多大：垂直载荷 N → N。纵向和侧向取相同 */
  capacity: Law;
  /** 要用掉侧向能力的多少（−1..1），就需要多大的侧偏角 rad */
  slip: (use: number) => number;
  /** slip 的反函数：侧偏角 rad（不为负）→ 用掉侧向能力的多少 0–1 */
  grab: (angle: number) => number;
  /** 完全打滑时的滑移率：车轮比路面快或慢的比例。只用来算差速器两边的转速差 */
  slipRatio: number;
}

/**
 * 空气动力。系数是固定的：模型里还没有车高，所以车身下沉、点头不会改变下压力。
 * 面积乘系数的单位是 m²，力 = 0.5 × 空气密度 × 面积乘系数 × 车速²
 */
export interface AeroModel {
  /** 下压力系数 × 迎风面积 Cl·A，正数表示往下压，不可为负 */
  downforceArea: number;
  /** 阻力系数 × 迎风面积 Cd·A */
  dragArea: number;
  /** 下压力压在前轴上的比例 0–1 */
  frontShare: number;
}

/** 后轮驱动。左右怎么分见 diff.ts */
export interface DriveModel {
  /** 发动机最大功率 W，当作任何车速都能用满 */
  power: number;
  /** 功率传到后轮还剩多少 0–1 */
  efficiency: number;
  /** 后轮半径 m，把扭矩换成力 */
  wheelRadius: number;
  /** 松油门时发动机最多把两个后轮往回拖多少 N·m（合计，在车轮处） */
  engineBrake: number;
  diff: DiffModel;
}

export interface CarModel {
  body: Body;
  aero: AeroModel;
  drive: DriveModel;
  axle: Record<Axle, AxleModel>;
  tyre: TyreModel;
}
