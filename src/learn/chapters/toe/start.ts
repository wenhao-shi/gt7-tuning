export interface Hands {
  /** 后轮的束角，度。两个实验共用 */
  toe: number;
  /** 横向几个 g（pair） */
  n: number;
  /** 前轮的束角，度（back） */
  front: number;
}
export const start: Hands = { toe: 0, n: 0.3, front: 0 };
