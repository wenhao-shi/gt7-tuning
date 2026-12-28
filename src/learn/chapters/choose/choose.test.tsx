import { beforeAll, describe, expect, test } from "bun:test";
import { balanceTable, buildPath, drive, PHASES, straight, tyresOf } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { checkChapter, drawAt, mixed } from "../../testing.tsx";
import { BEST, follow, known, pieces, tip, TRACKS, type Tip } from "./advice.ts";
import { byCorner, Whose } from "./cells.tsx";
import { Carry, Loop, twice, wideOf } from "./laps.tsx";
import { Price } from "./limits.tsx";
import { sections } from "./map.tsx";
import { BACK, Both } from "./open.tsx";
import { Copied, Habits, offBy } from "./other.tsx";
import { AERO, BAR, Collinear, FAMILY, FIELD, ONE, TALL, WIDE, X0, Y0 } from "./plane.tsx";
import { lines, LOOSE, pairNow, quick, trials } from "./trials.ts";
import { COUPE as AGAIN } from "../again/model.ts";
import { LEAN, lostIf, shifted, SHIFTS, TIGHT } from "./doubt.ts";
import { abrupt, habit, throttle } from "./driver.ts";
import { AWAY, ceilingOf, cornerOf, hook, lap, road, sprint, strain, TRACK, type Foot } from "./lap.ts";
import { axles, BETTER, carOf, carry, cellsOf, change, column, corner as only, ends, FAST_IN, FAST_MID, GOOD, LIGHT, lapOf, lost, MOVES, pair, predict, RECIPE, saved, SLOW_IN, solution, trial, WAYS, worth, type Set } from "./model.ts";
import { mainStraight } from "./numbers.ts";
import { start, type Hands, type Place } from "./start.ts";

// goodLeast 一个数要跑三十八圈。先一种假设一种假设地跑好，每个钩子都很短；跑过的圈会记住
for (const by of Object.values(SHIFTS)) beforeAll(() => { lostIf(by, GOOD, "light", AWAY); });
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
  given: ["中速 1", "中速 2", "高速 2", "低速 1", "90°", "150 m", "180 m", "800 m", "0.1 秒", "10 毫秒", "1%", "1 km/h", "0.1 g", "+10%", "+1 档", "−2%", "70% → 68%", "从 70% 退到 63%", "前轴制动力 68%", "36 → 5", "36 减到 5", "加速灵敏度 5", "0.15 秒", "减到 66%", "D3", "D4", "D1", "D2", "D6", "从 36 减到 30", "减到 5", "65% 上下", "1.5°", "10%", "GT7", "1.5 g", "1.55 g", "100% 减到 60%", "100% 加到 140%", "0.3 点", "0.1 点"],
  done: {},
});

/** 正文说的 0.15 秒 */
const ENOUGH = 150;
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
  // 一步四分之一米很费时间：一辆车、一种弯一个钩子，算过的会记住。从 drive 的车速的 1.03 倍开始往下压
  const FINE = { ds: 0.25, from: 1.03 }, FINER = [
    ["四行的次序不变", ref, FOUR.map((s) => carOf(s)), TRACK, "share"],
    ["只让一根轴变好，挪载荷，后下压力加两成", ref, [axles(ref, { f: 1.01, r: 1 }), axles(ref, { f: 1, r: 1.01 }), carOf(WAYS.shift.set), carOf({ "aero.r": 120 })], TRACK, "share"],
    ["换成尽力给油的车手，四行的次序也不变", ref, FOUR.map((s) => carOf(s)), TRACK, "limit"],
    ["小跑车", light, [carOf(RECIPE, "light"), carOf(GOOD, "light"), axles(light, { f: 1, r: 1.01 })], AWAY, "share"],
  ] as [string, typeof ref, (typeof ref)[], typeof TRACK, Foot][];
  describe.each(FINER)("一步四分之一米，而且不靠 drive 的切法重算，%s", (name, car, cars, track, foot) => {
    for (const c of [car, ...cars]) for (const { id } of CORNERS) beforeAll(() => { ceilingOf(c, id, foot, FINE); });
    test("总时间差不到 0.1 秒，正文里比较的差动不到 10 毫秒", () => {
      const a = lap(car, track, foot, FINE).time, page = lapOf(car, track, foot).time; expect(Math.abs(a - page)).toBeLessThan(0.1);
      const all = cars.map((c) => ({ fine: (lap(c, track, foot, FINE).time - a) * 1e3, page: (lapOf(c, track, foot).time - page) * 1e3 }));
      for (const x of all) { expect(Math.abs(x.fine - x.page)).toBeLessThan(10); expect(Math.sign(x.fine)).toBe(Math.sign(x.page)); }
      if (name.includes("四行的次序")) { const order = all.map((x) => x.fine); expect(order).toHaveLength(4); expect(order).toEqual(order.toSorted((x, y) => x - y)); }
    });
    // 尽力给油的车手，出弯的车速是一步步加出来的，不从那里往下压，所以只看到出弯以前
    test("走完的一圈，弯里没有一处贴着开始往下压的车速，所以结果和它无关", () => {
      for (const c of [car, ...cars]) {
        const { v } = lap(c, track, foot, FINE); let i = 0, near = 0;
        for (const { corner, after } of track) {
          const shape = cornerOf(corner), { marks } = buildPath(shape), run = drive(c, shape, 1), n = Math.round((marks.end - marks.turnIn) / FINE.ds), ds = (marks.end - marks.turnIn) / n;
          for (let j = 0; j < n && (foot === "share" || marks.turnIn + j * ds < marks.exit); j++) near = Math.max(near, v[i + j]! / run.find("s", marks.turnIn + j * ds).speed / FINE.from);
          i += n + Math.max(1, Math.round(after / FINE.ds));
        }
        expect(near).toBeLessThan(0.999);
      }
    });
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
  test("hook 停在哪里，就是哪根轴或者发动机刚好用满；方向刚开始回，先到头的是后轴往外滑，不是内侧轮空转", () => {
    const { marks, curvature, curvatureRate, step } = buildPath(cornerOf("slow")), i = Math.round((marks.exit + 0.05 * (marks.end - marks.exit)) / step), v = drive(ref, cornerOf("slow"), 1).find("s", i * step).speed;
    for (const a of [5, 36]) {
      const car = carOf({ "diff.accel": a }), at = { curvature: curvature[i]!, curvatureRate: curvatureRate[i]!, v2: v * v }, ax = hook(car, at), now = tyresOf(car)({ ...at, ax }), over = tyresOf(car)({ ...at, ax: ax + 0.05 });
      expect(Math.max(now.use("f"), now.use("r"))).toBeLessThanOrEqual(1); expect(over.use("r")).toBeGreaterThanOrEqual(1); expect(now.slide("r")).toBeGreaterThan(0.99); expect(now.wheel("r")).toBeLessThan(0.85);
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
  const range = (a: number, b: number, step = 1) => Array.from({ length: (b - a) / step + 1 }, (_, i) => a + i * step);
  test.each([["brake.front", range(60, 80)], ["arb.f", range(1, 6)], ["arb.r", range(1, 7)], ["diff.accel", range(5, 60, 5)]] as const)("只动一个滑块，从头到尾哪一档都过不了：%s", (key, all) => { expect(Math.min(...all.map((v) => by({ [key]: v })))).toBeGreaterThan(-ENOUGH + 15); });
  test("两三个往对的方向动就过；尽力给油的车手也是这个次序", () => {
    for (const set of [GOOD, { "brake.front": 68, "arb.f": 2, "arb.r": 6 }, { "brake.front": 66, "arb.r": 7 }, { "arb.f": 1, "arb.r": 7 }] as Set[]) expect(by(set)).toBeLessThan(-ENOUGH);
    expect(by(GOOD, "limit")).toBeLessThan(by({ "arb.r": 7 }, "limit") - 20);
  });
  test("内侧前轮在弯中已经离地，所以防倾杆几乎只推入弯", () => {
    for (const { id } of CORNERS) expect(drive(light, cornerOf(id), 1).find("s", buildPath(cornerOf(id)).read.mid).wheels[0]!.load).toBe(0);
    const c = change("arb.r", 2, "light"); for (const i of [0, 3, 6]) expect(c[i]!).toBeLessThan(-2); for (const i of [1, 2, 4, 5, 7, 8]) expect(Math.abs(c[i]!)).toBeLessThan(0.5);
  });
  test("制动太靠后：直着刹车时后轴先用满，所以低速弯入弯反而慢了", () => {
    const back = tyresOf(carOf({ "brake.front": 60 }, "light"))({ curvature: 0, curvatureRate: 0, v2: 40 ** 2, ax: -15 }); expect(back.use("r")).toBeGreaterThan(back.use("f"));
    const parts = saved(light, carOf({ "brake.front": 60 }, "light"), AWAY).parts, slow = AWAY.map((_, i) => cornerOf(AWAY[(i + 1) % AWAY.length]!.corner).id === CORNERS[0]!.id);
    parts.forEach((p, i) => { expect(p.corner).toBeGreaterThan(10); if (slow[i]) expect(p.straight).toBeLessThan(-40); else expect(p.straight).toBeGreaterThan(-1); }); // 慢在低速弯前面那条直道，不在弯里
    const c = saved(light, carOf({ "brake.front": 60 }, "light"), AWAY).cells; expect(c[SLOW_IN]!).toBeLessThan(-20); expect(cells({ "brake.front": 60 })[SLOW_IN]!).toBeLessThan(cells()[SLOW_IN]! - 5);
  });
  test("照列加高速弯入弯：变了将近十点，和完整计算只差一点左右", () => {
    const now = (set: Set) => cells(set)[FAST_IN]!, by = (id: "brake.front" | "arb.f" | "arb.r", n: number) => change(id, n, "light")[FAST_IN]!;
    for (const [b, f, r] of [[66, 2, 6], [66, 2, 5], [68, 2, 6], [67, 3, 6], [66, 3, 7]] as const) expect(Math.abs(now({}) + (by("brake.front", 3) * (b - 70)) / 3 + by("arb.f", 1) * (f - 3) + by("arb.r", 1) * (r - 4) - now({ "brake.front": b, "arb.f": f, "arb.r": r }))).toBeLessThan(1.3);
  });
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


describe("先动哪一个：跟着滑块变的那句话，每一档都照模型核对", () => {
  const hold = (trial: keyof typeof trials, set: Partial<Hands>) => trials[trial].tell({ ...start, ...set }), B = cellsOf(ref);
  test("where：省在哪里、省多少", () => {
    const by = (what: "grip" | "power" | "drag") => { const w = worth(ref, what), sum = (k: "corner" | "straight") => w.parts.reduce((t, p) => t + p[k], 0); return { all: w.all, corner: sum("corner"), straight: sum("straight"), parts: w.parts }; }, g = by("grip"), p = by("power"), d = by("drag");
    expect(hold("where", { what: "grip" })).toContain("约 0.2 秒"); expect(g.all / 1e3).toBeCloseTo(0.2, 1); expect(Math.min(...g.parts.map((x) => x.corner))).toBeGreaterThan(5); expect(g.all).toBeGreaterThan(p.all); expect(p.all).toBeGreaterThan(d.all);
    expect(hold("where", { what: "power" })).toContain("不到 0.1 秒"); expect(p.all).toBeLessThan(100); expect(p.all).toBeGreaterThan(70); expect(p.straight / p.all).toBeGreaterThan(0.9); { const bends = p.parts.reduce((t, x) => t + x.corner, 0); expect(hold("where", { what: "power" })).toContain("弯里只省几毫秒"); expect(bends).toBeGreaterThan(2); expect(bends).toBeLessThan(10); }
    expect(hold("where", { what: "drag" })).toContain("约 0.02 秒"); expect(d.all / 1e3).toBeCloseTo(0.02, 2); expect(hold("where", { what: "drag" })).toContain("大多省在直道上"); expect(d.straight / d.all).toBeGreaterThan(0.8); expect(d.parts[0]!.corner + d.parts[2]!.corner).toBeLessThan(0.1); expect(Math.max(...d.parts.map((x) => x.corner + x.straight))).toBe(d.parts[5]!.corner + d.parts[5]!.straight);
    // “弯里的车没有变”：两根轴的极限和功率无关
    expect(cellsOf(BETTER.power(ref))[FAST_MID]!).toBeCloseTo(B[FAST_MID]!, 1); expect(cellsOf(BETTER.power(ref))[SLOW_IN]!).toBeCloseTo(B[SLOW_IN]!, 1);
  });
  test("single：前杆的每一档，两格往哪边挪", () => {
    for (let front = 1; front <= 6; front++) {
      const c = cellsOf(carOf({ "arb.f": front })), say = hold("single", { front }), by = [SLOW_IN, FAST_MID].map((i) => c[i]! - B[i]!);
      expect(c[SLOW_IN]!).toBeGreaterThan(0.5); expect(c[FAST_MID]!).toBeLessThan(-0.5);
      if (front === start.front) { expect(say).toContain("正好相反"); continue; }
      expect(by.map(Math.sign)).toEqual(front > start.front ? [1, 1] : [-1, -1]); expect(Math.min(...by.map(Math.abs))).toBeGreaterThan(0.3); expect(say).toContain(front > start.front ? "一起往推头那边" : "一起往甩尾那边");
    }
  });
  test("plane：每一家往哪个方向", () => {
    for (const [family, { ids }] of Object.entries(FAMILY)) for (const id of ids) {
      const c = column(id), x = Math.abs(c[SLOW_IN]!), y = Math.abs(c[FAST_MID]!), say = hold("plane", { family: family as Hands["family"] });
      if (family === "bars" || family === "springs") { expect(say).toContain("斜着"); expect(Math.sign(c[SLOW_IN]!)).toBe(Math.sign(c[FAST_MID]!)); expect(x / y).toBeGreaterThan(0.75); expect(x / y).toBeLessThan(1.25); }
      if (family === "height") { expect(say).toContain("偏竖着"); expect(x / y).toBeLessThan(0.6); }
      if (family === "air") { expect(say).toContain("几乎竖着"); expect(x / y).toBeLessThan(0.25); for (const m of MOVES) expect(y).toBeGreaterThan(Math.abs(column(m.id)[FAST_MID]!) - 0.1); }
      if (family === "brakes") { expect(say).toContain("横着"); expect(y).toBeLessThan(0.02); expect(x).toBeGreaterThan(0.3); for (const i of [1, 4, 7]) expect(Math.abs(c[i]!)).toBeLessThan(0.02); }
    }
  });
  test("pair：两个滑块的每一档", () => {
    for (let aero = AERO.min; aero <= AERO.max; aero += AERO.step) for (let bar = BAR.min; bar <= BAR.max; bar += BAR.step) {
      const c = cellsOf(carOf({ "aero.r": aero, "arb.r": bar })), say = hold("pair", { aero, bar }), f = c[FAST_MID]! - B[FAST_MID]!, s = c[SLOW_IN]! - B[SLOW_IN]!, at = [aero, bar, say];
      if (aero === start.aero && bar === start.bar) continue;
      if (say.includes("换成车头先滑")) expect([...at, c[FAST_MID]! > 0.4]).toEqual([...at, true]);
      if (say.includes("车尾稳住了")) expect([...at, c[FAST_MID]! > -2.36 && c[FAST_MID]! < 0.6]).toEqual([...at, true]);
      if (say.includes("还不够")) expect([...at, f > 0.2 && c[FAST_MID]! < -2.2]).toEqual([...at, true]);
      if (say.includes("更容易甩")) expect([...at, f < -0.2]).toEqual([...at, true]);
      if (say.includes("几乎没变")) expect([...at, Math.abs(f) < 0.4]).toEqual([...at, true]);
      if (say.includes("几乎一样")) expect([...at, Math.abs(s) < 0.25]).toEqual([...at, true]);
      if (say.includes("更推头")) expect([...at, s > 0.05]).toEqual([...at, true]);
      if (say.includes("推得轻了")) expect([...at, s < -0.05]).toEqual([...at, true]);
    }
  });
  test("pair 的两条线：放宽的不到滑块半格；原始和只动一个滑块都过不了，写着的那一套过得了", () => {
    expect(LOOSE.fast).toBeLessThan((column("aero.r")[FAST_MID]! / 2) / 2); expect(LOOSE.slow).toBeLessThan(column("aero.r")[SLOW_IN]! / 2 / 2); expect(lines()).toEqual({ fast: -2.3, slow: 10.3 });
    const both = (aero: number, bar: number) => { const { ok } = pairNow({ aero, bar }); return ok.fast && ok.slow; };
    for (let a = AERO.min; a <= AERO.max; a += AERO.step) expect(both(a, start.bar)).toBe(false); for (let r = BAR.min; r <= BAR.max; r++) expect(both(start.aero, r)).toBe(false); expect(both(130, 6)).toBe(true);
    // 两根防倾杆怎么配都到不了
    for (let f = 1; f <= 6; f++) for (let r = 1; r <= 7; r++) { const c = cellsOf(carOf({ "arb.f": f, "arb.r": r })); expect(c[FAST_MID]! >= lines().fast && c[SLOW_IN]! <= lines().slow).toBe(false); }
  });
  test("trust：三档各差多少", () => {
    const [a, b, c] = [0.1, 0.2, 0.4].map(offBy); expect(a!.half).toBeLessThan(0.05); expect(a!.most).toBeLessThan(0.5); expect(b!.most).toBeGreaterThan(0.5); expect(c!.most).toBeGreaterThan(3);
    const sign = Array.from({ length: 30 }, (_, no) => { const set = trial(no, 0.2), p = predict(set), now = cellsOf(carOf(set)); return [SLOW_IN, FAST_MID].map((i) => Math.sign(p[i]!) === Math.sign(now[i]! - B[i]!)); }).flat(); expect(sign.filter(Boolean).length / sign.length).toBeGreaterThan(0.8);
  });
});

describe("先动哪一个：换车换赛道的那句话", () => {
  const some = (n: number, seed: number) => { let x = seed; const pick = (a: number, b: number) => { x = (x * 16807) % 2147483647; return a + Math.floor((x / 2147483647) * (b - a + 1)); }; return Array.from({ length: n }, (): Set => ({ "brake.front": pick(60, 80), "arb.f": pick(1, 6), "arb.r": pick(1, 7), "diff.accel": pick(5, 60) })); };
  const cases = (["light", "ref"] as const).flatMap((who) => (["home", "away"] as const).map((place) => [who, place] as const));
  const say = (who: Hands["who"], place: Place, set: Set) => trials.stranger.tell({ ...start, who, place, set });
  test.each(cases)("照那句话动一步，一圈不会变慢；说先用满的轴和九格一致：%s，%s", (who, place) => {
    const edge: Set[] = [start.set, { ...start.set, ...RECIPE }, GOOD, { ...start.set, "brake.front": 60 }, { "brake.front": 73, "arb.f": 6, "arb.r": 4, "diff.accel": 14 }];
    for (const set of [...edge, ...some(12, who.length * 7 + place.length)]) {
      const c = cellsOf(carOf(set, who)), t: Tip = tip(who, set, c), text = say(who, place, set), at = [JSON.stringify(set), t];
      expect(text).toContain("高速 2 最值钱"); expect([...at, text.includes("入弯前轴先用满，弯中后轴先用满")]).toEqual([...at, c[FAST_IN]! > 0 && c[FAST_MID]! < 0]); expect([...at, text.includes("那里前轴先用满")]).toEqual([...at, c[FAST_IN]! > 0 && c[FAST_MID]! > 0]);
      if (t !== "none") { expect([...at, JSON.stringify(follow(set, t)) !== JSON.stringify(set)]).toEqual([...at, true]); expect([...at, lost(follow(set, t), who, TRACKS[place]) - lost(set, who, TRACKS[place]) <= 0.5]).toEqual([...at, true]); }
    }
  });
  test("说把制动力往前挪，就说清为什么：直着刹车时，每一种车速都是后轴先用满", () => {
    for (const who of ["light", "ref"] as const) for (let b = 60; b <= 80; b++) {
      const set = { ...start.set, "brake.front": b }, text = say(who, "away", set), told = text.includes("直着刹车时"); expect([who, b, told]).toEqual([who, b, text.includes("往前挪")]); if (!told) continue;
      const tyres = tyresOf(carOf(set, who)); for (const v of [12, 25, 40, 55, 70]) { let lo = 3, hi = 40; for (let i = 0; i < 20; i++) { const d = (lo + hi) / 2, now = tyres({ curvature: 0, curvatureRate: 0, v2: v * v, ax: -d }); if (Math.max(now.use("f"), now.use("r")) < 1) lo = d; else hi = d; } const now = tyres({ curvature: 0, curvatureRate: 0, v2: v * v, ax: -lo }); expect([who, b, v, now.use("r") > now.use("f")]).toEqual([who, b, v, true]); }
    }
    expect(trials.stranger.tell({ ...start, ...trials.stranger.presets.find((p) => p.name === "制动太靠后")!.set })).toMatch(/前轴先用满；可是直着刹车时，后轴先用满，先把前轴制动力往前挪/);
  });
  test.each(cases)("高速 2 最值钱：%s，%s", (who, place) => { for (const set of [start.set, ...some(3, 11)]) { const car = carOf(set, who), sum = TRACKS[place].map((_, i) => only(i, car, TRACKS[place]).all); expect(sum.indexOf(Math.max(...sum))).toBe(BEST[place]); } });
  test("没有跑过就不写圈速；跑完写的就是这一套的，换一样东西就又没有了", () => {
    const h = { who: "light" as const, place: "away" as const, set: { "brake.front": 71, "arb.f": 2, "arb.r": 5, "diff.accel": 33 } as Set };
    expect(known(h)).toBeUndefined(); expect(say(h.who, h.place, h.set)).not.toContain("一圈比原来");
    let done = ""; for (const piece of pieces(h, (k) => { done = k; })) { expect(known(h)).toBeUndefined(); piece(); } expect(done).not.toBe("");
    expect(known(h)!).toBeCloseTo(lost(h.set, "light", AWAY), 6); expect(say(h.who, h.place, h.set)).toContain(quick(known(h)!));
    for (const other of [{ ...h, who: "ref" as const }, { ...h, place: "home" as const }, { ...h, set: { ...h.set, "arb.r": 6 } }]) { expect(known(other)).toBeUndefined(); expect(say(other.who, other.place, other.set)).not.toContain("一圈比原来"); }
    expect(known({ ...h, set: start.set })).toBe(0);
  });
  test("一圈快慢的说法", () => { expect(quick(-172)).toBe("一圈比原来快约 0.17 秒"); expect(quick(80)).toBe("一圈比原来慢约 0.08 秒"); expect(quick(3)).toBe("一圈和原来几乎一样快"); });
});

describe("先动哪一个：图", () => {
  const HOME = sections(TRACK);
  test("换屏的时候，两屏的字不会同时看得见", () => { for (const [el, n] of [[<Loop />, 2], [<Carry />, 2], [<Whose />, 2], [<Price />, 2], [<Both />, 2], [<Collinear />, 2], [<Habits />, 2], [<Copied />, 2]] as const) expect(mixed(el, n)).toEqual([]); });
  test("赛道图：一段接一段，正好一圈；带子的宽窄按写着的毫秒来，最宽的就是最多的那一段", () => {
    for (const track of [TRACK, AWAY]) { const all = sections(track); expect(all[0]!.from).toBe(0); all.slice(1).forEach((p, i) => expect(p.from).toBe(all[i]!.to)); expect(all.at(-1)!.to).toBe(road(track).at.length); expect(new Set(all.map((p) => p.name)).size).toBe(track.length); }
    for (const [what, most] of [["grip", "高速 2"], ["power", "中速 2"], ["drag", "中速 2"]] as const) { const by = worth(ref, what).parts.map((p) => p.corner + p.straight), wide = by.map(wideOf); expect(HOME[wide.indexOf(Math.max(...wide))]!.name).toBe(most); by.forEach((x, i) => expect(wide[i]! / wide[0]!).toBeCloseTo(x / by[0]!, 9)); }
    const by = worth(ref, "grip").parts.map((p) => p.corner + p.straight); expect(by[0]! + by[2]!).toBeLessThan(by[4]!);
  });
  test("carry：跳过的路和补上的路一样长；末端多花的时间比开头少花的短", () => {
    // 曲线下面的面积就是路长：到时刻 to 为止走了几米
    const { a, b, skip, late, v0, topA } = twice(), far = (l: readonly (readonly [number, number])[], to = Infinity) => l.slice(1).reduce((t, [x, v], i) => (x <= to ? t + ((v + l[i]![1]) / 2) * (x - l[i]![0]) : t), 0);
    expect(v0).toBeCloseTo(mainStraight().v0, 6); expect(far(a.line)).toBeCloseTo(800, 6); expect(far(b.line)).toBeCloseTo(800, 6);
    const gone = far(a.line, skip), added = far(b.line) - far(b.line, topA[0] - skip) - (far(a.line) - far(a.line, topA[0]));
    expect(added / gone).toBeCloseTo(1, 1); expect(late).toBeLessThan(skip); expect(late * topA[1] / gone).toBeCloseTo(1, 1);
  });
  test("whose：六个弯加起来就是整圈，刹车算进后一个弯", () => { for (const k of ["front", "rear"] as const) { const w = worth(ref, k), at = byCorner(lapOf(ref).cell, w.each); expect(at.reduce((a, b) => a + b, 0)).toBeCloseTo(w.all, 6); expect(at[0]! + at[2]!).toBeCloseTo(w.cells[0]! + w.cells[1]! + w.cells[2]!, 6); } });
  test("plane：每一列都画在图里，两根轴一格一样长", () => { for (const { id } of MOVES) { const c = column(id); expect(Math.abs(c[SLOW_IN]!)).toBeLessThan(WIDE - 0.2); expect(Math.abs(c[FAST_MID]!)).toBeLessThan(TALL - 0.2); } expect(X0 + WIDE * ONE).toBeLessThan(720); expect(X0 - WIDE * ONE).toBeGreaterThan(0); expect(Y0 - TALL * ONE).toBeGreaterThan(20); expect(Y0 + TALL * ONE).toBeLessThan(590); });
  test("pair：两个滑块拖到任何一档，照列加的和完整计算的点都在图里", () => {
    const air = column("aero.r"), rod = column("arb.r"), b = cellsOf(ref), inside = (a: number, r: number, [u, v]: readonly [number, number]) => expect([a, r, u > FIELD.x[0] && u < FIELD.x[1] && v > FIELD.y[0] && v < FIELD.y[1]]).toEqual([a, r, true]);
    for (let a = AERO.min; a <= AERO.max; a += AERO.step) for (let r = BAR.min; r <= BAR.max; r += BAR.step) {
      const n = (a - 100) / 10, k = r - start.bar, now = cellsOf(carOf({ "aero.r": a, "arb.r": r }));
      inside(a, r, [b[SLOW_IN]! + n * air[SLOW_IN]! + k * rod[SLOW_IN]!, b[FAST_MID]! + n * air[FAST_MID]! + k * rod[FAST_MID]!]); inside(a, r, [b[SLOW_IN]! + n * air[SLOW_IN]!, b[FAST_MID]! + n * air[FAST_MID]!]); inside(a, r, [now[SLOW_IN]!, now[FAST_MID]!]);
    }
  });
  test("cross：两个箭头走完正好停在圈心", () => { const html = drawAt(<Collinear />, 1), aim = html.match(/class="aim" cx="([\d.]+)" cy="([\d.]+)"/)!, y = html.split('data-s="choose/y"')[1]!, tip = y.match(/class="tip" d="M([\d.]+) ([\d.]+)/)!; expect(Number(tip[1])).toBeCloseTo(Number(aim[1]), 0); expect(Number(tip[2])).toBeCloseTo(Number(aim[2]), 0);
    // 第二个箭头从第一个的头上出发，长短就是 y 步后防倾杆，一点画多长和第一个箭头一样
    const [, x1, y1] = html.split('data-s="choose/x"')[1]!.match(/class="tip" d="M([\d.]+) ([\d.]+)/)!, one = (Number(html.match(/class="was" cx="[\d.]+" cy="([\d.]+)"/)![1]) - Number(aim[2])) / (-2 - cellsOf(ref)[FAST_MID]!), s = solution(), rod = column("arb.r"); expect((Number(tip[1]) - Number(x1)) / one).toBeCloseTo(s.y * rod[SLOW_IN]!, 1); expect((Number(y1) - Number(tip[2])) / one).toBeCloseTo(s.y * rod[FAST_MID]!, 1); });
  test("both：画着的每一刻，车手要的都在接得住的下面，松开以后接得住的更少", () => { for (const d of BACK) { const a = throttle("slow", d), b = throttle("slow", d, carOf({ "diff.accel": 5 })); expect(a.asks).toBeLessThan(b.most); expect(b.most).toBeLessThan(a.most); } });
});
