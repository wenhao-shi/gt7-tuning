export interface Hands {
  /** 车速 km/h（turnin） */
  speed: number;
  /** 前轴分走几成；几个 g（edge） */
  lam: number; n: number;
  /** 前轴分走几成；弯的半径 m（poke） */
  share: number; radius: number;
}
/** edge 从平衡点附近开始：两根轴几乎一起用满。poke 从正文举例的那辆车开始：后轴先满 */
export const start: Hands = { speed: 100, lam: 0.51, n: 1.3, share: 0.46, radius: 55 };
/** 正文举例的那一点；poke 里不动的横向加速度 */
export const ASK = { lam: 0.46, n: 1.3 }, HELD = 1.25;
/** poke 里的两个条件：极限不能比 FLOOR 低，三秒以后剩下的不能比 REST 多 */
export const FLOOR = 1.385, REST = 0.05;
