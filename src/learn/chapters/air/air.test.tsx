import { describe, expect, test } from "bun:test";
import { AXLE_Z, HALF, solve } from "../../../assembly/index.ts";
import { AERO_AT } from "../../../assembly/view.ts";
import { AIR_DENSITY, assess, downforce, stanceOf } from "../../../engine/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { wingShape, wingTilt } from "../../../parts/shape.ts";
import { balance, limits } from "../../model/car.ts";
import { at, carOf, CAUSES, engine } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { checkChapter, drawAt, integral, mixed, render, reader } from "../../testing.tsx";
import { axleGrip } from "../../model/tyre.ts";
import { project } from "../../three/camera.ts";
import arb from "../arb/index.ts";
import { bestGap, downAreas, FLOOR, narrowing, nearness } from "./floor.ts";
import { Both, Even, Flow, Limit, Load, Measure, Price, Slot, Use } from "./figures.tsx";
import { thickAt } from "./slot.tsx";
import { start } from "./start.ts";
import { NEAR, STILL, suck, trials } from "./trials.ts";
import { ACTS, around, DROOP, floorLines, foilLines, LIP, OVER, placed, section, strokes, tiltOf, UNDER, viewOf, WING_AT } from "./flow.ts";
import { ceiling, FAST, full, GOAL, gripTimes, limitWith, loadTimes, perG, pressed, RANGE, relative, simple, SLOW, standing, STOCK, term, top, WEIGHT, withWings, type Wings } from "./model.ts";

checkChapter("air", {
  said: {
    mass: "1.35", more: "1.23", mach250: "250 km/h", mach: "2%", under: "41%", over: "31%", gap: "39 mm", gapLow: "2", gapHigh: "6 cm", bestF: "37 mm", bestR: "68 mm",
    halfF: "115 mm", stand: "95%", A: "3.4 m²", Ad: "1.15 m²", Zf: "2734 N", Zr: "3620 N", part: "45%", grip: "36%", ceiling: "301 km/h", top: "274 km/h", ratio: "1.22",
    endless: "466 m", limSlow: "1.28", limMid: "1.39", limFast: "1.63", bareSlow: "1.25", bareMid: "1.31", bareFast: "1.35", frontPart: "43%", frontWeight: "48%",
    even: "122%", smallBy: "+3.5", realBy: "+3.5", ladderBy: "+4.4", evenFast: "+2.5", stockFast: "+8.4", spread: "2.8 m²",
    dragR: "0.336", dragN: "1462 N", downMid: "+4.7", dragMid: "−4.0", dragFast: "−8.9", BSlow: "+14.5%", BFast: "+4.0%", evenB: "−1.3%", evenLim: "1.70", evenTop: "272 km/h",
    noneSlow: "+13.7%", noneFast: "+4.5%", openApart: "0.9 个点", offB: "−0.8%", offLim: "1.63", offTop: "281 km/h",
    rearLim: "1.59", rearTop: "261 km/h", rearB: "+15.8%", bothLim: "1.76", bothTop: "258 km/h",
    noseLim: "1.70", noseB: "−5.5%", noseTop: "271 km/h", bothB: "+3.8%",
  },
  given: ["20 m", "55 m", "130 m", "GT7", "140%", "80%", "60 到 140"],
  done: { air: { gap: 39, speed: 200, front: 80, rear: 120 } },
});

/** 差速器和空气各自在不在 */
const still = (R: number, diff: boolean, air: boolean) => { const c = carOf(at({}, REF, R)); return assess({ ...c, ...(air ? {} : { aero: { ...c.aero, areas: () => ({ f: 0, r: 0, drag: 0 }) } }), ...(diff ? {} : { drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }) }, 1, R); };
const ROUGH: Wings[] = [60, 80, 100, 120, 140].flatMap((f) => [60, 80, 100, 120, 140].map((r) => ({ f, r }))), CORNERS = [SLOW, RADIUS, FAST];
/** 只有下压力、没有阻力时，下压力让平衡动多少；反过来是阻力 */
const none = (w: Wings, R: number) => full(w, R, ["down", "drag"]).balance, lift = (w: Wings, R: number) => full(w, R, ["drag"]).balance - none(w, R);

describe("下压力：空气", () => {
  test("沿着流线一小步一小步加起来，压强的变化就是伯努利的那一份", () => {
    const fall = integral((w) => AIR_DENSITY * w, 50, 80); expect(fall).toBeCloseTo((AIR_DENSITY / 2) * (80 ** 2 - 50 ** 2), 6);
  });
  test("翼片的流线：从下面走的更快、先到后缘，上面的更慢；离开时往上走；翘起来以后更往上", () => {
    const arrive = (l: { at: [number, number][] }) => l.at.findIndex(([z]) => z > 0.23), up = (p: number) => { const v = around(p); return foilLines(p).map((l) => { const [vz, vy] = v(...l.at.at(-1)!); return vy / vz; }); };
    for (const p of [100, 140]) {
      const lines = foilLines(p), v = around(p), speed = (k: number) => lines[k]!.at.map(([z, y]) => Math.hypot(...v(z, y)));
      expect(Math.max(...speed(UNDER))).toBeGreaterThan(1.2); expect(Math.min(...speed(OVER))).toBeLessThan(0.8);
      for (let k = OVER; k < lines.length; k++) for (let j = 0; j <= UNDER; j++) expect(arrive(lines[j]!)).toBeLessThan(arrive(lines[k]!));
      for (const x of up(p)) expect(x).toBeGreaterThan(0.04);
      // 流线不穿过翼片
      const a = tiltOf(p), top = section(0.36)[1];
      for (const { at } of lines) for (const [z, y] of at) { const bz = z * Math.cos(a) + y * Math.sin(a), by = y * Math.cos(a) - z * Math.sin(a) + top, u = bz / 0.34 + 0.36; if (u > 0 && u < 1) { const [, hi, lo] = section(u); expect(by > hi || by < lo).toBe(true); } }
    }
    up(140).forEach((x, i) => expect(x).toBeGreaterThan(up(100)[i]!));
  });
  test("流线用的翼型、角度和位置，就是实验室那片尾翼、那块前唇", () => {
    const p = wingShape.rear.moving[0]!().getAttribute("position"), top = section(0.36)[1];
    for (let i = 0; i <= 26; i++) { const [z, y] = section((1 - Math.cos((i / 26) * Math.PI)) / 2); expect(p.getZ(6 * i)).toBeCloseTo(z, 5); expect(p.getY(6 * i)).toBeCloseTo(y - top + DROOP, 3); }
    expect(tiltOf(140)).toBeCloseTo(-wingTilt(140), 12); expect(AERO_AT.rear[2]).toBeCloseTo(WING_AT[0], 3); expect(AERO_AT.rear[1]).toBeCloseTo(WING_AT[1], 3); expect(AERO_AT.front[1]).toBeCloseTo(LIP.y, 3); expect(AERO_AT.front[2]).toBeCloseTo(LIP.z, 3);
  });
  test("箭头、前唇和尾翼都在画面里；车底的线不穿过前唇和路面", () => {
    for (const { id } of ACTS) { const view = viewOf(id), see = project(view), wide = view.half[0] / view.half[1]; for (const s of strokes(id, { x: HALF, z: AXLE_Z, r: 0.35 }, pressed(STOCK, 200))) if (s.as === "force" || (s.as && id !== "floor")) for (const q of s.at) { const [x, y] = see(q); expect(Math.abs(y)).toBeLessThan(0.97); expect(Math.abs(x)).toBeLessThan(0.98 * wide); } }
    for (const { at } of floorLines()) for (const [z, y] of at) { expect(y).toBeGreaterThan(0); if (z > LIP.z) expect(y).toBeLessThan(LIP.y); }
    expect(placed("where")).toEqual([]);
  });
});

describe("下压力：车底", () => {
  test("最好的高度确实是最快的地方；没有摩擦就越低越快", () => {
    const H = bestGap(); for (const k of [0.6, 0.9, 1.1, 1.6]) expect(narrowing(H * k)).toBeLessThan(narrowing(H));
    expect(narrowing(0.02, { ...FLOOR, rub: 0 })).toBeCloseTo((FLOOR.exit / 0.02) ** 2, 8); expect(narrowing(1e-6)).toBeLessThan(0.01);
  });
  test("三个假设的数都往两头取，最好的高度还是两到六厘米", () => {
    for (const exit of [0.08, 0.15]) for (const long of [1, 3]) for (const rub of [0.003, 0.006]) { const H = bestGap({ exit, long, rub }); expect(H).toBeGreaterThan(0.02); expect(H).toBeLessThan(0.061); }
  });
  test("写出来的车高规律，就是实验室在用的那一条，全部档位", () => {
    for (const w of ROUGH) for (let f = 0.02; f < 0.09; f += 0.01) for (let r = 0.04; r < 0.13; r += 0.015) { const lab = carOf(withWings(w)).aero.areas(f, r), mine = downAreas(f, r, w.f, w.r); expect(mine.f).toBeCloseTo(lab.f, 10); expect(mine.r).toBeCloseTo(lab.r, 10); }
    expect(nearness(0.037 + 1 / Math.sqrt(76), 0.068)).toBeCloseTo(0.5, 6);
  });
  test("车速加倍，比四倍多一点；底板跑快了会更接近最好的高度", () => {
    const Z = (v: number) => { const x = pressed(STOCK, v); return x.f + x.r; }; expect(Z(200) / Z(100)).toBeGreaterThan(4); expect(Z(200) / Z(100)).toBeLessThan(4.3); expect(nearness(0.0476, 0.0646)).toBeGreaterThan(nearness(0.06, 0.09));
  });
  test("空气压得和车一样重：按那时的车高算；路翻过来，轮子上一点压力也不剩，前轴还先离开；车到不了那么快", () => {
    const Z = pressed(STOCK, ceiling()), all = WEIGHT.f + WEIGHT.r; expect(Z.f + Z.r).toBeCloseTo(all, 0); expect(Z.f).toBeLessThan(WEIGHT.f - 100); expect(top(STOCK)).toBeLessThan(ceiling() - 20);
    const slow = pressed(STOCK, 200); expect(ceiling() - 200 * Math.sqrt(all / (slow.f + slow.r))).toBeGreaterThan(2);
  });
});

describe("下压力：极限和平衡", () => {
  test("写出来的式子，就是小模型在用的那几步", () => {
    const b = (TYRE.mu0 * TYRE.s) / TYRE.N0, a = TYRE.mu0 * (1 + TYRE.s);
    for (const R of CORNERS) {
      const where = withWings(STOCK, R), t = grow([arb.model, term], where), n = limits(t).f, W = WEIGHT.f, z = t.weight("f", n) / W - 1, D = t.share(n) * t.moved(n);
      expect(n + (2 * b * D ** 2) / W).toBeCloseTo(a * (1 + z) - (b * W * (1 + z) ** 2) / 2, 6);
      // 车速由几个 g 和半径决定
      const Z = downforce(carOf(where), Math.sqrt(n * G * R)).f; expect(perG(Z / (0.5 * AIR_DENSITY * n * G * R), W, R) * n).toBeCloseTo(z, 6);
    }
  });
  test("换进小模型：全部档位里，中速弯最多差 within；差的全是车身被压低，按停着的高度算就几乎不差", () => {
    let worst = 0;
    for (const R of CORNERS) for (const w of ROUGH) {
      const where = withWings(w, R), real = engine(where, ["air"]).balance, car = carOf(where), A = car.aero.areas(car.axle.f.rideHeight, car.axle.r.rideHeight);
      if (R === RADIUS) worst = Math.max(worst, Math.abs(simple(w).balance - real));
      const still = { ...term, replace: () => ({ weight: (x: "f" | "r", n: number) => WEIGHT[x] + 0.5 * AIR_DENSITY * A[x] * n * G * R }) };
      expect(Math.abs(balance(limits(grow([arb.model, still], where))) - real)).toBeLessThan(0.0006);
    }
    expect(worst).toBeLessThan(term.within); expect(worst).toBeGreaterThan(term.within * 0.8);
  });
  test("多加的是重量，极限就变低；是空气，就变高", () => {
    const m = (k: number) => limits(grow([arb.model], at({}, { ...REF, mass: REF.mass * k }))); expect(m(1.45).f).toBeLessThan(m(1).f);
    for (const w of ROUGH) for (const R of CORNERS) { expect(simple(w, R).limit).toBeGreaterThan(simple(w, R, false).limit); expect(full(w, R).limit).toBeGreaterThan(full(w, R, ["down"]).limit); }
  });
  test("弯越大极限越高，没有空气就不会；慢弯里几乎白装，快弯里多出两成；没有空气时慢弯低的那一点来自差速器", () => {
    const n = [20, 40, 55, 90, 130].map((R) => full(STOCK, R).limit); n.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(n[i]!));
    expect(simple(STOCK, 20, false).limit).toBeCloseTo(simple(STOCK, 130, false).limit, 6);
    const gain = (R: number) => full(STOCK, R).limit / full(STOCK, R, ["down"]).limit - 1; expect(gain(SLOW)).toBeLessThan(0.03); expect(gain(FAST)).toBeGreaterThan(0.195); expect(gain(FAST)).toBeLessThan(0.25);
    const bare = (diff: boolean) => CORNERS.map((R) => still(R, diff, false).limit), [slow, , fast] = bare(true), open = bare(false); expect(fast! - slow!).toBeGreaterThan(0.08); expect(Math.max(...open) - Math.min(...open)).toBeLessThan(0.03);
  });
  test("只看下压力：后轴相对多得就推头，前轴相对多出不少就甩尾。全部档位、三个弯都成立", () => {
    for (const w of ROUGH) for (const R of CORNERS) {
      const by = lift(w, R), more = relative(w);
      if (more > 1.05) expect(by).toBeGreaterThan(0); if (more < 0.75) expect(by).toBeLessThan(0);
      if (Math.abs(more - 1) < 0.04) expect(Math.abs(by)).toBeLessThan(0.042);
    }
    // 剩下的两份，快弯里差不多一样大：不许车头抬起、车尾坐下，只剩左右搬得更多的那一份
    const even = { f: 122, r: 100 }, left = CORNERS.map((R) => {
      const c = carOf(withWings(even, R)), v2 = full(even, R, ["drag"]).limit * G * R, q = 0.5 * AIR_DENSITY * v2, { downF, downR } = stanceOf(c)(v2, 0, 0), all = lift(even, R);
      const level = assess({ ...c, aero: { ...c.aero, areas: () => ({ f: downF / q, r: downR / q, drag: 0 }) } }, 1, R).balance - none(even, R); expect(level).toBeGreaterThan(0.005); expect(level).toBeLessThan(all); return level / all;
    });
    expect(left[2]!).toBeGreaterThan(0.4); expect(left[2]!).toBeLessThan(0.6);
  });
  test("前面加，总是往甩尾走；后面加，总是往推头走", () => {
    for (const R of CORNERS) for (const a of [60, 100, 140]) for (const x of [60, 80, 100, 120]) { expect(full({ f: x + 20, r: a }, R).balance).toBeLessThan(full({ f: x, r: a }, R).balance); expect(full({ f: a, r: x + 20 }, R).balance).toBeGreaterThan(full({ f: a, r: x }, R).balance); }
  });
  test("阻力总往甩尾推，弯越大推得越多", () => {
    for (const w of ROUGH) { const by = CORNERS.map((R) => full(w, R).balance - full(w, R, ["drag"]).balance); expect(by[2]!).toBeLessThan(by[1]!); expect(by[1]!).toBeLessThan(0); expect(by[2]!).toBeLessThan(0); }
    for (const w of ROUGH) expect(full(w, SLOW, ["down"]).balance).toBeLessThan(none(w, SLOW));
  });
  test("越快越往甩尾走，主要是差速器：空气都在，只拆掉它，三个弯就差不到一个点；没有空气，它也照样这样走", () => {
    const run = (diff: boolean, air: boolean) => { const b = CORNERS.map((R) => still(R, diff, air).balance); return b[0]! - b[2]!; };
    expect(Math.abs(run(false, true))).toBeLessThan(0.01); expect(run(true, true)).toBeGreaterThan(0.1); expect(run(true, false)).toBeGreaterThan(0.08); expect(Math.abs(run(false, false))).toBeLessThan(0.025);
    // 到了快弯，先用满的也还是前轴
    for (const R of [20, 30, 40, 55, 75, 100, 130]) expect(full(STOCK, R).balance).toBeGreaterThan(0.02);
  });
  test("下压力和阻力一直差不多抵消：每个弯加起来都不到一个点", () => { for (const R of CORNERS) expect(Math.abs(full(STOCK, R).balance - none(STOCK, R))).toBeLessThan(0.01); });
  test("下压力其实小两成：方向都不变，变化大约也小两成", () => {
    for (const R of [RADIUS, FAST]) {
      const c = carOf(at({}, REF, R)), by = (k: number) => { const f = (k: number) => assess({ ...c, aero: { ...c.aero, areas: (f, r) => { const a = c.aero.areas(f, r); return { f: a.f * k, r: a.r * k, drag: 0 }; } } }, 1, R); return [f(k).balance - f(0).balance, f(k).limit - f(0).limit]; };
      by(0.8).forEach((x, i) => { expect(x / by(1)[i]!).toBeGreaterThan(0.72); expect(x / by(1)[i]!).toBeLessThan(0.88); });
    }
  });
});

/** 几件事里还差哪一件 */
const missing = (w: Wings) => Object.entries(standing(w).holds).filter(([, ok]) => !ok).map(([k]) => k);
describe("下压力：实验", () => {
  test("前面加一成，三样都够；加过头、只加后面、两头一起加，各坏一样；只动后面怎么都不够", () => {
    for (let x = RANGE.min; x <= RANGE.max; x += 2) expect(missing({ f: STOCK.f, r: x })).toContain("limit");
    expect(missing({ f: 110, r: 100 })).toEqual([]); expect(missing({ f: 140, r: 100 })).toEqual(["rear"]); expect(missing({ f: 100, r: 140 })).toEqual(["limit", "top"]); expect(missing({ f: 120, r: 120 })).toEqual(["top"]);
    expect(missing(STOCK)).toEqual(["limit"]); expect(GOAL).toEqual({ balance: 0, more: 1.02, top: 268 });
    expect(Math.abs(full({ f: 120, r: 120 }, FAST).balance - full(STOCK, FAST).balance)).toBeLessThan(0.002);
  });
  test("帮先滑的那一头就快，帮到两头一起滑就到头：前面加到 122% 一路变快，再到 140% 不涨，只多了甩尾", () => {
    const at = (f: number, r = 100) => full({ f, r }, FAST); for (let f = 102; f <= 120; f += 2) expect(at(f).limit).toBeGreaterThan(at(f - 2).limit);
    expect(Math.abs(at(140).limit - at(122).limit)).toBeLessThan(0.002); expect(at(140).balance).toBeLessThan(at(122).balance - 0.03);
    for (const f of [80, 100, 120]) for (const R of CORNERS) expect(full({ f: f + 20, r: 100 }, R).limit).toBeGreaterThan(full({ f, r: 100 }, R).limit - 0.0005);
    expect(top(STOCK) - top({ f: 140, r: 100 })).toBeGreaterThan(0); expect(top(STOCK) - top({ f: 140, r: 100 })).toBeLessThan((top(STOCK) - top({ f: 100, r: 140 })) / 2);
    expect(CAUSES).toContain("air");
  });
  test("只加后面：每个弯都更稳，也都不更快，前轴分到的还少了；先滑的真是后轴，才又稳又快", () => {
    for (let r = 110; r <= 140; r += 10) { expect(pressed({ f: 100, r }, 200).f).toBeLessThan(pressed({ f: 100, r: r - 10 }, 200).f); for (const R of CORNERS) { expect(full({ f: 100, r }, R).balance).toBeGreaterThan(full({ f: 100, r: r - 10 }, R).balance); expect(full({ f: 100, r }, R).limit).toBeLessThan(full({ f: 100, r: r - 10 }, R).limit + 0.0005); } }
    for (const f of [120, 140]) { const was = full({ f, r: 60 }, FAST), now = full({ f, r: 80 }, FAST); expect(was.balance).toBeLessThan(-0.05); expect(now.balance).toBeGreaterThan(was.balance); expect(now.limit).toBeGreaterThan(was.limit + 0.03); }
  });
  test("后面减到 80%：快弯的极限几乎不变，平衡差不多到零，直道快一截", () => {
    const w = { f: 100, r: 80 }; expect(Math.abs(full(w, FAST).limit / full(STOCK, FAST).limit - 1)).toBeLessThan(STILL.limit); expect(Math.abs(full(w, FAST).balance)).toBeLessThan(STILL.balance); expect(top(w) - top(STOCK)).toBeGreaterThan(5);
  });
  test("踩着油门出弯，先滑的本来就是后轴；前面加得越多，每个弯都越甩", () => {
    const out = (f: number) => solve({ ...DEFAULT_SETUP, "aero.f": f }).table.map(({ cells }) => cells.exit.balance), [a, b, c] = [100, 120, 140].map(out);
    a!.forEach((x, i) => { expect(x).toBeLessThan(0); expect(b![i]!).toBeLessThan(x); expect(c![i]!).toBeLessThan(b![i]!); });
  });
  test("前后一起加，极限涨得最多，直道也丢得最多", () => {
    const ways = [{ f: 100, r: 140 }, { f: 100, r: 80 }, { f: 122, r: 100 }, { f: 140, r: 100 }], both = { f: 140, r: 140 };
    for (const w of ways) { expect(full(both, FAST).limit).toBeGreaterThan(full(w, FAST).limit); expect(top(both)).toBeLessThan(top(w)); }
  });
});

describe("下压力：跟着滑块走的那句话", () => {
  test("throat：每一毫米上，在最好高度的哪一边、松了多少、往哪边走更紧", () => {
    const best = bestGap() * 1000; expect(start.gap).toBe(carOf(withWings(STOCK)).axle.f.rideHeight * 1000);
    for (let gap = 10; gap <= 110; gap++) {
      const s = trials.throat.tell({ ...start, gap }), now = suck(gap), near = now > 1 - NEAR;
      expect([gap, s.includes("最紧，轮子压得最重"), s.startsWith("比最好的低"), s.startsWith("比最好的高")]).toEqual([gap, near, !near && gap < best, !near && gap > best]);
      if (near) { expect(Math.abs(gap - best)).toBeLessThan(10); continue; }
      expect(Math.abs(+s.match(/最紧时的 (\d+)%/)![1]! / 100 - now)).toBeLessThan(0.0051); expect(suck(gap - 1) < now).toBe(gap < best);
    }
  });
  test("press：每一个车速上，力是几倍、抓地多几成、后轴多得几倍", () => {
    const sum = (v: number) => { const Z = pressed(STOCK, v); return Z.f + Z.r; }, flat = (Z: Wings) => axleGrip(TYRE, WEIGHT.f + Z.f, 0) + axleGrip(TYRE, WEIGHT.r + Z.r, 0); let last = 0;
    for (let speed = 0; speed <= 270; speed += 5) {
      const s = trials.press.tell({ ...start, speed }), Z = pressed(STOCK, speed); if (!speed) { expect(Z.f + Z.r).toBe(0); expect(s).toContain("一点也不压"); continue; }
      const more = flat(Z) / flat({ f: 0, r: 0 }) - 1, n = (re: RegExp) => +s.match(re)![1]!; expect(gripTimes(Z) - 1).toBeCloseTo(more, 12); expect(more).toBeGreaterThan(last); last = more; expect(more).toBeLessThan(loadTimes(Z) - 1);
      expect(Math.abs(n(/车头的约 ([\d.]+) 倍/) - relative(STOCK, speed))).toBeLessThan(0.0501); expect(relative(STOCK, speed)).toBeGreaterThan(1.1);
      if (speed === start.speed) { expect(Math.abs(n(/抓地多了 (\d+)%/) / 100 - more)).toBeLessThan(0.0051); expect(Math.abs(n(/车重的 (\d+)%/) / 100 - (loadTimes(Z) - 1))).toBeLessThan(0.0051); continue; }
      const times = sum(speed) / sum(start.speed), said = s.match(/原来的(?:约|不到) ([\d.]+) 倍。/)!; expect(n(/原来的 ([\d.]+) 倍/)).toBeCloseTo(speed / 100, 6); if (s.includes("不到 0.1")) expect(times).toBeLessThan(0.1); else expect(Math.abs(+said[1]! - times)).toBeLessThan(0.0501);
    }
  });
  const FRONTS = Array.from({ length: 27 }, (_, i) => 60 + i * 3);
  test.each(FRONTS)("split：前下压力从 %i 起的三格，后面走遍每一格，每半句都和完整计算一样", (from) => {
    const stock = top(STOCK), was = full(STOCK, FAST);
    for (let f = from; f < from + 3; f++) for (let r = 60; r <= 140; r++) {
      const w = { f, r }, s = trials.split.tell({ ...start, front: f, rear: r }), mid = full(w).balance, quick = full(w, FAST), apart = quick.balance - mid;
      expect([f, r, s.includes("几乎一样，"), s.includes("越快越往甩尾"), s.includes("越快越往推头")]).toEqual([f, r, Math.abs(apart) <= 0.01, apart < -0.01, apart > 0.01]);
      expect([f, r, s.includes("车尾先滑"), s.includes("车头先滑"), s.includes("差不多一起滑")]).toEqual([f, r, quick.balance < -STILL.balance, quick.balance > STILL.balance, Math.abs(quick.balance) <= STILL.balance]);
      if (f === 100 && r === 100) continue;
      const by = quick.limit / was.limit - 1, more = top(w) - stock;
      expect([f, r, s.includes("能开得更快"), s.includes("只能开得更慢")]).toEqual([f, r, by > STILL.limit, by < -STILL.limit]);
      const say = s.match(/直道(快|慢)约 (\d+)/); if (say) { expect(Math.abs((say[1] === "快" ? 1 : -1) * +say[2]! - more)).toBeLessThan(0.51); } else expect(Math.abs(more)).toBeLessThan(1);
    }
  });
});

describe("下压力：定义图", () => {
  const ALL = { Load: [<Load />, 3], Flow: [<Flow />, 4], Slot: [<Slot />, 3], Measure: [<Measure />, 3], Limit: [<Limit />, 2], Even: [<Even />, 1], Price: [<Price />, 1], Both: [<Both />, 2], Use: [<Use />, 1] } as const;
  const shown = (el: React.ReactNode, t: number) => drawAt(el, t).split('<g opacity="').filter((x) => !x.startsWith("0.0")).join("");
  test("滚到哪里都画得出来；停下来的时候，看得见的字都在画布以内", () => {
    for (const [name, [el, n]] of Object.entries(ALL)) for (let t = -1; t <= n - 1; t += 0.5) {
      expect([name, t, /NaN|undefined|Infinity/.test(drawAt(el, t))]).toEqual([name, t, false]); if (t < 0 || t % 1) continue;
      for (const [, x, y] of shown(el, t).matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"/g)) { expect([name, t, +x! > 8 && +x! < 712]).toEqual([name, t, true]); expect([name, t, +y! > 10 && +y! < 600]).toEqual([name, t, true]); }
    }
  });
  test("换屏的时候，两屏的字不会同时出现", () => { for (const [name, [el, n]] of Object.entries(ALL)) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("每一屏看得见的量，正是那一屏在讲的", () => {
    const has = (el: React.ReactNode, t: number, yes: string[], no: string[]) => { const s = new Set([...shown(el, t).matchAll(/data-s="(?:air)\/(\w+)"/g)].map((x) => x[1]!)); expect(yes.filter((x) => !s.has(x))).toEqual([]); expect(no.filter((x) => s.has(x))).toEqual([]); };
    has(<Load />, 0, ["Wf", "Wr", "Zf", "Zr", "zf", "zr"], ["Z", "z"]); has(<Load />, 1, ["Z", "z"], ["Zf", "Wf"]); has(<Load />, 2, ["z"], ["Z", "zf"]);
    has(<Flow />, 0, ["P", "Pz", "v", "ra"], ["S", "rc", "w"]); has(<Flow />, 1, ["P", "S", "w"], ["rc", "Pz"]); has(<Flow />, 2, ["P", "rc", "w"], ["S"]); has(<Flow />, 3, ["S", "w"], ["P", "rc"]);
    has(<Slot />, 0, ["H", "He", "Lu", "v", "w"], ["Cf", "Hb"]); has(<Slot />, 1, ["H", "He", "Lu", "Cf", "w"], ["v", "Hb"]); has(<Slot />, 2, ["Hb"], ["H", "Cf"]);
    has(<Measure />, 0, ["Zf", "Zr", "Af", "Ar", "A", "v"], ["Hf", "et"]); has(<Measure />, 1, ["Hf", "Hr", "et"], ["A", "Zf"]); has(<Measure />, 2, ["Hf", "Hr"], ["et", "A"]);
  });
  test("加同样多：能出的一样多，要出的只有铁块变多，所以铁块不够、空气有富余；越往后越不划算", () => {
    const Z = pressed(STOCK, 200), all = loadTimes(Z) - 1, more = gripTimes(Z) - 1; expect(more).toBeGreaterThan(0); expect(more).toBeLessThan(all);
    let up = Infinity; for (let z = 0; z < 1; z += 0.1) { const by = limitWith(z + 0.1, "air") - limitWith(z, "air"); expect(by).toBeGreaterThan(0); expect(by).toBeLessThan(up); up = by; expect(limitWith(z + 0.1, "iron")).toBeLessThan(limitWith(z, "iron")); }
    expect(limitWith(0, "air")).toBeCloseTo(limitWith(0, "iron"), 9); expect(limitWith(all, "iron").toFixed(2)).toBe("1.23");
  });
  test("车底那条缝：两头都和出口一样高，中间就是 H", () => { for (const H of [0.01, 0.06, 0.11]) { expect(thickAt(0, H)).toBeCloseTo(FLOOR.exit, 12); expect(thickAt(1, H)).toBeCloseTo(FLOOR.exit, 12); expect(thickAt(0.4, H)).toBe(H); } });
  test("图里三个条件的记号，和模型说的一样", async () => {
    for (const { set } of trials.split.presets) { const page = await render("air", reader({ air: set })), w = { f: set.front!, r: set.rear! }; expect([...page.slice(page.indexOf('class="holds"')).matchAll(/data-ok="(\w+)"/g)].slice(0, 3).map((x) => x[1])).toEqual(Object.values(standing(w).holds).map(String)); }
  });
});
