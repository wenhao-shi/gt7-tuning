/** 两根轴亏掉的抓地加起来，比各搬一半时多几成。只看载荷转移那一项，它和搬了多少的平方成正比（[whole/axle]） */
export const waste = (lam: number) => (lam ** 2 + (1 - lam) ** 2) / 0.5 - 1;
