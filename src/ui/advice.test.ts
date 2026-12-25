import { expect, test } from "bun:test";
import { roomForAdvice } from "./advice.ts";

test("控件先占地方：剩得多，讲解才自动展开；放不下控件时一定收着", () => {
  expect([400, 130, 129, 0, -200].map((rest) => roomForAdvice(rest))).toEqual([true, true, false, false, false]);
});
test("展开以后，多出一句话不会让它收起，挤得没法读才收", () => {
  expect([100, 70, 69, -1].map((rest) => roomForAdvice(rest, true))).toEqual([true, true, false, false]);
});
