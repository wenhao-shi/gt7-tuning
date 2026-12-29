import { beforeAll, describe, expect, test } from "bun:test";
import { assess, buildPath } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { BOOK } from "../../book.ts";
import { checkChapter, drawAt, mixed, reader, render } from "../../testing.tsx";
import { byCorner, Whose } from "./cells.tsx";
import { Carry, Loop, twice, wideOf } from "./laps.tsx";
import { Price } from "./limits.tsx";
import { sections } from "./map.tsx";
import { Both, GONE } from "./open.tsx";
import { Copied, Habits, offBy } from "./other.tsx";
import { AERO, BAR, Collinear, FAMILY, FIELD, ONE, TALL, WIDE, X0, Y0 } from "./plane.tsx";
import { lines, LOOSE, pairNow, trials } from "./trials.ts";
import { LEAN, lostIf, shifted, SHIFTS } from "./doubt.ts";
import { throttle } from "./driver.ts";
import { AWAY, cornerOf, road, TRACK } from "./lap.ts";
import { BETTER, carOf, cellsOf, column, corner as only, ends, FAST_IN, FAST_MID, FAST_OUT, GOOD, lapOf, MOVES, pair, PAIR, predict, RECIPE, SLOW_IN, solution, trial, WAYS, worth, type Set } from "./model.ts";
import { mainStraight } from "./numbers.ts";
import { start, type Hands } from "./start.ts";

// goodLeast 要跑十九辆车。先一辆一辆算好，算过的都记住，每个钩子就都不到 5 秒
for (const by of Object.values(SHIFTS)) beforeAll(() => { lostIf(by, GOOD, "light", AWAY); });
checkChapter("choose", {
  said: {
    lap: "66.5 秒", v0: "115 km/h", a: "6.8 m/s²", peak: "245 km/h", hand: "21.7 毫秒", full: "21.6 毫秒", gripAll: "209 毫秒", powerAll: "86 毫秒", dragAll: "13 毫秒", fast5: "48 毫秒", after6: "24 毫秒", only1: "22 毫秒", only2: "27 毫秒", only5: "40 毫秒", only6: "33 毫秒", exit6: "8 毫秒", B0: "+22.2%", B1: "+14.5%", B2: "−15.4%", B3: "+13.0%", B4: "+10.6%", B5: "−10.4%", B6: "+3.2%", B7: "+4.0%", B8: "−5.7%", w0: "36", w1: "7", w2: "27", w3: "22", w4: "17", w5: "24", w6: "12", w7: "25", w8: "39", frontMs: "223 毫秒", rearMs: "慢 13 毫秒", outF: "15 毫秒", outR: "13 毫秒", slowF: "57 毫秒", slowR: "13 毫秒", midF: "75 毫秒", midR: "慢 12 毫秒", fastF: "91 毫秒", fastR: "慢 14 毫秒", shy: "213 毫秒", lightF: "162 毫秒", lightR: "慢 13 毫秒", lam0: "0.55", lam1: "0.53", helpPer: "0.92", shiftPer: "0.63", weakenPer: "0.24", helpUp: "+2.7%", shiftUp: "+1.9%", weakenUp: "+0.7%", helpB: "+1.1%", shiftOut: "−17.8%", helpT: "快 267 毫秒", shiftT: "快 269 毫秒", barT: "快 47 毫秒", airT: "快 443 毫秒", airIn: "−4.1%", brakeT: "快 57 毫秒", brakeLimit: "快 58 毫秒", diffT: "快 102 毫秒", diffStep: "快 16 毫秒", recipeT: "快 159 毫秒", diffLimit: "快 41 毫秒", asks: "0.3 m/s²", most36: "3.8 m/s²", most5: "3.3", diffSlow: "+11.8%", diffOut: "−12.2%", airX: "+0.481", airY: "+2.841", barX3: "−0.553", barY3: "−0.701", barX: "−0.55", barY: "−0.70", frontX: "+0.55", frontY: "+0.78", want: "+3.7", detBars: "0.04", detPair: "1.23", ratio: "0.870", left: "2.23", x: "1.7", y: "1.5", pairSlow: "+22.1%", pairFast: "−1.5%", pairMid: "+8.1%", pairT: "慢 126 毫秒", pairTop: "7 km/h", allT: "快 64 毫秒", step3: "−4.9", step3add: "−3.4", brake0: "+0.2", brake1: "+0.9", brake2: "+1.4", rear0: "−3.0", rear1: "−1.5", rear2: "−1.2", gas0: "+2.3", gas1: "−3.2", gas2: "−2.9", rush0: "+4.8", rush1: "+2.6", rush2: "+1.6", bar0: "+0.6", bar1: "+0.7", bar2: "+0.7", mid0: "+0.6", mid1: "+1.0", mid2: "+1.0", lightB0: "+25.3%", lightB3: "+33.3%", lightB6: "+48.1%", lightB7: "+19.9%", copyB7: "+20.2%", goodB7: "+19.6%", recipeHome: "快 86 毫秒", recipeAway: "快 68 毫秒", looseAway: "快 41 毫秒", goodT: "快 177 毫秒", leanFront: "快 39 毫秒", goodLeast: "快 107 毫秒", copyLimit: "慢 24 毫秒", goodLimit: "快 156 毫秒",
  },
  given: ["中速 1", "中速 2", "高速 2", "低速 1", "90°", "150 m", "180 m", "800 m", "0.1 秒", "10 毫秒", "1%", "1 km/h", "0.1 g", "+10%", "+1 档", "−2%", "70% → 68%", "从 70% 退到 63%", "前轴制动力 68%", "36 → 5", "36 减到 5", "加速灵敏度 5", "0.15 秒", "减到 66%", "D3", "D4", "D1", "D2", "D6", "从 36 减到 30", "减到 5", "1.5°", "10%", "GT7", "1.5 g", "1.55 g", "100% 减到 60%", "100% 加到 140%", "0.3 点", "0.1 点", "D7", "67% 上下", "真的 GT3", "+1% 以上"],
  done: {},
});

const ref = carOf();
describe("先动哪一个：假设的数错了会怎样", () => {
  const each = Object.entries(SHIFTS).map(([name, by]) => {
    const car = shifted(by), was = cellsOf(car), of = (set: Set) => shifted(by, set), col = (set: Set) => cellsOf(of(set)).map((b, i) => b - was[i]!);
    return { name, by, car, was, col, per: (set: Set) => { const a = ends(car, "fast"), b = ends(of(set), "fast"); return ((Math.min(b.f, b.r) / Math.min(a.f, a.r) - 1) * 100) / (a.B - b.B); } };
  }), usual = each.filter((e) => e.by !== LEAN), lean = each.find((e) => e.by === LEAN)!, names = each.map((e) => [e.name, e] as const);
  const angle = (c: number[]) => (Math.atan2(c[FAST_OUT]!, c[SLOW_IN]!) * 180) / Math.PI;
  test("十九种", () => { expect(each).toHaveLength(19); });
  test.each(names)("总是站得住，%s：第二个高速弯最值钱；低速弯入弯推头，出弯都是车尾先滑；前下压力加一成会快，换成那种轮胎时快得最少", (_, { car, by, was }) => {
    const sum = TRACK.map((_, i) => only(i, car).all); expect(sum.indexOf(Math.max(...sum))).toBe(4); expect(was[SLOW_IN]!).toBeGreaterThan(5); for (const i of [2, 5, 8]) expect(was[i]!).toBeLessThan(-0.5);
    const air = lostIf(by, WAYS.help.set); expect(air).toBeLessThan(-30); if (by !== LEAN) expect(air).toBeLessThan(lostIf(LEAN, WAYS.help.set));
  });
  test.each(names)("只有那种轮胎能推翻，%s：整圈先找前轴；三种价钱", (_, { car, by, per }) => {
    const front = worth(car, "front").all, rear = worth(car, "rear").all, [help, shift, weaken] = [per(WAYS.help.set), per(WAYS.shift.set), per(WAYS.weaken.set)];
    expect(front > rear).toBe(by !== LEAN); expect(help! > shift! && shift! > weaken!).toBe(true); expect(help! > 0.75 && shift! > 0.4 && Math.abs(weaken!) < 0.35).toBe(by !== LEAN);
  });
  test("只有那种轮胎能推翻：防倾杆那支箭头斜着，下压力那支竖着；慢弯和中速弯，入弯和弯中先用满的都是前轴", () => {
    for (const { col, was } of usual) { const bar = angle(col({ "arb.f": 4 })), air = angle(col({ "aero.r": 110 })); expect(bar).toBeGreaterThan(35); expect(bar).toBeLessThan(75); expect(air).toBeGreaterThan(74); expect(air).toBeLessThan(86); for (const i of [0, 1, 3, 4]) expect(was[i]!).toBeGreaterThan(1); }
    const odd = angle(lean.col({ "arb.f": 4 })); expect(odd > 35 && odd < 75).toBe(false); expect(lean.was[4]!).toBeLessThan(-1); for (const i of [0, 1, 3]) expect(lean.was[i]!).toBeGreaterThan(1);
  });
  for (const { by } of each) for (const set of [{ "brake.front": 68 }, { "diff.accel": 5 }] as Set[]) beforeAll(() => { lostIf(by, set); });
  test("站不住：现在的平衡；高速弯的入弯、弯中有时贴着零，换成那种轮胎就反过来；所以前轴制动力 68% 有时帮倒忙，松开差速器有时几乎白松，两个抱怨的解从几乎不用加到三成都有", () => {
    const fast = usual.map(({ was }) => was[FAST_MID]!); expect(Math.max(...fast) - Math.min(...fast)).toBeGreaterThan(5); expect(Math.min(...fast)).toBeLessThan(1.5); expect(Math.min(...usual.map(({ was }) => was[FAST_IN]!))).toBeLessThan(1.5); expect(lean.was[FAST_MID]!).toBeLessThan(-5);
    const back = each.map(({ by }) => lostIf(by, { "brake.front": 68 })), loose = each.map(({ by }) => lostIf(by, { "diff.accel": 5 })); expect(Math.max(...back)).toBeGreaterThan(3); expect(Math.min(...back)).toBeLessThan(-40); expect(Math.max(...loose)).toBeGreaterThan(-5); expect(Math.min(...loose)).toBeLessThan(-80);
    const x = usual.map(({ was, col }) => { const a = col({ "aero.r": 110 }), b = col({ "arb.r": 5 }); return pair([a[SLOW_IN]!, a[FAST_OUT]!], [b[SLOW_IN]!, b[FAST_OUT]!], [0, -2 - was[FAST_OUT]!]).x; }); expect(Math.min(...x)).toBeLessThan(0.3); expect(Math.max(...x)).toBeGreaterThan(2.7); expect(Math.max(...x)).toBeLessThan(3.3);
  });
  test.each(names)("小跑车的答案带得走，%s：两种车手都快，每次都比照搬快", (_, { by }) => {
    const good = lostIf(by, GOOD, "light", AWAY); expect(good).toBeLessThan(-100); expect(good).toBeLessThan(lostIf(by, RECIPE, "light", AWAY) - 50); expect(lostIf(by, GOOD, "light", AWAY, "limit")).toBeLessThan(-50);
  });
  test("轮胎斜着的两件事，弯中方向相反：后轮还要推车往甩尾，车头和车轮斜着往推头，互相抵消掉三成以上", () => {
    for (const { radius } of CORNERS) { const b = (off?: "slipDrag" | "slant") => assess(ref, 1, radius, off).balance * 100, push = b() - b("slipDrag"), slant = b() - b("slant"); expect(push).toBeLessThan(-3); expect(slant).toBeGreaterThan(8); expect(Math.abs(push + slant)).toBeLessThan(0.7 * Math.max(-push, slant)); }
  });
  test("小跑车照搬参考车的配方：十九种假设里有两种反而慢", () => { expect(each.filter(({ by }) => lostIf(by, RECIPE, "light", AWAY) > 0)).toHaveLength(2); });
  test("原始设定就是默认设定", () => { for (const [k, v] of Object.entries(start.set)) expect(v).toBe(DEFAULT_SETUP[k as keyof typeof DEFAULT_SETUP]); });
});

describe("先动哪一个：跟着滑块变的那句话，每一档都照模型核对", () => {
  const hold = (trial: keyof typeof trials, set: Partial<Hands>) => trials[trial].tell({ ...start, ...set }), B = cellsOf(ref);
  test("where：省在哪里、省多少", () => {
    const by = (what: "grip" | "power" | "drag") => { const w = worth(ref, what), sum = (k: "corner" | "straight") => w.parts.reduce((t, p) => t + p[k], 0); return { all: w.all, corner: sum("corner"), straight: sum("straight"), parts: w.parts }; }, g = by("grip"), p = by("power"), d = by("drag");
    expect(hold("where", { what: "grip" })).toContain("约 0.2 秒"); expect(g.all / 1e3).toBeCloseTo(0.2, 1); expect(Math.min(...g.parts.map((x) => x.corner))).toBeGreaterThan(5); expect(g.all).toBeGreaterThan(p.all); expect(p.all).toBeGreaterThan(d.all);
    expect(hold("where", { what: "power" })).toContain("不到 0.1 秒"); expect(p.all).toBeLessThan(100); expect(p.all).toBeGreaterThan(70); expect(p.straight / p.all).toBeGreaterThan(0.9); { const bends = p.parts.reduce((t, x) => t + x.corner, 0); expect(hold("where", { what: "power" })).toContain("弯里只省几毫秒"); expect(bends).toBeGreaterThan(2); expect(bends).toBeLessThan(10); }
    expect(hold("where", { what: "drag" })).toContain("约 0.01 秒"); expect(d.all / 1e3).toBeCloseTo(0.01, 2); expect(hold("where", { what: "drag" })).toContain("大多省在直道上"); expect(d.straight / d.all).toBeGreaterThan(0.8); for (const x of d.parts) expect(x.corner).toBeLessThan(0.1); expect(Math.max(...d.parts.map((x) => x.corner + x.straight))).toBe(d.parts[5]!.corner + d.parts[5]!.straight);
    // “弯里的车没有变”：两根轴的极限和功率无关
    expect(cellsOf(BETTER.power(ref))[FAST_MID]!).toBeCloseTo(B[FAST_MID]!, 1); expect(cellsOf(BETTER.power(ref))[SLOW_IN]!).toBeCloseTo(B[SLOW_IN]!, 1);
  });
  test("single：前杆的每一档，两格往哪边挪", () => {
    for (let front = 1; front <= 6; front++) {
      const c = cellsOf(carOf({ "arb.f": front })), say = hold("single", { front }), by = [SLOW_IN, FAST_OUT].map((i) => c[i]! - B[i]!);
      expect(c[SLOW_IN]!).toBeGreaterThan(0.5); expect(c[FAST_OUT]!).toBeLessThan(-0.5);
      if (front === start.front) { expect(say).toContain("正好相反"); continue; }
      expect(by.map(Math.sign)).toEqual(front > start.front ? [1, 1] : [-1, -1]); expect(Math.min(...by.map(Math.abs))).toBeGreaterThan(0.2); expect(say).toContain(front > start.front ? "一起往推头那边" : "一起往甩尾那边");
    }
  });
  test("plane：每一家往哪个方向", () => {
    for (const [family, { ids }] of Object.entries(FAMILY)) for (const id of ids) {
      const c = column(id), x = Math.abs(c[SLOW_IN]!), y = Math.abs(c[FAST_OUT]!), say = hold("plane", { family: family as Hands["family"] });
      if (family === "bars" || family === "springs") { expect(say).toContain("斜着"); expect(Math.sign(c[SLOW_IN]!)).toBe(Math.sign(c[FAST_OUT]!)); expect(x / y).toBeGreaterThan(0.5); expect(x / y).toBeLessThan(1.25); }
      if (family === "height") { expect(say).toContain("偏竖着"); expect(x / y).toBeLessThan(0.6); }
      if (family === "air") { expect(say).toContain("几乎竖着"); expect(x / y).toBeLessThan(0.25); for (const m of MOVES) expect(y).toBeGreaterThan(Math.abs(column(m.id)[FAST_OUT]!) - 0.1); }
      if (family === "brakes") { expect(say).toContain("横着"); expect(y).toBeLessThan(0.02); expect(x).toBeGreaterThan(0.3); for (const i of [1, 4, 7]) expect(Math.abs(c[i]!)).toBeLessThan(0.02); }
    }
  });
  test("pair：两个滑块的每一档", () => {
    for (let aero = AERO.min; aero <= AERO.max; aero += AERO.step) for (let bar = BAR.min; bar <= BAR.max; bar += BAR.step) {
      const c = cellsOf(carOf({ "aero.r": aero, "arb.r": bar })), say = hold("pair", { aero, bar }), f = c[FAST_OUT]! - B[FAST_OUT]!, s = c[SLOW_IN]! - B[SLOW_IN]!, at = [aero, bar, say];
      if (aero === start.aero && bar === start.bar) continue;
      if (say.includes("换成车头先滑")) expect([...at, c[FAST_OUT]! > 0.4]).toEqual([...at, true]);
      if (say.includes("车尾稳住了")) expect([...at, c[FAST_OUT]! > -2.36 && c[FAST_OUT]! < 0.6]).toEqual([...at, true]);
      if (say.includes("还不够")) expect([...at, f > 0.2 && c[FAST_OUT]! < -2.2]).toEqual([...at, true]);
      if (say.includes("更容易甩")) expect([...at, f < -0.2]).toEqual([...at, true]);
      if (say.includes("几乎没变")) expect([...at, Math.abs(f) < 0.4]).toEqual([...at, true]);
      if (say.includes("几乎一样")) expect([...at, Math.abs(s) < 0.25]).toEqual([...at, true]);
      if (say.includes("更推头")) expect([...at, s > 0.05]).toEqual([...at, true]);
      if (say.includes("推得轻了")) expect([...at, s < -0.05]).toEqual([...at, true]);
    }
  });
  test("pair 的两条线：放宽的不到滑块半格；原始和只动一个滑块都过不了，写着的那一套过得了", () => {
    expect(LOOSE.fast).toBeLessThan((column("aero.r")[FAST_OUT]! / 2) / 2); expect(LOOSE.slow).toBeLessThan(column("aero.r")[SLOW_IN]! / 2 / 2); expect(lines()).toEqual({ fast: -2.3, slow: 22.3 });
    const both = (aero: number, bar: number) => { const { ok } = pairNow({ aero, bar }); return ok.fast && ok.slow; };
    for (let a = AERO.min; a <= AERO.max; a += AERO.step) expect(both(a, start.bar)).toBe(false); for (let r = BAR.min; r <= BAR.max; r++) expect(both(start.aero, r)).toBe(false); expect(both(PAIR["aero.r"]!, PAIR["arb.r"]!)).toBe(true);
    // 两根防倾杆怎么配都到不了
    for (let f = 1; f <= 6; f++) for (let r = 1; r <= 7; r++) { const c = cellsOf(carOf({ "arb.f": f, "arb.r": r })); expect(c[FAST_OUT]! >= lines().fast && c[SLOW_IN]! <= lines().slow).toBe(false); }
  });
  test("trust：三档各差多少", () => {
    const [a, b, c] = [0.1, 0.2, 0.4].map(offBy); expect(a!.half).toBeLessThan(0.05); expect(a!.most).toBeLessThan(0.5); expect(b!.most).toBeGreaterThan(0.5); expect(c!.most).toBeGreaterThan(3);
    const sign = Array.from({ length: 30 }, (_, no) => { const set = trial(no, 0.2), p = predict(set), now = cellsOf(carOf(set)); return [SLOW_IN, FAST_OUT].map((i) => Math.sign(p[i]!) === Math.sign(now[i]! - B[i]!)); }).flat(); expect(sign.filter(Boolean).length / sign.length).toBeGreaterThan(0.8);
  });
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
  test("plane：每一列都画在图里，两根轴一格一样长", () => { for (const { id } of MOVES) { const c = column(id); expect(Math.abs(c[SLOW_IN]!)).toBeLessThan(WIDE - 0.2); expect(Math.abs(c[FAST_OUT]!)).toBeLessThan(TALL - 0.2); } expect(X0 + WIDE * ONE).toBeLessThan(720); expect(X0 - WIDE * ONE).toBeGreaterThan(0); expect(Y0 - TALL * ONE).toBeGreaterThan(20); expect(Y0 + TALL * ONE).toBeLessThan(590); });
  test("pair：两个滑块拖到任何一档，照列加的和完整计算的点都在图里", () => {
    const air = column("aero.r"), rod = column("arb.r"), b = cellsOf(ref), inside = (a: number, r: number, [u, v]: readonly [number, number]) => expect([a, r, u > FIELD.x[0] && u < FIELD.x[1] && v > FIELD.y[0] && v < FIELD.y[1]]).toEqual([a, r, true]);
    for (let a = AERO.min; a <= AERO.max; a += AERO.step) for (let r = BAR.min; r <= BAR.max; r += BAR.step) {
      const n = (a - 100) / 10, k = r - start.bar, now = cellsOf(carOf({ "aero.r": a, "arb.r": r }));
      inside(a, r, [b[SLOW_IN]! + n * air[SLOW_IN]! + k * rod[SLOW_IN]!, b[FAST_OUT]! + n * air[FAST_OUT]! + k * rod[FAST_OUT]!]); inside(a, r, [b[SLOW_IN]! + n * air[SLOW_IN]!, b[FAST_OUT]! + n * air[FAST_OUT]!]); inside(a, r, [now[SLOW_IN]!, now[FAST_OUT]!]);
    }
  });
  test("cross：两个箭头走完正好停在圈心", () => { const html = drawAt(<Collinear />, 1), aim = html.match(/class="aim" cx="([\d.]+)" cy="([\d.]+)"/)!, y = html.split('data-s="choose/y"')[1]!, tip = y.match(/class="tip" d="M([\d.]+) ([\d.]+)/)!; expect(Number(tip[1])).toBeCloseTo(Number(aim[1]), 0); expect(Number(tip[2])).toBeCloseTo(Number(aim[2]), 0);
    // 第二个箭头从第一个的头上出发，长短就是 y 步后防倾杆，一点画多长和第一个箭头一样
    const [, x1, y1] = html.split('data-s="choose/x"')[1]!.match(/class="tip" d="M([\d.]+) ([\d.]+)/)!, one = (Number(html.match(/class="was" cx="[\d.]+" cy="([\d.]+)"/)![1]) - Number(aim[2])) / (-2 - cellsOf(ref)[FAST_OUT]!), s = solution(), rod = column("arb.r"); expect((Number(tip[1]) - Number(x1)) / one).toBeCloseTo(s.y * rod[SLOW_IN]!, 1); expect((Number(y1) - Number(tip[2])) / one).toBeCloseTo(s.y * rod[FAST_OUT]!, 1); });
  test("both：画着的每一刻，车手要的都在接得住的下面，松开以后接得住的更少", () => { for (const d of GONE) { const a = throttle("slow", d), b = throttle("slow", d, carOf({ "diff.accel": 5 })); expect(a.asks).toBeLessThan(b.most); expect(b.most).toBeLessThan(a.most); } });
  test("both：横轴、说明和正文说的都是走了几成路；正文那几个数就是一成路的那一刻，画的点也落在那里；那时弯才松开不到半成", async () => {
    const { marks, curvature, step } = buildPath(cornerOf("slow")), at = Math.round((marks.exit + 0.1 * (marks.end - marks.exit)) / step), done = (at * step - marks.exit) / (marks.end - marks.exit), loose = 1 - curvature[at]! * cornerOf("slow").radius; expect(done).toBeCloseTo(0.1, 2); expect(loose).toBeGreaterThan(0); expect(loose).toBeLessThan(0.05);
    for (const [name, car, k] of [["most36", ref, "most"], ["most5", carOf({ "diff.accel": 5 }), "most"], ["asks", ref, "asks"]] as const) expect(BOOK.quote(`choose/${name}`)).toStartWith(throttle("slow", 0.1, car)[k].toFixed(1));
    expect(Math.min(...GONE.map((d) => Math.abs(d - 0.1)))).toBeLessThan(0.005); expect(drawAt(<Both />, 1)).toContain("低速弯出弯，这段路走了几成");
    const page = await render("choose", reader(), true); expect(page).toContain("横着是出弯这段路走了几成"); expect(page).toContain("出弯这段路走了一成，原来后轮还接得住"); expect(page).not.toMatch(/方向盘已经回了几成|方向回了一成/);
  });
});
