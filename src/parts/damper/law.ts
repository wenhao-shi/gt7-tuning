import type { Law } from "../../engine/index.ts";
import type { Setting } from "../types.ts";

export interface DamperSpec {
  /** 活塞快过这个速度，阀门打开，力涨得慢一些 m/s */
  knee: number;
  /** 打开之后的斜率是之前的几成 */
  fast: number;
}
/** 活塞速度 m/s → 力 N，压缩为正。两段折线，压缩和回弹各有自己的斜率 */
export function damperLaw({ knee, fast }: DamperSpec, { bump, rebound, critical }: Setting<"damper">): Law {
  return (v) => {
    const c = (critical * (v > 0 ? bump : rebound)) / 100, a = Math.abs(v);
    return Math.sign(v) * c * (Math.min(a, knee) + fast * Math.max(a - knee, 0));
  };
}

/** 缓冲块：弹簧比静止时多压缩 gap 之后才碰到，之后按 rate 变硬 */
export interface StopSpec { /** 默认车高时的间隙 m */ gap: number; /** N/m */ rate: number }
export const bumpStop = ({ rate }: StopSpec, gap: number): Law => (x) => rate * Math.max(x - gap, 0);
