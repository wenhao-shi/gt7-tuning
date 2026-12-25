import { describe, expect, test } from "bun:test";
import { buildPath } from "../../../engine/index.ts";
import { benchOf } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { CAUSES, engine } from "../../model/gap.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import { checkChapter } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { withBars, EVERY } from "../arb/index.ts";
import { checks } from "./checks.ts";
import { backOf, brakeFollows, byHand, effect, full, fullSwing, GROUPS, HEIGHT, labCar, LAM, LUMP, pull, put, small, smallSwing, steps, table, withYaw, YAW } from "./lab.ts";
import { ARM, evenHeight, laden, loss, turnForce, yawOf } from "./model.ts";
import { scaleStrokes, SCALES_VIEW } from "./scales.ts";

checkChapter("ballast", {
  said: {
    lf: "1.37 m", fwas: "48.0%", fFore: "51.1%", fAft: "45.2%", gap: "0.36", own: "0.20", uneven: "0.16", etaF: "0.89", part: "6.9%", guess: "0.025",
    real: "0.020", t0: "6.26 s", t1: "6.69 s", even: "0.21 m",
    backSmall: "66%", backFull: "33%", costSlow: "1.7%", costFast: "3.2%", eF: "0.85", eR: "0.50", b: "5.95",
    nMid: "1.34", hand: "+2.0", smallBy: "+1.8", aftHalf: "+1.5", fullSlow: "+1.7", fullMid: "+2.1", fullFast: "+5.8",
    choreSlow: "−3.4", choreMid: "−3.1", choreFast: "−2.5", airSlow: "+1.9", airMid: "+2.0", airFast: "+5.1", lump: "0.97", yaw: "2400 kg·m²",
    two: "2486 kg·m²", yawMore: "6%", carPart: "147", rMid: "3.4%", bSlow: "+12.7", bMid: "+6.5",
    bFast: "+2.8", ySlow: "+10.6", yMid: "+6.0", yFast: "+2.2", yExit: "−8.2", apart: "1.55 m", iSlow: "+0.7",
    split: "70%", inGapB: "0.3", foreIn: "+2.6%", aftIn: "+7.0%", foreMid: "−1.0%", aftMid: "−3.1%", one: "29 mm",
    midS: "14 cm", midW: "6 cm", shove: "1402 N", lim200: "1.405", lim0: "1.460",
    reach: "1.2 m",
  },
  given: [
    "100 kg", "200 kg", "50 kg", "10 kg", "1440 kg", "100 加到 200 km/h", "0.43 m", "0.1 m", "39 m", "2.4 m", "2.63 m", "2400", "GT7", "GT3", "前 30", "0.94 到 1.24",
    "第 257A 条", "2024 年版", "250 × 180 mm", "M12", "2026 年 10 月的 1.72 版",
  ],
  done: { ballast: { height: 0.21, position: -50, apart: 1.55, s: 90 } },
});

const KGS = [50, 100, 150, 200], SPOTS = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50], RADII = CORNERS.map((c) => c.radius), H = REF.cgHeight;
const under = (height: number, kg = 100) => laden(REF, { kg, back: 0, height });
const rising = (xs: number[]) => xs.every((x, i) => !i || x > xs[i - 1]!);

describe("配重：四个数", () => {
  test("总重、前后分配和横摆惯量，和实验室装车时算的一样；重心越挪，前后两份加起来不变", () => {
    for (const kg of KGS) for (const p of SPOTS) {
      const { body } = labCar(kg, p), mine = put(p, kg, H), W = (f: number, m: number) => m * G * f;
      expect(mine.mass).toBe(body.mass); expect(mine.frontWeight).toBeCloseTo(body.frontWeight, 10); expect(mine.cgHeight).toBeCloseTo(H, 12); expect(yawOf(YAW, REF.mass, kg, backOf(p))).toBeCloseTo(body.yawInertia, 6);
      // [ballast/lever]
      expect(W(mine.frontWeight, mine.mass) - W(REF.frontWeight, REF.mass)).toBeCloseTo((kg * G * (ARM.r - backOf(p))) / WHEELBASE, 6);
    }
  });
  test("横摆惯量：两团质量加起来正好是 m·l_f·l_r；平行轴逐块加，和约化质量的写法一样", () => {
    const { mass } = REF, front = (mass * ARM.r) / WHEELBASE, rear = (mass * ARM.f) / WHEELBASE;
    expect(front * ARM.f ** 2 + rear * ARM.r ** 2).toBeCloseTo(mass * ARM.f * ARM.r, 6); expect(LUMP).toBeGreaterThan(0.94); expect(LUMP).toBeLessThan(1.24);
    for (const x of [-1.25, -0.4, 0, 1.1]) { const dx = (100 * x) / (mass + 100); expect(YAW + mass * dx ** 2 + 100 * (x - dx) ** 2).toBeCloseTo(yawOf(YAW, mass, 100, x), 8); }
  });
});

describe("配重：弯中", () => {
  test("扣掉的两份，加起来就是小模型的极限", () => {
    const a = REF.tyre.mu0 * (1 + REF.tyre.s);
    for (const p of SPOTS) for (const h of [0.1, 0.43]) { const car = put(p, 100, h), now = small(car); for (const x of ["f", "r"] as const) { const { own, uneven, moved } = loss(car, x, LAM, now[x]); expect(moved).toBeLessThan(1); expect(a - own - uneven).toBeCloseTo(now[x], 8); } }
  });
  test("只加重量：每个弯都更慢，弯越快亏得越多；直线的时间正比于质量", () => {
    for (const kg of KGS) { expect(rising(RADII.map((r) => 1 - full(put(0, kg, H), r).limit / full(REF, r).limit))).toBe(true); expect(pull(kg) / pull(0)).toBeCloseTo((REF.mass + kg) / REF.mass, 3); }
  });
  test("不管多重、放在哪里、多低，都比不加慢；一样重的时候，越低越快", () => {
    for (const kg of KGS) {
      for (const r of RADII) { for (const p of SPOTS) for (const h of [0, H]) expect(full(put(p, kg, h), r).limit).toBeLessThan(full(REF, r).limit); expect(rising([1, 0.7, 0.43, 0.2, 0].map((h) => full(under(h, kg), r).limit))).toBe(true); }
      expect(small(under(0, kg)).limit).toBeLessThan(small(REF).limit);
      for (const p of SPOTS) expect(effect(kg, p, 55).limit).toBeLessThan(0);
    }
  });
  test("分界高度：代进去两边相等；配重越轻，越接近重心高的一半", () => {
    const part = (h: number) => { const c = under(h); return c.mass * c.cgHeight ** 2; }; expect(part(HEIGHT)).toBeCloseTo(REF.mass * H ** 2, 8);
    expect(part(HEIGHT - 0.05)).toBeLessThan(REF.mass * H ** 2); expect(evenHeight(REF, 0.01)).toBeCloseTo(H / 2, 4);
  });
  test("一根轴压得更重，极限变低；内侧轮离地时为零", () => {
    const b = (REF.tyre.mu0 * REF.tyre.s) / REF.tyre.N0, limit = (W: number, D: number) => -0.5 * b * W - (2 * b * D ** 2) / W;
    for (const eta of [0, 0.5, 0.9, 1]) { const W = 6800, D = (eta * W) / 2; expect((limit(W + 1, D) - limit(W - 1, D)) / 2 / (-0.5 * b)).toBeCloseTo(1 - eta ** 2, 5); }
  });
  test("往前推：小模型一路更推头；手算比它多不到两成，完整计算在中速弯和快弯也一路更推头", () => {
    for (const kg of KGS) { expect(rising([...SPOTS].reverse().map((p) => small(put(p, kg)).balance))).toBe(true); for (const h of [H, HEIGHT]) for (const r of [55, 130]) expect(rising([...SPOTS].reverse().map((p) => full(put(p, kg, h), r).balance))).toBe(true); }
    expect(byHand().shift / smallSwing()).toBeGreaterThan(1); expect(byHand().shift / smallSwing()).toBeLessThan(1.2);
  });
  test("慢弯里先升后降，拐点来自差速器", () => {
    const go = (on: typeof CAUSES) => [...SPOTS].reverse().map((p) => full(put(p, 100, H), 20, on).balance), all = go(CAUSES);
    expect(SPOTS.length - 1 - all.indexOf(Math.max(...all))).toBe(SPOTS.indexOf(-30)); expect(rising(go(CAUSES.filter((c) => c !== "diff")))).toBe(true);
  });
  test("帮忙的让重的一头先滑，弯越快越大；活让轻的一头先滑，慢弯最强", () => {
    const none = fullSwing(55, []); expect(none).toBeCloseTo(smallSwing(), 3);
    const air = RADII.map((r) => fullSwing(r, ["air"]) - none); expect(air[0]).toBeGreaterThan(0); expect(rising(air)).toBe(true);
    const first = GROUPS[0]!.on, both = [...first, ...GROUPS[1]!.on], chore = RADII.map((r) => fullSwing(r, both) - fullSwing(r, first)); expect(rising(chore)).toBe(true); expect(Math.max(...chore)).toBeLessThan(0);
    expect(GROUPS.flatMap((g) => g.on)).toEqual(CAUSES);
    // 正文里的表：和图一样的次序，也是活越来越小、帮忙越来越大
    const by = (i: number) => RADII.map((r) => { const { from, to } = steps(r).rows[i]!; return to - from; }); expect(rising(by(1))).toBe(true); expect(Math.max(...by(1))).toBeLessThan(0); expect(rising(by(2))).toBe(true); expect(by(2)[0]).toBeGreaterThan(0);
  });
  test("小模型每个弯都一样，完整计算弯越快作用越大；慢弯和中速弯碰巧对得准", () => {
    const by = RADII.map((r) => fullSwing(r)); expect(rising(by)).toBe(true);
    for (const x of by.slice(0, 2)) expect(Math.abs(x - smallSwing())).toBeLessThan(0.004); expect(by[2]! / smallSwing()).toBeGreaterThan(3);
  });
});

describe("配重：入弯和出弯", () => {
  const mid = labCar(100), fore = labCar(100, -50), aft = labCar(100, 50), t = [mid, fore, aft].map(table);
  test("横摆惯量只在入弯、出弯起作用，入弯推头、出弯甩尾；弯中不变", () => {
    const more = table(withYaw(mid, YAW * 1.1)); more.forEach((row, i) => { expect(row.mid).toBeCloseTo(t[0]![i]!.mid, 5); expect(row.entry).toBeGreaterThan(t[0]![i]!.entry); expect(row.exit).toBeLessThan(t[0]![i]!.exit); });
    const front = table(withYaw(mid, fore.body.yawInertia)).map((row, i) => row.entry - t[0]![i]!.entry); expect(Math.max(...front)).toBe(front[0]!);
  });
  test("推到后面，每个弯入弯都更推头；刹车跟着重量挪，中速弯前后只差一点，慢弯剩不到三成，快弯反过来", () => {
    for (const i of [0, 1, 2]) expect(t[2]![i]!.entry).toBeGreaterThan(t[1]![i]!.entry);
    const [f, a] = [fore, aft].map((c) => table(brakeFollows(c))), left = [0, 1, 2].map((i) => (a![i]!.entry - f![i]!.entry) / (t[2]![i]!.entry - t[1]![i]!.entry));
    expect(left[0]).toBeGreaterThan(0); expect(left[0]).toBeLessThan(0.3); expect(Math.abs(left[1]!)).toBeLessThan(0.1); expect(left[2]).toBeLessThan(-0.5);
  });
  test("前轴多出的力，沿入弯一小段一小段平均，就是 κ·l_f/s_t", () => {
    for (const c of CORNERS) {
      const path = buildPath(c), v2 = 1.4 * G * c.radius, rate = path.curvatureRate.filter((_, i) => i * path.step >= path.marks.turnIn && i * path.step < path.marks.mid), mean = (rate.reduce((a, x) => a + x, 0) / rate.length) * v2;
      expect(turnForce(YAW, mean) / (1.4 * G * REF.mass * REF.frontWeight) / ((LUMP * ARM.f) / c.ease)).toBeCloseTo(1, 1);
    }
  });
  test("要多一成横摆惯量，得挂到前轮的前面去", () => { expect(checks.turn.answer).toBeGreaterThan(ARM.f); expect(100 * checks.turn.answer ** 2).toBeCloseTo(YAW * 0.1, 6); });
});

describe("配重：用法和画面", () => {
  test("加 200 kg 推到最前，这辆车弯中正好中性，可是极限低了一大截；防倾杆不加重量也调得到", () => {
    const heavy = full(put(-50, 200, H)); expect(Math.abs(heavy.balance)).toBeLessThan(0.0025); expect(full(REF).balance).toBeLessThan(-0.02); expect(Math.min(...EVERY.map((b) => Math.abs(engine(withBars(b)).balance)))).toBeLessThan(0.0025); expect(Math.max(...EVERY.map((b) => engine(withBars(b)).balance))).toBeGreaterThan(0);
    expect(Math.min(...EVERY.map((b) => engine(withBars(b)).limit))).toBeGreaterThan(heavy.limit);
  });
  test("照正文给的数手算、四舍五入以后也能过", () => {
    const by = ((5.95e-5 * ((100 * 9.81 * 2.4) / 2.63)) / (2 * 1.34)) * (1 - 0.85 ** 2 + 1 - 0.5 ** 2) * 100;
    expect([mark(checks.low, 0.21).ok, mark(checks.move, by).ok, mark(checks.move, 2).ok, mark(checks.turn, 1.55).ok]).toEqual([true, true, true, true]);
  });
  test("秤上的读数和实验室的试验台一样；线条图都在画面以内", () => {
    for (const p of SPOTS) expect(benchOf("ballast", { ...DEFAULT_SETUP, "ballast.mass": 100, "ballast.position": p }, "f").curves[0]!.law(100)).toBeCloseTo(put(p).frontWeight, 10);
    const see = project(SCALES_VIEW), wide = SCALES_VIEW.half[0] / SCALES_VIEW.half[1];
    for (const p of [-50, 0, 50]) for (const { at } of scaleStrokes(p)) for (const q of at) { const [x, y] = see(q); expect(Math.abs(y)).toBeLessThan(0.98); expect(Math.abs(x)).toBeLessThan(0.98 * wide); }
  });
});
