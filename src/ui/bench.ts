import { partMotion, sample, type Axle } from "../engine/index.ts";
import type { Setup } from "../library/index.ts";
import type { Reading } from "../parts/index.ts";
import { benchOf } from "../assembly/index.ts";
import type { OldId } from "./old.ts";
import { clock, useLab } from "./store.ts";

export const settingOf = (s: Setup, item: OldId, axle: Axle) => s[`${item}.${axle}`];

/**
 * 试验台此刻的读数。手动时两个零件受同样的位移或载荷；
 * 跟随过弯时用各自整车算出的变形。
 */
export function readBench(which: "a" | "b"): Reading {
  const lab = useLab.getState(), { item, bench: { axle, follow, load } } = lab;
  const bench = benchOf(item, lab[which], axle);
  const x = follow
    ? partMotion(lab.cars[which], sample(lab.cmp[which], clock.t), axle)[item === "arb" ? "bar" : "spring"]
    : bench.manual(load[item]);
  return { x, force: bench.curves[0].law(x) };
}
