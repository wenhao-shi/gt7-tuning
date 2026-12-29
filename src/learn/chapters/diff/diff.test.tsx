import { describe, expect, test } from "bun:test";
import type { ReactNode } from "react";
import { drive, G, sampleAt, tyresOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { balance, limits, loads, used } from "../../model/car.ts";
import { at, CAUSES, carOf, carWith, engine, type At } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { RADIUS, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import { checkChapter, drawAt, mixed, reader, render } from "../../testing.tsx";
import arb, { EVERY } from "../arb/index.ts";
import tyre, { sideLeft } from "../tyre/index.ts";
import { gap, SPIN, STIFFER } from "./axle.ts";
import { curveOf } from "./back.tsx";
import { drawn } from "./drawn.ts";
import { Clamp, Ends, Gears, Law, Levels, locksAt, Paths, Phases, Welded, Where, Yaw } from "./figures.tsx";
import { MOMENTS } from "./force.tsx";
import { APEX_GAP, faceX, FACE_AT, FACES, GOAL, PIN, PIN_AT, RING, ringShift, RUB, SLOPE } from "./inside.ts";
import { edge, halves, holdOf, OPEN, standing, state, term, termFor, WELDED, type Hold } from "./model.ts";
import { need, PER_STEP, STOCK, weld } from "./numbers.ts";
import { start } from "./start.ts";
import { cells, effect, lab, outward, room, turnsOver } from "./sweep.ts";
import { about, beyond, clutchOf, endOf, EVEN, LEVELS as RANGE, LIMIT, pushOf, REACH, SAME, trials } from "./trials.ts";
import { gone, PASS } from "./turn.tsx";
import { PACE, QUARTER, rolls, RW, TIGHT } from "./turn.ts";

checkChapter("diff", {
  said: {
    rollsIn: "3.0 圈", rollsOut: "4.2 圈", goIn: "0.83 m", goOut: "1.17 m",
    slip20: "8.5%", slip55: "3.1%", slip130: "1.3%", stiffer: "1.4", path: "2418 N", weight: "735 N", need: "1683 N", lever: "0.32", saved: "137 N", owed: "447 N",
    savedHard: "1191 N", owedHard: "739 N", rub: "0.1", coastSlope: "35°", perStep: "0.0125", beta: "0.45", steps: "54 级", over: "71 m", small55: "+2.0%", by20: "+4.9",
    by130: "−3.4", entryOpen20: "−2.0%", entryOpen55: "−6.3%", entryOpen130: "−13.8%", entryNow20: "+10.2%", entryNow55: "+4.6%", entryNow130: "−4.3%", midOpen20: "−1.8%", midOpen55: "−1.5%", midOpen130: "−1.7%",
    midNow20: "+2.8%", midNow55: "−2.5%", midNow130: "−6.8%", exitOpen20: "−17.6%", exitOpen55: "−11.4%", exitOpen130: "−7.3%", exitNow20: "−25.3%", exitNow55: "−19.0%", exitNow130: "−15.7%", f0: "1.35",
    f0s: "1.33", r0: "1.35", r0s: "1.36", f5: "1.16", f5s: "1.29", r5: "0.98", r5s: "1.03", brakeLow: "+3.4%", brakeNow: "+10.2%", brakeHigh: "+11.0%",
    accelLow: "−13.7%", accelMidLow: "−0.1%", accelEntryLow: "+9.7%", held: "571 N", initLow: "+8.3%", initHigh: "+13.5%",
  },
  given: ["GT7", "GT3", "1 m", "20 m", "55 m", "130 m", "40 m", "90 m", "1.2 g", "0.5 g", "0.8 g", "0.3 g", "5 m", "每多 1，", "0 是两根轴", "tan 8°", "45°", "52°", "30°", "911", "296", "8 个", "4 个", "10 N·m", "45%", "65%", "1 N", "T/2L"],
  done: { diff: { n: 1.2, R: 55, accel: 54, initial: 20, at: 1.2 } },
});

const T = REF.track, RADII = [20, 30, 40, 55, 70, 90, 130], GRID = RADII.flatMap((R) => [0.5, 0.8, 1, 1.2, 1.3].map((n) => ({ R, n })));
/** 引擎里同一刻：只打开推车和差速器。焊死就是能扛住任意大 */
const engineAt = (R: number, n: number, preload?: number) => { const car = carWith(at({}, REF, R), ["push", "slant", "diff"]), c = preload === undefined ? car : { ...car, drive: { ...car.drive, diff: { preload, power: 0, coast: 0 } } }; return tyresOf(c)({ curvature: 1 / R, curvatureRate: 0, v2: n * G * R, ax: 0 }).now; };

describe("差速器：焊死的后轴", () => {
  test("两项加起来，就是用对半找解出来的推力差：全部弯、快慢、加速和松油门", () => {
    for (const { R, n } of GRID) for (const a of [-0.2, 0, 0.2]) { const s = state({ n: n * 0.8, R, a }, WELDED), h = halves(s, R); expect(Math.abs(h.path + h.weight - s.Pd)).toBeLessThan(1 + 0.001 * Math.abs(s.Pd)); }
  });
  test("解出来的力满足写下来的两个方程，也没有超出各自的圆", () => {
    for (const { R, n } of GRID) {
      const s = state({ n, R }, WELDED), i = (s.P + s.Pd) / 2, o = (s.P - s.Pd) / 2;
      expect(i / s.side.in - o / s.side.out).toBeCloseTo(gap(T, R, s.al), 2); expect(s.side.in + s.side.out).toBeCloseTo(s.F.r, -1);
      expect(Math.hypot(i, s.side.in)).toBeLessThanOrEqual(s.most.in + 1); expect(Math.hypot(o, s.side.out)).toBeLessThanOrEqual(s.most.out + 1);
    }
  });
  test("和引擎一样：焊死的、原始的，推力和左右差都对得上", () => {
    // 过了七成滑移的那几刻，引擎换了一种约定，不拿来比
    for (const { R, n } of GRID.filter((x) => x.n <= 1.2)) for (const [hold, preload] of [[WELDED, 1e9], [STOCK, undefined]] as const) {
      const { fx } = engineAt(R, n, preload), s = state({ n, R }, hold);
      expect(Math.abs(fx[2] + fx[3] - s.P)).toBeLessThan(12); expect(Math.abs(fx[2] - fx[3] - s.Pd)).toBeLessThan(25);
    }
  });
  test("毛根错开的差：不约掉打滑的那一点，和 T/R 差不到一成二", () => { for (const R of RADII) for (const push of [0, 0.05, 0.1]) { const k = 1 - push; expect(Math.abs((k * T) / R / (T / R) - 1)).toBeLessThan(0.12); } });
  test("实验里说的：匀速的中速弯内侧总推得多；20 m 翻不过来；130 m 极限前翻过来；越快差得越少", () => {
    let last = Infinity;
    for (let n = 0.4; n <= 1.33; n += 0.03) { const x = state({ n, R: RADIUS }, WELDED).Pd; expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(last); last = x; expect(state({ n, R: 20 }, WELDED).Pd).toBeGreaterThan(0); }
    for (const R of [130, 140, 150]) { expect(state({ n: 1, R }, WELDED).Pd).toBeGreaterThan(0); expect(state({ n: 1.33, R }, WELDED).Pd).toBeLessThan(0); }
  });
  test("松开油门，内侧总是拖得少；外侧的侧向力更大时，两项同向", () => { let both = 0; for (const R of RADII) for (const n of [0.35, 0.5, 0.7, 0.9, 1.1]) for (const a of [-0.1, -0.2, -0.3]) { const s = state({ n, R, a }, WELDED), h = halves(s, R); if (s.P >= 0) continue; expect(s.Pd).toBeGreaterThan(0); if (s.side.out > s.side.in) { both++; expect(h.path).toBeGreaterThan(0); expect(h.weight).toBeGreaterThan(0); } } expect(both).toBeGreaterThan(70); });
  test("前后和左右一样硬时，第一项小三成左右；翻过来的界线移到更急的弯，急弯和快弯的方向不变", () => {
    expect(STIFFER).toBeCloseTo(Math.tan(TYRE.full) / SPIN, 10); expect(1 - 1 / STIFFER).toBeGreaterThan(0.25); expect(1 - 1 / STIFFER).toBeLessThan(0.33);
    const by = (R: number) => { const w = at({}, REF, R), b = grow([arb.model, ...tyre.model], w); return balance(limits(grow([arb.model, ...tyre.model, termFor(1)], w))) - balance(limits(b)); };
    expect(by(20)).toBeGreaterThan(0.02); expect(by(130)).toBeLessThan(-0.02); expect(by(turnsOver())).toBeLessThan(0);
  });
});

describe("差速器：让外侧多推，划不划算", () => {
  test("按各自的抓地去分，两个轮子剩下的侧向力加起来最多", () => { for (const [i, o] of [[3000, 7500], [4500, 7600]] as const) for (const P of [1500, 4000, 7000]) { const left = (x: number) => sideLeft(i, x) + sideLeft(o, P - x), best = left((P * i) / (i + o)); expect(best).toBeCloseTo(Math.sqrt((i + o) ** 2 - P ** 2), 6); for (let k = 0; k <= 20; k++) expect(left((P * k) / 20)).toBeLessThanOrEqual(best + 1e-6); } });
  test("匀速时省的不够还，加速半个 g 时够；这时内侧轮已经在圆边", () => {
    for (const R of RADII) { const s = outward({ R }); expect(s.saved).toBeLessThan(s.owed); }
    const h = outward({ R: RADIUS, a: 0.5 }); expect(h.saved).toBeGreaterThan(h.owed);
    const n = edge("r", { R: RADIUS, a: 0.5 }, OPEN), s = state({ n, R: RADIUS, a: 0.5 }, OPEN, undefined, "r"); expect(s.P / 2 / s.most.in).toBeGreaterThan(0.95);
  });
  test("力矩平衡：两根轴合起来还是 m g n，绕重心的力矩抵消", () => { for (const { R, n } of GRID) { const { F, Pd } = state({ n, R }, WELDED), lr = WHEELBASE * REF.frontWeight, lf = WHEELBASE - lr; expect(F.f + F.r).toBeCloseTo(REF.mass * G * n, 4); expect(F.f * lf - F.r * lr).toBeCloseTo((Pd * T) / 2, -1); } });
});

describe("差速器：坡道和离合片", () => {
  test("面数、坡度、半径代进式子，正好是这辆车的两个比例；Cup 赛车和法拉利的说法方向一致", () => {
    const beta = (j: number, tan: number) => (RUB * j * FACE_AT) / (PIN_AT * tan), { diff } = carOf(at()).drive;
    expect(beta(FACES, SLOPE.ramp)).toBeCloseTo(diff.power, 10); expect(beta(FACES, SLOPE.coast)).toBeCloseTo(diff.coast, 10); expect(RUB).toBeGreaterThan(0.07); expect(RUB).toBeLessThan(0.13);
    expect(beta(8, 1) / beta(4, 1)).toBeCloseTo(2, 10); const deg = (d: number) => Math.tan((d * Math.PI) / 180); expect(beta(FACES, deg(30))).toBeGreaterThan(beta(FACES, deg(52)));
  });
  test("没有人推时，预紧还让两个后轮差那么多，把车头往弯外拧；预紧和坡道都是零才是开放式；有扭矩送进来，坡道无限硬才是焊死", () => {
    const { drive: { diff, wheelRadius } } = carOf(at()), car = carWith(at(), ["diff"]), still = (d: typeof diff) => tyresOf({ ...car, drive: { ...car.drive, diff: d } })({ curvature: 1 / RADIUS, curvatureRate: 0, v2: 1.2 * G * RADIUS, ax: 0 }).now;
    // 只打开差速器：没有拖拽，匀速时一点都不用推
    const held = still({ ...diff, power: 0, coast: 0 }), open = still({ preload: 0, power: 0, coast: 0 }); expect(held.fx[2] + held.fx[3]).toBeCloseTo(0, 6); expect(held.fx[2] - held.fx[3]).toBeCloseTo(diff.preload / wheelRadius, 6); expect(STOCK(0)).toBeCloseTo(diff.preload / wheelRadius, 9);
    expect(open.fx[2] - open.fx[3]).toBeCloseTo(0, 9); expect(((held.fy.f - open.fy.f) * WHEELBASE)).toBeCloseTo(((diff.preload / wheelRadius) * T) / 2, 0);
    expect(engine(at(), ["diff"]).balance).toBeGreaterThan(engine(at(), []).balance + 0.03);
    // 坡道再硬，没有扭矩就只剩预紧，比焊死差得远；有扭矩就锁住
    const stiff = still({ ...diff, power: 1e9, coast: 1e9 }), weld = still({ ...diff, preload: 1e9 }); expect(stiff.fx[2] - stiff.fx[3]).toBeLessThan(0.5 * (weld.fx[2] - weld.fx[3]));
    const hard: Hold = (P) => STOCK(0) + 1e9 * Math.abs(P), s = state({ n: 1.2, R: RADIUS }, hard); expect(s.Pd).toBeCloseTo(state({ n: 1.2, R: RADIUS }, WELDED).Pd, 3);
  });
  test("画面里十字轴一直贴着坡道：离斜面正好一个半径，不会穿进去", () => {
    for (const act of ["ramp", "coast"] as const) {
      const { pin, squeeze } = GOAL[act], s0 = pin * PIN_AT, x = ringShift(squeeze); let near = Infinity;
      for (let s = -0.03; s <= 0.03; s += 1e-5) near = Math.min(near, Math.hypot(s - s0, faceX(s) + x)); expect(Math.abs(near - PIN)).toBeLessThan(3e-4);
    }
    expect(APEX_GAP).toBeGreaterThan(0); expect(RING.back + ringShift(1)).toBeLessThan(0.06);
  });
  test("原始设定在中速弯里：慢的时候打滑，快到极限才锁住；加速灵敏度 54 级时正好在 1.2 g 锁住，少一级就不行", () => {
    const locked = (n: number, hold: Hold) => { const s = state({ n, R: RADIUS }, WELDED); return hold(s.P) >= s.Pd; };
    let was = false; for (let n = 0.4; n <= 1.33; n += 0.01) { const now = locked(n, STOCK); if (was) expect(now).toBe(true); was = now; } expect(was).toBe(true); expect(locked(1.2, STOCK)).toBe(false);
    const set = (level: number) => holdOf(at({ "diff.accel": level })); expect(locked(1.2, set(Math.ceil(need())))).toBe(true); expect(locked(1.2, set(Math.ceil(need()) - 1))).toBe(false);
    expect(carOf(at({ "diff.accel": 50 })).drive.diff.power - carOf(at({ "diff.accel": 49 })).drive.diff.power).toBeCloseTo(PER_STEP, 10); expect(weld().al).toBeLessThan(0.7 * TYRE.full);
  });
});

const near = (where: At, most = term.within) => expect(Math.abs(balance(limits(grow([arb.model, ...tyre.model, term], where))) - engine(where, ["push", "slant", "diff"]).balance)).toBeLessThanOrEqual(most);
describe("差速器：放回整车", () => {
  test("换进小模型以后和引擎差不到 0.1 个点：七个弯、防倾杆、三个滑块的全部范围", () => {
    for (const R of RADII) { for (const b of EVERY.filter((_, i) => i % 5 === 0)) near(at({ "arb.f": b.f, "arb.r": b.r }, REF, R)); for (const key of ["diff.accel", "diff.brake", "diff.initial"] as const) for (const v of [5, 20, 40, 60]) near(at({ [key]: v }, REF, R)); }
  });
  test("换一辆车：又轻又高、又重又矮，最多差四分之一个点", () => { for (const R of [20, 55, 130]) for (const mass of [1200, 1640]) for (const cgHeight of [0.38, 0.5]) for (const frontWeight of [0.44, 0.54]) near(at({}, { ...REF, mass, cgHeight, frontWeight }, R), 0.0025); });
  test("要四个轮子的载荷时，和小模型自己分的一样", () => { const m = grow([arb.model], at()); for (const n of [0.5, 1, 1.3]) { const N = loads(m, n), u = used(m, n); expect(N.fi + N.fo + N.ri + N.ro).toBeCloseTo(REF.mass * G, 6); expect(m.demand("r", n) / (grip(TYRE, N.ri) + grip(TYRE, N.ro))).toBeCloseTo(u.r, 10); } });
  test("不守七成的约定，快弯里前轴撑得更久，平衡更偏转向过度", () => { const at7 = edge("f", { R: 130 }, STOCK); expect(state({ n: at7, R: 130 }, STOCK).use.f).toBeLessThan(1); });
  test("急弯往转向不足，快弯往转向过度；界线两边各只有一个方向", () => { const x = turnsOver(); for (let R = 20; R <= 135; R += 5) if (Math.abs(R - x) > 3) expect(Math.sign(effect(R))).toBe(R < x ? 1 : -1); });
  test("别的六件事不管先开哪几件，40 m 以内总往转向不足，90 m 以上总往转向过度", () => {
    const rest = CAUSES.filter((c) => c !== "push" && c !== "slant" && c !== "diff");
    for (const R of [20, 40, 90, 130]) for (let set = 0; set < 1 << rest.length; set++) { const on = ["push" as const, "slant" as const, ...rest.filter((_, i) => (set >> i) & 1)], w = at({}, REF, R), by = engine(w, [...on, "diff"]).balance - engine(w, on).balance; expect(Math.sign(by)).toBe(R < 60 ? 1 : -1); }
  });
  test("给着油，两根轴都变好，前轴好得更多，先到头的还是后轴；和引擎同向", () => {
    const real = (axle: "f" | "r", a: number, open: boolean) => { const car = carWith(at(), ["push", "slant", "diff"]), t = tyresOf(open ? { ...car, drive: { ...car.drive, diff: { preload: 0, power: 0, coast: 0 } } } : car); let lo = 0.5, hi = 1.6; for (let i = 0; i < 25; i++) { const n = (lo + hi) / 2; if (t({ curvature: 1 / RADIUS, curvatureRate: 0, v2: n * G * RADIUS, ax: a * G }).slide(axle) < 1) lo = n; else hi = n; } return lo; };
    for (const a of [0, 0.2, 0.4, 0.5]) for (const axle of ["f", "r"] as const) for (const open of [true, false]) expect(Math.abs(edge(axle, { R: RADIUS, a }, open ? OPEN : STOCK) / real(axle, a, open) - 1)).toBeLessThan(0.02);
    for (const a of [0.4, 0.5]) { const by = (["f", "r"] as const).map((x) => edge(x, { R: RADIUS, a }, STOCK) - edge(x, { R: RADIUS, a }, OPEN)); expect(by[1]!).toBeGreaterThan(0.02); expect(by[0]!).toBeGreaterThan(by[1]!); expect(edge("r", { R: RADIUS, a }, STOCK)).toBeLessThan(edge("f", { R: RADIUS, a }, STOCK)); }
  });
});

describe("差速器：GT7 里怎么用", () => {
  const LEVELS = [5, 12, 20, 28, 36, 44, 52, 60], sweep = (key: "diff.accel" | "diff.brake" | "diff.initial", phase: "entry" | "mid" | "exit") => LEVELS.map((v) => cells(phase, { [key]: v }));
  const climbs = (rows: number[][], sign: 1 | -1) => rows.slice(1).forEach((r, i) => r.forEach((x, k) => expect(sign * (x - rows[i]![k]!)).toBeGreaterThan(-1e-3)));
  test("实验室：入弯三格都往转向不足，出弯三格都往转向过度，弯中慢弯和快弯相反；出弯时外侧或内侧谁推得多，看弯", () => {
    const { entry, mid, exit } = lab(); entry.now.forEach((x, i) => expect(x).toBeGreaterThan(entry.open[i]!)); exit.now.forEach((x, i) => expect(x).toBeLessThan(exit.open[i]!)); expect(mid.now[0]!).toBeGreaterThan(mid.open[0]!); expect(mid.now[2]!).toBeLessThan(mid.open[2]!);
  });
  test("减速灵敏度：越大入弯越推，一直同向；只动入弯；最后一段几乎没用", () => {
    const e = sweep("diff.brake", "entry"); climbs(e, 1); e[7]!.forEach((x, i) => { expect(x - e[0]![i]!).toBeGreaterThan(0.05); expect(x - e[6]![i]!).toBeLessThan(0.01); });
    for (const p of ["mid", "exit"] as const) sweep("diff.brake", p).forEach((r) => r.forEach((x, i) => expect(Math.abs(x - cells(p)[i]!)).toBeLessThan(1e-3)));
  });
  test("加速灵敏度：慢弯弯中越大越推，出弯越大越往转向过度；中速弯和快弯出弯，三十级以后不再变", () => {
    const mid = sweep("diff.accel", "mid"), exit = sweep("diff.accel", "exit"); climbs(mid.map((r) => [r[0]!]), 1); climbs(exit, -1);
    for (const v of [30, 40, 60]) for (const i of [1, 2]) expect(Math.abs(cells("exit", { "diff.accel": v })[i]! - cells("exit")[i]!)).toBeLessThan(2e-3);
  });
  test("刹着车时，加速灵敏度一点不起作用；入弯那一格动的那一点，是弯中能开得快了，同一处的车速变了", () => {
    const stock = carOf(at()), low = carOf(at({ "diff.accel": 5 })), entry = solve(DEFAULT_SETUP).table;
    CORNERS.forEach((c, i) => {
      const when = entry[i]!.cells.entry.at, a = sampleAt(drive(stock, c), when), b = sampleAt(drive(low, c), when), v2 = a.speed ** 2, curvature = a.ay / v2;
      for (const k of [1, 1.1, 1.2]) { const fx = (car: typeof stock) => tyresOf(car)({ curvature, curvatureRate: (a.yawAccel - a.ax * curvature) / v2, v2: v2 * k, ax: a.ax * k }).now.fx, y = fx(low); fx(stock).forEach((f, j) => { expect(f).toBeLessThan(0); expect(y[j]!).toBeCloseTo(f, 6); }); }
      const by = Math.abs(cells("entry", { "diff.accel": 5 })[i]! - cells("entry")[i]!); expect(by).toBeLessThan(0.006); if (i !== 1) { expect(b.speed).toBeGreaterThan(a.speed); expect(by).toBeGreaterThan(0.001); }
    });
  });
  test("加速灵敏度减到最小：三个弯出弯都是前轴少了余量，后轴几乎没多", () => { for (const i of [0, 1, 2]) { const now = room({}, i), low = room({ "diff.accel": 5 }, i); expect(low.f).toBeLessThan(now.f * 0.96); expect(low.r).toBeLessThan(now.r * 1.015); } });
  test("初始扭矩：入弯越大越推；慢弯动得最多", () => { const e = sweep("diff.initial", "entry"); climbs(e, 1); const by = [0, 1, 2].map((i) => e[7]![i]! - e[0]![i]!); expect(by[0]!).toBeGreaterThan(2.5 * Math.max(by[1]!, by[2]!)); });
  test("防倾杆在九格里都往同一边推", () => { for (const [key, sign] of [["arb.f", 1], ["arb.r", -1]] as const) for (const p of ["entry", "mid", "exit"] as const) cells(p, { [key]: 7 }).forEach((x, i) => expect(sign * (x - cells(p, { [key]: 1 })[i]!)).toBeGreaterThan(0)); });
  test("出弯那一刻，推力是往前的，松油门那一格是往回拖的", () => { const car = carOf(at()); CORNERS.forEach((c, i) => { const f = sampleAt(drive(car, c), solve(DEFAULT_SETUP).table[i]!.cells.exit.at); expect(f.ax).toBeGreaterThan(0); }); });
});

const steps = (from: number, to: number, by: number) => [...Array.from({ length: Math.floor((to - from) / by + 1e-9) + 1 }, (_, i) => from + i * by), to];
describe("差速器：实验里的那句话", () => {
  /** 前轴因为左右推得不一样，多出了多少侧向力 */
  const extra = (c: { n: number; R: number }, hold: Hold) => state(c, hold).F.f - state(c, OPEN).F.f, short = (s: string) => { expect(s.split("。").length).toBe(2); expect(s.split("，").length).toBeLessThanOrEqual(3); };
  test("apart：谁推得多、往哪边拧、比原来狠还是轻，弯和快慢的全部范围都对", () => {
    const was = extra({ n: start.n, R: start.R }, WELDED), seen = new Set<string>();
    for (const n of steps(0.4, LIMIT, 0.05)) for (const R of steps(20, 150, 5)) {
      const s = trials.apart.tell({ ...start, n, R }), { P, Pd, use } = state({ n, R }, WELDED), more = extra({ n, R }, WELDED); short(s);
      const full = use.f >= 1 ? "前轴" : use.r >= 1 ? "后轴" : ""; expect([n, R, /已经用满/.test(s)]).toEqual([n, R, full !== ""]); if (full) { seen.add(full); expect(s).toBe(`${full}已经用满，车开不到这么快。`); continue; }
      if (/几乎一样多/.test(s)) { seen.add("even"); expect(Math.abs(Pd)).toBeLessThanOrEqual(EVEN); expect(Math.abs(Pd)).toBeLessThan(0.1 * P); continue; }
      expect(s).toContain(about(Pd)); const inward = /往弯里拧/.test(s); expect(/^外侧反而多推/.test(s)).toBe(inward); expect(more < 0).toBe(inward); seen.add(inward ? "in" : "out");
      if (/更狠/.test(s)) { seen.add("more"); expect(more).toBeGreaterThan(was + 25); } else if (/轻一些/.test(s)) { seen.add("less"); expect(more).toBeLessThan(was - 25); } else if (!inward) expect(Math.abs(more - was)).toBeLessThan(40);
    }
    expect([...seen].sort()).toEqual(["even", "in", "less", "more", "out", "前轴", "后轴"]);
  });
  test("hold：锁没锁住、车头更推还是更肯转、几乎没变，三个滑块的全部范围都对", () => {
    const seen = new Set<string>(), stock = clutchOf(start);
    for (const n of steps(0.4, REACH, 0.15)) { const c = { n, R: RADIUS }, was = state(c, stock), weldF = state(c, WELDED).F.f; for (const accel of steps(5, 60, 11)) for (const initial of steps(5, 60, 11)) {
      const s = trials.hold.tell({ ...start, accel, initial, at: n }), hold = clutchOf({ accel, initial }), real = state(c, hold), { want, can } = standing(c, hold), by = real.F.f - was.F.f; short(s);
      // 差几十牛就锁住的地方，两种算法可能差一点
      if (Math.abs(can - want) > 40) expect(/锁在一起/.test(s)).toBe(Math.abs(real.Pd - real.weld) < 1);
      if (/更推/.test(s)) { seen.add("more"); expect(by).toBeGreaterThan(15); } else if (/更肯转/.test(s)) { seen.add("less"); expect(by).toBeLessThan(-15); } else { seen.add("same"); expect(Math.abs(by)).toBeLessThan(45); }
      if (/锁在一起/.test(s)) expect(Math.abs(real.F.f - weldF)).toBeLessThan(15);
    } }
    expect([...seen].sort()).toEqual(["less", "more", "same"]);
    for (const n of steps(0.4, REACH, 0.03)) { const s = trials.hold.tell({ ...start, at: n }), c = { n, R: RADIUS }, f = state(c, stock).F.f, w = state(c, WELDED).F.f; short(s); if (/没有焊死那么推/.test(s)) expect(f).toBeLessThan(w); else { expect(s).toContain("和焊死一样推"); expect(Math.abs(f - w)).toBeLessThan(1); } }
  });
  test("读数和句子用的是真的解出来的左右差，不是拿焊死时的推力去夹：全部范围都对，打滑时总比“扛得住”略小", async () => {
    let gap = 0;
    for (const n of steps(0.4, REACH, 0.15)) for (const accel of steps(5, 60, 11)) for (const initial of steps(5, 60, 11)) {
      const c = { n, R: RADIUS }, hold = clutchOf({ accel, initial }), real = state(c, hold), { locked, want, can } = standing(c, hold), x = pushOf(n, { accel, initial }); expect(x).toBe(real.Pd);
      expect(x).toBeLessThan(Math.min(want, can) + 0.1); if (!locked) gap = Math.max(gap, can - x); if (locked && can - want > 2) expect(Math.abs(x - want)).toBeLessThan(0.1);
      const by = x - pushOf(n, start), s = trials.hold.tell({ ...start, accel, initial, at: n }); if (accel !== start.accel || initial !== start.initial) expect(s.includes("几乎一样推")).toBe(Math.abs(by) < SAME); expect(s).not.toContain("后轮还在打滑");
    }
    expect(gap).toBeGreaterThan(20); expect(gap).toBeLessThan(35); expect(Math.round(pushOf(start.at, start))).toBe(1303);
    const page = await render("diff", reader({ diff: {} })), read = page.slice(page.indexOf("内侧真的多推")); expect(read.slice(0, 400)).toMatch(/1,?30[23] N/);
  });
  test("开不到的那一段：句子、线的尽头、现在的点，在滑块的同一格上变", async () => {
    for (const R of [20, 30, 40, 55, 140, 150]) { const end = endOf(R)!, near = Math.floor(end.n * 100) / 100; for (const n of [near, near + 0.01]) {
      const { use } = state({ n, R }, WELDED), over = n > near, page = await render("diff", reader({ diff: { n, R } })), fig = page.slice(page.indexOf('id="diff/fig-apart"'), page.indexOf('id="diff/fig-yaw"'));
      expect([R, n, use.f >= 1 || use.r >= 1]).toEqual([R, n, over]); expect([R, n, /已经用满/.test(trials.apart.tell({ ...start, n, R }))]).toEqual([R, n, over]);
      expect([R, n, /data-beyond/.test(fig), /<circle class="past"/.test(fig), /<circle class="now"/.test(fig)]).toEqual([R, n, over, over, !over]);
      const red = [...fig.matchAll(/<path class="line b" d="(M[^"A]*)"/g)].at(-1)![1]!, stop = +red.slice(red.lastIndexOf("L") + 1).split(" ")[0]!, at = +/<circle class="(?:past|now)" cx="([\d.]+)"/.exec(fig)![1]!; expect([R, n, at > stop + 0.06]).toEqual([R, n, over]); expect(fig).toContain(`${end.axle === "f" ? "前轴" : "后轴"}先用满`);
    } }
    for (const R of [70, 100, 130]) expect(endOf(R)).toBeUndefined();
    for (const R of [130, 140, 150]) expect(state({ n: (endOf(R)?.n ?? LIMIT) - 0.005, R }, WELDED).Pd).toBeLessThan(0);
  });
  test("每个预设都开得到；hold 的滑块到头，离合片怎么调两根轴都还没用满，再快一格焊死的就不行", () => {
    for (const { set } of trials.apart.presets) expect(beyond({ ...start, ...set })).toBeUndefined();
    for (const accel of steps(5, 60, 11)) for (const initial of steps(5, 60, 11)) { const { use } = state({ n: REACH, R: RADIUS }, clutchOf({ accel, initial })); expect(Math.max(use.f, use.r)).toBeLessThan(1); }
    expect(beyond({ n: REACH, R: RADIUS })).toBeUndefined(); expect(beyond({ n: REACH + 0.01, R: RADIUS })).toBe("f");
  });
  test("预设：原始就是开头的数；刚好锁住的那一级，少一级就锁不住；预紧加满锁得更早；都最松一直打滑", () => {
    const [stock, just, full, loose, fast] = trials.hold.presets.map((p) => ({ ...start, ...p.set })), locked = (h: typeof start) => standing({ n: h.at, R: RADIUS }, clutchOf(h)).locked;
    for (const t of [trials.apart, trials.hold]) expect({ ...start, ...t.presets[0]!.set }).toEqual(start);
    expect([stock, just, full, loose, fast].map((h) => locked(h!))).toEqual([false, true, true, false, true]); expect(locked({ ...just!, accel: just!.accel - 1 })).toBe(false);
    const from = (h: typeof start | undefined) => locksAt(clutchOf(h!)); expect(from(full)!).toBeLessThan(from(just)!); expect(from(just)!).toBeLessThan(from(stock)!); expect(from(loose)).toBeUndefined();
    for (const h of [stock, just, full]) { const n = from(h)!, s = state({ n, R: RADIUS }, WELDED); expect(Math.abs(clutchOf(h!)(s.P) - s.Pd)).toBeLessThan(12); }
    expect(full!.initial).toBe(RANGE.max); expect(loose!.accel).toBe(RANGE.min);
    for (const { name, set } of trials.apart.presets) { const m = /([\d.]+) (m|g)/.exec(name); if (m) expect(m[2] === "m" ? set.R : set.n).toBe(Number(m[1])); }
  });
  test("初始扭矩把整条线抬高同样多；坡道的 β 更小，锁住的地方更靠近极限", () => {
    const a = clutchOf({ accel: 36, initial: 20 }), b = clutchOf({ accel: 36, initial: 60 }); for (const P of [200, 1000, 3000]) expect(b(P) - a(P)).toBeCloseTo(b(0) - a(0), 9);
    expect(locksAt(clutchOf({ accel: 25, initial: 20 }))!).toBeGreaterThan(locksAt(a)!);
  });
});

describe("差速器：钉住的图", () => {
  const nine = Array(3).fill(["1", "2"]) as [string, string][], FIGURES: [string, ReactNode, number][] = [["paths", <Paths />, 3], ["gears", <Gears />, 2], ["welded", <Welded />, 3], ["yaw", <Yaw />, 3], ["clamp", <Clamp />, 2], ["law", <Law />, 2], ["where", <Where />, 1], ["phases", <Phases say={{ entry: nine, mid: nine, exit: nine }} />, 1], ["ends", <Ends say={[...nine, ["1", "2"]]} />, 1], ["levels", <Levels />, 3]];
  test("换屏的时候，两屏的字不叠在一起", () => { for (const [name, el, n] of FIGURES) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("每一刻都画得出来，字都在画面里面；归它定义的字母都标着", () => {
    for (const [name, el, n] of FIGURES) { const marked = new Set<string>();
      for (let t = 0; t <= n - 1; t += 0.25) {
        const html = drawAt(el, t), [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(html)!; expect([name, t, /NaN|undefined|Infinity/.test(html)]).toEqual([name, t, false]);
        for (const [, x, y] of html.matchAll(/<text[^>]*? x="([-\d.]+)" y="([-\d.]+)"/g)) expect([name, t, +x! >= 0 && +x! <= +w! && +y! >= 12 && +y! <= +h!]).toEqual([name, t, true]);
        for (const [, s] of html.matchAll(/data-s="diff\/(\w+)"/g)) marked.add(s!);
      }
      for (const [s, where] of Object.entries(drawn)) if (where === name) expect([name, s, marked.has(s)]).toEqual([name, s, true]);
    }
  });
  test("掉头的图：轮子滚的圈数乘周长就是弧长，走完正好一个直角；齿轮两边合起来是壳体的两倍，快慢之比就是两条路之比", () => {
    for (const s of [-1, 1] as const) expect(rolls(s) * 2 * Math.PI * RW).toBeCloseTo(((TIGHT + (s * T) / 2) * Math.PI) / 2, 6); expect((QUARTER * PACE) / TIGHT).toBeCloseTo(Math.PI / 2, 9);
    for (const t of [0.2, 0.6, 1].map((x) => x * PASS)) { expect(gone(-1, t) + gone(1, t)).toBeCloseTo(2 * gone(0, t), 9); expect(gone(1, t) / gone(-1, t)).toBeCloseTo(rolls(1) / rolls(-1), 9); }
  });
  test("坡道图里往外撑的箭头和往下压的一样长，因为给油一面正好 45°；整车图里谁推得多，三屏都和正文一样", () => {
    expect(SLOPE.ramp).toBeCloseTo(1, 9); const [steady, lift, hard] = MOMENTS(); expect(steady!.in).toBeGreaterThan(Math.abs(steady!.out)); expect(lift!.in).toBeLessThan(0); expect(lift!.out).toBeLessThan(lift!.in); expect(hard!.out).toBeGreaterThan(hard!.in); expect(hard!.in).toBeGreaterThan(0);
  });
  test("三个滑块的图：写着不动、几乎不动的线真的不动，讲的那条动得多", () => {
    const span = (...a: Parameters<typeof curveOf>) => { const y = curveOf(...a).map(([, b]) => b); return Math.max(...y) - Math.min(...y); };
    expect(span("diff.brake", "exit", 1)).toBeLessThan(1e-3); expect(span("diff.accel", "entry", 0)).toBeLessThan(0.012); expect(span("diff.initial", "exit", 1)).toBeLessThan(0.005);
    expect(span("diff.brake", "entry", 0)).toBeGreaterThan(0.05); expect(span("diff.accel", "mid", 0)).toBeGreaterThan(0.025); expect(span("diff.accel", "exit", 1)).toBeGreaterThan(0.05); expect(span("diff.initial", "entry", 0)).toBeGreaterThan(0.05);
  });
});
