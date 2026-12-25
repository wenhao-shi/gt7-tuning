import { describe, expect, test } from "bun:test";
import { balanceTable, buildPath, drive, G, PHASES, straight, type CarModel } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { checkChapter } from "../../testing.tsx";
import { checks, ENOUGH } from "./checks.ts";
import { abrupt, habit } from "./driver.ts";
import { AWAY, cornerOf, lap, road, sprint, TRACK } from "./lap.ts";
import { BETTER, carOf, carry, cellsOf, change, column, ends, FAST_MID, lapOf, lost, MOVES, pair, predict, RECIPE, saved, SLOW_IN, solution, trial, WAYS, worth, type Set } from "./model.ts";
import { GOOD, mainStraight } from "./numbers.ts";
import { start } from "./start.ts";

checkChapter("choose", {
  said: {
    lap: "66.0 秒", v0: "117 km/h", a: "6.6 m/s²", peak: "245 km/h", hand: "21.8 毫秒", full: "21.8 毫秒", gripAll: "206 毫秒", powerAll: "86 毫秒", dragAll: "22 毫秒", fast5: "49 毫秒", medium6: "42 毫秒", slow1: "23 毫秒", corner6: "19 毫秒", after6: "23 毫秒",
    B0: "+10.2%", B1: "+2.8%", B2: "−25.3%", B3: "+4.6%", B4: "−2.5%", B5: "−19.0%", B6: "−4.3%", B7: "−6.8%", B8: "−15.7%", w0: "34", w1: "7", w2: "27", w3: "20", w4: "16", w5: "23", w6: "12", w7: "26", w8: "41", frontMs: "60 毫秒", rearMs: "146 毫秒",
    helpB: "−2.7%", helpN: "+3.7%", helpPer: "0.90", helpT: "快 160 毫秒", shiftB: "−3.7%", shiftN: "+1.1%", shiftPer: "0.36", shiftT: "慢 13 毫秒", weakenB: "−2.7%", weakenN: "−0.2%", weakenPer: "−0.04", weakenT: "慢 76 毫秒",
    barT: "快 19 毫秒", airT: "快 87 毫秒", brakeT: "快 55 毫秒", diffT: "快 145 毫秒", recipeT: "快 200 毫秒", diffSlow: "−0.1%", diffFast: "−4.5%",
    airX: "+0.44", airY: "+2.06", barX: "−0.73", barY: "−0.72", frontX: "+0.75", frontY: "+0.77", want: "+4.8", detBars: "0.02", detPair: "1.19", ratio: "0.61", left: "1.63", x: "2.9", y: "1.8", pairSlow: "+10.1%", pairFast: "−2.0%", pairT: "快 230 毫秒", pairTop: "10 km/h", allT: "快 439 毫秒", step3: "−6.9", step3add: "−3.9",
    brake0: "+1.7", brake1: "+2.2", brake2: "+2.1", gas0: "−2.5", gas1: "−2.1", gas2: "−2.0", rush0: "+4.4", rush1: "+2.7", rush2: "+2.4", bar0: "+0.8", bar1: "+0.7", bar2: "+0.7", mid0: "+0.1", mid1: "+0.7", mid2: "+0.8",
    mass: "1600 kg", coupeB0: "+2.0%", coupeB3: "−1.8%", coupeB6: "−5.4%", coupeFront: "11 毫秒", coupeRear: "116 毫秒", recipeHome: "快 132 毫秒", recipeAway: "慢 40 毫秒", goodT: "快 136 毫秒", goodBrake: "快 75 毫秒",
  },
  given: ["90°", "150 m", "800 m", "1%", "1 km/h", "0.1 g", "+10%", "+1 档", "−2%", "70% → 68%", "从 70% 退到 63%", "制动 68%", "制动分配 68%", "36 → 5", "加速锁定 5", "0.12 秒", "制动 74%", "D4", "加速锁定 20", "GT7"],
  done: { choose: { aero: 130, bar: 6, tries: [GOOD], set: GOOD } },
});

const ref = carOf(), coupe = carOf({}, "coupe"), KMH = 1 / 3.6;
/** 假设的数各挪到合理范围的两头 */
const SHIFTS: Record<string, (c: CarModel) => CarModel> = {
  原样: (c) => c,
  ...Object.fromEntries([0.8, 1.2].map((k) => [`下压力 ×${k}`, (c: CarModel): CarModel => ({ ...c, aero: { ...c.aero, areas: (f, r) => { const a = c.aero.areas(f, r); return { ...a, f: k * a.f, r: k * a.r }; } } })])),
  ...Object.fromEntries([0.4, 0.47].map((cgHeight) => [`重心高 ${cgHeight}`, (c: CarModel): CarModel => ({ ...c, body: { ...c.body, cgHeight } })])),
  ...Object.fromEntries([0.46, 0.5].map((frontWeight) => [`前轴重量 ${frontWeight}`, (c: CarModel): CarModel => ({ ...c, body: { ...c.body, frontWeight } })])),
  ...Object.fromEntries([-0.05, 0.05].map((k) => [`重载更怕 ${k}`, (c: CarModel): CarModel => { const by = (N: number) => 1 - k * (N / ((1440 * G) / 4) - 1); return { ...c, tyre: { ...c.tyre, gripX: (N, l) => c.tyre.gripX(N, l) * by(N), gripY: (N, l) => c.tyre.gripY(N, l) * by(N) } }; }])),
  ...Object.fromEntries([0.75, 1.25].map((k) => [`打滑角 ×${k}`, (c: CarModel): CarModel => ({ ...c, tyre: { ...c.tyre, slip: (u) => k * c.tyre.slip(u), grab: (a) => c.tyre.grab(a / k) } })])),
  ...Object.fromEntries([0.85, 1.2].map((k) => [`横摆惯量 ×${k}`, (c: CarModel): CarModel => ({ ...c, body: { ...c.body, yawInertia: k * c.body.yawInertia } })])),
};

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
  test("最长直道前面的中速弯，直道省得最多，合起来却比不过第二个高速弯；抓地比功率、阻力都值钱", () => {
    const { parts, all } = worth(ref, "grip"), sum = parts.map((p) => p.corner + p.straight);
    expect(Math.max(...parts.map((p) => p.straight))).toBe(parts[5]!.straight); expect(Math.max(...sum)).toBe(sum[4]!); expect(sum[4]! - sum[5]!).toBeGreaterThan(5); expect(Math.max(sum[0]!, sum[2]!)).toBe(Math.min(...sum.toSorted((a, b) => a - b).slice(1, 2)));
    expect(all).toBeGreaterThan(2 * worth(ref, "power").all); expect(worth(ref, "power").all).toBeGreaterThan(2 * worth(ref, "drag").all);
  });
});

describe("先动哪一个：哪根轴，什么价钱", () => {
  test("[first] 平衡每变一点，等于两根轴极限的变化相减", () => { const a = ends(ref, "fast"); for (const { set } of Object.values(WAYS)) { const b = ends(carOf(set), "fast"); expect((b.r / a.r - 1 - (b.f / a.f - 1)) * 100).toBeCloseTo(b.B - a.B, 0); } });
  test("三种价钱：帮、挪、削弱，接近一、不到一半、零；过了零，再帮后轴极限不涨", () => {
    const a = ends(ref, "fast"), per = (set: Set) => { const b = ends(carOf(set), "fast"); return ((Math.min(b.f, b.r) / a.r - 1) * 100) / (b.B - a.B); };
    expect(per(WAYS.help.set)).toBeGreaterThan(0.85); expect(per(WAYS.shift.set)).toBeGreaterThan(0.3); expect(per(WAYS.shift.set)).toBeLessThan(0.5); expect(Math.abs(per(WAYS.weaken.set))).toBeLessThan(0.1);
    const most = (r: number) => { const e = ends(carOf({ "aero.r": r }), "fast"); return Math.min(e.f, e.r); }; expect(most(140)).toBeLessThanOrEqual(most(135)); expect(ends(carOf({ "aero.r": 140 }), "fast").B).toBeGreaterThan(0);
  });
  test("[book] 账本的正负是对的：前杆硬一档，入弯的格子亏，快弯的格子赚", () => { const { cells } = saved(ref, carOf({ "arb.f": 4 })); for (const i of [0, 3]) expect(cells[i]!).toBeLessThan(0); for (const i of [4, 7, 8]) expect(cells[i]!).toBeGreaterThan(0); });
  test("制动只动入弯三格；加速锁定松开，慢弯往负、快弯往正，两格都更近零", () => {
    change("brake.front", -2).forEach((x, i) => (i % 3 ? expect(x).toBe(0) : expect(x).toBeLessThan(0)));
    const was = cellsOf(ref), now = cellsOf(carOf({ "diff.accel": 5 })); expect(now[1]!).toBeLessThan(was[1]!); expect(now[7]!).toBeGreaterThan(was[7]!); for (const i of [1, 7]) expect(Math.abs(now[i]!)).toBeLessThan(Math.abs(was[i]!));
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
});

describe("先动哪一个：没见过的车", () => {
  const by = (set: Set) => lost(set, "coupe", AWAY);
  test("参考车的答案在两条赛道上都让参考车快，照搬到轿跑上两条都慢", () => { for (const track of [TRACK, AWAY]) { expect(lost(RECIPE, "ref", track)).toBeLessThan(-100); expect(lost(RECIPE, "coupe", track)).toBeGreaterThan(20); } });
  test("制动往前快，往后慢；前杆硬一档快；加速锁定松一半快，松到头又亏回去，亏在慢弯出弯", () => {
    expect(by({ "brake.front": 74 })).toBeLessThan(-50); expect(by({ "brake.front": 68 })).toBeGreaterThan(30); expect(by({ "arb.f": 4 })).toBeLessThan(-20); expect(by({ "diff.accel": 20 })).toBeLessThan(by({ "diff.accel": 5 })); expect(by({ "diff.accel": 20 })).toBeLessThan(0);
    expect(saved(carOf({ "diff.accel": 20 }, "coupe"), carOf({ "diff.accel": 5 }, "coupe"), AWAY).cells[2]!).toBeLessThan(0);
  });
  test("防倾杆拧到头：快弯的平衡最好看，慢弯过了零，圈速不如只硬两档", () => { const all = cellsOf(carOf({ "arb.f": 6, "arb.r": 1 }, "coupe")), some = cellsOf(carOf({ "arb.f": 5 }, "coupe")); expect(Math.abs(all[7]!)).toBeLessThan(Math.abs(some[7]!)); expect(all[1]!).toBeGreaterThan(2); expect(by({ "arb.f": 6, "arb.r": 1 })).toBeGreaterThan(by({ "arb.f": 5 })); });
  test("只动一个滑块过不了；没跑过、方向反了、过了头，各说各的", () => {
    for (const set of [{ "brake.front": 76 }, { "arb.f": 6 }, { "diff.accel": 20 }] as Set[]) expect(by(set)).toBeGreaterThan(-ENOUGH);
    const say = (set: Set) => checks.stranger({ ...start, tries: [{ ...start.set, ...set }] }); expect(checks.stranger(start)).toContain("跑一圈"); expect(say(RECIPE)).toContain("往后挪"); expect(say({ "brake.front": 80 })).toContain("直线刹车"); expect(say({ "arb.f": 1 })).toContain("往后轴上加载荷"); expect(say(GOOD)).toBe("");
  });
  test("四舍五入以后手算也能过", () => { expect(mark(checks.where, (1 / 3.6 / 6.6) * (1 - 117 / 245) * 1000).ok).toBe(true); expect(mark(checks.pair, 30).ok).toBe(true); expect(mark(checks.pair, (4.8 / (2.06 - (0.72 * 0.44) / 0.73)) * 10).ok).toBe(true); });
});

describe("先动哪一个：假设的数错了会怎样", () => {
  const each = Object.entries(SHIFTS).map(([name, by]) => {
    const car = by(ref), was = cellsOf(car), of = (set: Set) => by(carOf(set)), col = (set: Set) => cellsOf(of(set)).map((b, i) => b - was[i]!), a = ends(car, "fast");
    return { name, car, of, col, per: (set: Set) => { const b = ends(of(set), "fast"); return ((Math.min(b.f, b.r) / Math.min(a.f, a.r) - 1) * 100) / (b.B - a.B); } };
  });
  const angle = (c: number[]) => (Math.atan2(c[FAST_MID]!, c[SLOW_IN]!) * 180) / Math.PI;
  test("第二个高速弯总是最值钱", () => { for (const { car } of each) { const sum = saved(car, BETTER.grip(car)).parts.map((p) => p.corner + p.straight); expect(sum.indexOf(Math.max(...sum))).toBe(4); } });
  test("箭头的方向、三种价钱的高低都不变", () => {
    for (const { col, per } of each) {
      const bar = angle(col({ "arb.f": 4 })), air = angle(col({ "aero.r": 110 })); expect(bar).toBeGreaterThan(38); expect(bar).toBeLessThan(52); expect(air).toBeGreaterThan(74); expect(air).toBeLessThan(82);
      expect(per({ "aero.r": 110 })).toBeGreaterThan(0.8); expect(per({ "arb.f": 4 })).toBeGreaterThan(0.35); expect(per({ "arb.f": 4 })).toBeLessThan(0.5); expect(Math.abs(per({ "aero.f": 90 }))).toBeLessThan(0.1);
    }
  });
  test("现在的平衡会挪好几点，所以制动 68% 不总是对的，两个抱怨的解从一成到五成都有", () => {
    const fast = each.map(({ car }) => cellsOf(car)[FAST_MID]!); expect(Math.max(...fast) - Math.min(...fast)).toBeGreaterThan(5);
    const brake = each.map(({ car, of }) => lap(of({ "brake.front": 68 })).time - lap(car).time); expect(brake.some((t) => t > 0)).toBe(true); expect(brake.some((t) => t < 0)).toBe(true);
    const x = each.map(({ car, col }) => { const a = col({ "aero.r": 110 }), b = col({ "arb.r": 5 }); return pair([a[SLOW_IN]!, a[FAST_MID]!], [b[SLOW_IN]!, b[FAST_MID]!], [0, -2 - cellsOf(car)[FAST_MID]!]).x; }); expect(Math.min(...x)).toBeGreaterThan(0.8); expect(Math.min(...x)).toBeLessThan(1.3); expect(Math.max(...x)).toBeGreaterThan(4.5); expect(Math.max(...x)).toBeLessThan(5.3);
  });
  test("原始设定就是默认设定", () => { for (const [k, v] of Object.entries(start.set)) expect(v).toBe(DEFAULT_SETUP[k as keyof typeof DEFAULT_SETUP]); });
});
