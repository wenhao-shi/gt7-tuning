import { downforce, type Axle, type CarModel, type Pose } from "../../engine/index.ts";
import { actual, magnify, stance, type Magnify, type Stance } from "../../assembly/index.ts";
import { useLab } from "../lab.ts";
import { shown, type Shown } from "../playback.ts";

/** 画这一帧要用的东西，每帧开头算一次，场景里的每一块都从这里读 */
export const live = {
  now: undefined as unknown as Shown,
  by: { roll: 1, bounce: 1 } as Magnify,
  /** 原始和改后的车怎么摆，用同一个放大倍数，才能比 */
  a: undefined as unknown as Stance, b: undefined as unknown as Stance,
};
const TRUE: Magnify = { roll: 1, bounce: 1 };
export function refresh() {
  const { base, now, item } = useLab.getState();
  live.now = shown();
  // 讲车高时按真实比例摆：底板离地只有几厘米，侧倾一放大，底板的边就会画到路面下面去
  live.by = item === "ride" ? TRUE : magnify(now.setup);
  live.a = stance(live.now.a, base.setup, live.by, live.a); live.b = stance(live.now.b, now.setup, live.by, live.b);
}
/**
 * 此刻压在前、后轴上的下压力 N，箭头按它画。过弯用这一刻真实的：刹车、加速、侧倾都会改变车身高度，前后分配跟着变。
 * 过颠簸的计算里没有这个数，按匀速直行算
 */
export const pressing = (car: CarModel, pose: Pose): Record<Axle, number> => {
  const plain = downforce(car, pose.speed);
  return { f: actual("wing", pose, "f") ?? plain.f, r: actual("wing", pose, "r") ?? plain.r };
};
/** 用到抓地极限的几成开始变琥珀色，到几成全变 */
export const NEAR = { from: 0.92, to: 0.98 };
