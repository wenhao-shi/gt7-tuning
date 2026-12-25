export interface Hands {
  /** 车速 km/h（turnin） */
  speed: number;
  /** 前轴分走几成；几个 g（edge） */
  lam: number; n: number;
  /** 前轴分走几成；弯的半径 m（poke） */
  share: number; radius: number;
}
export const start: Hands = { speed: 100, lam: 0.46, n: 1, share: 0.46, radius: 55 };
/** edge 里要算的那一点；poke 里不动的横向加速度 */
export const ASK = { lam: 0.46, n: 1.3 }, HELD = 1.25;
/** poke 要求的极限，不能比它低 */
export const FLOOR = 1.385;
