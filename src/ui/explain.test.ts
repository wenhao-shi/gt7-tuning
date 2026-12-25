import { describe, expect, test } from "bun:test";
import { assess, causes, type Axle, type Cause } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, sameSetup, type Setup } from "../library/index.ts";
import { buildCar } from "../assembly/index.ts";
import type { OldId as ItemId } from "./old.ts";
import { benchHeadline, cellWords, EXIT_CAUSES, exitCauses, headline, REF_G, shiftOf, signed } from "./explain.ts";

const say = (change: Partial<Setup>, item: ItemId, axle: Axle) => {
  const b = { ...DEFAULT_SETUP, ...change }, A = assess(buildCar(DEFAULT_SETUP), REF_G, 55), B = assess(buildCar(b), REF_G, 55);
  return { bench: benchHeadline(A, B, DEFAULT_SETUP, b, item, axle), main: headline(A, B, sameSetup(DEFAULT_SETUP, b)) };
};

describe("转向特性总表的说法", () => {
  test("空转不说成甩尾，抱死说明是哪根轴，侧滑和中性不另加原因", () => {
    expect(cellWords({ verdict: "oversteer", reason: "spin" })).toBe("后轮空转");
    expect(cellWords({ verdict: "understeer", reason: "lock" })).toBe("推头，前轮抱死");
    expect(cellWords({ verdict: "oversteer", reason: "lock" })).toBe("甩尾，后轮抱死");
    expect(cellWords({ verdict: "oversteer", reason: "slide" })).toBe("甩尾");
    expect(cellWords({ verdict: "neutral", reason: "lock" })).toBe("中性");
  });
  test("变化等于表里两个数相减，方向和正负号一致", () => {
    expect(shiftOf(-0.1614, -0.1346)).toEqual({ toward: "understeer", by: 2.6 });
    expect([signed(-0.1614), signed(-0.1346), signed(0.0004)]).toEqual(["−16.1%", "−13.5%", "0.0%"]);
    expect(shiftOf(0.02, -0.01)).toEqual({ toward: "oversteer", by: 3 });
    expect(shiftOf(-0.339, -0.343).toward).toBe("none"); expect(shiftOf(-0.339, -0.344).toward).toBe("oversteer");
  });
});

describe("出弯的原因和引擎算的一致", () => {
  const car = buildCar(DEFAULT_SETUP);
  /** 逐项关掉，把让车偏甩尾的按大小排好：不到 2 个百分点的不提，和前一项差不到 1 个百分点的放在一组 */
  const order = (corner: (typeof CORNERS)[number]) => {
    const found = (Object.entries(causes(car, corner, "exit")) as [Cause, number][]).filter(([, x]) => x < -0.02).sort((a, b) => a[1] - b[1]);
    const groups: Cause[][] = [];
    found.forEach(([c, x], i) => { if (i && x - found[i - 1][1] < 0.01) groups.at(-1)!.push(c); else groups.push([c]); });
    return groups;
  };
  test.each(CORNERS.map((c) => [c.name, c] as const))("%s：写出来的顺序就是逐项关掉后的顺序", (_, c) => expect(EXIT_CAUSES[c.id]).toEqual(order(c)));
  test("每个弯里，加速的影响都比拖拽、车头停转、差速器小，所以界面写“加油不是主要原因”", () => {
    for (const c of CORNERS) { const x = causes(car, c, "exit"); expect(x.pedal).toBeGreaterThan(Math.max(x.slipDrag, x.yaw, x.diff)); }
  });
  test("写成一行", () => expect(exitCauses("slow")).toBe("轮胎拖拽和车头停转 > 差速器和加速 > 空气阻力"));
});

describe("标题不和总表的弯中矛盾", () => {
  const at = (balance: number, verdict: "understeer" | "neutral" | "oversteer") => ({ roll: 1, balance, verdict });
  test.each([
    [at(-0.11, "oversteer"), at(-0.04, "oversteer"), "弯中甩尾明显减轻"],
    [at(-0.07, "oversteer"), at(0.01, "neutral"), "弯中从甩尾变为中性"],
    [at(-0.07, "oversteer"), at(0.05, "understeer"), "弯中明显更容易推头"],
    [at(-0.07, "oversteer"), at(-0.08, "oversteer"), "弯中略微更容易甩尾"],
    [at(0.07, "understeer"), at(0.05, "understeer"), "弯中推头略微减轻"],
    [at(-0.01, "neutral"), at(0.01, "neutral"), "弯中仍接近中性"],
    [at(-0.07, "oversteer"), at(-0.067, "oversteer"), "侧倾和平衡都几乎不变"],
  ] as const)("%o → %o", (a, b, words) => expect(headline(a, b, false)).toContain(words));
});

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
    expect(say({ "spring.r": 240 }, "spring", "r").bench).toStartWith("后弹簧 170 → 240 N/mm：");
  });
  test("改的是前轴，正在看后轴", () => {
    expect(say({ "arb.f": 6 }, "arb", "r").bench).toStartWith("后防倾杆没有改动，改的是前防倾杆：");
    expect(say({ "spring.f": 280 }, "spring", "r").bench).toStartWith("后弹簧没有改动，改的是前弹簧：");
  });
  test("两项都改", () => {
    const change = { "arb.f": 6, "spring.f": 280 };
    expect(say(change, "spring", "f").bench).toStartWith("前弹簧 310 → 280 N/mm，前防倾杆也改了。合起来：");
    expect(say(change, "arb", "f").bench).toStartWith("前防倾杆 D3 → D6，前弹簧也改了。合起来：");
    expect(say(change, "arb", "r").bench).toStartWith("后防倾杆没有改动，改的是前防倾杆、前弹簧：");
  });
});
