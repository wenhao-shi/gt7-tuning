import { magnify, stance, type Magnify, type Stance } from "../../assembly/index.ts";
import { useLab } from "../lab.ts";
import { shown, type Shown } from "../playback.ts";

/** 画这一帧要用的东西，每帧开头算一次，场景里的每一块都从这里读 */
export const live = {
  now: undefined as unknown as Shown,
  by: { roll: 1, bounce: 1 } as Magnify,
  /** 原始和改后的车怎么摆，用同一个放大倍数，才能比 */
  a: undefined as unknown as Stance, b: undefined as unknown as Stance,
};
export function refresh() {
  const { base, now } = useLab.getState();
  live.now = shown(); live.by = magnify(now.setup);
  live.a = stance(live.now.a, base.setup, live.by, live.a); live.b = stance(live.now.b, now.setup, live.by, live.b);
}
/** 用到抓地极限的几成开始变琥珀色，到几成全变 */
export const NEAR = { from: 0.92, to: 0.98 };
