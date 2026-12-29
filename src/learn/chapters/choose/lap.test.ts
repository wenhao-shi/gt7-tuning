import { beforeAll, describe, expect, test } from "bun:test";
import { buildPath, drive, PHASES, straight, tyresOf } from "../../../engine/index.ts";
import { CORNERS } from "../../../library/index.ts";
import { abrupt, habit, throttle } from "./driver.ts";
import { AWAY, ceilingOf, cornerOf, hook, lap, road, sprint, strain, TRACK, type Foot } from "./lap.ts";
import { axles, BETTER, carOf, carry, cellsOf, column, corner as only, GOOD, lapOf, lost, PAIR, RECIPE, saved, SLOW_IN, WAYS, worth, type Set } from "./model.ts";
import { mainStraight } from "./numbers.ts";

const ref = carOf(), light = carOf({}, "light"), KMH = 1 / 3.6;
/** 单独动一次的四样，照正文的次序 */
const FOUR: Set[] = [{ "aero.f": 110 }, { "diff.accel": 5 }, { "brake.front": 68 }, { "arb.f": 2 }];
describe("先动哪一个：一圈", () => {
  test("两条赛道都首尾相接，转够一圈", () => { for (const track of [TRACK, AWAY]) { const { at, end } = road(track); expect(Math.hypot(end.x, end.y)).toBeLessThan(1); expect(track.reduce((t, p) => t + p.turn, 0)).toBe(4); expect(at.length).toBe(lapOf(ref, track).v.length); } });
  test("一圈由弯和直道拼成；弯里不超过 drive 开到十成的车速，直道不超过最高车速；九格不重不漏", () => {
    const { v, dt, cell, time, parts } = lapOf(ref); let i = 0;
    expect(parts.reduce((t, p) => t + p.corner + p.straight, 0)).toBeCloseTo(time, 9); expect(dt.reduce((a, b) => a + b, 0)).toBeCloseTo(time, 9); expect(Math.max(...v)).toBeLessThan(straight(ref).topSpeed); expect(new Set([...cell]).size).toBe(9);
    for (const { corner, after } of TRACK) { const shape = cornerOf(corner), { marks } = buildPath(shape), run = drive(ref, shape, 1), n = Math.round(marks.end - marks.turnIn); for (let j = 0; j < n; j += 5) expect(v[i + j]!).toBeLessThanOrEqual(run.find("s", marks.turnIn + (j * (marks.end - marks.turnIn)) / n).speed + 1e-6); i += n + Math.round(after); }
  });
  test("[corner] 弯里：抓地多 1%，时间少半个百分点左右。弯心正好，整个弯还要算进出弯的加速", () => {
    const { parts } = worth(ref, "grip"), t = lapOf(ref).parts; parts.forEach((p, i) => { const by = p.corner / 1e3 / t[i]!.corner; expect(by).toBeGreaterThan(0.0039); expect(by).toBeLessThan(0.0055); });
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
    ["只让一根轴变好，挪载荷，削弱后轴，前下压力加两成，治出弯的那一套", ref, [axles(ref, { f: 1.01, r: 1 }), axles(ref, { f: 1, r: 1.01 }), carOf(WAYS.shift.set), carOf(WAYS.weaken.set), carOf({ "aero.f": 120 }), carOf(PAIR)], TRACK, "share"],
    ["换成尽力给油的车手，松开差速器排到制动后面，别的不变", ref, FOUR.map((s) => carOf(s)), TRACK, "limit"],
    ["小跑车", light, [carOf(RECIPE, "light"), carOf(GOOD, "light"), axles(light, { f: 1, r: 1.01 })], AWAY, "share"],
  ] as [string, typeof ref, (typeof ref)[], typeof TRACK, Foot][];
  describe.each(FINER)("一步四分之一米，而且不靠 drive 的切法重算，%s", (name, car, cars, track, foot) => {
    for (const c of [car, ...cars]) for (const { id } of CORNERS) beforeAll(() => { ceilingOf(c, id, foot, FINE); });
    test("总时间差不到 0.1 秒，正文里比较的差动不到 10 毫秒", () => {
      const a = lap(car, track, foot, FINE).time, page = lapOf(car, track, foot).time; expect(Math.abs(a - page)).toBeLessThan(0.1);
      const all = cars.map((c) => ({ fine: (lap(c, track, foot, FINE).time - a) * 1e3, page: (lapOf(c, track, foot).time - page) * 1e3 }));
      for (const x of all) { expect(Math.abs(x.fine - x.page)).toBeLessThan(10); expect(Math.sign(x.fine)).toBe(Math.sign(x.page)); }
      if (all.length === 4) { if (foot === "limit") all.splice(1, 2, all[2]!, all[1]!); const order = all.map((x) => x.fine); expect(order).toHaveLength(4); expect(order).toEqual(order.toSorted((x, y) => x - y)); }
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

describe("先动哪一个：车手", () => {
  test("开法那一列用的读法，不改开法时和实验室的九格一样", () => { CORNERS.forEach((c, r) => PHASES.forEach((p, i) => expect(habit(c.id, p, 0)).toBeCloseTo(cellsOf(ref)[3 * r + i]!, 1))); });
  test("每种手脚都比一档防倾杆大；急打方向只动入弯和出弯", () => {
    const bar = column("arb.f"), rush = abrupt(0.8);
    CORNERS.forEach(({ id }, r) => { expect(rush[3 * r]!).toBeGreaterThan(2 * bar[3 * r]!); expect(Math.abs(rush[3 * r + 1]!)).toBeLessThan(0.05); expect(Math.abs(habit(id, "mid", 0.1) - habit(id, "mid", 0))).toBeGreaterThan(2 * bar[3 * r + 1]!); if (r) expect(habit(id, "entry", -0.1) - habit(id, "entry", 0)).toBeGreaterThan(1.3 * bar[3 * r]!); });
    expect(abrupt(1.25)[SLOW_IN]!).toBeLessThan(-3);
  });
  test("弯中早给油：中速弯、高速弯更甩，低速弯更推，因为后轴锁着；换成开放式差速器，低速弯几乎不变", () => {
    const by = (car = ref) => CORNERS.map(({ id }) => habit(id, "mid", 0.1, car) - habit(id, "mid", 0, car)), [slow, medium, fast] = by();
    expect(slow!).toBeGreaterThan(1.5); expect(medium!).toBeLessThan(-2); expect(fast!).toBeLessThan(-2);
    expect(Math.abs(by({ ...ref, drive: { ...ref.drive, diff: { preload: 0, power: 0, coast: 0 } } })[0]!)).toBeLessThan(0.5);
  });
  test("多带 0.1 g 刹车：前轴制动力 70% 时中速弯、高速弯更推，低速弯几乎没变；67% 三个弯加起来差不多抵消；60% 都更甩", () => {
    const by = (front: number) => { const car = carOf({ "brake.front": front }); return CORNERS.map(({ id }) => habit(id, "entry", -0.1, car) - habit(id, "entry", 0, car)); };
    const [slow, medium, fast] = by(70); expect(Math.abs(slow!)).toBeLessThan(0.3); expect(medium!).toBeGreaterThan(0.7); expect(fast!).toBeGreaterThan(1.2);
    const even = by(67); expect(Math.abs(even.reduce((a, b) => a + b, 0) / 3)).toBeLessThan(0.1); for (const x of even) expect(Math.abs(x)).toBeLessThan(1); for (const x of by(60)) expect(x).toBeLessThan(-1);
  });
});

describe("先动哪一个：出弯怎么给油", () => {
  test("出弯的每一点：实验室的车手要的，轮胎都接得住；松开加速锁定，低速弯一开始能接的只剩不到三成", () => {
    for (const id of ["slow", "medium", "fast"] as const) for (const a of [5, 20, 36, 60]) for (const done of [0.1, 0.2, 0.3, 0.5, 0.8]) { const { asks, most } = throttle(id, done, carOf({ "diff.accel": a })); expect(asks).toBeLessThan(most); }
    for (const done of [0.05, 0.1, 0.2, 0.5]) { const most = [36, 5].map((a) => throttle("slow", done, carOf({ "diff.accel": a })).most); expect(most[1]!).toBeLessThan(0.99 * most[0]!); if (done < 0.1) expect(most[1]!).toBeLessThan(0.35 * most[0]!); }
  });
  test("hook 停在哪里，就是哪根轴或者发动机刚好用满；方向刚开始回，先到头的是后轴往外滑，不是内侧轮空转", () => {
    const { marks, curvature, curvatureRate, step } = buildPath(cornerOf("slow")), i = Math.round((marks.exit + 0.05 * (marks.end - marks.exit)) / step), v = drive(ref, cornerOf("slow"), 1).find("s", i * step).speed;
    for (const a of [5, 36]) {
      const car = carOf({ "diff.accel": a }), at = { curvature: curvature[i]!, curvatureRate: curvatureRate[i]!, v2: v * v }, ax = hook(car, at), now = tyresOf(car)({ ...at, ax }), over = tyresOf(car)({ ...at, ax: ax + 0.05 });
      expect(Math.max(now.use("f"), now.use("r"))).toBeLessThanOrEqual(1); expect(over.use("r")).toBeGreaterThanOrEqual(1); expect(now.slide("r")).toBeGreaterThan(0.99); expect(now.wheel("r")).toBeLessThan(0.9);
    }
  });
  test("两种车手：四样都快，前下压力都排第一；松开差速器，尽力给油的那个只快一小半，排到制动后面，少的都在出弯", () => {
    const by = (foot: "share" | "limit") => FOUR.map((set) => lost(set, "ref", TRACK, foot)), a = by("share"), b = by("limit");
    for (const t of [a, b]) { expect(Math.min(...t)).toBe(t[0]!); expect(Math.max(...t)).toBeLessThan(-20); expect(Math.max(...t)).toBe(t[3]!); }
    expect(a[1]!).toBeLessThan(a[2]! - 20); expect(b[2]!).toBeLessThan(b[1]! - 10); expect(b[1]!).toBeGreaterThan(0.5 * a[1]!);
    const exit = (foot: "share" | "limit") => { const was = lapOf(ref, TRACK, foot), now = lapOf(carOf({ "diff.accel": 5 }), TRACK, foot); return was.dt.reduce((t, x, i) => t + (was.cell[i] === 2 ? (x - now.dt[i]!) * 1e3 : 0), 0); }; expect(exit("limit")).toBeLessThan(0.5 * exit("share"));
  });
  test("加速灵敏度一成一成往下走，每一步都再快一点", () => { const t = [36, 30, 25, 20, 15, 10, 5].map((a) => lost({ "diff.accel": a })); expect(t).toEqual(t.toSorted((x, y) => y - x)); });
});
