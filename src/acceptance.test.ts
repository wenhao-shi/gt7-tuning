import { describe, expect, test } from "bun:test";
import { PHASES } from "./engine/index.ts";
import { DEFAULT_SETUP, ITEM_IDS, ITEMS, MEASURES, SETUP_KEYS, type Control, type MeasureId, type Setup, type SetupKey, type TuningItem } from "./library/index.ts";
import { benchOf, measure, solve } from "./assembly/index.ts";
import { STEADY } from "./ui/words.ts";

/*
 * 验收：每个滑块都改变玩家看得见的东西，每一项都有完整的文字和能用的试验台。
 * 说法对不对在 assembly/claims.test.ts 里查，这里只查有没有。
 */
const items: TuningItem[] = ITEM_IDS.map((i) => ITEMS[i]), sliders = items.flatMap((item) => item.controls.map((c) => ({ item, c })));

/** 只是把滑块的值换个单位写出来的数字：它们变了，不说明车变了 */
const ECHO: MeasureId[] = ["mass"];
/** 从默认值推到两头，玩家在这一项的画面上能看到什么变：平衡表动了 0.5 个百分点以上，或者面板上的数字写出来不一样 */
function seen(item: TuningItem, { key, min, max }: Control): string[] {
  // 没有配重时，挪动它的位置当然没有变化
  const from: Setup = { ...DEFAULT_SETUP, "ballast.mass": key === "ballast.position" ? 100 : 0 }, a = solve(from), out = new Set<string>();
  for (const v of [min, max]) {
    const b = solve({ ...from, [key]: v });
    if (a.table.some((r, i) => PHASES.some((p) => Math.abs(b.table[i].cells[p].balance - r.cells[p].balance) * 100 >= STEADY))) out.add("平衡表");
    for (const m of item.measures) if (!ECHO.includes(m) && measure(a, m).toFixed(MEASURES[m].digits) !== measure(b, m).toFixed(MEASURES[m].digits)) out.add(m);
  }
  return [...out];
}
/** 推到头，平衡表也不动的滑块里，要在界面上承认的，和承认的原话。面板上只有极限或者最高车速动最后一位 */
const FAINT: Partial<Record<SetupKey, string>> = { "toe.f": "所以动前轮，表格几乎不动" };

test("31 个滑块，每个数字都有一个，不重复", () => {
  expect(sliders.map(({ c }) => c.key).sort()).toEqual([...SETUP_KEYS].sort());
  expect(sliders.length).toBe(31);
});
test.each(sliders.map((s) => [s.c.key, s] as const))("滑块 %s：推到头，看得出变化；看不出的，文字里说了", (key, { item, c }) => {
  const says = FAINT[key], got = seen(item, c);
  if (says) { expect(got).not.toContain("平衡表"); expect(item.text.change).toContain(says); } else expect(got).not.toEqual([]);
});

describe.each(items.map((i) => [i.name, i] as const))("%s", (_, item) => {
  test("每段文字都写了，至少两个预设", () => {
    const { change, why, cost, turn, bench } = item.text;
    for (const t of [change, why, cost, turn]) expect(t.length).toBeGreaterThan(5);
    expect(Boolean(bench)).toBe(Boolean(item.part));
    expect(item.presets.length).toBeGreaterThanOrEqual(2);
  });
  if (item.part) test("试验台：加载到头，零件有反应；动这一项的每个滑块，台上的数字或曲线会变", () => {
    const at = (s: Setup, a: "f" | "r") => { const b = benchOf(item.part!, s, a); return b.byItem?.[item.id] ?? b; };
    const show = (s: Setup) => (["f", "r"] as const).map((a) => {
      const { curves, chart: { x, y }, facts, steps, tag } = at(s, a), from = (x.min ?? 0) / x.scale, to = x.max / x.scale;
      const points = curves.map(({ law }) => Array.from({ length: 21 }, (_, i) => law(from + ((to - from) * i) / 20) * y.scale));
      // 过了转速上限，那一挡的线到此为止，是 NaN；整条都没有数才是坏的
      for (const p of points) expect(p.some(Number.isFinite)).toBe(true);
      return JSON.stringify([facts, steps?.at, tag, points.map((p) => p.map((v) => v.toPrecision(6)))]);
    });
    for (const a of ["f", "r"] as const) {
      const b = at(DEFAULT_SETUP, a), law = b.curves[0].law;
      expect(b.facts.length).toBeGreaterThan(0);
      expect([b.load.min, b.load.start, b.load.max].some((l) => law(b.manual(l)) !== 0)).toBe(true);
    }
    for (const c of item.controls) {
      const from = { ...DEFAULT_SETUP, ...(c.key === "ballast.position" ? { "ballast.mass": 100 } : {}) };
      expect({ key: c.key, same: show({ ...from, [c.key]: c.min }).join() === show({ ...from, [c.key]: c.max }).join() }).toEqual({ key: c.key, same: false });
    }
  });
});
