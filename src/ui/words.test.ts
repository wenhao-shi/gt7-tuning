import { expect, test } from "bun:test";
import { VERDICT } from "../library/index.ts";
import { cellWords, shiftOf } from "./words.ts";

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
