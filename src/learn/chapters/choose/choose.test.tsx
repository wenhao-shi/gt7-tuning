import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { balanceTable, buildPath, drive, PHASES, straight, tyresOf } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { checkChapter } from "../../testing.tsx";
import { checks, ENOUGH } from "./checks.ts";
import { COUPE as AGAIN } from "../again/model.ts";
import { LEAN, lostIf, shifted, SHIFTS, TIGHT } from "./doubt.ts";
import { abrupt, habit, throttle } from "./driver.ts";
import { AWAY, cornerOf, hook, lap, road, sprint, strain, TRACK, type Foot } from "./lap.ts";
import { axles, BETTER, carOf, carry, cellsOf, change, column, corner as only, ends, FAST_IN, FAST_MID, LIGHT, lapOf, lost, MOVES, pair, predict, RECIPE, saved, SLOW_IN, solution, trial, WAYS, worth, type Set } from "./model.ts";
import { GOOD, mainStraight } from "./numbers.ts";
import { fresh, useLearn } from "../../state.ts";
import { AERO, BAR, reach, sections, square, Where, widths } from "./figures.tsx";
import { start } from "./start.ts";

checkChapter("choose", {
  said: {
    lap: "66.0 秒", v0: "117 km/h", a: "6.6 m/s²", peak: "245 km/h", hand: "21.8 毫秒", full: "21.8 毫秒", gripAll: "206 毫秒", powerAll: "86 毫秒", dragAll: "22 毫秒", fast5: "49 毫秒", after6: "23 毫秒", exit6: "8 毫秒", only1: "21 毫秒", only2: "25 毫秒", only5: "41 毫秒", only6: "31 毫秒",
    B0: "+10.2%", B1: "+2.8%", B2: "−25.3%", B3: "+4.6%", B4: "−2.5%", B5: "−19.0%", B6: "−4.3%", B7: "−6.8%", B8: "−15.7%", w0: "34", w1: "7", w2: "27", w3: "20", w4: "16", w5: "23", w6: "12", w7: "26", w8: "41", frontMs: "76 毫秒", rearMs: "123 毫秒", outF: "15 毫秒", outR: "12 毫秒", slowF: "55", slowR: "12 毫秒", fastF: "7", fastR: "72 毫秒", shy: "210 毫秒", lightF: "158 毫秒", lightR: "慢 5 毫秒", lam0: "0.56", lam1: "0.60",
    helpPer: "0.90", shiftPer: "0.36", weakenPer: "−0.04", shiftB: "−3.7%", helpT: "快 161 毫秒", shiftT: "慢 13 毫秒", diffLimit: "快 119 毫秒", asks: "0.1 m/s²", most36: "1.3 m/s²", most5: "0.4",
    barT: "快 19 毫秒", airT: "快 87 毫秒", brakeT: "快 56 毫秒", diffT: "快 145 毫秒", diffStep: "快 17 毫秒", recipeT: "快 201 毫秒", diffSlow: "−0.1%", diffFast: "−4.5%",
    airX: "+0.444", airY: "+2.063", barX3: "−0.733", barY3: "−0.718", barX: "−0.73", barY: "−0.72", frontX: "+0.75", frontY: "+0.77", want: "+4.8", detBars: "0.02", detPair: "1.19", ratio: "0.606", left: "1.63", x: "2.9", y: "1.8", pairSlow: "+10.1%", pairFast: "−2.0%", pairT: "快 230 毫秒", pairTop: "10 km/h", allT: "快 440 毫秒", step3: "−6.9", step3add: "−3.9",
    brake0: "+1.7", brake1: "+2.2", brake2: "+2.1", rear0: "−1.5", rear1: "−0.9", rear2: "−0.7", gas0: "−2.5", gas1: "−2.1", gas2: "−2.0", rush0: "+4.4", rush1: "+2.7", rush2: "+2.4", bar0: "+0.8", bar1: "+0.7", bar2: "+0.7", mid0: "+0.1", mid1: "+0.7", mid2: "+0.8",
    lightB0: "+24.9%", lightB3: "+26.4%", lightB6: "+41.1%", lightB7: "+4.5%", looseB7: "+7.5%", goodB7: "+4.1%", recipeHome: "快 133 毫秒", recipeAway: "慢 80 毫秒", looseAway: "慢 107 毫秒", backAway: "快 27 毫秒", goodT: "快 172 毫秒", goodLeast: "快 76 毫秒", tightDiff: "快 90 毫秒",
  },
  given: ["中速 2", "高速 2", "90°", "150 m", "180 m", "800 m", "0.1 秒", "10 毫秒", "1%", "1 km/h", "0.1 g", "+10%", "+1 档", "−2%", "70% → 68%", "从 70% 退到 63%", "前轴制动力 68%", "36 → 5", "加速灵敏度 5", "0.15 秒", "减到 66%", "D2", "D6", "从 36 减到 30", "减到 5", "前轴制动力 60%", "65% 上下", "1.5°", "10%", "GT7"],
  done: { choose: { aero: 130, bar: 6, tries: [GOOD], set: GOOD, bet: 32 } },
});

const ref = carOf(), light = carOf({}, "light"), KMH = 1 / 3.6;
/** 单独动一样的四行 */
const FOUR: Set[] = [{ "diff.accel": 5 }, { "aero.r": 110 }, { "brake.front": 68 }, { "arb.f": 4 }];
describe("先动哪一个：一圈", () => {
  test("两条赛道都首尾相接，转够一圈", () => { for (const track of [TRACK, AWAY]) { const { at, end } = road(track); expect(Math.hypot(end.x, end.y)).toBeLessThan(1); expect(track.reduce((t, p) => t + p.turn, 0)).toBe(4); expect(at.length).toBe(lapOf(ref, track).v.length); } });
  test("一圈由弯和直道拼成；弯里不超过 drive 开到十成的车速，直道不超过最高车速；九格不重不漏", () => {
    const { v, dt, cell, time, parts } = lapOf(ref); let i = 0;
    expect(parts.reduce((t, p) => t + p.corner + p.straight, 0)).toBeCloseTo(time, 9); expect(dt.reduce((a, b) => a + b, 0)).toBeCloseTo(time, 9); expect(Math.max(...v)).toBeLessThan(straight(ref).topSpeed); expect(new Set([...cell]).size).toBe(9);
    for (const { corner, after } of TRACK) { const shape = cornerOf(corner), { marks } = buildPath(shape), run = drive(ref, shape, 1), n = Math.round(marks.end - marks.turnIn); for (let j = 0; j < n; j += 5) expect(v[i + j]!).toBeLessThanOrEqual(run.find("s", marks.turnIn + (j * (marks.end - marks.turnIn)) / n).speed + 1e-6); i += n + Math.round(after); }
  });
  test("[corner] 弯里：抓地多 1%，时间少半个百分点左右。弯心正好，整个弯还要算进出弯的加速", () => {
    const { parts } = worth(ref, "grip"), t = lapOf(ref).parts; parts.forEach((p, i) => { const by = p.corner / 1e3 / t[i]!.corner; expect(by).toBeGreaterThan(0.004); expect(by).toBeLessThan(0.0055); });
  });
  test("[carry] 出弯快一点：六条直道，手算和完整计算差不到 2%", () => {
    const { v } = lapOf(ref); let i = 0;
    for (const { corner, after } of TRACK) { const { marks } = buildPath(cornerOf(corner)); i += Math.round(marks.end - marks.turnIn); const v0 = v[i]!, v1 = v[(i + after) % v.length]!, a = sprint(ref, v0, v1, after), b = sprint(ref, v0 + KMH, v1, after); expect(carry(KMH, v0, a.start, a.peak) / (a.time - b.time)).toBeCloseTo(1, 1.5); i += after; }
  });
  test("[carry] 直道长一倍，省的远不到两倍", () => { const { v0 } = mainStraight(), by = (L: number) => sprint(ref, v0, 25, L).time - sprint(ref, v0 + KMH, 25, L).time; expect(by(800) / by(400)).toBeLessThan(1.4); expect(by(800)).toBeGreaterThan(by(400)); });
  test("算完的一圈，每一步都再问一遍四个轮子：弯里和刹车都不越过极限，两种车手、两辆车都一样", () => {
    for (const [car, track] of [[ref, TRACK], [carOf(RECIPE), TRACK], [light, AWAY], [carOf(GOOD, "light"), AWAY]] as const) for (const foot of ["share", "limit"] as const) {
      const { v } = lapOf(car, track, foot), tyres = tyresOf(car); let i = 0, worst = 0;
      for (const { corner, after } of track) {
        const shape = cornerOf(corner), { marks } = buildPath(shape), n = Math.round(marks.end - marks.turnIn), { use } = strain(car, shape, (marks.end - marks.turnIn) / n);
        for (let j = 0; j < n; j++) worst = Math.max(worst, use(j, v[i + j]! ** 2, v[i + j + 1]! ** 2)); i += n;
        for (let j = 0; j < after; j++, i++) { const a = v[i]! ** 2, b = v[(i + 1) % v.length]! ** 2; if (b < a) { const now = tyres({ curvature: 0, curvatureRate: 0, v2: (a + b) / 2, ax: (b - a) / 2 }); worst = Math.max(worst, now.use("f"), now.use("r")); } }
      }
      expect(worst).toBeLessThan(1.001); expect(worst).toBeGreaterThan(0.99);
    }
  });
  // 一步四分之一米很费时间，所以一位车手、一组设定算一个测试
  test.each([
    ["四行的次序不变", ref, FOUR.map((s) => carOf(s)), TRACK, "share"],
    ["只让一根轴变好，挪载荷，后下压力加两成", ref, [axles(ref, { f: 1.01, r: 1 }), axles(ref, { f: 1, r: 1.01 }), carOf(WAYS.shift.set), carOf({ "aero.r": 120 })], TRACK, "share"],
    ["换成尽力给油的车手，四行的次序也不变", ref, FOUR.map((s) => carOf(s)), TRACK, "limit"],
    ["小跑车", light, [carOf(RECIPE, "light"), carOf(GOOD, "light"), axles(light, { f: 1, r: 1.01 })], AWAY, "share"],
  ] as [string, typeof ref, (typeof ref)[], typeof TRACK, Foot][])("一步四分之一米，而且不靠 drive 的切法重算，%s：总时间差不到 0.1 秒，正文里比较的差动不到 10 毫秒", (name, car, cars, track, foot) => {
    const fine = { ds: 0.25, from: 1.1 }, a = lap(car, track, foot, fine).time, page = lapOf(car, track, foot).time; expect(Math.abs(a - page)).toBeLessThan(0.1);
    const all = cars.map((c) => ({ fine: (lap(c, track, foot, fine).time - a) * 1e3, page: (lapOf(c, track, foot).time - page) * 1e3 }));
    for (const x of all) { expect(Math.abs(x.fine - x.page)).toBeLessThan(10); expect(Math.sign(x.fine)).toBe(Math.sign(x.page)); }
    if (name.includes("四行的次序")) { const order = all.map((x) => x.fine); expect(order).toHaveLength(4); expect(order).toEqual(order.toSorted((x, y) => x - y)); }
  });
  test("图上最多的是第二个高速弯；抓地比功率、阻力都值钱", () => {
    const { parts, all } = worth(ref, "grip"), sum = parts.map((p) => p.corner + p.straight);
    expect(Math.max(...sum)).toBe(sum[4]!); expect(sum[4]!).toBeGreaterThan(sum[0]! + sum[2]!); expect(Math.max(...parts.map((p) => p.straight))).toBe(parts[5]!.straight);
    expect(all).toBeGreaterThan(2 * worth(ref, "power").all); expect(worth(ref, "power").all).toBeGreaterThan(2 * worth(ref, "drag").all);
  });
  test("一个弯一个弯地重跑：800 m 前面的弯，直道上省的比两个高速弯都少；同一种弯，后面直道长的更值钱；最值钱的还是第二个高速弯", () => {
    const one = TRACK.map((_, i) => only(i)), all = one.map((o) => o.all), after = one.map((o, i) => o.parts[i]!.straight), map = worth(ref, "grip").parts;
    expect(Math.max(...all)).toBe(all[4]!); expect(all[5]!).toBeGreaterThan(all[1]! + 4); expect(all[4]!).toBeGreaterThan(all[3]! + 3); expect(all[1]!).toBeGreaterThan(all[0]! + 3);
    expect(after[5]!).toBeLessThan(after[3]!); expect(after[5]!).toBeLessThan(after[4]!); expect(after[5]!).toBeLessThan(0.4 * map[5]!.straight);
    // 其余的来自直道尽头：下一个弯进得更快，刹得更晚。出弯那一刻靠的是发动机，抓地多一点也不会加速更快
    const { v0 } = mainStraight(); expect(sprint(BETTER.grip(ref), v0, 20, 800).start).toBeCloseTo(sprint(ref, v0, 20, 800).start, 3); expect(one[0]!.parts[5]!.straight).toBeGreaterThan(4); expect(map[5]!.straight - after[5]! - one[0]!.parts[5]!.straight).toBeGreaterThan(5);
  });
});

describe("先动哪一个：哪根轴，什么价钱", () => {
  test("[first] 平衡每变一点，等于两根轴极限的变化相减", () => { const a = ends(ref, "fast"); for (const { set } of Object.values(WAYS)) { const b = ends(carOf(set), "fast"); expect((b.r / a.r - 1 - (b.f / a.f - 1)) * 100).toBeCloseTo(b.B - a.B, 0); } });
  test("三种价钱：帮、挪、削弱，接近一、不到一半、零；过了零，再帮后轴极限不涨", () => {
    const a = ends(ref, "fast"), per = (set: Set) => { const b = ends(carOf(set), "fast"); return ((Math.min(b.f, b.r) / a.r - 1) * 100) / (b.B - a.B); };
    expect(per(WAYS.help.set)).toBeGreaterThan(0.85); expect(per(WAYS.shift.set)).toBeGreaterThan(0.3); expect(per(WAYS.shift.set)).toBeLessThan(0.5); expect(Math.abs(per(WAYS.weaken.set))).toBeLessThan(0.1);
    const most = (r: number) => { const e = ends(carOf({ "aero.r": r }), "fast"); return Math.min(e.f, e.r); }; expect(most(140)).toBeLessThanOrEqual(most(135)); expect(ends(carOf({ "aero.r": 140 }), "fast").B).toBeGreaterThan(0);
  });
  test("只让一根轴变好：都不变就是同一圈，两根都变就是整辆车变好", () => {
    for (const [car, track] of [[ref, TRACK], [light, AWAY]] as const) { expect(lapOf(axles(car, { f: 1, r: 1 }), track).time).toBeCloseTo(lapOf(car, track).time, 9); expect(lapOf(axles(car, { f: 1.01, r: 1.01 }), track).time).toBeCloseTo(lapOf(BETTER.grip(car), track).time, 9); }
    // 前轴变好，只有前轴的极限高
    const a = ends(ref, "fast"), f = ends(axles(ref, { f: 1.01, r: 1 }), "fast"), r = ends(axles(ref, { f: 1, r: 1.01 }), "fast"); expect(f.f / a.f).toBeGreaterThan(1.007); expect(f.r / a.r).toBeLessThan(1.002); expect(r.r / a.r).toBeGreaterThan(1.007); expect(r.f / a.f).toBeLessThan(1.002);
  });
  test("哪根轴值钱：整圈是后轴，低速弯是前轴，高速弯是后轴。把九格的毫秒按正负分给两根轴，会算错", () => {
    const f = worth(ref, "front"), r = worth(ref, "rear"), g = worth(ref, "grip"), B = cellsOf(ref), row = (x: typeof f, i: number) => x.cells.slice(i, i + 3).reduce((a, b) => a + b, 0);
    expect(r.all).toBeGreaterThan(1.4 * f.all); expect(row(f, 0)).toBeGreaterThan(3 * row(r, 0)); expect(row(r, 6)).toBeGreaterThan(3 * row(f, 6)); expect(row(r, 3)).toBeGreaterThan(2 * row(f, 3));
    const split = g.cells.reduce((t, x, i) => t + (B[i]! > 0 ? x : 0), 0); expect(f.all - split).toBeGreaterThan(10); expect(B[2]!).toBeLessThan(-20); expect(f.cells[2]!).toBeGreaterThan(r.cells[2]!);
    expect(-saved(ref, axles(ref, { f: 0.99, r: 0.99 })).all / g.all).toBeCloseTo(1, 1);
  });
  test("小跑车：前轴值钱；后轴变好反而慢一点，因为锁住的差速器拦得更狠，换成开放式就不会", () => {
    expect(worth(light, "front", AWAY).all).toBeGreaterThan(100); expect(worth(light, "rear", AWAY).all).toBeLessThan(0); expect(worth(light, "rear", AWAY).all).toBeGreaterThan(-15);
    const open = (c: typeof light) => ({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }), loss = (c: typeof light) => ends(axles(c, { f: 1, r: 1.01 }), "fast").f / ends(c, "fast").f - 1; expect(loss(light)).toBeLessThan(-0.001); expect(Math.abs(loss(open(light)))).toBeLessThan(1e-4);
  });
  test("从前轴挪给后轴：载荷守恒，亏掉的抓地不守恒。只有两头各搬一半、挪得很少，后轴省的才等于前轴赔的", () => {
    const lost = (part: number) => part ** 2, pay = (from: number, to: number) => (lost(to) - lost(from)) / (lost(1 - from) - lost(1 - to));
    expect(pay(0.5, 0.5001)).toBeCloseTo(1, 3); expect(pay(0.56, 0.6)).toBeGreaterThan(1.3);
    // 完整计算：前轴搬得多，所以前轴赔的一路比后轴省的多，价钱一直不到一半，而且越来越低
    const a = ends(ref, "fast"), way = ([[4, 4], [5, 4], [6, 4], [6, 3], [6, 2], [6, 1]] as const).map(([f, r]) => { const b = ends(carOf({ "arb.f": f, "arb.r": r }), "fast"); return { pay: 1 - b.f / a.f, save: b.r / a.r - 1 }; });
    for (const { pay, save } of way) expect(pay).toBeGreaterThan(1.3 * save); const price = way.map(({ pay, save }) => save / (save + pay)); expect(price).toEqual(price.toSorted((x, y) => y - x)); expect(price[0]!).toBeLessThan(0.45);
  });
  test("四行不是滑块的名次：加速灵敏度的头一步不如制动挪两个百分点，后下压力加两成又排到它前面", () => { const by = (set: Set) => -lost(set); expect(by({ "diff.accel": 30 })).toBeLessThan(0.5 * by({ "brake.front": 68 })); expect(by({ "aero.r": 120 })).toBeGreaterThan(by({ "diff.accel": 5 }) + 5); });
  test("[book] 账本的正负是对的：前杆硬一档，入弯的格子亏，快弯的格子赚", () => { const { cells } = saved(ref, carOf({ "arb.f": 4 })); for (const i of [0, 3]) expect(cells[i]!).toBeLessThan(0); for (const i of [4, 7, 8]) expect(cells[i]!).toBeGreaterThan(0); });
  test("防倾杆先赚后赔：每多拧一档，赚的变少，亏的变多，拧到头比原来慢", () => {
    const cells = ([[3, 4], [4, 4], [5, 4], [6, 4], [6, 3], [6, 2], [6, 1]] as const).map(([f, r]) => saved(ref, carOf({ "arb.f": f, "arb.r": r }))), all = cells.map((c) => c.all);
    expect(all[1]!).toBeGreaterThan(10); expect(all.at(-1)!).toBeLessThan(0); expect(all.indexOf(Math.max(...all))).toBe(3); expect(cells.at(-1)!.cells[0]! + cells.at(-1)!.cells[3]!).toBeLessThan(5 * (cells[1]!.cells[0]! + cells[1]!.cells[3]!));
  });
  test("加速灵敏度从 36 减到 30 几乎没用：快弯弯中还锁着，减到 5 才打滑", () => { const mid = (a: number) => cellsOf(carOf({ "diff.accel": a }))[FAST_MID]!; expect(mid(30)).toBeCloseTo(mid(36), 1); expect(mid(5) - mid(36)).toBeGreaterThan(2); expect(lost({ "diff.accel": 5 })).toBeLessThan(6 * lost({ "diff.accel": 30 })); });
  test("制动只动入弯三格；加速锁定松开，弯中慢弯往负、快弯往正，两格都更近零，出弯都往正", () => {
    change("brake.front", -2).forEach((x, i) => (i % 3 ? expect(x).toBe(0) : expect(x).toBeLessThan(0)));
    const was = cellsOf(ref), now = cellsOf(carOf({ "diff.accel": 5 })); expect(now[1]!).toBeLessThan(was[1]!); expect(now[7]!).toBeGreaterThan(was[7]!); for (const i of [2, 5, 8]) expect(now[i]! - was[i]!).toBeGreaterThan(5);
    // 入弯碰到一点，但不多：低速弯变得最多，中速弯一点没变
    const entry = [0, 3, 6].map((i) => now[i]! - was[i]!); expect(entry[0]!).toBeLessThan(-0.4); expect(entry[0]!).toBeGreaterThan(-0.7); expect(Math.abs(entry[1]!)).toBeLessThan(0.01); expect(entry[2]!).toBeLessThan(-0.1); expect(entry[2]!).toBeGreaterThan(-0.4); for (const i of [1, 7]) expect(Math.abs(now[i]!)).toBeLessThan(Math.abs(was[i]!));
  });
});

describe("先动哪一个：列", () => {
  const angle = (id: (typeof MOVES)[number]["id"], c = column(id)) => (Math.atan2(c[FAST_MID]!, c[SLOW_IN]!) * 180) / Math.PI;
  test("三种方向：斜的、竖的、横的；前后正好相反", () => {
    for (const id of ["arb.f", "spring.f"] as const) { expect(angle(id)).toBeGreaterThan(40); expect(angle(id)).toBeLessThan(55); } for (const id of ["aero.r", "ride.f"] as const) { expect(angle(id)).toBeGreaterThan(70); expect(angle(id)).toBeLessThan(85); } for (const id of ["brake.front", "diff.brake"] as const) expect(Math.abs(angle(id))).toBeLessThan(1);
    for (const k of ["arb", "spring", "ride", "aero"] as const) { expect(Math.sign(column(`${k}.f`)[SLOW_IN]!)).toBe(-Math.sign(column(`${k}.r`)[SLOW_IN]!)); expect(Math.sign(column(`${k}.f`)[FAST_MID]!)).toBe(-Math.sign(column(`${k}.r`)[FAST_MID]!)); }
  });
  test("[pair] 代回去就是想要的；完整计算里，取整以后两格都差不到 0.2 点", () => {
    const { x, y } = solution(), a = column("aero.r"), b = column("arb.r"); expect(x * a[SLOW_IN]! + y * b[SLOW_IN]!).toBeCloseTo(0, 9); expect(cellsOf(ref)[FAST_MID]! + x * a[FAST_MID]! + y * b[FAST_MID]!).toBeCloseTo(-2, 9);
    const now = cellsOf(carOf({ "aero.r": 130, "arb.r": 6 })); expect(Math.abs(now[SLOW_IN]! - cellsOf(ref)[SLOW_IN]!)).toBeLessThan(0.2); expect(Math.abs(now[FAST_MID]! + 2)).toBeLessThan(0.2);
    expect(Math.abs(pair([1, 1], [2, 2.001], [1, 1]).det)).toBeLessThan(0.01);
  });
  test("两份答案一起上，和各自相加差不到一成", () => { const two = lost({ "aero.r": 130, "arb.r": 6 }) + lost(RECIPE); expect(lost({ "aero.r": 130, "arb.r": 6, ...RECIPE }) / two).toBeCloseTo(1, 1); });
  test("照列相加：一成以内，十个点里九个差不到 0.1 点；四成就有差几点的；幅度越大差得越多", () => {
    const off = (size: number) => Array.from({ length: 30 }, (_, no) => { const set = trial(no, size), p = predict(set), now = cellsOf(carOf(set)); return [SLOW_IN, FAST_MID].map((i) => Math.abs(p[i]! - (now[i]! - cellsOf(ref)[i]!))); }).flat().sort((a, b) => a - b), [a, b, c] = [off(0.1), off(0.2), off(0.4)];
    expect(a[53]!).toBeLessThan(0.1); expect(c.at(-1)!).toBeGreaterThan(3); expect(a[30]!).toBeLessThan(b[30]!); expect(b[30]!).toBeLessThan(c[30]!);
  });
  test("[cell] 完整计算的九格就是实验室的表", () => { expect(cellsOf(ref)).toEqual(balanceTable(ref, CORNERS).flatMap((r) => PHASES.map((p) => r.cells[p].balance * 100))); });
});

describe("先动哪一个：车手", () => {
  test("开法那一列用的读法，不改开法时和实验室的九格一样", () => { CORNERS.forEach((c, r) => PHASES.forEach((p, i) => expect(habit(c.id, p, 0)).toBeCloseTo(cellsOf(ref)[3 * r + i]!, 1))); });
  test("每种手脚都比一档防倾杆大；急打方向只动入弯和出弯", () => {
    CORNERS.forEach(({ id }, r) => { const bar = column("arb.f"); expect(habit(id, "entry", -0.1) - habit(id, "entry", 0)).toBeGreaterThan(2 * bar[3 * r]!); expect(-(habit(id, "mid", 0.1) - habit(id, "mid", 0))).toBeGreaterThan(2 * bar[3 * r + 1]!); const rush = abrupt(0.8); expect(rush[3 * r]!).toBeGreaterThan(3 * bar[3 * r]!); expect(Math.abs(rush[3 * r + 1]!)).toBeLessThan(0.05); });
    expect(abrupt(1.25)[SLOW_IN]!).toBeLessThan(-3);
  });
  test("多带 0.1 g 刹车：前轴制动力 70% 时三个弯都更推，65% 差不多抵消，60% 都更甩", () => {
    const by = (front: number) => { const car = carOf({ "brake.front": front }); return CORNERS.map(({ id }) => habit(id, "entry", -0.1, car) - habit(id, "entry", 0, car)); };
    for (const x of by(70)) expect(x).toBeGreaterThan(1.5); for (const x of by(65)) expect(Math.abs(x)).toBeLessThan(0.55); for (const x of by(60)) expect(x).toBeLessThan(-0.6);
  });
});

describe("先动哪一个：出弯怎么给油", () => {
  test("出弯的每一点：实验室的车手要的，轮胎都接得住；松开加速锁定，低速弯一开始能接的只剩三成", () => {
    for (const id of ["slow", "medium", "fast"] as const) for (const a of [5, 20, 36, 60]) for (const done of [0.1, 0.2, 0.3, 0.5, 0.8]) { const { asks, most } = throttle(id, done, carOf({ "diff.accel": a })); expect(asks).toBeLessThan(most); }
    const most = [36, 20, 5].map((a) => throttle("slow", 0.05, carOf({ "diff.accel": a })).most); expect(most[1]!).toBeLessThan(0.75 * most[0]!); expect(most[2]!).toBeLessThan(0.35 * most[0]!);
  });
  test("hook 停在哪里，就是哪根轴或者发动机刚好用满；松开以后，先空转的是内侧后轮", () => {
    const { marks, curvature, curvatureRate, step } = buildPath(cornerOf("slow")), i = Math.round((marks.exit + 0.05 * (marks.end - marks.exit)) / step), v = drive(ref, cornerOf("slow"), 1).find("s", i * step).speed;
    for (const a of [5, 36]) {
      const car = carOf({ "diff.accel": a }), at = { curvature: curvature[i]!, curvatureRate: curvatureRate[i]!, v2: v * v }, ax = hook(car, at), now = tyresOf(car)({ ...at, ax }), over = tyresOf(car)({ ...at, ax: ax + 0.05 });
      expect(Math.max(now.use("f"), now.use("r"))).toBeLessThanOrEqual(1); expect(over.use("r")).toBeGreaterThanOrEqual(1);
    }
  });
  test("两种车手，四行的次序一样；加速灵敏度减到 5 都快，尽力给油的那个快得少，少在低速弯出弯", () => {
    const by = (foot: "share" | "limit") => FOUR.map((set) => lost(set, "ref", TRACK, foot)), a = by("share"), b = by("limit");
    for (const t of [a, b]) { expect(t).toEqual(t.toSorted((x, y) => x - y)); expect(t[3]!).toBeLessThan(-10); } expect(b[0]!).toBeGreaterThan(a[0]! + 15); expect(b[0]!).toBeLessThan(-100);
    const exit = (foot: "share" | "limit") => { const was = lapOf(ref, TRACK, foot), now = lapOf(carOf({ "diff.accel": 5 }), TRACK, foot); return was.dt.reduce((t, x, i) => t + (was.cell[i] === 2 ? (x - now.dt[i]!) * 1e3 : 0), 0); }; expect(exit("limit")).toBeLessThan(0.5 * exit("share"));
  });
  test("加速灵敏度一成一成往下走，每一步都再快一点", () => { const t = [36, 30, 25, 20, 15, 10, 5].map((a) => lost({ "diff.accel": a })); expect(t).toEqual(t.toSorted((x, y) => y - x)); });
  test("防倾杆拧到头：高速弯三格赚的，低速弯和中速弯入弯还了回去", () => { const c = saved(ref, carOf(WAYS.shift.set)).cells, win = c[6]! + c[7]! + c[8]!; expect(win).toBeGreaterThan(50); expect(-(c[0]! + c[3]!) / win).toBeGreaterThan(0.8); });
});

describe("先动哪一个：没见过的车", () => {
  const by = (set: Set, foot: "share" | "limit" = "share") => lost(set, "light", AWAY, foot), cells = (set: Set = {}) => cellsOf(carOf(set, "light"));
  test("和前一页的轿跑不是同一辆", () => { for (const k of ["mass", "frontWeight", "cgHeight", "track"] as const) expect(LIGHT[k]).not.toBe(AGAIN[k]); expect(LIGHT.frontWeight).toBeLessThan(0.5); expect(AGAIN.frontWeight).toBeGreaterThan(0.5); });
  test("车手的话就是九格：入弯都推，高速弯推得最厉害；高速弯弯中和参考车相反；中低速弯出弯甩", () => {
    const b = cells(); for (const i of [0, 3, 6, 7]) expect(b[i]!).toBeGreaterThan(3); expect(b[0]!).toBeLessThan(b[3]!); expect(b[3]!).toBeLessThan(b[6]!); expect(b[1]!).toBeLessThan(b[7]!); expect(cellsOf(ref)[FAST_MID]!).toBeLessThan(-5); for (const i of [2, 5]) expect(b[i]!).toBeLessThan(-10);
  });
  test("参考车的答案：两条赛道上参考车都快，小跑车都慢。错在加速灵敏度：低速弯省了，高速弯亏得更多", () => {
    for (const track of [TRACK, AWAY]) for (const foot of ["share", "limit"] as const) { expect(lost(RECIPE, "ref", track, foot)).toBeLessThan(-100); expect(lost(RECIPE, "light", track, foot)).toBeGreaterThan(20); }
    expect(by({ "diff.accel": 5 })).toBeGreaterThan(80); expect(by({ "brake.front": 68 })).toBeLessThan(-20);
    const c = saved(light, carOf({ "diff.accel": 5 }, "light"), AWAY).cells; expect(c[0]! + c[1]! + c[2]!).toBeGreaterThan(10); expect(c[6]! + c[7]! + c[8]!).toBeLessThan(-100); expect(cells({ "diff.accel": 5 })[7]!).toBeGreaterThan(cells()[7]! + 2);
  });
  test("只动一个滑块，从头到尾哪一档都过不了；两三个往对的方向动就过，两种车手都是这个次序", () => {
    const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i), one: Set[] = [...range(60, 80).map((v) => ({ "brake.front": v })), ...range(1, 6).map((v) => ({ "arb.f": v })), ...range(1, 7).map((v) => ({ "arb.r": v })), ...range(5, 60).filter((v) => v % 5 === 0).map((v) => ({ "diff.accel": v }))];
    expect(Math.min(...one.map((s) => by(s)))).toBeGreaterThan(-ENOUGH + 15); for (const set of [GOOD, { "brake.front": 68, "arb.f": 2, "arb.r": 6 }, { "brake.front": 66, "arb.r": 7 }, { "arb.f": 1, "arb.r": 7 }] as Set[]) expect(by(set)).toBeLessThan(-ENOUGH);
    expect(by(GOOD, "limit")).toBeLessThan(by({ "arb.r": 7 }, "limit") - 20);
  });
  test("内侧前轮在弯中已经离地，所以防倾杆几乎只推入弯", () => {
    for (const { id } of CORNERS) expect(drive(light, cornerOf(id), 1).find("s", buildPath(cornerOf(id)).read.mid).wheels[0]!.load).toBe(0);
    const c = change("arb.r", 2, "light"); for (const i of [0, 3, 6]) expect(c[i]!).toBeLessThan(-2); for (const i of [1, 2, 4, 5, 7, 8]) expect(Math.abs(c[i]!)).toBeLessThan(0.5);
  });
  test("没跑过、方向反了、过了头，各说各的", () => {
    const say = (set: Set) => checks.stranger({ ...start, tries: [{ ...start.set, ...set }] }); expect(checks.stranger(start)).toContain("跑一圈"); expect(say(RECIPE)).toContain("高速弯弯中"); expect(say({ "brake.front": 74 })).toContain("往前挪"); expect(say({ "arb.f": 4 })).toContain("往前轴上加载荷"); expect(say({ "brake.front": 60 })).toContain("过头"); expect(say({ "brake.front": 66 })).toContain("还不够快"); expect(say(GOOD)).toBe("");
    const back = tyresOf(carOf({ "brake.front": 60 }, "light"))({ curvature: 0, curvatureRate: 0, v2: 40 ** 2, ax: -15 }); expect(back.use("r")).toBeGreaterThan(back.use("f"));
  });
  test("照列加高速弯入弯：变了将近十点，和完整计算只差一点左右", () => {
    const now = (set: Set) => cells(set)[FAST_IN]!, by = (id: "brake.front" | "arb.f" | "arb.r", n: number) => change(id, n, "light")[FAST_IN]!;
    for (const [b, f, r] of [[66, 2, 6], [66, 2, 5], [68, 2, 6], [67, 3, 6], [66, 3, 7]] as const) expect(Math.abs(now({}) + (by("brake.front", 3) * (b - 70)) / 3 + by("arb.f", 1) * (f - 3) + by("arb.r", 1) * (r - 4) - now({ "brake.front": b, "arb.f": f, "arb.r": r }))).toBeLessThan(1.3);
  });
  test("四舍五入以后手算也能过", () => { expect(mark(checks.where, (1 / 3.6 / 6.6) * (1 - 117 / 245) * 1000).ok).toBe(true); expect(mark(checks.pair, 30).ok).toBe(true); expect(mark(checks.pair, (4.8 / (2.063 - (0.718 * 0.444) / 0.733)) * 10).ok).toBe(true); });
});

describe("先动哪一个：假设的数错了会怎样", () => {
  const each = Object.entries(SHIFTS).map(([name, by]) => {
    const car = shifted(by), was = cellsOf(car), of = (set: Set) => shifted(by, set), col = (set: Set) => cellsOf(of(set)).map((b, i) => b - was[i]!), a = ends(car, "fast");
    return { name, by, car, col, per: (set: Set) => { const b = ends(of(set), "fast"); return ((Math.min(b.f, b.r) / Math.min(a.f, a.r) - 1) * 100) / (b.B - a.B); } };
  }), usual = each.filter((e) => e.by !== LEAN), lean = each.find((e) => e.by === LEAN)!;
  const angle = (c: number[]) => (Math.atan2(c[FAST_MID]!, c[SLOW_IN]!) * 180) / Math.PI, best = (car: typeof ref) => { const sum = TRACK.map((_, i) => only(i, car).all); return sum.indexOf(Math.max(...sum)); };
  test("总是站得住：三种价钱的次序；参考车加速灵敏度减到 5 会快，预紧大一倍时快得最少", () => {
    for (const { per } of each) { const help = per({ "aero.r": 110 }), shift = per({ "arb.f": 4 }), weaken = per({ "aero.f": 90 }); expect(help).toBeGreaterThan(0.8); expect(shift).toBeGreaterThan(0.3); expect(shift).toBeLessThan(0.6); expect(Math.abs(weaken)).toBeLessThan(0.1); }
    const gain = each.map(({ by }) => lostIf(by, { "diff.accel": 5 })); expect(Math.max(...gain)).toBeLessThan(-80); expect(Math.max(...gain)).toBe(lostIf(TIGHT, { "diff.accel": 5 }));
  });
  const names = each.map((e) => [e.name, e] as const);
  test.each(names)("总是站得住，%s：第二个高速弯最值钱；低速弯要前轴，高速弯要后轴", (_, { car }) => {
    const f = worth(car, "front"), r = worth(car, "rear"), row = (x: typeof f, i: number) => x.cells.slice(i, i + 3).reduce((a, b) => a + b, 0);
    expect(best(car)).toBe(4); expect(row(f, 0)).toBeGreaterThan(row(r, 0)); expect(row(r, 6)).toBeGreaterThan(row(f, 6));
  });
  test("整圈先找哪根轴却会换：十九种假设里换了三种", () => { expect(each).toHaveLength(19); expect(each.filter(({ car }) => worth(car, "rear").all <= worth(car, "front").all)).toHaveLength(3); });
  test("只有一种假设能推翻：箭头一斜一竖", () => {
    for (const { col } of usual) { const bar = angle(col({ "arb.f": 4 })), air = angle(col({ "aero.r": 110 })); expect(bar).toBeGreaterThan(35); expect(bar).toBeLessThan(52); expect(air).toBeGreaterThan(74); expect(air).toBeLessThan(82); }
    expect(angle(lean.col({ "arb.f": 4 }))).toBeLessThan(10); expect(Math.abs(lean.col({ "arb.r": 5 })[FAST_MID]!)).toBeLessThan(0.1);
  });
  test("站不住：现在的平衡；所以前轴制动力 68%、前杆硬一档都可能反过来，两个抱怨的解从几乎不动到五成都有", () => {
    const fast = usual.map(({ car }) => cellsOf(car)[FAST_MID]!); expect(Math.max(...fast) - Math.min(...fast)).toBeGreaterThan(5);
    for (const set of [{ "brake.front": 68 }, { "arb.f": 4 }] as Set[]) { const t = usual.map(({ by }) => lostIf(by, set)); expect(Math.max(...t)).toBeGreaterThan(5); expect(Math.min(...t)).toBeLessThan(-20); }
    const x = usual.map(({ car, col }) => { const a = col({ "aero.r": 110 }), b = col({ "arb.r": 5 }); return pair([a[SLOW_IN]!, a[FAST_MID]!], [b[SLOW_IN]!, b[FAST_MID]!], [0, -2 - cellsOf(car)[FAST_MID]!]).x; }); expect(Math.min(...x)).toBeLessThan(0.2); expect(Math.max(...x)).toBeGreaterThan(4.5); expect(Math.max(...x)).toBeLessThan(5.5);
  });
  test.each(names)("小跑车的答案带得走，%s：两种车手都快；照搬都不如这一套，照搬反而快的，高速弯几乎没有因为松开而变慢", (_, { by }) => {
    const good = lostIf(by, GOOD, "light", AWAY), copy = lostIf(by, RECIPE, "light", AWAY), fast = saved(shifted(by, {}, "light"), shifted(by, { "diff.accel": 5 }, "light"), AWAY).cells.slice(6).reduce((a, b) => a + b, 0);
    expect(good).toBeLessThan(-70); expect(good).toBeLessThan(copy - 50); if (copy < 0) expect(fast).toBeGreaterThan(-25); else expect(fast).toBeLessThan(-60);
    expect(lostIf(by, GOOD, "light", AWAY, "limit")).toBeLessThan(-50);
  });
  test("小跑车照搬参考车的答案：十九种假设里有六种反而快", () => { expect(each.filter(({ by }) => lostIf(by, RECIPE, "light", AWAY) < 0)).toHaveLength(6); });
  test("加速灵敏度减到 5，尽力给油的车手在十九种假设下也都快", () => { for (const { by } of each) expect(lostIf(by, { "diff.accel": 5 }, "ref", TRACK, "limit")).toBeLessThan(-60); });
  test("原始设定就是默认设定", () => { for (const [k, v] of Object.entries(start.set)) expect(v).toBe(DEFAULT_SETUP[k as keyof typeof DEFAULT_SETUP]); });
});

describe("先动哪一个：图", () => {
  const ms = (what: keyof typeof BETTER) => worth(ref, what).parts.map((p) => p.corner + p.straight);
  test("赛道图：一段接一段，正好一圈；最宽的带子就是写着的毫秒最多的那一段，宽窄按比例，三个按钮都是", () => {
    for (const track of [TRACK, AWAY]) { const all = sections(track); expect(all[0]!.from).toBe(0); all.slice(1).forEach((p, i) => expect(p.from).toBe(all[i]!.to)); expect(all.at(-1)!.to).toBe(road(track).at.length); expect(new Set(all.map((p) => p.name)).size).toBe(track.length); }
    for (const [what, most] of [["grip", "高速 2"], ["power", "中速 2"], ["drag", "中速 2"]] as const) { const by = ms(what), wide = widths(by, 10); expect(sections(TRACK)[wide.indexOf(Math.max(...wide))]!.name).toBe(most); expect(Math.max(...wide)).toBe(10); by.forEach((x, i) => expect(wide[i]! / 10).toBeCloseTo(x / Math.max(...by), 9)); }
    expect(ms("grip")[0]! + ms("grip")[2]!).toBeLessThan(ms("grip")[4]!);
  });
  test("赛道图：没猜之前只有路和弯的名字，没有带子，也不念出毫秒", () => {
    const now = useLearn.getInitialState(), before = { ...now }, map = (guess: Record<string, number>) => { Object.assign(now, fresh(), { guess }); try { return renderToStaticMarkup(<Where />).split("</svg>")[0]!; } finally { Object.assign(now, before); } }, shut = map({}), open = map({ "choose/where": 0 });
    for (const word of ["毫秒", "band"]) expect(shut.includes(word)).toBe(false);
    for (const name of ["高速 2", "中速 2", "低速 1", "低速 2", "800 m"]) expect(shut.includes(name)).toBe(true);
    for (const word of ["高速 2 省 49 毫秒", "band"]) expect(open.includes(word)).toBe(true);
  });
  test("每一列都画在平面里，两根轴一格一样长", () => {
    for (const w of [350, 720, 928]) { const { one, x } = square(w); expect((2 * x) * one).toBeCloseTo(w - 60, 6); expect(x).toBeGreaterThanOrEqual(2.6 - 1e-9); for (const { id } of MOVES) { const c = column(id); expect(Math.abs(c[SLOW_IN]!)).toBeLessThan(x - 0.2); expect(Math.abs(c[FAST_MID]!)).toBeLessThan(2.4); } }
  });
  test("两个滑块拖到任何一档，照列加的和完整计算的点都在标了数的格子里", () => {
    const { x, y } = reach(), b = cellsOf(ref), air = column("aero.r"), rod = column("arb.r"), inside = (a: number, r: number, [u, v]: readonly [number, number]) => { expect([a, r, u > x.min && u < x.max && v > y.min && v < y.max]).toEqual([a, r, true]); };
    expect([x.ticks[0], x.ticks.at(-1), y.ticks[0], y.ticks.at(-1)]).toEqual([x.min, x.max, y.min, y.max]);
    for (let a = AERO.min; a <= AERO.max; a += AERO.step) for (let r = BAR.min; r <= BAR.max; r += BAR.step) {
      const n = (a - 100) / 10, k = r - DEFAULT_SETUP["arb.r"], now = cellsOf(carOf({ "aero.r": a, "arb.r": r }));
      inside(a, r, [b[SLOW_IN]! + n * air[SLOW_IN]! + k * rod[SLOW_IN]!, b[FAST_MID]! + n * air[FAST_MID]! + k * rod[FAST_MID]!]); inside(a, r, [b[SLOW_IN]! + n * air[SLOW_IN]!, b[FAST_MID]! + n * air[FAST_MID]!]); inside(a, r, [now[SLOW_IN]!, now[FAST_MID]!]);
    }
  });
});
