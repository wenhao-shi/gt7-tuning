import { describe, expect, test } from "bun:test";
import { buildCar } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { balance, limits, plain, used } from "../../model/car.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { axleGrip, grip, slipUse } from "../../model/tyre.ts";
import { checkChapter, integral } from "../../testing.tsx";
import { checks } from "./checks.ts";
import { firstShare, neutralShare, start, target } from "./start.ts";

const lam = Math.round(neutralShare() * 200) / 200, top = limits(plain(REF, lam));
checkChapter("whole", {
  said: {
    n100: "1.43", v100: "100 km/h", radius: "55 m", ninety: "4.3°", trackOverR: "3%", mu0: "1.5", s: "0.14", a: "1.71", bk: "0.059",
    peak: "14379 N", heavy: "6671 N", muLight: "1.65", muHeavy: "1.35", Wf: "6781 N", evenF: "10228 N", delta5: "2074 N", sum1: "3573 N",
    sum1kg: "364 kg", star: "0.51", starLimit: "1.40", flat: "−1.1%",
  },
  given: ["1.4 个 g", "1000 N", "2000 N", "6000 N", "0 走到后端的 1", "8°", "90%", "5%", "0.5", "0.65", "1 g"],
  done: { whole: { alpha: 4.3, delta: 2074, lam, n: Math.floor(Math.min(top.f, top.r) * 200) / 200 } },
});

const a = TYRE.mu0 * (1 + TYRE.s), b = (TYRE.mu0 * TYRE.s) / TYRE.N0, tyre = buildCar(DEFAULT_SETUP).tyre;
describe("整体：说法", () => {
  test("把刷毛一根根加起来，等于 1 − (1 − t)³", () => {
    for (const t of [0.05, 0.3, 0.536, 0.9, 1]) expect(integral((u) => Math.min(6 * t * u, 6 * u * (1 - u)), 0, 1)).toBeCloseTo(1 - (1 - t) ** 3, 6);
  });
  test("侧偏角和载荷的关系，就是实验室的轮胎", () => {
    for (const deg of [0, 0.5, 2, 4.3, 7.9, 8, 12]) expect(slipUse(TYRE, (deg * Math.PI) / 180)).toBeCloseTo(tyre.grab((deg * Math.PI) / 180), 10);
    for (const N of [500, 3531.6, 6671]) { expect(grip(TYRE, N)).toBeCloseTo(tyre.gripX(N, 0), 6); expect(grip(TYRE, N)).toBeCloseTo(a * N - b * N ** 2, 8); }
  });
  test("左右差 ±Δ，正好亏 2bΔ²，和压得多重无关", () => {
    for (const W of [5000, 6781, 9000]) for (const D of [0, 700, 2074]) expect(axleGrip(TYRE, W, 0) - axleGrip(TYRE, W, D)).toBeCloseTo(2 * b * D ** 2, 6);
  });
  test("两根轴的二次方程的解，就是代码对半找出来的极限", () => {
    const one = plain(REF, 0).moved(1), root = (W: number, share: number) => { const A = (2 * b * (share * one) ** 2) / W, C = a - (b * W) / 2; return (-1 + Math.sqrt(1 + 4 * A * C)) / (2 * A); };
    const Wf = REF.mass * G * REF.frontWeight, Wr = REF.mass * G - Wf;
    // 内侧轮还没离地的范围
    for (const share of [0.4, 0.51, 0.6, 0.64]) { const at = limits(plain(REF, share)); expect(at.f).toBeCloseTo(root(Wf, share), 8); expect(at.r).toBeCloseTo(root(Wr, 1 - share), 8); }
  });
  test("推到极端：不随载荷下降、没有重心高、前后一样，平衡都是 0", () => {
    const flat = { ...REF, tyre: { ...TYRE, s: 0 } }, low = { ...REF, cgHeight: 1e-6 };
    for (const share of [0.3, 0.5, 0.65]) expect(balance(limits(plain(flat, share)))).toBeCloseTo(0, 8);
    expect(balance(limits(plain({ ...REF, frontWeight: 0.5 }, 0.5)))).toBeCloseTo(0, 10);
    expect(balance(limits(plain(low, 0.3)))).toBeCloseTo(balance(limits(plain(low, 0.7))), 8);
  });
  test("内侧轮离地以后，这根轴分不到更多", () => {
    const Wf = REF.mass * G * REF.frontWeight;
    expect(used(plain(REF, 0.95), 1.2).f).toBeCloseTo((Wf * 1.2) / grip(TYRE, Wf), 10);
  });
  test("前一个实验的结果是后一个的起点；手算、四舍五入以后也能过", () => {
    expect(firstShare({ ...start, delta: 2074 })).toBe(0.58); expect(checks.load.then!(2074)).toEqual({ delta: 2074, lam: null }); expect(mark(checks.load, 2070).ok).toBe(true);
    expect(target({ ...start, lam: 0.505 }, { "whole/ends": true })).toBe(0.505); expect(target(start, {})).toBeCloseTo(0.51, 2);
    expect(checks.ends({ ...start, lam: 0.65, n: 1.5 })).toContain("前轴");
  });
});
