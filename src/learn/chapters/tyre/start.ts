export interface Hands {
  /** 侧偏角，度；朝前推多少 N（circle） */
  alpha: number; push: number;
  /** 横向几个 g（steady） */
  n: number;
  /** 向前加速几个 g、横向几个 g（throttle） */
  ax: number; nx: number;
}
export const start: Hands = { alpha: 3, push: 0, n: 0.8, ax: 0.3, nx: 1 };
