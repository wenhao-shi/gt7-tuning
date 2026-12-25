import { describe, expect, test } from "bun:test";
import { assess, type Axle } from "../engine/index.ts";
import { DEFAULT_SETUP, sameSetup, type ItemId, type Setup } from "../library/index.ts";
import { buildCar } from "../assembly/index.ts";
import { benchHeadline, headline, REF_G } from "./explain.ts";

const say = (change: Partial<Setup>, item: ItemId, axle: Axle) => {
  const b = { ...DEFAULT_SETUP, ...change }, A = assess(buildCar(DEFAULT_SETUP), REF_G, 55), B = assess(buildCar(b), REF_G, 55);
  return { bench: benchHeadline(A, B, DEFAULT_SETUP, b, item, axle), main: headline(A, B, sameSetup(DEFAULT_SETUP, b)) };
};

describe("试验台标题说清变化来自哪一项", () => {
  test("都没改", () => {
    const { bench, main } = say({}, "spring", "f");
    expect(bench).toBe(main); expect(bench).toContain("两套设定相同");
  });
  test("只改防倾杆，看弹簧台", () => {
    const { bench, main } = say({ "arb.f": 6 }, "spring", "f");
    expect(bench).toBe(`前弹簧没有改动，改的是前防倾杆：${main}`);
  });
  test("只改弹簧，看防倾杆台", () => {
    const { bench, main } = say({ "spring.f": 280, "spring.r": 160 }, "arb", "r");
    expect(bench).toBe(`后防倾杆没有改动，改的是弹簧：${main}`);
  });
  test("改的就是台上这个", () => {
    expect(say({ "arb.f": 6 }, "arb", "f").bench).toStartWith("前防倾杆 D3 → D6：侧倾变小");
    expect(say({ "spring.r": 240 }, "spring", "r").bench).toStartWith("后弹簧 190 → 240 N/mm：");
  });
  test("改的是前轴，正在看后轴", () => {
    expect(say({ "arb.f": 6 }, "arb", "r").bench).toStartWith("后防倾杆没有改动，改的是前防倾杆：");
    expect(say({ "spring.f": 280 }, "spring", "r").bench).toStartWith("后弹簧没有改动，改的是前弹簧：");
  });
  test("两项都改", () => {
    const change = { "arb.f": 6, "spring.f": 280 };
    expect(say(change, "spring", "f").bench).toStartWith("前弹簧 210 → 280 N/mm，前防倾杆也改了。合起来：");
    expect(say(change, "arb", "f").bench).toStartWith("前防倾杆 D3 → D6，前弹簧也改了。合起来：");
    expect(say(change, "arb", "r").bench).toStartWith("后防倾杆没有改动，改的是前防倾杆、前弹簧：");
  });
});
