import { describe, expect, test } from "bun:test";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { PARTS, settingOf } from "../../../assembly/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { checkChapter, integral } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { band, hookAt, K, OMEGA, peakRpm, powerAt, REDLINE, topOf, torqueAt, WHEEL } from "../power/index.ts";
import { APART, boxStrokes, FIRST_WIDE, PAIRS, viewOf } from "./bench.ts";
import { checks, STRAIGHT } from "./checks.ts";
import { between, labCar, labRun, topKmh } from "./lab.ts";
import { boxOf, evenRpm, EXIT, FREE, LEAST, lostBy, lowest, pick, pull, RATIOS, readEnd, REAL, rpmIn, run, RW, shareAt, spread, sprint, STEEL, STOCK_BOX, tooth, topFor, TOPS } from "./model.ts";
import { start } from "./start.ts";

checkChapter("gearbox", {
  said: {
    bandLo: "5600 转", bandHi: "7200 转", bandTimes: "1.3", needTimes: "3.8", redline: "7800 转", peak: "6420 转", first: "3.15", sixth: "1.10",
    mean: "98.6%", worst: "93%", tip2: "139 km/h", n23: "7070 转", a23: "5710 转", v23: "126 km/h", low: "6900 转", high: "7400 转",
    s6000: "0.46 秒", sPeak: "0.12 秒", s7000: "0.00 秒", sRed: "0.31 秒", step12: "1.38", step56: "1.17", dip12: "7.2%", dip56: "1.9%",
    calc12: "7.6%", calc56: "1.9%", tip1: "101 km/h", third: "177 km/h", thirdGeo: "154 km/h", geoMore: "0.07 秒", stockMore: "0.01 秒", all250: "14.5 秒",
    exit: "97 km/h", ideal: "342 km/h", idealTop: "281 km/h", t220: "220 km/h", t250: "250 km/h", t290: "274 km/h", t340: "281 km/h", a220: "6.25 秒",
    a250: "6.25 秒", a290: "6.26 秒", a340: "6.29 秒", lost220: "0.89 秒", lost240: "0.24 秒", lost340: "0.01 秒", low5: "230", end5: "226",
    rule5: "249", low10: "270", end10: "256", rev10: "7400", rule10: "282", low15: "295", end15: "269", rule15: "296",
    lab220: "0.93 秒", ruleRev: "7100 转", gap: "72 mm", wide: "20 mm", force1: "36 kN", stress1: "2120 MPa", stress6: "540 MPa", steel: "510 MPa",
    better: "500 MPa", g3: "+0.75", g4: "+0.25", g5: "+0.08", g8: "−0.07", g12: "−0.12", r3: "+0.53", r4: "+0.11",
    r5: "+0.01", r8: "+0.07", r12: "+0.30", toll: "0.09 秒", tollAll: "0.35 秒", tollPause: "0.19 秒", heavy1: "126 kg", heavy6: "15 kg",
    real220: "6.59 秒", real250: "6.66 秒", real290: "6.60 秒", real340: "6.63 秒", first26: "1.58 秒", first29: "1.52 秒", first315: "1.53 秒", first37: "1.57 秒",
    from50: "3850 转", feelShort: "0.92 g", feelBack: "0.90 g", feelLong: "0.68 g",
  },
  given: ["GT7", "LMGT3", "2024 年", "第 8.3 条", "1 挡", "2 挡", "3 挡", "5 挡", "6 挡", "7 挡", "12 个齿", "72 到 274 km/h", "7030 转", "6000 转", "7000 转", "2000 转", "27 km/h", "从 100 加到 250 km/h", "从 100 到 200 km/h", "100 → 200 km/h", "75 → 250 km/h", "50 → 100 km/h", "从 50 加到 100 km/h", "50 km/h", "90 km/h", "290 km/h", "1 m/s", "0.02 秒", "0.05 秒", "停顿 0.05", "0.1 秒", "0.15 kg·m²", "惯量 0.15", "30 到 50 毫秒", "1.1", "220", "240", "250", "290", "340", "500 m", "1000 m", "1500 m", "110 mm", "36 mm", "2.60", "2.90", "3.15", "3.70", "3 个", "4 个", "5 个", "8 个", "12 个"],
  done: { gearbox: { top: 270, even: 1 } },
});

const step = (k: number) => RATIOS[k]! / RATIOS[k + 1]!, SHORT: [number, number][] = [[50, 100], [100, 200], [200, 240]];

describe("变速箱：六条曲线", () => {
  test("和零件里的规律一样：每个挡的转速、推力、选哪个挡", () => {
    for (const top of [220, 290, 340]) {
      const box = boxOf(top), law = PARTS.gearbox.model("r", settingOf("gearbox", { ...DEFAULT_SETUP, "gear.top": top }, "r"));
      for (let v = 60; v < Math.min(top, 330); v += 3.7) { const mine = pick(box, v), real = law.gearAt(v / 3.6); expect(mine.gear + 1).toBe(real.gear); expect(mine.rpm).toBeCloseTo(real.rpm, 6); expect(((mine.share * WHEEL * 3.6) / v) / law.push(v / 3.6)).toBeCloseTo(1, 4); }
    }
  });
  test("推力等于放大后的扭矩除以轮子半径；高几倍就窄几倍；只在功率最高处碰到双曲线", () => {
    const final = (tip: number, i: number) => (REDLINE * OMEGA * RW) / ((tip / 3.6) * i);
    STOCK_BOX.forEach((tip, k) => {
      const all = RATIOS[k]! * final(tip, RATIOS[k]!), v = (tip * 0.8) / 3.6;
      expect((GT3.gearbox.value.efficiency * all * torqueAt(rpmIn(tip, tip * 0.8))) / RW / ((shareAt(rpmIn(tip, tip * 0.8)) * WHEEL) / v)).toBeCloseTo(1, 3);
      const touch = Array.from({ length: 700 }, (_, i) => tip * (0.3 + i * 0.001)).reduce((a, b) => (shareAt(rpmIn(tip, b)) > shareAt(rpmIn(tip, a)) ? b : a));
      expect(Math.abs(rpmIn(tip, touch) - peakRpm())).toBeLessThan(60); for (let x = 0.3; x < 1; x += 0.01) expect(shareAt(rpmIn(tip, tip * x))).toBeLessThanOrEqual(1);
    });
    expect(RATIOS[0]! / RATIOS[5]!).toBeCloseTo(STOCK_BOX[5]! / STOCK_BOX[0]!, 9);
    expect(band(0.95)[1] / band(0.95)[0]).toBeLessThan(1.4);
  });
});

describe("变速箱：换挡和步子", () => {
  test("该换挡的转速总在功率最高点和红线之间，换过去功率不变，真的零件也在那里换", () => {
    const law = PARTS.gearbox.model("r", settingOf("gearbox", DEFAULT_SETUP, "r"));
    for (let k = 0; k < 5; k++) {
      const n = evenRpm(step(k)); expect(n).toBeGreaterThan(peakRpm()); expect(n).toBeLessThan(REDLINE); expect(n / step(k)).toBeLessThan(peakRpm()); expect(powerAt(n) / powerAt(n / step(k))).toBeCloseTo(1, 6);
      if (k) expect(n).toBeLessThan(evenRpm(step(k - 1)));
      const v = (STOCK_BOX[k]! * n) / REDLINE / 3.6; expect(law.gearAt(v - 0.1).gear).toBe(k + 1); expect(law.gearAt(v + 0.1).gear).toBe(k + 2);
    }
  });
  test("早换晚换都更慢；拉到红线的代价比整个“最高速度”滑块换来的加速大好几倍", () => {
    const at = (n: number) => sprint(STOCK_BOX, 100, 200, FREE, n), all = TOPS.map((t) => sprint(boxOf(t), 100, 200)), range = Math.max(...all) - Math.min(...all);
    for (const n of [6000, 6400, 6700]) expect(at(n)).toBeGreaterThan(at(n + 200)); for (const n of [7200, 7400, 7600]) expect(at(n + 200)).toBeGreaterThan(at(n));
    expect(at(REDLINE) - at(7000)).toBeGreaterThan(4 * range); expect(range).toBeLessThan(0.08);
    for (const n of [6000, REDLINE]) expect(sprint(STOCK_BOX, 100, 200, REAL, n)).toBeGreaterThan(sprint(STOCK_BOX, 100, 200, REAL, 7000) + 0.2);
  });
  test("缺口正比于步子的平方：六个挡里都和真曲线差不到半个百分点，平均是最深的三分之一", () => {
    for (let k = 0; k < 5; k++) expect(Math.abs((3 / 4) * Math.log(step(k)) ** 2 - (1 - shareAt(evenRpm(step(k)))))).toBeLessThan(0.005);
    expect(integral((x) => x * x, -1, 1) / 2).toBeCloseTo(1 / 3, 6);
  });
  test("中间四个挡：车速差一样比倍数一样快，再往前几乎不变；真车的也在这一带；实验室里也是", () => {
    const t = (q: number) => sprint(spread(q), 100, 250); expect(t(1)).toBeLessThan(t(0) - 0.04); expect(Math.abs(t(1.5) - t(1))).toBeLessThan(0.01); expect(Math.abs(sprint(STOCK_BOX, 100, 250) - t(1))).toBeLessThan(0.015);
    const lab = (q: number) => { const b = spread(q), set = Object.fromEntries(b.map((tip, k) => [`gear.${k + 1}`, (290 * 1.1) / tip])); return between(labCar(set), 100, 250); }; expect(lab(1)).toBeLessThan(lab(0) - 0.04);
  });
  test("推出来的分法：一点点挪动哪个挡都不会更快多少；100 到 200 km/h 车速差上下不到一成", () => {
    const top = topOf(WHEEL) * 3.6, want = (v: number) => Math.cbrt(v) * (1 - (v / top) ** 3) ** (2 / 3), some = [100, 125, 150, 175, 200].map(want); expect(Math.max(...some) / Math.min(...some)).toBeLessThan(1.1);
    // 从慢到快一个挡一个挡摆下去，迈的步子正比于 want，刚好五步到 6 挡；和一格一格搜出来的最好分法比
    const lay = (c: number) => { const b = [STOCK_BOX[0]!]; for (let i = 0; i < 5; i++) b.push(b[i]! + c * want(Math.min(b[i]! * 0.98, 250))); return b; };
    let lo = 1, hi = 20; for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (lay(c)[5]! < 290) lo = c; else hi = c; }
    const mine = sprint(lay(lo), 100, 250); let box = [...STOCK_BOX], best = sprint(box, 100, 250);
    for (const d of [8, 3, 1]) for (let r = 0; r < 10; r++) for (let j = 1; j < 5; j++) for (const s of [-d, d]) { const c = box.with(j, box[j]! + s), t = sprint(c, 100, 250); if (t < best) { best = t; box = c; } }
    expect(mine - best).toBeLessThan(0.03); expect(sprint(spread(1), 100, 250) - best).toBeLessThan(0.015);
  });
});

describe("变速箱：最高速度", () => {
  test("和实验室比：加速、最高车速、每一格的直道时间", () => {
    for (const top of [220, 260, 290, 340]) for (const [a, b] of SHORT) { if (b > top) continue; expect(sprint(boxOf(top), a, b) / between(labCar({ "gear.top": top }), a, b)).toBeCloseTo(1, 1); if (a >= 100) expect(Math.abs(sprint(boxOf(top), a, b) / between(labCar({ "gear.top": top }), a, b) - 1)).toBeLessThan(0.005); }
    for (const length of [500, 1000, 1500]) for (const top of [220, 240, 270, 300, 340]) expect(Math.abs(run(boxOf(top), length).t / labRun(labCar({ "gear.top": top }), EXIT, length).t - 1)).toBeLessThan(0.006);
  });
  test("定低撞红线，定高被空气拦住；最高车速在 6 挡功率最高点落到空气的上限时最高", () => {
    for (const top of [220, 250]) expect(topKmh(labCar({ "gear.top": top }))).toBeCloseTo(top, 0);
    let last = 0; for (const top of TOPS) { const v = topKmh(labCar({ "gear.top": top })); expect(v).toBeGreaterThanOrEqual(last - 1e-6); last = v; } expect(last).toBeLessThan(topOf(WHEEL) * 3.6);
    expect(shareAt(rpmIn(342, topOf(WHEEL) * 3.6))).toBeGreaterThan(0.9999);
  });
  test("定低亏得快，定高几乎不亏，三种直道都这样，实验室也这样", () => {
    for (const m of [700, STRAIGHT, 1500]) { const l = lostBy(m); expect(l[0]!).toBeGreaterThan(10 * l.at(-1)!); expect(l.at(-1)!).toBeLessThan(0.03); const lab = (top: number) => labRun(labCar({ "gear.top": top }), EXIT, m).t, best = Math.min(...[260, 280, 300, 320, 340].map(lab)); expect(lab(220) - best).toBeGreaterThan(0.2); expect(lab(340) - best).toBeLessThan(0.03); }
  });
  test("末端车速的 1.1 倍：300 到 2000 m 都亏不到 0.03 秒，算上停顿和惯量也是；末端的转速表说正好", () => {
    for (const real of [FREE, REAL]) for (const m of [300, 500, 700, 1000, 1300, 1500, 2000]) { let top = 300; for (let i = 0; i < 20; i++) top = Math.max(220, Math.min(340, topFor(run(boxOf(top), m, real).end))); const best = Math.min(...TOPS.map((t) => run(boxOf(t), m, real).t)); expect(run(boxOf(top), m, real).t - best).toBeLessThan(real === FREE ? 0.03 : 0.06); if (real === FREE && m >= 500) expect(readEnd(run(boxOf(top), m))).toBe("right"); }
    expect(readEnd(run(boxOf(220), STRAIGHT))).toBe("short"); expect(readEnd(run(boxOf(340), 500))).toBe("long");
    for (const m of [500, 1000, 1500]) expect(topFor(run(boxOf(lowest(m)), m).end)).toBeGreaterThanOrEqual(lowest(m) - 0.5);
  });
});

describe("变速箱：齿、挡数和真车多付的", () => {
  test("咬合处的力乘半径是扭矩，两个半径加起来是轴距；1 挡最难；手册的强度要更大的箱子，这一只也只到上限跟前，没有留出手册要的余量", () => {
    let last = Infinity; for (const i of RATIOS) { const t = tooth(i); expect(t.force * t.r).toBeCloseTo(GT3.engine.value.torque, 6); expect(t.r * (1 + i)).toBeCloseTo(0.072, 9); expect(t.stress).toBeLessThan(last); last = t.stress; }
    expect(tooth(RATIOS[0]!).stress / STEEL).toBeGreaterThan(4); { const drawn = tooth(RATIOS[0]!, 0.11, 0.036).stress; expect(drawn).toBeLessThan(STEEL); expect(drawn).toBeGreaterThan(0.95 * STEEL); expect(drawn).toBeGreaterThan(STEEL / 1.2); } expect((6 * 2.25) / 2 ** 2).toBeCloseTo(3.4, 1);
  });
  test("挡数：不花时间时越多越快；算上停顿，五到七个差不多，三个和十二个都慢；停顿更久时五个最好", () => {
    const t = (n: number, real = FREE) => sprint(spread(1, undefined, undefined, n), 75, 250, real);
    for (const n of [3, 4, 5, 6, 8]) expect(t(n + 1)).toBeLessThan(t(n)); for (const n of [5, 7]) expect(t(n, REAL) - t(6, REAL)).toBeLessThan(0.05); for (const n of [3, 12]) expect(t(n, REAL) - t(6, REAL)).toBeGreaterThan(0.25);
    for (const real of [{ pause: 0.1, inertia: 0.15 }, { pause: 0.1, inertia: 0.3 }]) for (const n of [3, 4, 6, 7, 8]) expect(t(n, real)).toBeGreaterThan(t(5, real));
  });
  test("真车多付的：没有“越低越快”，各档之间差不到 0.1 秒；短的那套只是同一个挡里更冲", () => {
    const all = TOPS.map((t) => sprint(boxOf(t), 100, 200, REAL)); expect(Math.max(...all) - Math.min(...all)).toBeLessThan(0.12); expect(sprint(boxOf(250), 100, 200, REAL)).toBeGreaterThan(sprint(STOCK_BOX, 100, 200, REAL));
    expect(pull(boxOf(220)[1]!, 90)).toBeGreaterThan(1.3 * pull(boxOf(340)[1]!, 90)); expect(pull(boxOf(340)[0]!, 90) / pull(boxOf(220)[1]!, 90)).toBeGreaterThan(0.93);
    // 慢的时候是后轮在限制
    expect(pull(STOCK_BOX[0]!, 60)).toBeCloseTo((hookAt(0, 0) - K * (60 / 3.6) ** 2) / 1440, 1);
  });
  test("1 挡：太长太短都慢，中间最好", () => { const t = (r: number) => between(labCar({ "gear.1": r }), 50, 100); expect(t(2.6)).toBeGreaterThan(t(2.9)); expect(t(3.7)).toBeGreaterThan(t(3.15)); });
});

test("变速箱：检查手算能过；默认的 290 不算找到最低一格；线条图都在画面里", () => {
  expect(mark(checks.shift, (139.3 * 7070) / 7800).ok).toBe(true); expect(mark(checks.steps, 101 + (189 * 2) / 5).ok).toBe(true);
  for (const top of TOPS) expect(checks.final({ ...start, top }) === "").toBe(top === lowest(STRAIGHT)); expect(lostBy(STRAIGHT)[TOPS.indexOf(lowest(STRAIGHT))]!).toBeLessThanOrEqual(LEAST);
  for (const tall of [false, true]) { const view = viewOf(tall), see = project(view), aspect = view.half[0] / view.half[1]; for (const [g, f] of [[1, 16300], [6, 4000]] as const) for (const { at } of boxStrokes(g, f, tall)) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(1); expect(Math.abs(x)).toBeLessThan(aspect); } }
});
