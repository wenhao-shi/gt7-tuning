/** 从车后面看的一根摆臂。以接地点为原点：across 往车内量，up 往上量，单位 m */
export interface Arm { ball: Point; pivot: Point }
export interface Point { across: number; up: number }
/** 瞬心 O 只用到两个比值。摆臂平行时 O 在无穷远，这两个数照样算得出 */
export interface Centre {
  /** 1/x_O：车轮每抬 1 m，跟着倒多少 rad */
  tilt: number;
  /** η = y_O/x_O：车轮每抬 1 m，接地点往外挪多少 m */
  push: number;
}

/** 往车内走 1 m，这根摆臂降低多少 m */
const slope = ({ ball, pivot }: Arm) => (ball.up - pivot.up) / (pivot.across - ball.across);

/** [fig:links/point] 两根摆臂的延长线交在哪里 */
export function centreOf(lower: Arm, upper: Arm): Centre {
  const a = slope(lower), b = slope(upper);
  // 两条线在接地点正上方各有多高，除以两条线每 1 m 靠近多少
  const low = lower.ball.up + a * lower.ball.across, high = upper.ball.up + b * upper.ball.across;
  const tilt = (b - a) / (high - low);
  return { tilt, push: low * tilt - a };
}

/** [links/height] 侧倾中心离地多高 m */
export const rollCentre = (push: number, track: number) => (push * track) / 2;
