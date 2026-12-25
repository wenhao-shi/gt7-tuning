/** 差速器此刻面对的情况。左右顺序：左、右 */
export interface RearAxle {
  /** 两个后轮合计要出多少驱动力 N，不为负 */
  force: number;
  /** 后轮载荷 N */
  load: readonly [number, number];
  /** 后轮摩擦圆半径 N */
  grip: readonly [number, number];
  /** 车速 m/s 和车身转动的快慢 rad/s，向左转为正：决定两个后轮差多少转速 */
  speed: number;
  yawRate: number;
  /** 轮距 m */
  track: number;
}

/**
 * 驱动力怎样分给左右后轮。目前是开放式差速器：左右扭矩永远相同，
 * 所以压得轻的内侧轮先空转，外侧轮再有抓地也用不上。换成限滑差速器时只改这里
 */
export const splitDrive = ({ force }: RearAxle): [number, number] => [force / 2, force / 2];
