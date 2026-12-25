import { useEffect, useRef } from "react";
import { create } from "zustand";
import { actual, benchOf, follow, place } from "../../assembly/index.ts";
import type { Axle } from "../../engine/index.ts";
import { ITEMS, type Setup, type TuningItem } from "../../library/index.ts";
import type { Bench, PartId, Reading } from "../../parts/index.ts";
import { useLab } from "../lab.ts";
import { shown } from "../playback.ts";

/* 试验台自己的状态和读数。打开哪根轴在 lab.bench，这里只管怎么加载 */
export type Which = "a" | "b";
export const NAME: Record<Which, string> = { a: "原始", b: "改后" };
/** 真实变形太小的零件，画面上放大几倍 */
export const MAGNIFY = 10;

interface BenchState {
  /** 每个调校项各记一个手动加载量，没拖过就用它的 start */
  load: Partial<Record<string, number>>;
  following: boolean;
  /** 不放大，看真实比例 */
  real: boolean;
}
export const useBench = create<BenchState>(() => ({ load: {}, following: false, real: false }));

/** 当前调校项的零件；车身高度没有 */
export const partOf = (item: TuningItem): PartId | undefined => item.part;
const kept: Partial<Record<Which, { part: PartId; item: string; setup: Setup; axle: Axle; bench: Bench }>> = {};
/** 这一边的零件描述。几项共用一个零件时（轮胎），用这一项自己的那张台。设定没变就沿用上一次的，每帧都可以调用 */
export function benchFor(which: Which, part: PartId, axle: Axle): Bench {
  const lab = useLab.getState(), { item } = lab, { setup } = which === "a" ? lab.base : lab.now, k = kept[which];
  if (k?.part === part && k.item === item && k.setup === setup && k.axle === axle) return k.bench;
  const all = benchOf(part, setup, axle), bench = all.byItem?.[item] ?? all;
  kept[which] = { part, item, setup, axle, bench };
  return bench;
}
/** 此刻的回放对这个零件有没有意义，没有就只能手动加载 */
export const canFollow = (part: PartId, axle: Axle) => { const { now, item } = useLab.getState(); return follow(part, now.car, shown().b, axle, item) !== undefined; };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** 试验台此刻的读数。手动时两个零件受同样的加载；跟随回放时各用自己那辆车算出的量 */
export function readNow(which: Which, part: PartId, axle: Axle): Reading {
  const lab = useLab.getState(), { following, load } = useBench.getState(), bench = benchFor(which, part, axle), main = bench.curves[0].law;
  if (following) {
    const { car } = which === "a" ? lab.base : lab.now, pose = shown()[which], x = follow(part, car, pose, axle, lab.item);
    if (x !== undefined) { const real = actual(part, pose, axle); return { x, force: real ?? main(x), place: place(part, car, pose, axle), actual: real !== undefined }; }
  }
  // 减少动态效果时，来回运动的台架停在第一个行程的中间
  const l = load[lab.item] ?? bench.load.start, t = calm() ? 0.6 : performance.now() / 1000, x = bench.manual(l, t);
  return { x, force: main(x), place: bench.place?.(l, t) };
}

/** 每帧做一件事，用来把数字直接写进 DOM，不经过 React */
export function useTick(f: () => void) {
  const now = useRef(f);
  useEffect(() => { now.current = f; });
  useEffect(() => {
    let id = 0;
    const tick = () => { now.current(); id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
}
export const itemOf = (id: keyof typeof ITEMS): TuningItem => ITEMS[id];
