/** 一条轮胎。四条都一样 */
export interface Rubber {
  /** 载荷是 N0 时的摩擦系数 */
  mu0: number;
  /** 负荷敏感度：载荷每多一个 N0，摩擦系数少几成 */
  s: number;
  /** 参考载荷 N */
  N0: number;
  /** 接地面全部滑动时的侧偏角 rad */
  full: number;
}

/** [whole/brush] 侧偏角是 alpha 时，用掉了最大侧向力的几成 */
export function slipUse(tyre: Rubber, alpha: number) {
  const t = Math.min(alpha / tyre.full, 1); // 滑动的那一截占几成
  return 1 - (1 - t) ** 3;
}

/** [whole/grip] 压着 N 牛的一个轮子，最多能出多少侧向力 */
export function grip({ mu0, s, N0 }: Rubber, N: number) {
  const a = mu0 * (1 + s), b = (mu0 * s) / N0;
  return a * N - b * N ** 2;
}

/** [whole/axle] 一根轴压着 W，外侧轮多压 D、内侧轮少压 D，两个轮子合起来 */
export const axleGrip = (tyre: Rubber, W: number, D: number) => grip(tyre, W / 2 + D) + grip(tyre, W / 2 - D);
