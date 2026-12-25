import { describe, expect, test } from "bun:test";
import { GT3 } from "../../../library/index.ts";
import { arbRate } from "../../../parts/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { used } from "../../model/car.ts";
import { engine } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { checkChapter, integral, reader, render } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { benchStrokes, BENCH_VIEW } from "./bench.ts";
import { checks } from "./checks.ts";
import { ACTS, GOAL, pose, strokes, viewOf } from "./mechanism.ts";
import { barK, barRate, EVERY, shareOf, simple, springK, STEPS, STOCK, SWING, term, withBars } from "./model.ts";

checkChapter("arb", {
  said: {
    kwF: "164 N/mm", kwR: "90 N/mm", KsF: "237", KsR: "130", springOnly: "0.646", fourth: "46%", upright: "11.3", tubeOnly: "263 N/mm", bladeFlat: "152 N/mm",
    soft: "96 N/mm", hard: "228 N/mm", times: "2.37", solid: "30.7 mm", heavier: "2.1", shear: "43 MPa", e: "0.62 m", half: "0.85 m", endF: "120 N/mm", squared: "0.53",
    atWheel: "64 N/mm", KbF: "93", KbR: "67", lam: "0.626", lamMin: "0.576", lamMax: "0.696", barPart: "30%", B: "+6.2%", lamSoft: "0.63", lamHard: "0.64", stiffer: "31%",
  },
  given: ["GT7", "90°", "0°", "D1", "D3", "D4", "D6", "1 弧度"],
  done: { whole: { lam: 0.51 }, arb: { step: 6, bars: SWING } },
});

describe("防倾杆：说法", () => {
  const E = 205e9, S = 79.3e9;
  test("从剪应变和弯曲一层层加起来，得到实验室的杆端刚度", () => {
    for (const axle of ["f", "r"] as const) {
      const s = GT3.arb[axle].value, J = integral((r) => 2 * Math.PI * r ** 3, s.od / 2 - s.wall, s.od / 2);
      const bend = (I: number) => integral((x) => (s.arm - x) ** 2 / (E * I), 0, s.arm), flat = integral((y) => s.width * y ** 2, -s.thick / 2, s.thick / 2), upright = integral((y) => s.thick * y ** 2, -s.width / 2, s.width / 2);
      for (let step = 1; step <= s.steps; step++) {
        const q = ((step - 1) / (s.steps - 1)) * (Math.PI / 2), soft = (s.arm ** 2 * s.length) / (2 * S * J) + Math.cos(q) ** 2 * bend(flat) + Math.sin(q) ** 2 * bend(upright);
        expect(barRate(axle, step) * soft).toBeCloseTo(1, 5); expect(barRate(axle, step)).toBe(arbRate(s, step));
      }
    }
  });
  test("算出来的 λ，就是引擎里只有弹簧和防倾杆时载荷真正的分法", () => {
    for (const bars of [STOCK, SWING, { f: STEPS.f, r: 1 }, { f: 1, r: 1 }, STEPS]) expect(engine(withBars(bars), []).share).toBeCloseTo(shareOf(bars), 3);
  });
  test("搬的载荷总数不变，亏的抓地却不是：换一种分法，两头加起来亏的也变，越均匀亏得越少", () => {
    const lost = (b: typeof STOCK) => { const l = shareOf(b); return l ** 2 + (1 - l) ** 2; }, all = EVERY.map(lost); expect(Math.max(...all) / Math.min(...all)).toBeGreaterThan(1.1); expect(lost(SWING)).toBeLessThan(lost(STOCK));
  });
  test("两头一起硬一倍，λ 不变；只靠两根杆，到不了两头同时用满的地方", () => {
    const f = springK("f") + barK("f", STOCK.f), r = springK("r") + barK("r", STOCK.r); expect((2 * f) / (2 * f + 2 * r)).toBeCloseTo(shareOf(STOCK), 12);
    for (const s of EVERY) { expect(shareOf(s)).toBeGreaterThanOrEqual(shareOf(SWING)); expect(simple(s).balance).toBeGreaterThan(0); }
  });
  test("内侧轮都踩着地时，哪头调硬，哪头就用掉得更多，另一头更少；离了地就没有用；分得多的那头不一定先滑", () => {
    const at = (b: typeof STOCK, n: number) => used(grow([term], withBars(b)), n);
    for (const b of EVERY) for (const a of ["f", "r"] as const) if (b[a] < STEPS[a]) { const o = a === "f" ? "r" : "f", up = { ...b, [a]: b[a] + 1 }, was = at(b, 1.2), now = at(up, 1.2); expect(now[a]).toBeGreaterThan(was[a]); expect(now[o]).toBeLessThan(was[o]); }
    expect(at({ f: 6, r: 1 }, 1.44)).toEqual(at({ f: 5, r: 1 }, 1.44));
    // 完整计算里，前轴分得多、亏得也多，先滑的却是后轴
    expect(engine(withBars(STOCK)).balance).toBeLessThan(0); expect(shareOf(STOCK)).toBeGreaterThan(0.6);
  });
  test("按正文给的数手算、四舍五入以后也能过；想要的 λ 来自读者前面调出来的", async () => {
    expect(mark(checks.bench, 2.4).ok && mark(checks.share, 0.576).ok).toBe(true);
    expect(await render("arb", reader({ whole: { lam: 0.53 } }, { passed: { "whole/ends": true } }))).toContain("0.53");
  });
});

describe("防倾杆：画面", () => {
  test("两轮一起抬，杆只跟着转；一高一低，抬起的一边往下压，落下的一边往上拉", () => {
    const up = pose(GOAL.heave), roll = pose(GOAL.roll); expect(up.bend).toEqual([0, 0]); expect(up.root[0]).toBe(up.root[1]!); for (const x of up.push) expect(x).toBeCloseTo(0, 12);
    expect(Math.abs(roll.bend[1])).toBeGreaterThan(0.05); roll.go.forEach((z, i) => expect(Math.sign(roll.push[i]!)).toBe(-Math.sign(z)));
  });
  test("线条图里，零件和力的箭头都在画面以内", () => {
    const inside = (view: typeof BENCH_VIEW, all: ReturnType<typeof strokes>) => { const see = project(view), wide = view.half[0] / view.half[1]; for (const { at } of all) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(0.95); expect(Math.abs(x)).toBeLessThan(0.98 * wide); } };
    // 转胳膊那一步只看一头，箭头要完整
    for (const { id } of ACTS) inside(viewOf(id), strokes(id).filter((s) => (id === "blade" ? s.as === "force" && s.at[0]![0] > 0 : s.as)));
    inside(BENCH_VIEW, benchStrokes().filter((s) => s.as));
  });
});
