import { balanceTable, bump, dampingSweep, drive, rates, straight, type BalanceRow, type BumpRun, type CarModel, type DampingPoint, type Run, type Straight } from "../engine/index.ts";
import { BUMPS, CORNERS, type Corner, type Setup } from "../library/index.ts";
import { buildCar } from "./assemble.ts";

/** 一套设定和它的全部结果。界面只读这个。每一项用到才算，算过就记住 */
export interface Solved {
  readonly setup: Setup;
  readonly car: CarModel;
  readonly rates: ReturnType<typeof rates>;
  readonly corners: readonly Corner[];
  /** 平衡表，每行一个弯，和 run 读的是同一份结果 */
  readonly table: BalanceRow<Corner>[];
  /** 过第几个代表弯 */
  run(corner: number): Run;
  /** 第几种颠簸 */
  bump(index: number): BumpRun;
  /** 阻尼的 U 形曲线，1 是现在的设定 */
  sweep(index: number): DampingPoint[];
  readonly straight: Straight;
}
export function solve(setup: Setup): Solved {
  const car = buildCar(setup), sweeps: DampingPoint[][] = [];
  let table: BalanceRow<Corner>[] | undefined;
  return {
    setup, car, rates: rates(car), corners: CORNERS,
    get table() { return (table ??= balanceTable(car, CORNERS)); },
    run: (i) => drive(car, CORNERS[i]), bump: (i) => bump(car, BUMPS[i]),
    sweep: (i) => (sweeps[i] ??= dampingSweep(car, BUMPS[i])),
    get straight() { return straight(car); },
  };
}
