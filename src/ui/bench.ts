import { partMotion, sample, type Axle } from "../engine/index.ts";
import { ITEMS, type ItemId, type Setup, type SetupKey } from "../library/index.ts";
import type { Reading } from "../parts/index.ts";
import { PARTS } from "../assembly/index.ts";
import { clock, useLab } from "./store.ts";

export const partOf = (item: ItemId) => PARTS[ITEMS[item].part];
export const settingOf = (s: Setup, item: ItemId, axle: Axle) => s[`${item}.${axle}` as SetupKey];

/**
 * 试验台此刻的读数。手动时两个零件受同样的位移或载荷；
 * 跟随过弯时用各自整车算出的变形。
 */
export function readBench(which: "a" | "b"): Reading {
  const lab = useLab.getState(), { item, bench: { axle, follow, load } } = lab;
  const part = partOf(item), setting = settingOf(lab[which], item, axle);
  const x = follow
    ? partMotion(lab.cars[which], sample(lab.cmp[which], clock.t), axle)[part.bench.channel]
    : part.bench.manual(axle, setting, load[item]);
  return { x, force: part.law(axle, setting)(x) };
}
