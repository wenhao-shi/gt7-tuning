import { describe, expect, test } from "bun:test";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { PARTS, settingOf } from "../../../assembly/index.ts";
import { checkChapter, drawAt, integral, mixed } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { band, hookAt, K, OMEGA, peakRpm, powerAt, REDLINE, topOf, torqueAt, WHEEL } from "../power/index.ts";
import { APART, boxStrokes, FIRST_WIDE, PAIRS, viewOf } from "./bench.ts";
import { Chain, Cost, Cross, Feel, Left, Mesh, Need, Place, Slide, Tenth, Toll, Top, Use, Who, Widths } from "./figures.tsx";
import { between, labCar, labRun, topKmh } from "./lab.ts";
import { bestEven, EVENS, hole, late, push, spreadCost, STEP, STRAIGHT, tipOf, toothOf } from "./lines.ts";
import { boxOf, evenRpm, EXIT, FREE, LEAST, lostBy, lowest, pick, pull, RATIOS, readEnd, REAL, rpmIn, run, RW, SAFE, shareAt, spread, sprint, STEEL, STOCK_BOX, tooth, topFor, TOPS } from "./model.ts";
import { start } from "./start.ts";
import { bestTop, jump, TINY, trials } from "./trials.ts";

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
  given: ["把 100 km/h 时", "14 km/h", "210 以上", "500、1000、1500 m", "1 到 6 是挡位", "100 到 200 km/h", "0 是六个挡", "从 172 挪到 192 km/h", "GT7", "LMGT3", "2024 年", "第 8.3 条", "1 挡", "2 挡", "3 挡", "5 挡", "6 挡", "7 挡", "12 个齿", "72 到 274 km/h", "7030 转", "6000 转", "7000 转", "2000 转", "27 km/h", "从 100 到 200 km/h", "100 → 200 km/h", "75 → 250 km/h", "从 50 加到 100 km/h", "50 km/h", "90 km/h", "290 km/h", "1 m/s", "0.02 秒", "0.05 秒", "停顿 0.05", "0.1 秒", "0.15 kg·m²", "惯量 0.15", "30 到 50 毫秒", "1.1", "220", "240", "250", "290", "340", "1000 m", "110 mm", "36 mm", "2.60", "2.90", "3.15", "3.70", "3 个", "4 个", "5 个", "8 个", "12 个"],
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
    for (const length of [500, 1000, 1500]) for (const top of [220, 240, 270, 300, 340]) expect(Math.abs(run(boxOf(top), length).t / labRun(labCar({ "gear.top": top }), EXIT, length).t - 1)).toBeLessThan(0.009);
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

/** 从小到大每一格 */
const every = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => +(from + i * by).toFixed(4)), secs = (s: string) => { const x = s.match(/约 ([\d.]+) 秒/); return x ? +x[1]! : undefined; };
/** 句子里约多少秒，和模型差不过半格 */
const near = (say: string, real: number) => { const x = secs(say)!; expect([say, Math.abs(x - real) <= (x >= 0.1 ? 0.0501 : 0.0051)]).toEqual([say, true]); };

describe("变速箱：那句话，滑块能到的每一处", () => {
  test("box：第几挡、多少转；在不在好用的一段里，和图上那条灰带一个标准；功率还剩几成；换了挡推得比原始轻", () => {
    const [lo, hi] = band(0.95), f = (v: number) => push(STOCK_BOX[pick(STOCK_BOX, v).gear]!, v), seen = new Set<string>();
    for (const v of every(40, 270, 2)) {
      const say = trials.box.tell({ ...start, v }), { gear, rpm, share } = pick(STOCK_BOX, v), inside = rpm >= lo && rpm <= hi;
      expect([v, say.includes(`${gear + 1} 挡`), say.includes(`${Math.round(rpm / 10) * 10} 转`)]).toEqual([v, true, true]);
      expect([v, say.includes("在好用的一段里"), say.includes("低一点") || say.includes("还没进"), say.includes("刚转过")]).toEqual([v, inside, rpm < lo, rpm > hi]); seen.add(rpm < lo ? `低 ${gear > 0}` : rpm > hi ? `高 ${gear > 0}` : "里");
      const said = Number(say.match(/最大的 (\d+)%/)![1]) / 100; expect(share - said).toBeGreaterThanOrEqual(0); expect(share - said).toBeLessThan(0.01); expect([v, said >= 0.95]).toEqual([v, inside]);
      if (say.includes("推得就轻")) { expect(gear).toBeGreaterThan(0); expect(f(v)).toBeLessThan(0.95 * f(start.v)); }
    }
    // 三种情况都真的走得到：1 挡末尾和 6 挡末尾转过了头，刚换进 2 挡时又低了一点
    expect([...seen].sort()).toEqual(["低 false", "低 true", "里", "高 false", "高 true"].sort());
  });
  test("six：更短就更高更窄、慢的时候更有劲；更长反过来；几乎没动时真的几乎没动", () => {
    const top = (tip: number) => Math.max(...every(0.3, 0.99, 0.01).map((x) => push(tip, tip * x))), was = tipOf(start.ratio);
    for (const ratio of every(1, 3.7, 0.01)) { const say = trials.six.tell({ ...start, ratio }), tip = tipOf(ratio); if (ratio === start.ratio) continue;
      if (say.includes("几乎没动")) { expect(Math.abs(tip / was - 1)).toBeLessThan(0.021); continue; }
      expect(say).toContain(`${tip.toFixed(0)} km/h`); const short = say.includes("变高变窄"); expect([ratio, short]).toEqual([ratio, ratio > start.ratio]); expect(top(tip) > top(was)).toBe(short); expect(tip < was).toBe(short); expect(push(tip, 40) > push(was, 40)).toBe(short); }
  });
  test("shift：早和晚说对了，功率少多少、慢多少秒和模型一样", () => {
    for (const rpm of every(6000, 7800, 10)) { const say = trials.shift.tell({ ...start, rpm }), cost = late(rpm); if (rpm === start.rpm) { expect(cost).toBeLessThan(0.005); expect(Math.abs(jump(rpm))).toBeLessThan(500); continue; }
      expect([rpm, say.includes("早"), say.includes("晚")]).toEqual([rpm, rpm < start.rpm, rpm > start.rpm]);
      if (say.includes("几乎没变")) { expect(cost).toBeLessThan(0.01); expect(Math.abs(+say.match(/约 (\d+) kW/)![1]! - Math.abs(jump(rpm)) / 1e3)).toBeLessThan(1.01); continue; }
      near(say, cost); const kw = say.match(/约 (\d+) kW/); if (rpm < start.rpm) expect(Math.abs(+kw![1]! + jump(rpm) / 1e3)).toBeLessThan(5.1); else expect(jump(rpm)).toBeGreaterThan(0); }
  });
  test("steps：在最好的一带的哪一边，多花还是少花，坑有多深", () => {
    const top = bestEven(), least = spreadCost(top); expect(top).toBeGreaterThan(1); expect(top).toBeLessThan(1.7);
    for (const even of every(0.05, 3, 0.05)) { const say = trials.steps.tell({ ...start, even }), cost = spreadCost(even), box = spread(even);
      expect([even, say.includes("过头了"), say.includes("还可以再浅")]).toEqual([even, even > top + 0.45, even < top - 0.45]); if (say.includes("正好在最好")) expect(cost - least).toBeLessThan(0.009);
      if (say.includes("几乎一样快")) expect(Math.abs(cost)).toBeLessThan(TINY); else { expect([even, say.includes("比原来快")]).toEqual([even, cost < 0]); near(say, Math.abs(cost)); }
      expect(hole(box, 0).short).toBeGreaterThan(hole(spread(0), 0).short); expect(hole(box, 4).short).toBeLessThan(hole(spread(0), 4).short);
      const pit = say.match(/(\d+)% 的坑/); if (pit) { let least = 1; for (let v = box[0]! * 0.8; v < box[1]!; v += 0.05) least = Math.min(least, pick(box, v).share); expect(Math.abs(+pit[1]! / 100 - (1 - least))).toBeLessThan(0.012); } }
    expect(EVENS().length).toBe(61);
  });
  test("final：撞红线、偏低、偏高、定高了，各自和末端的转速对得上；慢多少秒也对得上", () => {
    const lost = lostBy(STRAIGHT); expect(bestTop()).toBe(285);
    for (const [i, top] of TOPS.entries()) { const say = trials.final.tell({ ...start, top }), r = run(boxOf(top), STRAIGHT);
      expect([top, say.includes("顶到红线")]).toEqual([top, r.rpm > REDLINE * 0.999]); if (say.includes("顶到红线")) expect(r.end).toBeCloseTo(top, 0);
      if (say.startsWith("偏低")) { expect(top).toBeLessThan(bestTop()); expect(r.rpm).toBeGreaterThan(peakRpm()); } if (say.startsWith("定高了")) { expect(top).toBeGreaterThan(bestTop()); expect(r.rpm).toBeLessThan(peakRpm()); } if (say.startsWith("偏高")) expect(shareAt(r.rpm)).toBeGreaterThan(0.95);
      if (secs(say) !== undefined) near(say, lost[i]!); else expect(lost[i]!).toBeLessThan(0.005); expect(r.gear).toBe(6); }
  });
  test("tooth：够不够结实、有没有留够手册的余量、是上限的几倍、比原始大还是小；三个滑块的每一档", () => {
    const was = toothOf(start).stress;
    for (const gear of [1, 2, 3, 4, 5, 6]) for (const gap of every(72, 120, 4)) for (const wide of every(15, 40, 1)) { const h = { ...start, gear, gap, wide }, say = trials.tooth.tell(h), x = toothOf(h).stress;
      expect([say.includes("够结实") && !say.includes("不够结实"), say.includes("两成以上")]).toEqual([x <= STEEL / SAFE, x <= STEEL / SAFE]); if (say.includes("没到")) expect(x).toBeLessThan(STEEL); if (say.includes("没有余量")) expect(Math.abs(x / STEEL - 1)).toBeLessThan(0.06); expect(say).not.toContain("断齿");
      const n = say.match(/约 ([\d.]+) 倍/); if (n) { expect(x).toBeGreaterThan(STEEL * 1.04); expect(Math.abs(+n[1]! - x / STEEL)).toBeLessThan(+n[1]! < 2 ? 0.051 : 0.51); } const left = say.match(/只留了 (\d+)%/); if (left) { expect(STEEL / x - 1 - +left[1]! / 100).toBeGreaterThanOrEqual(0); expect(STEEL / x - 1 - +left[1]! / 100).toBeLessThan(0.01); }
      if (say.includes("比原来小")) expect(x).toBeLessThan(was * 0.98); if (say.includes("比原来大")) expect(x).toBeGreaterThan(was * 1.02); }
    // 两轴 110、齿宽 38 毫米：低于上限，可是余量只有不到一成，不能说扛得住
    const thin = { ...start, gear: 1, gap: 110, wide: 38 }; expect(STEEL / toothOf(thin).stress).toBeCloseTo(1.068, 3); expect(trials.tooth.tell(thin)).toContain("只留了 6% 的余量");
    expect(toothOf({ gear: 1, gap: 144, wide: 20 }).stress / was).toBeCloseTo(1 / 4, 6); expect(toothOf({ gear: 1, gap: 72, wide: 40 }).stress / was).toBeCloseTo(1 / 2, 6);
  });
});

describe("变速箱：定义图", () => {
  const PINNED = [["need", <Need />, 1], ["chain", <Chain />, 2], ["place", <Place />, 2], ["left", <Left />, 1], ["cross", <Cross />, 1], ["top", <Top />, 2], ["cost", <Cost />, 2], ["slide", <Slide />, 2], ["tenth", <Tenth />, 1], ["mesh", <Mesh />, 2], ["widths", <Widths />, 1], ["toll", <Toll />, 2], ["feel", <Feel />, 3], ["use", <Use />, 2], ["who", <Who />, 2]] as const;
  test("换屏时两屏的字不会同时出现", () => { for (const [name, el, n] of PINNED) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("画出来的线都在画布里，不会压到旁边的字和下面的说明", () => {
    for (const [name, el, n] of PINNED) for (let t = 0; t < n; t++) for (const [, d] of drawAt(el, t).matchAll(/<path[^>]*? d="([^"]+)"/g)) for (const [, x, y] of d!.matchAll(/[ML]\s*(-?[\d.]+)[ ,](-?[\d.]+)/g)) expect([name, +x! > -2 && +x! < 722 && +y! > -2 && +y! < 602, x, y]).toEqual([name, true, x, y]);
  });
  test("每一屏该有的量都看得见", () => {
    const seen = (el: React.ReactNode, t: number) => { const out = new Set<string>(), open: boolean[] = []; for (const [tag, close, attrs = ""] of drawAt(el, t).matchAll(/<(\/?)g((?:\s[^>]*)?)>/g)) { if (close) open.pop(); else { open.push((open.at(-1) ?? true) && !/visibility="hidden"/.test(attrs)); const s = attrs.match(/data-s="gearbox\/(\w+)"/); if (s && open.at(-1)) out.add(s[1]!); } void tag; } return [...out].sort(); };
    const want: [React.ReactNode, number, string[]][] = [[<Chain />, 0, ["ik", "om"]], [<Chain />, 1, ["if", "ik", "om", "rw", "v"]], [<Place />, 0, ["M", "X", "om", "v"]], [<Place />, 1, ["P", "Pw", "X", "et", "v"]], [<Top />, 0, ["Pm", "ca", "om", "omp"]], [<Mesh />, 0, ["Ft", "M", "da", "ro"]], [<Mesh />, 1, ["Ft", "ht", "mo", "si", "tt", "wt"]], [<Toll />, 0, ["Je", "dt", "omA", "omB", "ta"]]];
    for (const [el, t, names] of want) expect(seen(el, t)).toEqual([...names].sort());
  });
  test("图里画的和模型一样：箱子的尺寸、2 挡换 3 挡、挪长一个挡缺口变深", () => {
    expect(Math.round(12 * RATIOS[0]!) / 12).toBeCloseTo(RATIOS[0]!, 1); expect(STEP).toBeCloseTo(step(1), 9); const h = hole(STOCK_BOX, 1); expect(shareAt(h.rpm)).toBeCloseTo(shareAt(h.rpm / STEP), 5);
    for (let k = 0; k < 5; k++) expect(hole(STOCK_BOX, k).short).toBeCloseTo(1 - shareAt(evenRpm(step(k))), 5);
    const moved = STOCK_BOX.map((x, i) => (i === 2 ? 192 : x)); expect(Math.log(192 / STOCK_BOX[1]!) / Math.log(STEP)).toBeGreaterThan(1.4); expect(hole(moved, 1).short).toBeGreaterThan(1.9 * h.short);
    expect(STOCK_BOX[2]!).toBeCloseTo(172, 0);
  });
  test("线条图都在画面里", () => {
    for (const tall of [false, true]) { const view = viewOf(tall), see = project(view), aspect = view.half[0] / view.half[1]; for (const [g, f] of [[1, 16300], [6, 4000]] as const) for (const { at } of boxStrokes(g, f, tall)) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(1); expect(Math.abs(x)).toBeLessThan(aspect); } }
  });
});
test("变速箱：手算也对得上：换挡的车速、3 挡到红线的车速；最低的一格亏得够少", () => {
  expect((139.3 * 7070) / 7800 / ((STOCK_BOX[1]! * evenRpm(step(1))) / REDLINE)).toBeCloseTo(1, 2); expect((101 + (189 * 2) / 5) / spread(1)[2]!).toBeCloseTo(1, 2); expect(lowest(STRAIGHT)).toBe(270); expect(lostBy(STRAIGHT)[TOPS.indexOf(270)]!).toBeLessThanOrEqual(LEAST); expect(lostBy(STRAIGHT)[TOPS.indexOf(265)]!).toBeGreaterThan(LEAST);
});
