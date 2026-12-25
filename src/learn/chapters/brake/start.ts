export interface Hands {
  /** 试验台上，前轴分几成 %（bench） */
  bench: number;
  /** 减速度，几个 g（cross） */
  d: number;
  /** 直着刹车时前轴出几成 %（rain） */
  rain: number;
  /** 带着刹车入弯时前轴出几成 %。没动过就接着用雨天留下的那个 */
  turn: number | null;
  /** 打滑以后过了几秒（spin） */
  t: number;
}
export const start: Hands = { bench: 60, d: 0.4, rain: 70, turn: null, t: 0.6 };
export const turnNow = (s: Hands) => s.turn ?? s.rain;
