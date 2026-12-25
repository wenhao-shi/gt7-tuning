import { describe, expect, test } from "bun:test";
import { AXLE_Z, HALF } from "../../../assembly/index.ts";
import { AERO_AT } from "../../../assembly/view.ts";
import { AIR_DENSITY, assess, downforce } from "../../../engine/index.ts";
import { wingShape, wingTilt } from "../../../parts/shape.ts";
import { mark } from "../../kit/Experiment.tsx";
import { balance, limits } from "../../model/car.ts";
import { at, carOf, CAUSES, engine } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { checkChapter, integral } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import arb from "../arb/index.ts";
import { checks } from "./checks.ts";
import { bestGap, downAreas, FLOOR, narrowing, nearness } from "./floor.ts";
import { ACTS, around, DROOP, floorLines, foilLines, LIP, OVER, placed, section, strokes, tiltOf, UNDER, viewOf, WING_AT } from "./flow.ts";
import { ceiling, FAST, full, GOAL, left, perG, pressed, RANGE, relative, simple, SLOW, STOCK, term, top, WEIGHT, withWings, type Wings } from "./model.ts";

checkChapter("air", {
  said: {
    mass: "1.35", more: "1.23", mach250: "250 km/h", mach: "2%", under: "41%", over: "31%", gap: "39 mm", gapLow: "2", gapHigh: "6 cm", bestF: "37 mm", bestR: "68 mm",
    halfF: "115 mm", stand: "95%", A: "3.4 m²", Ad: "1.15 m²", Zf: "2734 N", Zr: "3620 N", part: "45%", grip: "36%", ceiling: "301 km/h", top: "274 km/h", ratio: "1.22",
    endless: "466 m", limSlow: "1.35", limMid: "1.46", limFast: "1.60", bareSlow: "1.33", bareMid: "1.33", bareFast: "1.29", frontPart: "43%", frontWeight: "48%",
    even: "122%", smallBy: "+3.5", realBy: "+3.5", ladderBy: "+2.6", evenFast: "+0.5", stockFast: "+5.0", spread: "2.8 m²",
    dragR: "0.336", dragN: "1442 N", downMid: "+2.6", dragMid: "−2.7", dragFast: "−6.5", BSlow: "+2.8%", BFast: "−6.8%", evenB: "−11.6%", 
    rearLim: "1.70", rearTop: "261 km/h", lessLim: "1.58", lessB: "+0.9%",
    rearB: "+1.2%", bothLim: "1.73", bothTop: "258 km/h",
    noseLim: "1.60", noseB: "−15.6%", noseTop: "271 km/h", lessTop: "277 km/h", bothB: "−7.3%",
  },
  given: ["20 m", "55 m", "130 m", "GT7", "268 km/h", "1 个点", "140%", "60%", "80%", "120%", "60 到 140"],
  done: { air: { speed: 200, front: 80, rear: 120 } },
});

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
  test("弯越大极限越高，没有空气就不会；慢弯里几乎白装，快弯里多出两成多", () => {
    const n = [20, 40, 55, 90, 130].map((R) => full(STOCK, R).limit); n.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(n[i]!));
    expect(simple(STOCK, 20, false).limit).toBeCloseTo(simple(STOCK, 130, false).limit, 6);
    const gain = (R: number) => full(STOCK, R).limit / full(STOCK, R, ["down"]).limit - 1; expect(gain(SLOW)).toBeLessThan(0.02); expect(gain(FAST)).toBeGreaterThan(0.2); expect(gain(FAST)).toBeLessThan(0.3);
  });
  test("只看下压力：后轴相对多得就推头，前轴相对多得就甩尾。全部档位、三个弯都成立", () => {
    for (const w of ROUGH) for (const R of CORNERS) {
      const by = lift(w, R), more = relative(w);
      if (more > 1.05) expect(by).toBeGreaterThan(0); if (more < 0.85) expect(by).toBeLessThan(0);
      if (Math.abs(more - 1) < 0.04) expect(Math.abs(by)).toBeLessThan(0.02);
    }
    for (const R of CORNERS) expect(Math.abs(lift({ f: 122, r: 100 }, R))).toBeLessThan(0.011);
  });
  test("前面加，总是往甩尾走；后面加，总是往推头走", () => {
    for (const R of CORNERS) for (const a of [60, 100, 140]) for (const x of [60, 80, 100, 120]) { expect(full({ f: x + 20, r: a }, R).balance).toBeLessThan(full({ f: x, r: a }, R).balance); expect(full({ f: a, r: x + 20 }, R).balance).toBeGreaterThan(full({ f: a, r: x }, R).balance); }
  });
  test("阻力总往甩尾推，弯越大推得越多", () => {
    for (const w of ROUGH) { const by = CORNERS.map((R) => full(w, R).balance - full(w, R, ["drag"]).balance); expect(by[2]!).toBeLessThan(by[1]!); expect(by[1]!).toBeLessThan(0); expect(by[2]!).toBeLessThan(0); }
    for (const w of ROUGH) expect(full(w, SLOW, ["down"]).balance).toBeLessThan(none(w, SLOW));
  });
  test("没有空气时也有一点越快越甩尾，那是差速器：把它拆掉，三个弯就一样了", () => {
    const B = CORNERS.map((R) => { const c = carOf(at({}, REF, R)); return assess({ ...c, aero: { ...c.aero, areas: () => ({ f: 0, r: 0, drag: 0 }) }, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }, 1, R).balance; });
    for (const b of B) expect(b).toBeCloseTo(B[0]!, 4); expect(none(STOCK, SLOW)).toBeGreaterThan(none(STOCK, FAST) + 0.05);
  });
  test("下压力其实小两成：方向都不变，变化大约也小两成", () => {
    for (const R of [RADIUS, FAST]) {
      const c = carOf(at({}, REF, R)), by = (k: number) => { const f = (k: number) => assess({ ...c, aero: { ...c.aero, areas: (f, r) => { const a = c.aero.areas(f, r); return { f: a.f * k, r: a.r * k, drag: 0 }; } } }, 1, R); return [f(k).balance - f(0).balance, f(k).limit - f(0).limit]; };
      by(0.8).forEach((x, i) => { expect(x / by(1)[i]!).toBeGreaterThan(0.72); expect(x / by(1)[i]!).toBeLessThan(0.88); });
    }
  });
});

describe("下压力：实验", () => {
  test("读数除以重量、四舍五入以后也能过", () => { expect(mark(checks.press, 1.22).ok).toBe(true); expect(mark(checks.press, 1.2).ok).toBe(true); });
  test("只动一头，三件事做不全；前减后加能做到", () => {
    for (let x = RANGE.min; x <= RANGE.max; x += 2) { expect(left({ f: x, r: STOCK.r })).not.toBe(""); expect(left({ f: STOCK.f, r: x })).not.toBe(""); }
    expect(left({ f: 80, r: 120 })).toBe(""); expect(left({ f: 122, r: 100 })).toContain("后轴相对前轴压得还不够"); expect(left({ f: 60, r: 100 })).toContain("极限"); expect(left({ f: 100, r: 130 })).toContain("最高车速"); expect(GOAL.top).toBe(268);
  });
  test("加在没有先滑的那一头，快不了；加后面，快弯的极限和平衡一起变好", () => {
    expect(Math.abs(full({ f: 140, r: 100 }, FAST).limit - full(STOCK, FAST).limit)).toBeLessThan(0.005); expect(full({ f: 100, r: 140 }, FAST).limit).toBeGreaterThan(full(STOCK, FAST).limit + 0.08);
    expect(STOCK.f - top({ f: 140, r: 100 })).toBeGreaterThan(STOCK.f - top(STOCK)); expect(top(STOCK) - top({ f: 140, r: 100 })).toBeLessThan((top(STOCK) - top({ f: 100, r: 140 })) / 2);
    expect(CAUSES).toContain("air");
  });
});
