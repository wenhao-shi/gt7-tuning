import { describe, expect, test } from "bun:test";
import { balanceTable, tyresOf } from "../../../engine/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { limits, plain, balance, type Terms } from "../../model/car.ts";
import { at as place } from "../../model/gap.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { axleGrip, grip, slipUse } from "../../model/tyre.ts";
import { checkChapter, mixed, render } from "../../testing.tsx";
import { barK, EVERY, STOCK } from "../arb/index.ts";
import { airDrag, dragArea, pushTerm, sideLeft, slantTerm, slipFor } from "../tyre/index.ts";
import { ARM, LUMP, YAW } from "../ballast/index.ts";
import { eigen, rollDamping } from "../damper/index.ts";
import { drive, ninety, reachIn, rollK, ROLL, springRoll, when } from "./drive.ts";
import { Bracket, Late, Relay, Rod, Soft, Toe } from "./figures.tsx";
import { EASY, edgeWith, growth, pushOnly, slipsAt } from "./lab.ts";
import { after, CALM, comeback, critical, fineEdge, grips, joint, lag, left, matrix, need, roots, smallEdge, speedAt, step, stiff, topOf, UNSEEN, type Pair } from "./model.ts";
import { HARD, flick, LIMP, topBalance } from "./numbers.ts";
import { holding, loss, runs, turnings } from "./late.tsx";
import { BENDS, grow, HELD_OFF, HUMAN, pulls, STEADY, steerAt, turning } from "./nudge.tsx";
import { POSE } from "./rod.tsx";
import { ASK, FLOOR, HELD, REST, start } from "./start.ts";
import { EVEN, firstOf, nineTenths, reached, rest, STILL, trials } from "./trials.ts";
import { chase, FLIP } from "./turn.tsx";
import { back, cloud, PAIRS, ratio, smallLost } from "./whole.tsx";

checkChapter("transient", {
  said: { springSoft: "160 N/mm", springF: "310", lostEasy: "10.1%", easyTopS: "1.29 g", easyTopM: "1.44 g", easyTopF: "1.66 g", easyEdgeS: "一直回得来", easyEdgeM: "一直回得来", easyEdgeF: "1.49 g", easyBS: "+10.7%", easyBM: "+4.1%", easyBF: "−2.6%", backS: "0.19 秒", backM: "0.38 秒", backF: "0.80 秒", kap: "0.97", cF: "318", cR: "314", c: "315", tau: "88 ms", nine: "0.20 秒", nineFast: "0.41 秒", way: "6 m", wayFast: "23 m", rearNine: "0.34 秒", whole: "0.21 秒", ease: "1.4 秒", relax: "18%", odd: "878 km/h", top0: "1.395", top1: "1.377", bal: "−2.6%", askF: "54.3", askR: "41.1", askV: "76 km/h", car: "95 km/h", edge: "1.27 g", edgeLost: "7.7%", edgeEven: "1.394 g", evenLost: "0.1%", edgeFast: "1.20 g", vSlow: "93 km/h", vFast: "144 km/h", hold: "108 km/h", rest: "3.0", own: "73.6", other: "4.4", full6: "1.29 g", full10: "1.26 g", BS: "+14.5%", topS: "1.28 g", edgeS: "一直回得来", BM: "+10.6%", topM: "1.39 g", edgeM: "一直回得来", BF: "+4.0%", topF: "1.63 g", edgeF: "一直回得来", lostSmall: "13.4%", lostPush: "9.4%", double95: "0.53 秒", double98: "0.30 秒", wait: "2.0 倍", shareA: "77%", shareB: "42%", lateEnd: "1.16 g", asideGap: "5 cm", aside: "4.0 m", turnGap: "1.3%", slipIn: "1.7°", slipOut: "2.1°", soft: "D1 / D7", stiff: "D6 / D1", tStock: "247 ms", tSoft: "258 ms", tStiff: "233 ms", tFi: "322 ms", tFo: "205 ms", tRi: "228 ms", tRo: "281 ms", tDa: "250 ms", tDb: "244 ms", tYa: "213 ms", tYb: "281 ms", eSoft: "1.39 g", eStiff: "一直回得来", eFi: "1.48 g", eFo: "1.50 g", eRi: "1.52 g", eRo: "1.38 g" },
  given: ["当成 1，", "1 弧度", "100 km/h", "200 km/h", "0.51", "0.46", "130 m", "1.25 g", "1.30 g", "1 个 g", "0.19 到 0.34 秒", "0.3 秒", "42 种", "42 对", "+1%", "负 1 个百分点", "0.3%", "150%", "10%", "0.05 秒", "2.5°", "0.1 秒", "0.2 秒", "0.8 g", "0.5°", "15%", "GT7", "GT3", "8°", "6°", "10°", "0.12 到 0.45 m", "1°", "57°", "方向在 0 秒", "从 100 到", "大 6 倍", "大 14 倍", "从 0 到 1", "1.2°", "1/s"],
  done: {},
});

const V = 100 / 3.6, rad = Math.PI / 180, lams = Array.from({ length: 21 }, (_, i) => 0.4 + i * 0.01);
const det = ([[a, b], [c, d]]: number[][]) => a! * d! - b! * c!, near = (a: number, b: number, part: number) => expect(Math.abs(a / b - 1)).toBeLessThan(part);
const at = (lam: number, n: number) => grips((x) => need(lam, x), n), first = (A: number[][]) => roots(A)[0].re;

describe("瞬态：方程", () => {
  test("一步一步走出来的，和解出来的一样：车头、车尾、第一下只有前轮", () => {
    const de = 0.01, dt = 1e-5; let f = de, r = 0;
    for (let i = 0; i * dt < 0.15; i++) { const w = (V * (de - f + r)) / WHEELBASE; f += (w - (CALM * f) / V) * dt; r += (w - (CALM * r) / V) * dt; }
    const s = step(V, 0.15), end = (V * de) / WHEELBASE;
    expect((V * (de - f + r)) / WHEELBASE / end).toBeCloseTo(s.turn, 3); expect((CALM * r) / (V * end)).toBeCloseTo(s.rear, 3); expect((CALM * f) / (V * end)).toBeCloseTo(s.front, 3);
    expect(step(V, 1e-6).rear).toBeLessThan(1e-8); expect(step(V, 1e-6).front).toBeGreaterThan(0.9 * (WHEELBASE * CALM) / V ** 2);
  });
  test("特征值的和、积，和直接解矩阵一样；κ 只把积放大缩小，不改正负", () => {
    for (const lam of lams) for (const n of [0.3, 0.9, 1.2, 1.3]) for (const v of [10, 27, 60]) {
      const c = at(lam, n), J = stiff(lam, n), A = matrix(J, v), [a, b] = roots(A), known = eigen(A), product = a.im ? a.re ** 2 + a.im ** 2 : a.re * b.re;
      expect(J[0]![0]! + J[1]![1]!).toBeGreaterThan(0); expect(det(J)).toBeGreaterThan(0);
      expect(a.re + b.re).toBeCloseTo(-(J[0]![0]! + J[1]![1]!) / v, 6); near(product, det(J) * (1 / v ** 2 + (1 / c.f - 1 / c.r) / WHEELBASE), 1e-3);
      expect(Math.max(...known.map((s) => s.re))).toBeCloseTo(a.re, 3);
      for (const k of [0.82, LUMP, 1.12]) { const [[p, q], [r, s]] = matrix(J, v, k) as [[number, number], [number, number]]; expect(p * s - q * r).toBeCloseTo(product / k, 5); }
    }
  });
  test("两头共用一次载荷转移：把弯的式子一步一步按时间走，偏差长多快由 J 说了算，只用 c_f、c_r 会慢半成以上", () => {
    // 不用切线：每一刻都解出此刻的载荷和两头的加速度，再走一小步
    const W = { f: REF.mass * G * REF.frontWeight, r: REF.mass * G * (1 - REF.frontWeight) }, lam = 0.46, n0 = 1.25, still = need(lam, n0), kick = 1e-5;
    for (const radius of [55, 130]) {
      const v = speedAt(n0, radius), dt = 2e-4; let f = still.f + kick, r = still.r + kick, n = n0;
      const pull = (a: "f" | "r", slip: number) => (axleGrip(TYRE, W[a], ((a === "f" ? lam : 1 - lam) * REF.mass * G * n * REF.cgHeight) / REF.track) * slipUse(TYRE, slip)) / W[a];
      const wheel = (WHEELBASE * G * n0) / v ** 2 + still.f - still.r;
      for (let i = 0; i < 3 / dt; i++) {
        for (let k = 0; k < 12; k++) n = REF.frontWeight * pull("f", f) + (1 - REF.frontWeight) * pull("r", r);
        const turn = (v * (wheel - f + r)) / WHEELBASE, [af, ar] = [G * pull("f", f), G * pull("r", r)]; f += (turn - af / v) * dt; r += (turn - ar / v) * dt;
      }
      const c = at(lam, n0), apart = matrix([[c.f, 0], [0, c.r]], v), real = (r - still.r) / kick;
      near(left(lam, radius, 3), real, 0.01); if (radius === 130) { near(roots(matrix(stiff(lam, n0), v))[0].re, 0.557, 2e-3); expect(first(apart)).toBeLessThan(0.95 * 0.557); expect(after(apart, { f: 1, r: 1 }, 3).r).toBeLessThan(0.9 * real); }
    }
  });
  test("J 的逆每一行加起来，就是 1/c_f 和 1/c_r：小模型每一种 λ，整车每一个弯", () => {
    const same = (J: number[][], c: { f: number; r: number }) => { near((J[1]![1]! - J[0]![1]!) / det(J), 1 / c.f, 2e-3); near((J[0]![0]! - J[1]![0]!) / det(J), 1 / c.r, 2e-3); };
    for (const lam of lams) for (const n of [0.5, 1, 1.25]) same(stiff(lam, n), at(lam, n));
    const car = buildCar(DEFAULT_SETUP); for (const radius of [20, 55, 130]) for (const part of [0.6, 0.9, 0.95]) { const n = edgeWith({}, radius).limit * part, s = slipsAt(car, speedAt(n, radius)); same(joint(s, n, 2e-3), grips((x) => s(x, x), n, 2e-3)); }
  });
  test("整车：偏差开始变大的地方，正好是临界车速给出的那个 g；两边一边在回来，一边在变大", () => {
    for (const setup of [EASY, { ...EASY, "arb.f": 1, "arb.r": 7 }, { "spring.f": 160, "spring.r": 240 }]) for (const radius of [130]) {
      const car = buildCar({ ...DEFAULT_SETUP, ...setup }), { edge, limit } = edgeWith(setup, radius), rate = (n: number) => growth(car, radius, n / limit);
      expect(rate(edge! - 5e-4)).toBeLessThan(0); expect(rate(edge! + 5e-4)).toBeGreaterThan(0);
    }
  });
  test("整车：一步一步按时间走，回来和长大都和 J 说的一样快", () => {
    for (const setup of [{}, EASY]) {
    const radius = 130, n0 = edgeWith(setup, radius).limit * 0.95, v = speedAt(n0, radius), slips = slipsAt(buildCar({ ...DEFAULT_SETUP, ...setup }), v), still = slips(n0, n0), J = joint(slips, n0, 2e-3), wheel = (WHEELBASE * G * n0) / v ** 2 + still.f - still.r, kick = 1e-4, dt = 1e-3;
    let f = still.f + kick, r = still.r + kick, a = n0, b = n0;
    for (let i = 0; i < 0.5 / dt; i++) {
      // 找出此刻两头各几个 g，让整车的侧偏角正好是 f、r
      for (let k = 0; k < 6; k++) { const now = slips(a, b), [x, y] = [(f - now.f) / G, (r - now.r) / G]; a += J[0]![0]! * x + J[0]![1]! * y; b += J[1]![0]! * x + J[1]![1]! * y; }
      const turn = (v * (wheel - f + r)) / WHEELBASE; f += (turn - (G * a) / v) * dt; r += (turn - (G * b) / v) * dt;
    }
    near((r - still.r) / kick, after(matrix(J, v), { f: 1, r: 1 }, 0.5).r, 0.03);
    }
  });
  test("和教科书的写法是同一组特征值，用的是参考车真正的横摆惯量", () => {
    const c = at(0.46, 1.2), Cf = c.f * REF.mass * REF.frontWeight, Cr = c.r * REF.mass * (1 - REF.frontWeight), M = Cr * ARM.r - Cf * ARM.f;
    const book = eigen([[-(Cf + Cr) / (REF.mass * V), -1 + M / (REF.mass * V ** 2)], [M / YAW, -(Cf * ARM.f ** 2 + Cr * ARM.r ** 2) / (YAW * V)]].map((row, i) => row.map((x, j) => (i === j ? x : -x)))), mine = roots(matrix([[c.f, 0], [0, c.r]], V, LUMP));
    expect(book.map((s) => s.re).sort((a, b) => a - b)[1]).toBeCloseTo(mine[0].re, 4); expect(book.map((s) => s.re).sort((a, b) => a - b)[0]).toBeCloseTo(mine[1].re, 4);
    expect(-M).toBeCloseTo(((c.f - c.r) * REF.mass * ARM.f * ARM.r) / WHEELBASE, 3);
  });
  test("碰歪以后的样子，和一步一步走出来的一样", () => {
    for (const [lam, radius] of [[0.46, 130], [0.56, 55]] as const) {
      const v = speedAt(1.25, radius), A = matrix(stiff(lam, 1.25), v), dt = 1e-4; let f = 1, r = 1;
      for (let i = 0; i < 1e4; i++) { const [df, dr] = [A[0]![0]! * f + A[0]![1]! * r, A[1]![0]! * f + A[1]![1]! * r]; f += df * dt; r += dr * dt; }
      expect(after(A, { f: 1, r: 1 }, 1).r).toBeCloseTo(r, 2);
    }
  });
  test("临界车速就是第一个特征值过零的地方，也是方向不用再多打的地方", () => {
    const c = at(0.46, 1.3), v = critical(c), wheel = (n: number) => { const s = need(0.46, n); return (WHEELBASE * G * n) / v ** 2 + s.f - s.r; };
    const J = stiff(0.46, 1.3); expect(first(matrix(J, v))).toBeCloseTo(0, 5); expect(first(matrix(J, v * 1.05))).toBeGreaterThan(0); expect(first(matrix(J, v * 0.95))).toBeLessThan(0);
    expect((wheel(1.3001) - wheel(1.2999)) / 2e-4).toBeCloseTo(0, 5);
  });
  test("前轴更硬的车从不来回摆", () => { for (const lam of lams) for (const n of [0.5, 1, 1.2, 1.3]) for (const v of [10, 30, 70]) { const c = at(lam, n); if (c.f > c.r) expect(roots(matrix(stiff(lam, n), v))[0].im).toBe(0); } });
});

describe("瞬态：回不回得来", () => {
  test("后轴先满，极限前一定有回不来的一段，弯越快越长；前轴先满，一直回得来", () => {
    for (const lam of [...lams, 0.505, 0.508, 0.511, 0.512, 0.515]) {
      const B = balance(limits(plain(REF, lam))); if (Math.abs(B) < 0.0003) continue;
      const [a, b, c] = [20, 55, 130].map((r) => smallEdge(lam, r));
      if (B > 0) expect([a, b, c]).toEqual([null, null, null]); else { expect(a!).toBeLessThan(topOf(lam)); expect(b!).toBeLessThan(a!); expect(c!).toBeLessThan(b!); }
    }
  });
  test("一句“都会自己回来”只说查过的地方：从低到最后查的那一点，特征值都是负的；0.51 再往上一丝就不是了", () => {
    const rate = (lam: number, part: number) => { const n = topOf(lam) * part, by = 1e-5; return critical(grips((x) => need(lam, x), n, by)) - speedAt(n, 55); };
    for (const lam of lams.filter((x) => smallEdge(x, 55) === null)) for (let part = 0.3; part < 1 - UNSEEN; part += 0.0007) expect(rate(lam, part)).toBeGreaterThan(0);
    expect(smallEdge(0.51, 55)).toBeNull(); expect(rate(0.51, 1 - UNSEEN)).toBeGreaterThan(0); expect(rate(0.51, 0.9995)).toBeLessThan(0);
    const at = fineEdge(0.51, 55)!; expect(at).toBeGreaterThan(topOf(0.51) * (1 - UNSEEN)); expect(at).toBeLessThan(topOf(0.51));
    for (const lam of [0.52, 0.56, 0.6]) expect(fineEdge(lam, 55)).toBeNull();
  });
  test("整车：平衡在 +1% 以上的，查到离极限 0.3% 的地方都回得来", () => {
    const stays = (setup: object, radius: number, part: number) => { const car = buildCar({ ...DEFAULT_SETUP, ...setup }), n = edgeWith(setup, radius).limit * part, tyres = tyresOf(car), v2 = n * G * radius; return critical(grips((x) => tyres({ curvature: (x * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip, n, 5e-4)) > Math.sqrt(v2); };
    for (const radius of [20, 55, 130]) for (const b of PAIRS) { const setup = { "spring.f": b.f, "spring.r": b.r }; if (edgeWith(setup, radius).balance < 0.01) continue; for (const part of [0.99, 0.994, 0.997]) expect([b, radius, part, stays(setup, radius, part)]).toEqual([b, radius, part, true]); }
  });
  test("默认设定和 42 种防倾杆，三个弯都是前轴先满，都回得来；弯越快，平衡越小，回得越慢", () => {
    for (const radius of [20, 55, 130]) for (const b of EVERY) { const e = edgeWith({ "arb.f": b.f, "arb.r": b.r }, radius); expect([b, radius, e.edge]).toEqual([b, radius, null]); expect(e.balance).toBeGreaterThan(0); }
    const car = buildCar(DEFAULT_SETUP), [a, b, c] = [20, 55, 130].map((r) => ({ B: edgeWith({}, r).balance, rate: growth(car, r, 0.98) })) as [{ B: number; rate: number }, { B: number; rate: number }, { B: number; rate: number }];
    expect(a.B).toBeGreaterThan(b.B); expect(b.B).toBeGreaterThan(c.B); expect(a.rate).toBeLessThan(b.rate); expect(b.rate).toBeLessThan(c.rate); expect(c.rate).toBeLessThan(0);
  });
  test("前弹簧放到最软：三个弯的极限都高了，只有快弯不再一直回得来，敢用的反而比原来少", () => {
    for (const radius of [20, 55, 130]) { const was = edgeWith({}, radius), now = edgeWith(EASY, radius); expect(now.limit).toBeGreaterThan(was.limit); expect(now.edge === null).toBe(radius !== 130); }
    expect(edgeWith(EASY, 130).edge!).toBeLessThan(edgeWith({}, 130).limit - 0.1); expect(EASY["spring.f"]).toBe(Math.min(...PAIRS.map((p) => p.f)));
  });
  test("42 对弹簧：平衡在 +1% 以上都回得来；负的都回不来，要退的大约是三四个百分点，再加平衡的两倍多；这样的几乎全在快弯", () => {
    const all = cloud(), gone = all.filter((e) => e.edge !== null); for (const e of all) { if (e.balance > 0.01) expect(e.edge).toBeNull(); if (e.balance < 0) { expect(e.edge).not.toBeNull(); expect(Math.abs(e.lost * 100 - back(e.balance * 100))).toBeLessThan(1.6); } }
    expect(gone.some((e) => e.balance > 0)).toBe(true); expect(gone.filter((e) => e.radius === 130).length).toBeGreaterThan(gone.length * 0.8); expect(gone.some((e) => e.radius === 20)).toBe(false);
    const wide = (list: number[]) => Math.max(...list) - Math.min(...list); expect(wide(all.filter((e) => e.radius === 130).map((e) => e.balance))).toBeGreaterThan(wide(EVERY.map((b) => edgeWith({ "arb.f": b.f, "arb.r": b.r }, 130).balance)));
  });
  test("用的那几条：快弯里后翼减到头、后弹簧加硬，都让后轴先满；收回来，或者前杆最硬后杆最软，又一直回得来", () => {
    for (const setup of [{ "aero.r": 0 }, { "spring.f": 160, "spring.r": 240 }]) expect(edgeWith(setup, 130).edge).not.toBeNull();
    for (const setup of [{ ...EASY, "arb.f": 6, "arb.r": 1 }, { "spring.f": 260 }]) expect(edgeWith(setup, 130).edge).toBeNull();
    for (const row of balanceTable(buildCar(DEFAULT_SETUP), CORNERS)) expect(row.cells.exit.balance).toBeLessThan(0);
  });
  test("差距几乎都来自轮子斜着的两件事：后轮还要推车，车头和车轮斜着", () => { const all = edgeWith(EASY, 130), one = pushOnly(all.balance, 130); expect(Math.abs(one.balance - all.balance)).toBeLessThan(0.001); expect(Math.abs(one.lost - all.lost)).toBeLessThan(0.01); });
  test("推车让警告来得晚，车头和车轮斜着让它来得早，合起来推车占上风：页面上的车，和旁边三对弹簧", () => {
    const R = 130, where = place({}, REF, R), W = REF.mass * G, a = WHEELBASE * (1 - REF.frontWeight), b = WHEELBASE - a, area = dragArea(where);
    // Term 问的是每根轴停在最好的角度时，看不出一路上怎么变软。这里照实解：匀速过弯，两根轴各斜多少。push、slant 各开各的，关掉的办法和 turn.ts 一样
    const angles = (lam: number, n: number, push: boolean, slant: boolean): Pair => {
      const air = airDrag(area, n * G * R); let f = 0.05, r = 0.05, P = 0, Ff = (W * n * b) / WHEELBASE, Fr = (W * n * a) / WHEELBASE;
      for (let i = 0; i < 300; i++) {
        const nose = slant ? r - b / R : 0, steer = slant ? f + a / R - nose : 0, m = n * Math.cos(nose), all = (W * m * REF.cgHeight) / REF.track, back = (W * n * Math.sin(nose) * REF.cgHeight) / WHEELBASE;
        const pair = (each: number, D: number) => [grip(TYRE, each + D), grip(TYRE, Math.max(each - D, 0))] as const, [fo, fi] = pair(((W * b) / WHEELBASE - back) / 2, lam * all), [ro, ri] = pair(((W * a) / WHEELBASE + back) / 2, (1 - lam) * all);
        const drag = Ff * Math.sin(f) + Fr * Math.sin(r), Y = W * m - (push ? air : -drag) * Math.sin(nose), twist = (REF.track / 2) * ((fo - fi) / (fo + fi)) * Math.sin(steer), c = Math.cos(steer);
        Ff = (Y * b) / (WHEELBASE * c - twist); Fr = Y - Ff * c;
        const toP = !push ? 0 : slant ? W * n * Math.sin(nose) + air * Math.cos(nose) + Ff * Math.sin(steer) : air + drag, toF = slipFor(Ff / (fo + fi)), toR = slipFor(Fr / (sideLeft(ro, P / 2) + sideLeft(ri, P / 2))), off = Math.abs(toF - f) + Math.abs(toR - r);
        f += (toF - f) / 2; r += (toR - r) / 2; P += (toP - P) / 2; if (off < 1e-10) break;
      }
      return { f, r };
    };
    /** 平衡调到 want 以后，从极限前几成起不再自己回来 */
    const lost = (want: number, push: boolean, slant: boolean) => {
      const on = [...(push ? [pushTerm()] : []), ...(slant ? [slantTerm] : [])], ends = (lam: number) => limits(on.reduce<Terms>((m, t) => ({ ...m, ...t.replace(m, where) }), plain(REF, lam)));
      let lo = 0.1, hi = 0.8; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (balance(ends(m)) < want) lo = m; else hi = m; }
      const l = ends(lo), top = Math.min(l.f, l.r); expect(Math.abs(balance(l) - want)).toBeLessThan(0.001); return 1 - comeback((n) => angles(lo, n, push, slant), top, R, 1e-3)! / top;
    };
    for (const setup of [EASY, { "spring.f": 180 }, { "spring.f": 160, "spring.r": 190 }, { "spring.f": 200, "spring.r": 210 }]) {
      const want = edgeWith(setup, R).balance, none = lost(want, false, false), push = lost(want, true, false), slant = lost(want, false, true), both = lost(want, true, true);
      expect(push).toBeLessThan(none - 0.03); expect(slant).toBeGreaterThan(none + 0.03); expect(both).toBeGreaterThan(push + 0.02); expect(both).toBeLessThan(none - 0.01);
      expect(Math.abs(both - pushOnly(want, R).lost)).toBeLessThan(0.015); // 照实解的，和引擎只打开这两件事对得上
    }
  });
  test("救车的延迟和偏差翻倍的时间差不多长：等完以后偏差是原来的两倍上下，所以只拿来比，不下结论", async () => {
    const rate = growth(buildCar({ ...DEFAULT_SETUP, ...EASY }), 130, 0.98); for (const wait of [0.19, 0.34]) { expect(Math.exp(rate * wait)).toBeGreaterThan(1.5); expect(Math.exp(rate * wait)).toBeLessThan(3); }
    expect(await render("transient")).not.toMatch(/来不及|比人的反应/);
  });
  test("同样的 g，临界车速和弯没有关系；poke 的答案只在一小段里", () => {
    expect(Math.abs(left(0.46, 55, 3))).toBeLessThan(0.3); expect(left(0.46, 130, 3)).toBeGreaterThan(1.5);
    const good = Array.from({ length: 41 }, (_, i) => 0.4 + i * 0.005).filter((x) => Math.abs(left(x, 130, 3)) <= 0.05 && topOf(x) >= 1.385);
    expect(good[0]!).toBeGreaterThan(0.495); expect(good.at(-1)!).toBeLessThan(0.54);
  });
});

describe("瞬态：每样东西管多少", () => {
  test("τ 的公式和一步一步算的，轻轻打方向时差不到一成", () => { for (const kmh of [60, 100, 200]) { const v = kmh / 3.6, t = ninety(drive({ v, steer: 0.002, within: 1e-3, time: 4 })); expect(Math.abs(t / (Math.LN10 * lag(v)) - 1)).toBeLessThan(0.1); } });
  test("减振器推到任何一头，分法差很多，车头转动从来不差过 2%", () => {
    const was = flick(), sets = [10, 150].flatMap((a) => [10, 150].flatMap((b) => [10, 150].flatMap((c) => [10, 150].map((d) => ({ f: { bump: a, rebound: b }, r: { bump: c, rebound: d } })))));
    for (const valve of sets) { const now = flick({ valve }); for (const t of [0.05, 0.1, 0.2, 0.4, 0.8, 1.5]) expect(Math.abs(when(now, t).turn / when(was, t).turn - 1)).toBeLessThan(0.02); }
    expect(when(flick({ valve: { f: HARD, r: LIMP } }), 0.1).share - when(flick({ valve: { f: LIMP, r: HARD } }), 0.1).share).toBeGreaterThan(0.3);
  });
  test("前轮外束：同样的方向拐得少，同一个弯到得早；后轮内束也早。整车的侧偏角同意", () => {
    const way = (f: number, r: number) => ({ v: V, toe: { f: f * rad, r: r * rad } });
    for (const steer of [1, 2, 3]) expect(when(drive({ ...way(-0.5, 0), steer: steer * rad }), 1).turn).toBeLessThan(when(drive({ ...way(0.5, 0), steer: steer * rad }), 1).turn);
    for (const n of [0.5, 0.8, 1.1]) { const t = [-0.5, -0.25, 0, 0.25, 0.5].map((x) => [ninety(reachIn(n, way(x, 0))), ninety(reachIn(n, way(0, x)))]); for (let i = 1; i < 5; i++) { expect(t[i]![0]!).toBeGreaterThan(t[i - 1]![0]!); expect(t[i]![1]!).toBeLessThan(t[i - 1]![1]!); } }
    const slip = (f: number) => { const v2 = V ** 2; return tyresOf(buildCar({ ...DEFAULT_SETUP, "toe.f": f }))({ curvature: (0.8 * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip.f; };
    expect(slip(0.5)).toBeLessThan(slip(0)); expect(slip(0)).toBeLessThan(slip(-0.5));
  });
  test("前弹簧最软的车，快弯：前轮束角对临界点的作用很小；后轮外束总是让它提前", () => {
    const edge = (key: "toe.f" | "toe.r", x: number) => edgeWith({ ...EASY, [key]: x }, 130).edge!;
    expect(Math.abs(edge("toe.f", 0.5) - edge("toe.f", -0.5))).toBeLessThan(0.02); expect(edge("toe.r", -0.5)).toBeLessThan(edge("toe.r", 0.5) - 0.02);
  });
  test("车身歪过去要时间，减振器推到两头：开始回不来的车速一点没动，动的只是长得多快，不到一成", () => {
    // 四个未知数：前后轴各多斜多少，车身多歪了多少、歪得多快。每根轴搬走的载荷按 [transient/late] 由弹簧、杆和减振器一起定
    const lam = 0.46, half = { f: REF.mass * G * REF.frontWeight, r: REF.mass * G * (1 - REF.frontWeight) }, all = springRoll("f") + springRoll("r") + barK("f", STOCK.f) + barK("r", STOCK.r), high = REF.mass * REF.cgHeight;
    const system = (n: number, v: number, percent: { f: number; r: number }) => {
      const slip = need(lam, n), one = (a: "f" | "r", own: number) => {
        const D = (own * REF.mass * G * n * REF.cgHeight) / REF.track, acc = (s: number, d: number) => (G * axleGrip(TYRE, half[a], d) * slipUse(TYRE, s)) / half[a];
        const tilt = (acc(slip[a] + 1e-6, D) - acc(slip[a] - 1e-6, D)) / 2e-6, press = (acc(slip[a], D + 1) - acc(slip[a], D - 1)) / 2 / REF.track, H = rollDamping(a, percent[a]);
        return { H, row: [a === "f" ? tilt : 0, a === "r" ? tilt : 0, press * own * all, press * H] };
      };
      const f = one("f", lam), r = one("r", 1 - lam), q = v / WHEELBASE, path = [-q, q, 0, 0];
      return [path.map((x, i) => x - f.row[i]! / v), path.map((x, i) => x - r.row[i]! / v), [0, 0, 0, 1], [0, 0, -all, -(f.H + r.H)].map((x, i) => (x + high * (REF.frontWeight * f.row[i]! + (1 - REF.frontWeight) * r.row[i]!)) / ROLL)];
    };
    const rate = (n: number, v: number, f: number, r: number) => Math.max(...eigen(system(n, v, { f, r })).map((s) => s.re)), sets = [[67.5, 67.5], [150, 10], [10, 150], [10, 10], [150, 150]] as const;
    for (const n of [1.2, 1.25, 1.3]) { const v = critical(at(lam, n)); for (const [f, r] of sets) { expect(Math.abs(rate(n, v, f, r))).toBeLessThan(1e-4); expect(rate(n, v * 1.01, f, r)).toBeGreaterThan(0.01); expect(rate(n, v * 0.99, f, r)).toBeLessThan(-0.01); } }
    const fast = speedAt(1.25, 130), instant = first(matrix(stiff(lam, 1.25), fast)), rates = sets.map(([f, r]) => rate(1.25, fast, f, r));
    for (const x of rates) near(x, instant, 0.1); expect(Math.max(...rates) / Math.min(...rates)).toBeGreaterThan(1.05);
  });
});

describe("瞬态：图和代码同一个方向", () => {
  test("量角度的那几屏：侧偏角都是正的，和车头转、方向打的关系与代码一样", () => {
    for (const i of [2, 3, 4]) { const [psi, de, chf, chr] = [POSE.psi[i]!, POSE.de[i]!, POSE.chf[i]!, POSE.chr[i]!], f = psi + de - chf, r = psi - chr; expect(f).toBeGreaterThan(0); expect(r).toBeGreaterThan(0); expect(chf - chr).toBeCloseTo(de - f + r, 9); expect(chf).toBeGreaterThan(chr); }
    expect(POSE.de[5]).toBe(POSE.chf[5]); expect(POSE.psi[5]).toBe(POSE.chr[5]);
  });
  test("车尾那个角：张开的减去合上的，就是矩阵第二行；55 m 在合上，130 m 在张开", () => {
    for (const radius of BENDS) { const v = speedAt(HELD, radius), { open, shut } = pulls(v), A = matrix(stiff(ASK.lam, HELD), v); expect(open - shut).toBeCloseTo(A[1]![0]! * HELD_OFF.f + A[1]![1]! * HELD_OFF.r, 9); expect(Math.sign(open - shut)).toBe(radius > 100 ? 1 : -1); }
  });
  test("方向往回收的那个 g，正是临界车速掉到 100 km/h 的地方", () => {
    const n = turning(); expect(critical(grips((x) => need(ASK.lam, x), n)) * 3.6).toBeCloseTo(STEADY, 1);
    for (let x = 0.62; x < topOf(ASK.lam) - 0.01; x += 0.01) if (Math.abs(x - n) > 0.01) expect(Math.sign(steerAt(x + 1e-4) - steerAt(x - 1e-4))).toBe(x < n ? 1 : -1);
  });
  test("慢慢打方向时车头几乎贴着，急着换向时落后一大截", () => {
    const T = 1.4, tau = lag(V), slow = chase(0, 1, T, tau), quick = chase(1, -1, FLIP, tau), dt = 1e-4; let x = 1;
    for (let i = 0; i * dt < 0.25; i++) x += ((1 - (2 * i * dt) / FLIP - x) / tau) * dt; expect(quick(0.25)).toBeCloseTo(x, 2);
    expect(0.7 - slow(0.7 * T)).toBeLessThan(0.07); expect(quick(0.216) - (1 - (2 * 0.216) / FLIP)).toBeGreaterThan(0.5);
  });
  test("前轴顶住侧倾的力矩：弹簧一份、减振器一份，加起来就是搬走的载荷乘轮距；开头多半是减振器的", () => {
    for (const t of [0.02, 0.05, 0.1, 0.2, 0.4]) { const { still, moving, sum } = holding(t), m = when(runs().was, t); expect(still + moving).toBeCloseTo(sum, 9); near(sum * 1000, m.moved.f * REF.track, 0.02); near(still * 1000, rollK().f * m.roll, 0.05); }
    const early = holding(0.03), late = holding(0.6); expect(early.moving).toBeGreaterThan(3 * early.still); expect(Math.abs(late.moving)).toBeLessThan(0.1 * late.sum);
  });
  test("开头亏掉的抓地很少，怎么分都差不多；歪到底才多", () => { const end = loss(runs().was.at(-1)!), at = [runs().a, runs().b, runs().was].map((r) => loss(when(r, 0.1))); for (const x of at) expect(x).toBeLessThan(end * 0.35); });
  test("整车的后轴软得晚、掉得快：前面一直比小模型硬，到极限跟前反而更软", () => {
    const all = ratio(), at = (x: number) => all.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)); expect(at(0.86).whole).toBeGreaterThan(at(0.86).small + 0.03); for (const p of all.filter((p) => p.x < 0.95)) expect(p.whole).toBeGreaterThan(p.small); for (const p of all.filter((p) => p.x > 0.965)) expect(p.whole).toBeLessThan(p.small);
    expect(smallLost()).toBeGreaterThan(edgeWith(EASY, 130).lost * 1.25);
  });
  test("外束斜得多、到位早；图里三条线的次序", () => { const t = turnings().map(ninety); expect(t[2]!).toBeLessThan(t[1]!); expect(t[1]!).toBeLessThan(t[0]!); });
  test("延迟那一段和偏差翻倍的时间，画在同一段里", () => { const [a, b] = grow().map((g) => Math.LN2 / g) as [number, number]; expect(b).toBeGreaterThan(HUMAN[0]); expect(b).toBeLessThan(HUMAN[1]); expect(a).toBeLessThan(2 * HUMAN[1]); });
  test("点图里就是那 42 对弹簧，三个弯各一个", () => { expect(PAIRS.length).toBe(42); expect(cloud().length).toBe(PAIRS.length * 3); });
});

describe("瞬态：跟着变的那句话", () => {
  const range = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by), say = (k: keyof typeof trials, set: object) => trials[k].tell({ ...start, ...set });
  test("方向一下打过去：倍数、米数、早打晚打，每一档车速都和式子一样", () => {
    for (const speed of range(60, 220, 5)) {
      const text = say("turnin", { speed }), { way } = nineTenths(speed / 3.6); expect(text).toContain(`约 ${Math.round(way)} 米`); if (speed === 100) { expect(text).toContain("0.2 秒"); continue; }
      const [t, w] = [...text.matchAll(/([\d.]+) 倍/g)].map((x) => Number(x[1])); expect(Math.abs(t! - speed / 100)).toBeLessThan(0.051); expect(Math.abs(w! - (speed / 100) ** 2)).toBeLessThan(0.051); expect(text).toContain(speed > 100 ? "越早打" : "晚一点打");
    }
  });
  test("到几个 g 不再自己回来：每一格都直接问特征值", () => {
    for (const lam of range(0.4, 0.6, 0.01)) {
      const top = topOf(lam), B = topBalance(lam), at = smallEdge(lam, 55);
      expect(firstOf(lam)).toBe(Math.abs(lam - 0.51) < EVEN ? "both" : B < 0 ? "rear" : "front");
      for (const n of range(0.9, 1.38, 0.02)) {
        const text = say("edge", { lam, n }), held = reached(lam, n); expect(text).not.toContain("失控");
        if (n > held) { expect(n).toBeGreaterThan(top - 0.0021); expect(text).toContain("到不了这么多 g"); expect(text.includes("要车手去修")).toBe(at !== null); continue; }
        const back = first(matrix(stiff(lam, n), speedAt(n, 55))) < 0; if (at !== null && Math.abs(n - at) < 0.002) continue;
        expect([lam, n, /不再自己回来/.test(text)]).toEqual([lam, n, !back]); if (at === null) { expect(text).not.toContain("一直到极限"); expect(text).toContain(`查到离极限 ${(UNSEEN * 100).toFixed(1)}% 的地方，碰歪了都会自己回来`); }
      }
    }
  });
  test("换一个弯：消失、不变、变大和剩多少，都和模型一样；极限那半句也一样", () => {
    for (const share of range(0.4, 0.6, 0.005)) for (const radius of range(20, 130, 5)) {
      const text = say("poke", { share, radius }), x = Math.abs(left(share, radius, 3)), late = (t: number) => Math.abs(left(share, radius, t)), lost = late(60) > late(40); expect(text).not.toContain("失控"); expect(Math.abs(rest(share, radius))).toBeCloseTo(x, 9);
expect([share, radius, /越来越大/.test(text)]).toEqual([share, radius, lost]);
      if (lost) { if (text.includes("先小了一些")) { expect(x).toBeLessThanOrEqual(1 + STILL); expect(text).toContain(`${Math.round(x * 100)}%`); expect(Math.min(...range(0, 3, 0.1).map((t) => left(share, radius, t)))).toBeLessThan(0.98); } else expect(x).toBeGreaterThan(1 + STILL); }
      else if (/慢慢消失/.test(text)) { expect(x).toBeGreaterThan(REST); expect(x).toBeLessThan(0.9); expect(text).toContain(`${Math.round(x * 100)}%`); } else { expect(x).toBeLessThanOrEqual(REST); expect(text.includes("几乎没有少")).toBe(topOf(share) >= FLOOR); if (topOf(share) < FLOOR) expect(text).toContain(share < 0.51 ? "后轴先用满" : "前轴先用满"); }
    }
  });
  test("几屏共用的图，换屏时两屏的字不会同时出现", () => { for (const [el, n] of [[<Rod />, 6], [<Relay />, 2], [<Soft />, 2], [<Bracket />, 2], [<Late />, 2], [<Toe />, 2]] as const) expect(mixed(el, n)).toEqual([]); });
});
