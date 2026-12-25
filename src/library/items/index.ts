import { arb } from "./arb.ts";
import { aero, ballast, brake, diff, gears, power } from "./car.ts";
import { spring } from "./spring.ts";
import { camber, damping, ride, toe } from "./suspension.ts";
import type { TuningItem } from "./types.ts";

/** 全部调校项，按设定栏的顺序。前八项是 main，后四项是 more */
export const ITEMS = { ride, arb, damping, spring, camber, toe, diff, aero, brake, gears, power, ballast } satisfies Record<string, TuningItem>;
export type ItemId = keyof typeof ITEMS;
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];

/** GT7 有、这辆参考车上没有的项，界面要说明为什么 */
export const ABSENT: { name: string; why: string }[] = [
  { name: "前后扭矩分配", why: "要四驱车才能调。参考车只有后轮驱动，没有力可以分给前轮。" },
  { name: "氮气", why: "它只是短时间多给功率，不改变车的平衡，GT3 赛车也没有。" },
  { name: "手刹扭矩", why: "漂移时用来锁住后轮，GT3 赛车正常过弯用不到。" },
  { name: "后轮转向", why: "要装四轮转向才能调。参考车的后轮不能转向。" },
];
