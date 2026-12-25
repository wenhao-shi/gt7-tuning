import { expect, test } from "bun:test";
import type { BalanceCell } from "../engine/index.ts";
import { DEFAULT_SETUP, VERDICT } from "../library/index.ts";
import { bumpLine, cellWords, cornerLine, figureLine, minus, num, shiftOf, sourceLine } from "./words.ts";

test("空转不说成车尾甩出去，抱死说明是哪根轴，侧滑和中性不另加原因", () => {
  expect(cellWords({ verdict: "oversteer", reason: "spin" })).toBe("后轮空转");
  expect(cellWords({ verdict: "understeer", reason: "lock" })).toBe(`${VERDICT.understeer}，前轮抱死`);
  expect(cellWords({ verdict: "oversteer", reason: "lock" })).toBe(`${VERDICT.oversteer}，后轮抱死`);
  expect(cellWords({ verdict: "oversteer", reason: "slide" })).toBe(VERDICT.oversteer);
  expect(cellWords({ verdict: "neutral", reason: "lock" })).toBe("中性");
});
test("变化等于两个取整后的数相减，不到半个百分点算不变", () => {
  expect(shiftOf(-0.1614, -0.1346)).toEqual({ toward: "understeer", by: 2.6 });
  expect(shiftOf(0.02, -0.01)).toEqual({ toward: "oversteer", by: 3 });
  expect(shiftOf(-0.339, -0.343).toward).toBe("none"); expect(shiftOf(-0.339, -0.344).toward).toBe("oversteer");
});
const cell = (balance: number, verdict: BalanceCell["verdict"], reason: BalanceCell["reason"] = "slide") => ({ balance, verdict, reason }) as BalanceCell;
const { understeer: U, oversteer: O } = VERDICT;
test.each([
  [cell(-0.11, "oversteer"), cell(-0.04, "oversteer"), `弯中，${O}减轻`],
  [cell(-0.07, "oversteer"), cell(-0.08, "oversteer"), `弯中，${O}加重`],
  [cell(0.07, "understeer"), cell(0.05, "understeer"), `弯中，${U}减轻`],
  [cell(-0.07, "oversteer"), cell(0.01, "neutral"), `弯中，${O}变中性`],
  [cell(-0.01, "neutral"), cell(0.01, "neutral"), `弯中仍是中性，稍偏${U}`],
  [cell(-0.019, "neutral"), cell(-0.022, "oversteer"), "弯中几乎不变"],
  [cell(-0.2, "oversteer", "spin"), cell(-0.3, "oversteer", "spin"), "弯中，后轮空转加重"],
  [cell(0.05, "understeer"), cell(0.06, "understeer", "lock"), `弯中，${U}变${U}，前轮抱死`],
])("一句话结论 %#", (a, b, words) => expect(cornerLine("弯中", a, b)).toBe(words));
test("颠簸的结论：不到半个百分点算不变", () => {
  expect(bumpLine("路肩", 12, 12.4)).toContain("几乎"); expect(bumpLine("路肩", 12, 12.5)).toContain("更不稳"); expect(bumpLine("路肩", 12, 11)).toContain("更稳");
});
test("变化来自别的项、来自好几项，都说出来", () => {
  const s = { ...DEFAULT_SETUP, "arb.f": 6 };
  expect(sourceLine("arb", s)).toBeUndefined(); expect(sourceLine("arb", DEFAULT_SETUP)).toBeUndefined();
  expect(sourceLine("spring", s)).toBe("这一项没改，变化来自防倾杆");
  expect(sourceLine("arb", { ...s, "spring.f": 200 })).toBe("防倾杆、自然频率都改了，这是合起来的结果");
});
test("负数用减号，不写负零", () => expect([num(-0.2), num(-1.25, 1), num(3), num(Infinity, 1)]).toEqual(["0", "−1.3", "3", "到不了"]));
test("平衡几乎不变时，标题说变得最多的那个数字", () => {
  expect(figureLine([{ id: "topSpeed", a: 274.18, b: 230 }, { id: "accel.50", a: 1.5, b: 1.49 }])).toBe("最高车速 274\u00a0→\u00a0230\u00a0km/h");
  expect(figureLine([{ id: "accel", a: 6.25, b: Infinity }, { id: "topSpeed", a: 274, b: 190 }])).toBe("100–200 km/h 6.25\u00a0→\u00a0到不了");
  expect(figureLine([{ id: "airborne", a: 0, b: 48.7 }, { id: "settle", a: 0.57, b: 2.6 }])).toBe("压上路肩时，离地 0\u00a0→\u00a049\u00a0ms");
  expect(figureLine([{ id: "topSpeed", a: 274, b: 275 }])).toBeUndefined(); expect(figureLine([{ id: "airborne", a: 0, b: 0 }])).toBeUndefined(); expect(figureLine([])).toBeUndefined();
});
test("看颠簸时说正在看的路面，跳一两格的小变化不说", () => {
  expect(figureLine([{ id: "settle", a: 0.7, b: 1.71 }], "锯齿路肩")).toBe("锯齿路肩，晃完 0.70\u00a0→\u00a01.71\u00a0s");
  expect(figureLine([{ id: "settle", a: 0.39, b: 0.4 }, { id: "airborne", a: 89, b: 92 }], "单个颠簸")).toBeUndefined();
});
test("别处写好的文字也用真正的减号，不写负零，减号以外的连字符不动", () =>
  expect(["-0.50", "-0", "-0.00", "慢轮 -250　快轮 -1750", "-0.05", "GT-7", "1-2"].map(minus)).toEqual(["−0.50", "0", "0.00", "慢轮 −250　快轮 −1750", "−0.05", "GT-7", "1-2"]));
