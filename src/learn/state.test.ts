import { expect, test } from "bun:test";
import { pageOf, spotOf } from "./Reader.tsx";
import { flush, fresh, hands, saved, useLearn } from "./state.ts";

test("改完马上离开，也存下来了；没有要存的，就不去盖别的标签页写的", () => {
  const kept: Record<string, string> = {}, was = Object.getOwnPropertyDescriptor(globalThis, "localStorage"), before = useLearn.getState();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => { kept[k] = v; } } });
  try {
    flush(); for (const k of Object.keys(kept)) delete kept[k];
    hands("arb").put({ bars: { f: 6, r: 4 } }); expect(Object.keys(kept)).toEqual([]);
    flush(); const [key] = Object.keys(kept); expect(JSON.parse(kept[key!]!).hands.arb.bars).toEqual({ f: 6, r: 4 });
    kept[key!] = "别的标签页写的"; flush(); expect(kept[key!]).toBe("别的标签页写的");
  } finally { useLearn.setState(before); flush(); if (was) Object.defineProperty(globalThis, "localStorage", was); else delete (globalThis as { localStorage?: unknown }).localStorage; }
});
test("地址解不开也读得了：认得出是哪一章就到那一章，认不出就到第一页", () => {
  expect(["#arb/eq-share", "#whole/%", "#%", "#%E0%A4%A", "", "#nothing"].map(pageOf)).toEqual(["arb", "whole", "whole", "whole", "whole", "whole"]); expect(spotOf("#arb/%65q-share")).toBe("arb/eq-share"); expect(spotOf("#whole/%")).toBe("whole/%");
});
test("以前存下来的数出了滑块的范围，打开时拉回来；范围里的不动，少了的用起点补上", () => {
  const was = Object.getOwnPropertyDescriptor(globalThis, "localStorage"), open = (kept: unknown) => { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: () => JSON.stringify(kept) } }); return saved().hands; };
  try {
    expect(open({ hands: { power: { n: 1.3, v: 187, cut: 70 }, arb: { bars: { f: 6, r: 4 } } } })).toEqual({ ...fresh().hands, power: { ...fresh().hands.power, n: 1.05, v: 187, cut: 70 }, arb: { ...fresh().hands.arb, bars: { f: 6, r: 4 } } });
    expect(open({ hands: { power: { n: 0.5 } } }).power).toEqual({ ...fresh().hands.power, n: 0.5 }); expect(open({})).toEqual(fresh().hands);
  } finally { if (was) Object.defineProperty(globalThis, "localStorage", was); else delete (globalThis as { localStorage?: unknown }).localStorage; }
});
