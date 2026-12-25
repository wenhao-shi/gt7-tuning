import { expect, test } from "bun:test";
import type { BalanceCell } from "../engine/index.ts";
import { DEFAULT_SETUP, VERDICT } from "../library/index.ts";
import { bumpLine, cellWords, cornerLine, num, shiftOf, sourceLine } from "./words.ts";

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
