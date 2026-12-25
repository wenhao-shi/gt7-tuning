import { describe, expect, test } from "bun:test";
import { stanceOf, tyresOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { at, carOf, CAUSES, ladder, type CauseId } from "../../model/gap.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { checkChapter, reader, render } from "../../testing.tsx";
import { EVERY, shareOf, simple, STEPS, STOCK, SWING, withBars, type Bars } from "../arb/index.ts";
import { checks } from "./checks.ts";
import { COUPE, full, TALL } from "./model.ts";
import { start } from "./start.ts";

checkChapter("again", {
  said: {
    realB: "−2.5%", off: "+6.19%", Bfine: "+6.20%", gap: "8.7", realShare: "0.558", splitBy: "−3.6", pushBy: "−4.6", diffBy: "−1.7", airBy: "+2.6", camberBy: "−1.4", rcF: "50 mm", rcR: "80 mm",
    linksBy: "−2.1", squashBy: "−1.5", leanBy: "+0.1", toeBy: "+0.1", bestLean: "3°", camF: "3.0°", camR: "2.5°", pushN: "2678 N", fxIn: "1273 N", fxOut: "1929 N", airF: "659 N", airR: "920 N",
    need: "+2.5", needS: "+3.0", extra: "50 N", pushOther: "−5.8", slope: "0.83", dShare: "0.57", combos: "42", best: "D6 / D3", bestLimit: "1.47", bestB: "−0.05%", softB: "−2.1%", hardB: "−2.0%",
    softRoll: "0.98°", hardRoll: "0.84°", worth: "0.60", worthModel: "0.54", worthTimes: "1.7", swingTimes: "1.4", swingTimesS: "1.6", frontCoupe: "3.2", frontTall: "0.4", tall: "0.62 m",
    exit: "−19.0%", exitLow: "−21.3%", exitHigh: "−15.9%",
  },
  given: ["GT7", "1 g", "±0.25%", "D3", "D4"],
  done: { arb: { bars: { f: 6, r: 3 } }, again: { tries: [{ f: 6, r: 3 }] } },
});

const SOME: Bars[] = [STOCK, SWING, { f: STEPS.f, r: 1 }, { f: 1, r: 1 }, STEPS], walk = (bars: Bars, order: readonly CauseId[] = CAUSES) => ladder(withBars(bars), order);
describe("回到整体：说法", () => {
  test("八件事全关掉，完整的引擎就是小模型", () => {
    for (const bars of SOME) { const { from } = walk(bars, []), mine = simple(bars); expect(Math.abs(from.balance - mine.balance)).toBeLessThan(0.0005); expect(Math.abs(from.limit - mine.limit)).toBeLessThan(0.0005); }
  });
  test("全打开，就是实验室中速弯弯中那一格", () => {
    // 实验室的弯是一段段画出来的，半径和 55 m 差一点点，平衡差在百分点的千分位以后
    for (const bars of SOME) { const cell = solve({ ...DEFAULT_SETUP, "arb.f": bars.f, "arb.r": bars.r }).table[1]!.cells.mid; expect(full(bars).balance).toBeCloseTo(cell.balance, 4); expect(walk(bars).steps.at(-1)!.balance).toBe(full(bars).balance); }
  });
  const turned = CAUSES.map((_, i) => [...CAUSES.slice(i), ...CAUSES.slice(0, i)]), by = (order: readonly CauseId[], id: CauseId) => walk(STOCK, order).steps.find((s) => s.id === id)!.by;
  test("换打开的顺序：两头不变，推车总是最大的一项，差速器会变号", () => {
    for (const order of [...turned, ...turned.map((o) => o.toReversed())]) {
      const { from, steps } = walk(STOCK, order);
      expect(from.balance + steps.reduce((sum, s) => sum + s.by, 0)).toBeCloseTo(full(STOCK).balance, 8);
      expect(steps.reduce((x, y) => (Math.abs(y.by) > Math.abs(x.by) ? y : x)).id).toBe("push");
    }
    expect(by(CAUSES, "diff")).toBeLessThan(-0.01); expect(by(["diff", ...CAUSES.filter((c) => c !== "diff")], "diff")).toBeGreaterThan(0.01);
  });
  test("每个原因的说法站得住", () => {
    const car = carOf(at()), n = full(STOCK).limit, front = n / (1 + full(STOCK).balance), tyres = (g: number) => tyresOf(car)({ curvature: 1 / RADIUS, curvatureRate: 0, v2: g * G * RADIUS, ax: 0 });
    // 后面的侧倾中心更高
    expect(car.axle.r.rollCenter).toBeGreaterThan(car.axle.f.rollCenter);
    // 外侧前轮离最好的倾斜角更近
    const [, fo, , ro] = tyres(n).lean, best = GT3.tyre.value.camberBest;
    expect(Math.abs(best - fo)).toBeLessThan(Math.abs(best - ro));
    // 匀速也要推车，而且前轮不推
    const now = tyres(front).now.fx; expect(now[0]).toBe(0); expect(now[1]).toBe(0);
    // 前轴快用满时，外侧后轮推得更多
    expect(now[3]).toBeGreaterThan(1.3 * now[2]);
    // 下压力后面更大，而且大得比重量的比例还多
    const { downF, downR } = stanceOf(car)(n * G * RADIUS, 0, n * G); expect(downR / (downF + downR)).toBeGreaterThan(1 - REF.frontWeight);
    // 轮胎压扁把前后拉近
    const { steps } = walk(STOCK); expect(steps[1]!.share).toBeLessThan(steps[0]!.share);
  });
  test("动防倾杆：方向从来不反；轮胎压扁削弱它，差速器补回来一些", () => {
    const zero = simple(STOCK).balance, real = full(STOCK).balance;
    for (const s of EVERY) { const x = simple(s).balance - zero, y = full(s).balance - real; if (Math.abs(x) > 0.002) expect(Math.sign(y)).toBe(Math.sign(x)); }
    const hard = walk({ f: STEPS.f, r: 1 }), soft = walk(SWING), swing = (id: CauseId) => { const i = CAUSES.indexOf(id); return hard.steps[i]!.balance - soft.steps[i]!.balance; };
    expect(swing("squash")).toBeLessThan(0.7 * (hard.from.balance - soft.from.balance)); expect(swing("diff")).toBeGreaterThan(1.5 * swing("push"));
  });
  test("粗算的公式和小模型差不到两成；轿跑的变化更大，方向一样", () => {
    const b = (TYRE.mu0 * TYRE.s) / TYRE.N0, d = (simple(STOCK).balance - simple(SWING).balance) / (shareOf(STOCK) - shareOf(SWING)), rough = 8 * b * 1.4 * REF.mass * G * (REF.cgHeight / REF.track) ** 2;
    expect(Math.abs(rough / d - 1)).toBeLessThan(0.2);
    for (const f of [simple, full]) { const ref = f(SWING).balance - f(STOCK).balance, coupe = f(SWING, COUPE).balance - f(STOCK, COUPE).balance; expect(ref).toBeLessThan(0); expect(coupe).toBeLessThan(1.2 * ref); }
  });
  test("重心抬高：前杆先是更管用，内侧前轮离地以后就不灵了", () => {
    const reach = (h: number) => { const car = { ...COUPE, cgHeight: h }; return full({ f: STEPS.f, r: STOCK.r }, car).balance - full({ f: 1, r: STOCK.r }, car).balance; };
    expect(reach(0.56)).toBeGreaterThan(reach(0.5)); expect(reach(TALL.cgHeight)).toBeLessThan(reach(0.5) / 5);
    expect(full({ f: STEPS.f, r: STOCK.r }, TALL).inner).toBeLessThan(1); expect(full({ f: 1, r: STOCK.r }, TALL).inner).toBeLessThan(50);
  });
  test("检查：调反了不算；手算四舍五入以后也能过；档位带进实验室", async () => {
    expect(checks.retry({ ...start, tries: [SWING] })).not.toBe(""); expect(mark(checks.stranger, 1.7).ok).toBe(true);
    expect(await render("again", reader({ arb: { bars: { f: 6, r: 3 } } }))).toContain("arb.f=6&amp;arb.r=3");
  });
});
