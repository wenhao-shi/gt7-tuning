export interface Hands {
  /** 看箱子里面时的车速 km/h（box） */
  v: number;
  /** 正在挪的那个挡，齿比多少（six） */
  ratio: number;
  /** 2 挡拉到多少转才换 3 挡（shift）。一开始是算出来的那个转速 */
  rpm: number;
  /** 中间四个挡怎么分：0 是倍数一样，1 是车速差一样（steps） */
  even: number;
  /** “最高速度”km/h（final） */
  top: number;
  /** 看第几挡的齿，两轴相距 mm，齿宽 mm（tooth） */
  gear: number; gap: number; wide: number;
}
export const start: Hands = { v: 80, ratio: 3.15, rpm: 7070, even: 0, top: 290, gear: 1, gap: 72, wide: 20 };
