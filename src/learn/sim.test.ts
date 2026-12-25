import { describe, expect, test } from "bun:test";
import { stanceOf, tyresOf } from "../engine/index.ts";
import { buildCar, solve } from "../assembly/index.ts";
import { DEFAULT_SETUP, GT3 } from "../library/index.ts";
import { arbRate } from "../parts/index.ts";
import { barK, barRate, G, REF, setupOf, shareOf, simple, springK, STEPS, STOCK, TYRE, type Bars } from "./car.ts";
import { carOf, CAUSES, full, ladder, RADIUS, type CauseId } from "./gap.ts";
import { COUPE, EVERY, SWING, TALL } from "./numbers.ts";
import { balance, limits, moved, used } from "./sim/car.ts";
import { axleGrip, grip, slipUse } from "./sim/tyre.ts";

/* 正文里的式子，和实验室真正在用的零件规律、引擎对得上 */
const a = TYRE.mu0 * (1 + TYRE.s), b = (TYRE.mu0 * TYRE.s) / TYRE.N0, tyre = buildCar(DEFAULT_SETUP).tyre;
/** 中点法积分 */
const integral = (f: (x: number) => number, from: number, to: number, n = 4000) => { const h = (to - from) / n; let sum = 0; for (let i = 0; i < n; i++) sum += f(from + (i + 0.5) * h); return sum * h; };
const SOME: Bars[] = [STOCK, SWING, { f: STEPS.f, r: 1 }, { f: 1, r: 1 }, { f: STEPS.f, r: STEPS.r }];

describe("第一页", () => {
  test("式 1.5：把刷毛一根根加起来，等于 1 − (1 − t)³", () => {
    for (const t of [0.05, 0.3, 0.536, 0.9, 1]) expect(integral((u) => Math.min(6 * t * u, 6 * u * (1 - u)), 0, 1)).toBeCloseTo(1 - (1 - t) ** 3, 6);
  });
  test("侧偏角和载荷的关系，就是实验室的轮胎", () => {
    for (const deg of [0, 0.5, 2, 4.3, 7.9, 8, 12]) expect(slipUse(TYRE, (deg * Math.PI) / 180)).toBeCloseTo(tyre.grab((deg * Math.PI) / 180), 10);
    for (const N of [500, 3531.6, 6671]) { expect(grip(TYRE, N)).toBeCloseTo(tyre.gripX(N, 0), 6); expect(grip(TYRE, N)).toBeCloseTo(a * N - b * N ** 2, 8); }
  });
  test("左右差 ±Δ，正好亏 2bΔ²，和压得多重无关", () => {
    for (const W of [5000, 6781, 9000]) for (const D of [0, 700, 2074]) expect(axleGrip(TYRE, W, 0) - axleGrip(TYRE, W, D)).toBeCloseTo(2 * b * D ** 2, 6);
  });
  test("式 1.12 的解，就是代码对半找出来的极限", () => {
    const one = moved(REF, 1), root = (W: number, share: number) => { const A = (2 * b * (share * one) ** 2) / W, C = a - (b * W) / 2; return (-1 + Math.sqrt(1 + 4 * A * C)) / (2 * A); };
    const Wf = REF.mass * G * REF.frontWeight, Wr = REF.mass * G - Wf;
    // 内侧轮还没离地的范围
    for (const share of [0.4, 0.51, 0.6, 0.64]) { const at = limits(REF, share); expect(at.f).toBeCloseTo(root(Wf, share), 8); expect(at.r).toBeCloseTo(root(Wr, 1 - share), 8); }
  });
  test("推到极端：不随载荷下降、没有重心高、前后一样，平衡都是 0", () => {
    const flat = { ...REF, tyre: { ...TYRE, s: 0 } };
    for (const share of [0.3, 0.5, 0.65]) expect(balance(limits(flat, share))).toBeCloseTo(0, 8);
    expect(balance(limits({ ...REF, frontWeight: 0.5 }, 0.5))).toBeCloseTo(0, 10);
    expect(balance(limits({ ...REF, cgHeight: 1e-6 }, 0.3))).toBeCloseTo(balance(limits({ ...REF, cgHeight: 1e-6 }, 0.7)), 8);
  });
  test("内侧轮离地以后，这根轴分不到更多", () => {
    const u = used(REF, 0.95, 1.2), Wf = REF.mass * G * REF.frontWeight;
    expect(u.f).toBeCloseTo((Wf * 1.2) / grip(TYRE, Wf), 10);
  });
});

describe("第二页", () => {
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
    for (const bars of SOME) expect(ladder(bars, []).from.share).toBeCloseTo(shareOf(bars), 3);
  });
  test("两头一起硬一倍，λ 不变；只靠两根杆，到不了两头同时用满的地方", () => {
    expect((2 * (springK("f") + barK("f", 3))) / (2 * (springK("f") + barK("f", 3)) + 2 * (springK("r") + barK("r", 4)))).toBeCloseTo(shareOf(STOCK), 12);
    for (const s of EVERY) { expect(shareOf(s)).toBeGreaterThanOrEqual(shareOf(SWING)); expect(simple(s).balance).toBeGreaterThan(0); }
  });
});

describe("第三页", () => {
  test("八件事全关掉，完整的引擎就是小模型", () => {
    for (const bars of SOME) { const { from } = ladder(bars, []), mine = simple(bars); expect(Math.abs(from.balance - mine.balance)).toBeLessThan(0.0005); expect(Math.abs(from.limit - mine.limit)).toBeLessThan(0.0005); }
  });
  test("全打开，就是实验室中速弯弯中那一格", () => {
    // 实验室的弯是一段段画出来的，半径和 55 m 差一点点，平衡差在百分点的千分位以后
    for (const bars of SOME) { const cell = solve(setupOf(bars)).table[1]!.cells.mid; expect(full(bars).balance).toBeCloseTo(cell.balance, 4); expect(ladder(bars).steps.at(-1)!.balance).toBe(full(bars).balance); }
  });
  const turned = CAUSES.map((_, i) => [...CAUSES.slice(i), ...CAUSES.slice(0, i)]), by = (order: readonly CauseId[], id: CauseId, bars = STOCK) => ladder(bars, order).steps.find((s) => s.id === id)!.by;
  test("换打开的顺序：两头不变，推车总是最大的一项，差速器会变号", () => {
    for (const order of [...turned, ...turned.map((o) => o.toReversed())]) {
      const { from, steps } = ladder(STOCK, order);
      expect(from.balance + steps.reduce((sum, s) => sum + s.by, 0)).toBeCloseTo(full(STOCK).balance, 8);
      expect(steps.reduce((x, y) => (Math.abs(y.by) > Math.abs(x.by) ? y : x)).id).toBe("push");
    }
    expect(by(CAUSES, "diff")).toBeLessThan(-0.01); expect(by(["diff", ...CAUSES.filter((c) => c !== "diff")], "diff")).toBeGreaterThan(0.01);
  });
  test("每个原因的说法站得住", () => {
    const car = carOf(STOCK), n = full(STOCK).limit, front = n / (1 + full(STOCK).balance), tyres = (g: number) => tyresOf(car)({ curvature: 1 / RADIUS, curvatureRate: 0, v2: g * G * RADIUS, ax: 0 });
    // 后面的侧倾中心更高
    expect(car.axle.r.rollCenter).toBeGreaterThan(car.axle.f.rollCenter);
    // 外侧前轮离最好的倾斜角更近
    const [, fo, , ro] = tyres(n).lean, best = GT3.tyre.value.camberBest;
    expect(Math.abs(best - fo)).toBeLessThan(Math.abs(best - ro));
    // 匀速也要推车，而且前轮不推
    const at = tyres(front).now.fx; expect(at[0]).toBe(0); expect(at[1]).toBe(0);
    // 前轴快用满时，外侧后轮推得更多
    expect(at[3]).toBeGreaterThan(1.3 * at[2]);
    // 下压力后面更大，而且大得比重量的比例还多
    const { downF, downR } = stanceOf(car)(n * G * RADIUS, 0, n * G); expect(downR / (downF + downR)).toBeGreaterThan(1 - REF.frontWeight);
    // 轮胎压扁把前后拉近
    const at0 = ladder(STOCK).steps; expect(at0[1]!.share).toBeLessThan(at0[0]!.share);
  });
  test("动防倾杆：方向从来不反；轮胎压扁削弱它，差速器补回来一些", () => {
    const zero = simple(STOCK).balance, real = full(STOCK).balance;
    for (const s of EVERY) { const x = simple(s).balance - zero, y = full(s).balance - real; if (Math.abs(x) > 0.002) expect(Math.sign(y)).toBe(Math.sign(x)); }
    const hard = ladder({ f: STEPS.f, r: 1 }), soft = ladder(SWING), swing = (id: CauseId) => { const i = CAUSES.indexOf(id); return hard.steps[i]!.balance - soft.steps[i]!.balance; };
    expect(swing("squash")).toBeLessThan(0.7 * (hard.from.balance - soft.from.balance)); expect(swing("diff")).toBeGreaterThan(1.5 * swing("push"));
  });
  test("式 3.2 和小模型差不到两成；轿跑的变化更大，方向一样", () => {
    const d = (simple(STOCK).balance - simple(SWING).balance) / (shareOf(STOCK) - shareOf(SWING)), rough = 8 * b * 1.4 * REF.mass * G * (REF.cgHeight / REF.track) ** 2;
    expect(Math.abs(rough / d - 1)).toBeLessThan(0.2);
    for (const f of [simple, full]) { const ref = f(SWING).balance - f(STOCK).balance, coupe = f(SWING, COUPE).balance - f(STOCK, COUPE).balance; expect(ref).toBeLessThan(0); expect(coupe).toBeLessThan(1.2 * ref); }
  });
  test("重心抬高：前杆先是更管用，内侧前轮离地以后就不灵了", () => {
    const reach = (h: number) => { const car = { ...COUPE, cgHeight: h }; return full({ f: STEPS.f, r: STOCK.r }, car).balance - full({ f: 1, r: STOCK.r }, car).balance; };
    expect(reach(0.56)).toBeGreaterThan(reach(0.5)); expect(reach(TALL.cgHeight)).toBeLessThan(reach(0.5) / 5);
    expect(full({ f: STEPS.f, r: STOCK.r }, TALL).inner).toBeLessThan(1); expect(full({ f: 1, r: STOCK.r }, TALL).inner).toBeLessThan(50);
  });
});
