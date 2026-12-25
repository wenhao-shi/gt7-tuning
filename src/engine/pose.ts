import type { Axle, CarModel, Four } from "./model.ts";
import { rates } from "./rates.ts";

/*
 * 车的一个姿态。过弯和过颠簸的每一帧都是它，所以同一套画面、图表和零件能播放两种回放。
 *
 * 高度都从平地量起；“静止”指平地上停着、没有下压力。四个轮子始终满足（右侧取 +，左侧取 −）：
 *   travel = rise −（ride − 静止时的底板高）± roll × 轮距 ÷ 2
 */
export interface WheelPose {
  /** 接地力 N，也就是垂直载荷 */
  load: number;
  /** 车轮中心比静止时高多少 m。压上路肩为正，轮胎被压扁为负 */
  rise: number;
  /** 车轮相对车身比静止时向上收了多少 m */
  travel: number;
  /** 减振器活塞速度 m/s，压缩为正 */
  piston: number;
  /** 缓冲块此刻的力 N，没碰到是 0 */
  stop: number;
}
export interface Pose<W extends WheelPose = WheelPose> {
  t: number;
  /** 里程 m */
  s: number;
  speed: number;
  /** 前轮转向角 rad，向左为正 */
  steer: number;
  /** 车身侧倾 rad，向右（过弯时是外侧）为正 */
  roll: number;
  /** 前、后底板离平地多高 m，在车宽正中、轴的正上方量。俯仰和升沉都在这两个数里 */
  ride: Record<Axle, number>;
  /** 左前、右前、左后、右后 */
  wheels: Four<W>;
}

/** 一段回放。里程和时间都一直增加，所以按哪个都能查 */
export interface Replay<F extends Pose> {
  /** 计算时停下来看的那些时刻，疏密不一。要连续播放，用 sample */
  readonly frames: readonly F[];
  /** 任意时刻或里程的状态，超出范围时停在首尾 */
  find(by: "t" | "s", at: number): F;
}
/** 时刻 t（s）的状态 */
export const sample = <F extends Pose>(run: Replay<F>, t: number) => run.find("t", t);
/** 里程 s（m）处的状态 */
export const sampleAt = <F extends Pose>(run: Replay<F>, s: number) => run.find("s", s);

/** 某一时刻各类零件的变形，也就是引擎喂给受力规律的 x */
export interface PartMotion {
  /** 防倾杆每端的位移 m，正负表示方向 */
  bar: number;
  /** 右侧（弯道外侧）弹簧的压缩量 m，含静止时已有的压缩 */
  spring: number;
  /** 右侧减振器的活塞速度 m/s，压缩为正 */
  damper: number;
}
export function partMotion(car: CarModel, { wheels }: Pose, a: Axle): PartMotion {
  const { barTravel, motionRatio } = car.axle[a], [l, r] = a === "f" ? [wheels[0], wheels[1]] : [wheels[2], wheels[3]];
  return {
    bar: ((r.travel - l.travel) / car.body.track) * barTravel,
    spring: Math.max(0, rates(car).staticCompression[a] + r.travel / motionRatio),
    damper: r.piston,
  };
}
