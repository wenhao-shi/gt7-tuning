import { describe, expect, test } from "bun:test";
import { G, tyresOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { radian } from "../../kit/format.ts";
import { balance, limits, type Terms } from "../../model/car.ts";
import { at, CAUSES, carOf, carWith, engine, type At } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { RADIUS, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import { checkChapter, integral } from "../../testing.tsx";
import arb, { EVERY } from "../arb/index.ts";
import camber from "../camber/index.ts";
import links from "../links/index.ts";
import spring from "../spring/index.ts";
import { both, pull } from "./bristle.ts";
import { checks } from "./checks.ts";
import { coastEdge, coasting, edge, spare, wheels } from "./drive.ts";
import { atExit, atSteady, exitMoment, exits, medium, rearNow, why } from "./exit.ts";
import { honest, planar } from "./honest.ts";
import { sideLeft, slipFor, term, termFor } from "./model.ts";
import { apart, EASED, full, small, top } from "./numbers.ts";
import { start } from "./start.ts";

checkChapter("tyre", {
  said: {
    coast: "0.17 g", inner: "1860 N", innerMost: "2975 N", half: "87%", tenth: "1297 N", tenthShare: "44%", apart: "2%", apart80: "6%", area: "1.15 m²", p10: "1025 N", p13: "2053 N", times: "2.0",
    nTenth: "1.347", nr0: "1.432", nr1: "1.353", nf: "1.349", P: "3175 N", frontPart: "40%", each: "1588 N", lostIn: "458 N", lostOut: "168 N",
    lost: "626 N", uneven: "389 N", B1: "+0.4%", real1: "+0.4%", by: "−5.8", step: "−4.6", honestR: "1.368", honestB: "+1.3%", honestA: "7°", P5: "2245 N", by5: "−2.9", by9: "−6.4", fwd: "+17.3%", softB: "+0.6",
    gain: "0.17 g", naive: "0.07 g", gain2: "0.10 g", coastB: "−4.6%", exitTimes: "1.7", exitLoss: "2.2", exitOuter: "73%", exitSaved: "68%", mid: "−19.0%", 
    yaw: "−8.2",
    exitShare: "51%",
    stockIn: "+4.6%", stockMid: "−2.5%", bestIn: "+10.5%", bestMid: "+2.1%", bestOut: "−14.5%", lockIn: "+4.6%", lockMid: "−2.5%", lockOut: "−13.7%", wingIn: "+9.7%", wingMid: "+1.0%", wingOut: "−14.7%",
  },
  given: ["GT7", "GT3", "1 m", "1.0 g", "1.3 g", "8°", "5°", "9°", "90°", "5%", "95%", "0.2 g", "1 个点"],
  done: { tyre: { push: 1297, alpha: 8, n: 1.345, ax: 0.17, nx: 1.28 } },
});

const before = (where: At) => limits(grow([arb.model], where)), cruise = tyresOf(carWith(at(), ["push"])), moment = (n: number, a = 0) => cruise({ curvature: 1 / RADIUS, curvatureRate: 0, v2: n * G * RADIUS, ax: a * G });
describe("轮胎：刷毛和圆", () => {
  test("把往两个方向歪的刷毛一根根加起来，就是写出来的式子；不管朝哪边，最大都一样", () => {
    const full = Math.tan(TYRE.full);
    for (const size of [0.02, 0.07, 0.12, 0.2]) for (const way of [0, 0.4, 1, 1.5]) {
      const sx = size * Math.sin(way), sy = size * Math.cos(way), t = size / full, p = pull(sx, sy);
      const one = (part: number) => integral((u) => { const want = 6 * t * u, most = 6 * u * (1 - u); return Math.min(want, most) * (part / size); }, 0, 1);
      expect(p.x).toBeCloseTo(one(sx), 5); expect(p.y).toBeCloseTo(one(sy), 5); if (size >= full) expect(Math.hypot(p.x, p.y)).toBeCloseTo(1, 10);
    }
  });
  test("不推车时回到第一页的曲线，只差 tan α 和 α 那一点", () => { for (let d = 0; d <= 10; d += 0.5) expect(Math.abs(both(radian(d), 0).y - slipUse(TYRE, radian(d)))).toBeLessThan(0.005); });
  test("推一半还剩 87%；推得不多时推力加倍亏四倍，越靠近圆边越不止", () => {
    expect(sideLeft(1, 0.5)).toBeCloseTo(Math.sqrt(0.75), 12); const lost = (x: number) => 1 - sideLeft(1, x);
    expect(lost(0.1) / lost(0.05)).toBeCloseTo(4, 1); let last = 4; for (const x of [0.1, 0.2, 0.3, 0.4, 0.45, 0.5]) { const times = lost(2 * x) / lost(x); expect(times).toBeGreaterThan(last); last = times; } expect(last).toBeGreaterThan(7); for (const x of [0.1, 0.3, 0.5]) expect(Math.abs(x ** 2 / 2 / lost(x) - 1)).toBeLessThan(0.08);
  });
  test("实验室在圆里面的捷径：碰到圆边一样，里面差得不多，八成推力时差得多", () => {
    for (const fx of [0, 0.3, 0.6]) expect(both(radian(12), fx).y).toBeCloseTo(sideLeft(1, fx), 6);
    expect(apart(full().each / full().most.ri)).toBeLessThan(0.02); expect(apart(0.8)).toBeGreaterThan(0.05);
  });
});

describe("轮胎：匀速要推多少", () => {
  test("推力、侧偏角都和引擎一样", () => {
    for (const n of [0.4, 0.8, 1, 1.2, 1.3, 1.34]) { const { fx, slip } = moment(n).now, w = wheels(n); expect(Math.abs((fx[2] + fx[3]) / w.P - 1)).toBeLessThan(0.001); expect(Math.abs(slip.f / w.alf - 1)).toBeLessThan(0.002); expect(Math.abs(slip.r / w.alr - 1)).toBeLessThan(0.002); expect(fx[2]).toBeCloseTo(fx[3], 6); }
  });
  test("越接近极限涨得越陡", () => { let last = 0; for (let n = 0.4; n < 1.34; n += 0.05) { const slope = wheels(n + 0.01).P - wheels(n).P; expect(slope).toBeGreaterThan(last); last = slope; } });
  test("换进小模型以后和引擎差不到 0.1 个点：全部防倾杆、三个弯、下压力、车高、几种车", () => {
    const near = (where: At) => expect(Math.abs(balance(limits(grow([arb.model, term], where))) - engine(where, ["push"]).balance)).toBeLessThanOrEqual(term.within);
    for (const radius of [20, 55, 130]) {
      for (const b of EVERY) near(at({ "arb.f": b.f, "arb.r": b.r }, REF, radius));
      for (const f of [60, 140]) for (const r of [60, 140]) near(at({ "aero.f": f, "aero.r": r }, REF, radius));
      for (const f of [40, 90]) for (const r of [60, 120]) near(at({ "ride.f": f, "ride.r": r }, REF, radius));
      for (const mass of [1200, 1640]) for (const cgHeight of [0.38, 0.5]) for (const frontWeight of [0.44, 0.54]) near(at({}, { ...REF, mass, cgHeight, frontWeight }, radius));
    }
  });
  test("轮子倒着时按椭圆扣：外倾的全部范围、三个弯都和引擎对得上，按圆就对不上；没有说往前能推多少，就是原来的圆", () => {
    const parts = [arb.model!, spring.model!, links.model!, camber.model!], circle = { ...term, replace: (m: Terms, where: At) => term.replace({ ...m, along: undefined }, where) };
    let round = 0;
    for (const radius of [20, 55, 130]) for (const f of [0, 3, 6]) for (const r of [0, 2.5, 6]) {
      const where = at({ "camber.f": f, "camber.r": r }, REF, radius), real = engine(where, ["squash", "lean", "links", "camber", "push"]).balance, off = (t: typeof term) => Math.abs(balance(limits(grow([...parts, t], where))) - real);
      expect(off(term)).toBeLessThan(0.001); round = Math.max(round, off(circle));
    }
    expect(round).toBeGreaterThan(0.005);
    const where = at(), plain = grow([arb.model!], where), same = term.replace(plain, where), told = term.replace({ ...plain, along: plain.grip }, where);
    for (const N of [0, 500, 3000, 6000]) expect(told.grip!("r", "out", N, 1.2)).toBe(same.grip!("r", "out", N, 1.2));
  });
  test("不管哪个次序，推车都是最大的一项，也总是往转向过度走", () => {
    const n = CAUSES.length, all = 1 << n, B = Array.from({ length: all }, (_, set) => engine(at(), CAUSES.filter((_, i) => (set >> i) & 1)).balance), me = CAUSES.indexOf("push");
    let orders = 0, beaten = 0;
    for (let set = 0; set < all; set++) if (!((set >> me) & 1)) expect(B[set | (1 << me)]!).toBeLessThan(B[set]!);
    const walk = (set: number, mine: number, other: number) => { if (set === all - 1) { orders++; if (other >= mine) beaten++; return; } for (let i = 0; i < n; i++) if (!((set >> i) & 1)) { const d = Math.abs(B[set | (1 << i)]! - B[set]!); if (i === me) walk(set | (1 << i), d, other); else walk(set | (1 << i), mine, Math.max(other, d)); } };
    walk(0, 0, 0); expect([orders, beaten]).toEqual([40320, 0]);
  });
});

describe("轮胎：省略的角度", () => {
  test("老实算的那一份，自己守恒：所有力每秒做的功加起来是零", () => {
    const lr = WHEELBASE * REF.frontWeight, lf = WHEELBASE - lr;
    for (const n of [0.8, 1.2, 1.35]) for (const deg of [3, 5, 7]) {
      const { th, st, Ff, across, air, P } = planar(n, radian(deg), RADIUS), ahead = Math.cos(th), Fy = (across * lf) / WHEELBASE;
      // 每个力乘上它作用的那一点的速度，速度以重心为 1
      const front = -Math.sin(th) + lf / RADIUS, rear = -Math.sin(th) - lr / RADIUS, work = P * ahead + Fy * rear - Ff * Math.sin(st) * ahead + Ff * Math.cos(st) * front - air;
      expect(Math.abs(work) / P).toBeLessThan(0.001);
    }
  });
  test("三个弯里都只差一两个点，都是我们把推车算重了，方向不变", () => {
    for (const radius of [20, 55, 130]) { const where = at({}, REF, radius), h = honest(radius), mine = balance(small(term, where)), true_ = h.r / h.f - 1; expect(true_).toBeGreaterThan(mine); expect(true_ - mine).toBeLessThan(0.018); expect(true_).toBeLessThan(balance(before(where)) - 0.025); expect(h.angle).toBeLessThan(8); }
  });
  test("全部滑动的角度从 5° 到 9°，推车总是往转向过度走，角度越小要推得越少", () => {
    let last = 0; for (const deg of [5, 6, 7, 8, 9]) { const by = balance(small(termFor(radian(deg)))) - balance(before(at())); expect(by).toBeLessThan(last); last = by; }
  });
});

describe("轮胎：放回整车", () => {
  test("后轴亏在哪里：内侧亏得多，前轮的账占四成，比左右压得不均还多", () => {
    const f = full(); expect(f.inner).toBeGreaterThan(2 * f.outer); expect(f.front / f.P).toBeGreaterThan(0.35);
    expect(f.inner + f.outer).toBeGreaterThan(2 * grip(TYRE, REF.mass * G * (1 - REF.frontWeight) / 2) - f.most.ri - f.most.ro); expect(slipFor(1)).toBe(TYRE.full);
  });
  test("加速和拐弯的两条线：和引擎差不到千分之八，先几乎贴着，后来后轴掉得快", () => {
    const find = (a: number, axle: "f" | "r") => { let lo = 0.5, hi = 1.6; for (let i = 0; i < 25; i++) { const n = (lo + hi) / 2; if (moment(n, a).slide(axle) < 1) lo = n; else hi = n; } return lo; };
    for (const a of [0, 0.1, 0.17, 0.3, 0.45]) for (const axle of ["f", "r"] as const) expect(Math.abs(edge(a, axle) / find(a, axle) - 1)).toBeLessThan(0.008);
    for (const a of [0.05, 0.1, 0.15]) expect(Math.abs(edge(a, "f") - edge(a, "r"))).toBeLessThan(0.006);
    for (const a of [0.25, 0.3, 0.4, 0.5]) expect(edge(a, "r")).toBeLessThan(edge(a, "f") - 0.02);
    // 先让出的最值钱
    let last = Infinity; for (let i = 1; i <= 5; i++) { const more = spare(top() * (1 - 0.05 * i)) - spare(top() * (1 - 0.05 * (i - 1))); expect(more).toBeLessThan(last); last = more; }
    expect(spare(EASED())).toBeGreaterThan(2 * (top() - EASED()));
  });
  test("四个轮子分着推：圆一样大时，不管推多少，两根轴加起来最多亏一半，推得越狠省得越多", () => {
    const lost = (x: number) => 1 - sideLeft(1, x); let last = 0.5; for (const x of [0.2, 0.4, 0.6, 0.8, 0.95]) { const part = (2 * lost(x / 2)) / lost(x); expect(part).toBeLessThan(last); last = part; } expect(last).toBeLessThan(0.35);
  });
  test("出弯和匀速用同一套计算比：加速度真的没变；少掉的侧向力比推力涨得快，不到平方；拿掉加速省得最多", () => {
    const e = atExit(), s = atSteady(), { ax, at: moment } = exitMoment(), m = moment(e.v2), times = e.total / s.total, lost = e.lost / s.lost;
    expect(e.speedUp / REF.mass).toBeCloseTo(ax, 9); expect(m.ax).toBe(ax); expect(tyresOf(carOf(at()))(m).slide("r")).toBeCloseTo(0.999, 6);
    // 按轮子一个个加：和引擎说后轴还剩多少对得上
    const t = tyresOf(carOf(at()))(m); expect(t.gripY[2] + t.gripY[3] - e.lost).toBeCloseTo(t.now.room.r, -1);
    expect(lost).toBeGreaterThan(times + 0.2); expect(lost).toBeLessThan(times ** 2 - 0.5);
    expect(e.push.out - s.push.out).toBeGreaterThan(2 * (e.push.in - s.push.in)); expect(e.most.in).toBeGreaterThan(1.1 * s.most.in);
    const calm = carOf(at()), still = { ...calm, aero: { ...calm.aero, areas: (f: number, r: number) => ({ ...calm.aero.areas(f, r), drag: 0 }) } };
    expect(rearNow({ ...m, ax: 0 }).lost).toBeLessThan(rearNow(m, still).lost / 2); expect(e.speedUp).toBeGreaterThan(e.scrub); expect(e.scrub).toBeGreaterThan(e.air);
  });
  test("出弯：三份推力加起来就是全部；拖拽是最大的原因；弹簧和防倾杆调到头也救不回来", () => {
    const e = atExit(), w = why(); expect(e.speedUp + e.scrub + e.air).toBeCloseTo(e.total, 0);
    for (const id of ["pedal", "airDrag", "yaw", "diff", "downforce"] as const) expect(Math.abs(w.slipDrag)).toBeGreaterThan(Math.abs(w[id]));
    const best = exits({ "spring.f": 380, "spring.r": 160, "arb.f": 6, "arb.r": 1 }); for (const x of best) expect(x).toBeLessThan(-0.09);
    for (const s of [{ "arb.f": 1 }, { "arb.r": 7 }, { "spring.f": 160 }, { "spring.r": 280 }]) exits({ ...DEFAULT_SETUP, ...s }).forEach((x, i) => expect(x).toBeLessThan(best[i]!));
  });
  test("中速弯：弹簧和防倾杆让出弯好多少，入弯就至少推头多少；加速灵敏度只动出弯；后下压力三段都动", () => {
    const was = medium(), by = (s: Parameters<typeof medium>[0]) => { const x = medium(s); return { entry: x.entry - was.entry, mid: x.mid - was.mid, exit: x.exit - was.exit }; };
    const hard = by({ "spring.f": 380, "spring.r": 160, "arb.f": 6, "arb.r": 1 }), lock = by({ "diff.accel": 5 }), wing = by({ "aero.r": 140 });
    expect(hard.entry).toBeGreaterThan(hard.exit); expect(lock.exit).toBeGreaterThan(hard.exit); expect(Math.abs(lock.entry)).toBeLessThan(0.001); expect(Math.abs(lock.mid)).toBeLessThan(0.001); expect(solve({ ...DEFAULT_SETUP, "diff.accel": 5 }).table[0]!.cells.mid.balance).toBeLessThan(solve(DEFAULT_SETUP).table[0]!.cells.mid.balance - 0.02); expect(wing.entry).toBeGreaterThan(0.03);
  });
  test("差速器松一点、后轮压重一点，三个弯的出弯都往回走", () => { const was = exits(); for (const s of [{ "diff.accel": 5 }, { "aero.r": 140 }]) exits(s).forEach((x, i) => expect(x).toBeGreaterThan(was[i]! + 0.015)); });
  test("换成前轮推，平衡往转向不足走；抓地变大，平衡只动一点", () => {
    expect(balance(small(termFor(TYRE.full, "f")))).toBeGreaterThan(balance(before(at())) + 0.05);
    for (const mu0 of [1.4, 1.6]) { const where = at({}, { ...REF, tyre: { ...TYRE, mu0 } }); expect(Math.abs(balance(small(term, where)) - balance(small()))).toBeLessThan(0.01); }
  });
  test("整脚松油门：后轮几乎没有多得，前轮多得多，平衡翻到转向过度", () => {
    const w = wheels(1.3, coasting(1.3)); expect(Math.abs(w.P)).toBeLessThan(1); expect(coastEdge("r") - edge(0, "r")).toBeLessThan(0.03); expect(coastEdge("r")).toBeGreaterThan(edge(0, "r")); expect(coastEdge("f") - edge(0, "f")).toBeGreaterThan(0.05); expect(coastEdge("r")).toBeLessThan(coastEdge("f"));
  });
  test("手算、四舍五入以后也能过；调过头有提示", () => {
    expect(mark(checks.circle, 1300).ok && mark(checks.steady, 2060).ok).toBe(true); expect(checks.circle.then!(1297)).toEqual({ push: 1297, alpha: 8 });
    expect(checks.throttle({ ...start, nx: 1.28, ax: 0.3 })).toContain("后轴"); expect(checks.throttle({ ...start, nx: 1.28, ax: 0.05 })).toContain("余量");
  });
});
