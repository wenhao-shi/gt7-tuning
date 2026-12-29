import { describe, expect, test } from "bun:test";
import { assess, balanceTable, buildPath, drive, PACE, PHASES, sampleAt } from "../../../engine/index.ts";
import { CORNERS } from "../../../library/index.ts";
import { cornerOf, AWAY, TRACK } from "./lap.ts";
import { axles, BETTER, carOf, cellsOf, change, column, ends, FAST_IN, FAST_MID, FAST_OUT, GOAL, lapOf, lost, MOVES, PAIR, pair, predict, RECIPE, saved, SLOW_IN, solution, trial, WAYS, worth, type Set } from "./model.ts";

const ref = carOf(), light = carOf({}, "light"), fast = ends(ref, "fast");
describe("先动哪一个：哪根轴，什么价钱", () => {
  test("[first] 平衡每变一点，等于两根轴极限的变化相减", () => { const a = ends(ref, "fast"); for (const { set } of Object.values(WAYS)) { const b = ends(carOf(set), "fast"); expect((b.r / a.r - 1 - (b.f / a.f - 1)) * 100).toBeCloseTo(b.B - a.B, 0); } });
  test("三种价钱：帮接近一，挪过一半，削弱两三成；三种都治到差不多同一个平衡；过了零，再帮前轴极限不涨", () => {
    const [help, shift, weaken] = (["help", "shift", "weaken"] as const).map((k) => { const b = ends(carOf(WAYS[k].set), "fast"); return { B: b.B, per: ((Math.min(b.f, b.r) / fast.f - 1) * 100) / (fast.B - b.B), f: b.f / fast.f - 1, r: b.r / fast.r - 1 }; });
    for (const x of [help!, shift!, weaken!]) { expect(x.B).toBeGreaterThan(0.95); expect(x.B).toBeLessThan(1.25); }
    expect(help!.per).toBeGreaterThan(0.85); expect(help!.per).toBeLessThan(1); expect(shift!.per).toBeGreaterThan(0.5); expect(shift!.per).toBeLessThan(0.75); expect(weaken!.per).toBeGreaterThan(0.1); expect(weaken!.per).toBeLessThan(0.35);
    // 帮：只有前轴动。挪：前轴省的比后轴赔的多。削弱：前轴几乎没动，矮的还是它
    expect(Math.abs(help!.r)).toBeLessThan(0.1 * help!.f); expect(shift!.f).toBeGreaterThan(1.5 * -shift!.r); expect(-weaken!.r).toBeGreaterThan(2.5 * weaken!.f);
    const most = [120, 125, 130, 135, 140].map((f) => { const e = ends(carOf({ "aero.f": f }), "fast"); return Math.min(e.f, e.r); }), up = most[0]! - fast.f; expect(up).toBeGreaterThan(0.05); for (const x of most) expect(Math.abs(x - most[0]!)).toBeLessThan(0.02 * up); expect(ends(carOf({ "aero.f": 140 }), "fast").B).toBeLessThan(-4);
  });
  test("削弱后轴的那一点，来自差速器少拦了车头：换成开放式就几乎没有；一圈赚的一多半在直道上", () => {
    const open = (set: Set) => { const c = carOf(set); return { ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }; }, up = (a: typeof ref, b: typeof ref) => ends(b, "fast").f / ends(a, "fast").f - 1;
    expect(up(ref, carOf(WAYS.weaken.set))).toBeGreaterThan(0.005); expect(Math.abs(up(open({}), open(WAYS.weaken.set)))).toBeLessThan(0.002);
    const { all, parts } = saved(ref, carOf(WAYS.weaken.set)); expect(all).toBeGreaterThan(50); expect(parts.reduce((t, p) => t + p.straight, 0) / all).toBeGreaterThan(0.6);
  });
  // 给前轮做记号要加一个大数再减掉，舍入会让找车速时偶尔差一格，换一种处理器也会，所以一圈的时间比到十万分之一秒；页面只写到毫秒
  test("只让一根轴变好：都不变就是同一圈，两根都变就是整辆车变好", () => {
    for (const [car, track] of [[ref, TRACK], [light, AWAY]] as const) { expect(Math.abs(lapOf(axles(car, { f: 1, r: 1 }), track).time - lapOf(car, track).time)).toBeLessThan(1e-5); expect(Math.abs(lapOf(axles(car, { f: 1.01, r: 1.01 }), track).time - lapOf(BETTER.grip(car), track).time)).toBeLessThan(1e-5); }
    // 前轴变好，只有前轴的极限高
    const a = ends(ref, "fast"), f = ends(axles(ref, { f: 1.01, r: 1 }), "fast"), r = ends(axles(ref, { f: 1, r: 1.01 }), "fast"); expect(f.f / a.f).toBeGreaterThan(1.007); expect(f.r / a.r).toBeLessThan(1.002); expect(r.r / a.r).toBeGreaterThan(1.007); expect(r.f / a.f).toBeLessThan(1); expect(r.f / a.f).toBeGreaterThan(0.997);
  });
  test("哪根轴值钱：整圈和三种弯都是前轴；后轴只在低速弯省，在出弯那一格。只变前轴，低速弯出弯也省得不比后轴少", () => {
    const f = worth(ref, "front"), r = worth(ref, "rear"), g = worth(ref, "grip"), B = cellsOf(ref), row = (x: typeof f, i: number) => x.cells.slice(i, i + 3).reduce((a, b) => a + b, 0);
    expect(f.all).toBeGreaterThan(200); expect(r.all).toBeLessThan(0); for (const i of [0, 3, 6]) expect(row(f, i)).toBeGreaterThan(4 * Math.abs(row(r, i))); expect(row(f, 3)).toBeGreaterThan(row(f, 0)); expect(row(f, 6)).toBeGreaterThan(row(f, 3));
    expect(row(r, 0)).toBeGreaterThan(8); expect(r.cells[2]!).toBeGreaterThan(0.9 * row(r, 0)); for (const i of [3, 6]) expect(row(r, i)).toBeLessThan(-5);
    expect(B[2]!).toBeLessThan(-10); expect(f.cells[2]!).toBeGreaterThan(r.cells[2]!); expect(-saved(ref, axles(ref, { f: 0.99, r: 0.99 })).all / g.all).toBeCloseTo(1, 1);
    // 六格入弯和弯中都是正的，三格出弯都是负的；快弯离零最近
    B.forEach((b, i) => expect(Math.sign(b)).toBe(i % 3 === 2 ? -1 : 1)); for (const i of [0, 1, 2]) { expect(Math.abs(B[i]!)).toBeGreaterThan(Math.abs(B[i + 3]!)); expect(Math.abs(B[i + 3]!)).toBeGreaterThan(Math.abs(B[i + 6]!)); }
  });
  test("两辆车：前轴值钱；后轴变好反而慢一点，因为锁住的差速器拦得更狠，换成开放式就不会", () => {
    expect(worth(light, "front", AWAY).all).toBeGreaterThan(100); for (const x of [worth(light, "rear", AWAY).all, worth(ref, "rear").all]) { expect(x).toBeLessThan(0); expect(x).toBeGreaterThan(-15); }
    const open = (c: typeof light) => ({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }), loss = (c: typeof light) => ends(axles(c, { f: 1, r: 1.01 }), "fast").f / ends(c, "fast").f - 1; for (const c of [light, ref]) { expect(loss(c)).toBeLessThan(-0.001); expect(Math.abs(loss(open(c)))).toBeLessThan(2e-4); }
  });
  test("从后轴挪给前轴：载荷守恒，亏掉的抓地不守恒。只有两头各搬一半、挪得很少，前轴省的才等于后轴赔的", () => {
    const lost = (part: number) => part ** 2, gain = (from: number, to: number) => (lost(from) - lost(to)) / (lost(1 - to) - lost(1 - from));
    expect(gain(0.5, 0.4999)).toBeCloseTo(1, 3); expect(gain(0.55, 0.53)).toBeGreaterThan(1.1);
    // 完整计算：前轴搬得多，前轴省的一路比后轴赔的多，价钱一直过半
    const part = (set: Set) => { const c = carOf(set), e = ends(c, "fast"), { f, r } = assess(c, Math.min(e.f, e.r), cornerOf("fast").radius).transfer; return f / (f + r); }; expect(part({})).toBeGreaterThan(0.53); expect(part(WAYS.shift.set)).toBeLessThan(part({}));
    for (const set of WAYS.shift.path.slice(1)) { const b = ends(carOf(set), "fast"), save = b.f / fast.f - 1, pay = 1 - b.r / fast.r; expect(save).toBeGreaterThan(1.3 * pay); expect(save / (save + pay)).toBeGreaterThan(0.55); }
  });
  test("四样不是滑块的名次：加速灵敏度的头一步不如制动挪两个百分点；前下压力加两成还快，可是高速弯弯中过了零，入弯换成车尾先滑", () => {
    const by = (set: Set) => -lost(set); expect(by({ "diff.accel": 30 })).toBeLessThan(0.5 * by({ "brake.front": 68 })); expect(by({ "aero.f": 120 })).toBeGreaterThan(1.5 * by({ "aero.f": 110 }));
    const c = cellsOf(carOf({ "aero.f": 120 })); expect(c[FAST_IN]!).toBeLessThan(-3); expect(c[FAST_MID]!).toBeLessThan(0); expect(c[FAST_MID]!).toBeGreaterThan(-1.5);
  });
  test("[book] 账本的正负是对的：前杆软一档，入弯和弯中六格都赚；硬一档，六格都亏", () => { for (const [d, sign] of [[2, 1], [4, -1]] as const) { const { cells } = saved(ref, carOf({ "arb.f": d })); for (const i of [0, 1, 3, 4, 6, 7]) expect(Math.sign(cells[i]!)).toBe(sign); } });
  test("防倾杆往前轴这边拧：每多一档都更快，到头九格全快，比前下压力加一成不差；账单在出弯，三格都更甩，高速弯弯中也只剩一点推头", () => {
    const cars = WAYS.shift.path.map((s) => carOf(s)), all = cars.map((c) => saved(ref, c)); all.slice(1).forEach((x, i) => expect(x.all).toBeGreaterThan(all[i]!.all + 5)); for (const x of all.at(-1)!.cells) expect(x).toBeGreaterThan(2);
    expect(Math.abs(all.at(-1)!.all + lost(WAYS.help.set))).toBeLessThan(20); const was = cellsOf(ref), now = cellsOf(cars.at(-1)!); for (const i of [2, 5, 8]) expect(now[i]!).toBeLessThan(was[i]! - 1.5); expect(now[FAST_MID]!).toBeGreaterThan(1);
  });
  test("加速灵敏度从 36 减到 30 几乎没用：快弯弯中还锁着，减到 5 才打滑", () => { const mid = (a: number) => cellsOf(carOf({ "diff.accel": a }))[FAST_MID]!; expect(mid(30)).toBeCloseTo(mid(36), 1); expect(mid(5) - mid(36)).toBeGreaterThan(0.8); expect(lost({ "diff.accel": 5 })).toBeLessThan(5 * lost({ "diff.accel": 30 })); });
  test("制动只动入弯三格；松开加速锁定，低速弯弯中往负、高速弯往正，出弯都往正，入弯几乎不动；下压力和前杆九格都往甩尾推", () => {
    change("brake.front", -2).forEach((x, i) => (i % 3 ? expect(x).toBe(0) : expect(x).toBeLessThan(0)));
    const was = cellsOf(ref), now = cellsOf(carOf({ "diff.accel": 5 })), by = now.map((b, i) => b - was[i]!); expect(by[1]!).toBeLessThan(-2); expect(by[7]!).toBeGreaterThan(0.8); for (const i of [2, 5, 8]) expect(by[i]!).toBeGreaterThan(3); for (const i of [0, 3, 6]) expect(Math.abs(by[i]!)).toBeLessThan(0.2);
    for (const c of [change("aero.f", 10), change("arb.f", -1)]) for (const x of c) expect(x).toBeLessThan(-0.2); const air = change("aero.f", 10); for (const i of [0, 1, 2]) { expect(air[i]!).toBeGreaterThan(air[i + 3]!); expect(air[i + 3]!).toBeGreaterThan(air[i + 6]!); }
  });
  test("松开差速器，低速弯弯中前轴真的更高；出弯好看多半是前轴的极限低了，后轴几乎没变强", () => {
    const mid = (set: Set) => ends(carOf(set), "slow"); expect(mid({ "diff.accel": 5 }).f).toBeGreaterThan(1.01 * mid({}).f);
    const a = exit({}), b = exit({ "diff.accel": 5 }); expect(b.r / b.f).toBeGreaterThan(a.r / a.f + 0.02); expect(b.r / a.r - 1).toBeLessThan(0.01); expect(1 - b.f / a.f).toBeGreaterThan(3 * Math.abs(b.r / a.r - 1));
  });
  test("参考车的配方：快，出弯哪一格都不比原来更甩", () => { expect(lost(RECIPE)).toBeLessThan(-120); const was = cellsOf(ref), now = cellsOf(carOf(RECIPE)); for (const i of [2, 5, 8]) expect(now[i]!).toBeGreaterThan(was[i]! + 2); });
});

/** 低速弯出弯那一格，两根轴各在车速的平方多大时用满 */
const exit = (set: Set) => { const c = cornerOf("slow"), run = drive(carOf(set), c, PACE), s = buildPath(c).read.exit, { margin } = sampleAt(run, s), v2 = run.find("s", s).speed ** 2; return { f: margin.f.factor * v2, r: margin.r.factor * v2 }; };

describe("先动哪一个：列", () => {
  const angle = (id: (typeof MOVES)[number]["id"], c = column(id)) => (Math.atan2(c[FAST_OUT]!, c[SLOW_IN]!) * 180) / Math.PI;
  test("三种方向：斜的、竖的、横的；前后正好相反", () => {
    for (const id of ["arb.f", "spring.f"] as const) { expect(angle(id)).toBeGreaterThan(50); expect(angle(id)).toBeLessThan(65); } for (const id of ["aero.r", "ride.f"] as const) { expect(angle(id)).toBeGreaterThan(75); expect(angle(id)).toBeLessThan(85); } for (const id of ["brake.front", "diff.brake"] as const) expect(Math.abs(angle(id))).toBeLessThan(1);
    for (const k of ["arb", "spring", "ride", "aero"] as const) { expect(Math.sign(column(`${k}.f`)[SLOW_IN]!)).toBe(-Math.sign(column(`${k}.r`)[SLOW_IN]!)); expect(Math.sign(column(`${k}.f`)[FAST_OUT]!)).toBe(-Math.sign(column(`${k}.r`)[FAST_OUT]!)); }
  });
  test("[pair] 代回去就是想要的；完整计算里，取整以后低速弯差不到 0.2 点，高速弯出弯也过了目标；代价是弯中更推，一圈更慢", () => {
    const { x, y } = solution(), a = column("aero.r"), b = column("arb.r"), was = cellsOf(ref); expect(x * a[SLOW_IN]! + y * b[SLOW_IN]!).toBeCloseTo(0, 9); expect(was[FAST_OUT]! + x * a[FAST_OUT]! + y * b[FAST_OUT]!).toBeCloseTo(GOAL, 9);
    expect(Math.round(x)).toBe((PAIR["aero.r"]! - 100) / 10); expect(Math.abs(y - (PAIR["arb.r"]! - 4))).toBeLessThan(0.6);
    const now = cellsOf(carOf(PAIR)); expect(Math.abs(now[SLOW_IN]! - was[SLOW_IN]!)).toBeLessThan(0.2); expect(now[FAST_OUT]!).toBeGreaterThan(GOAL); expect(now[FAST_OUT]!).toBeLessThan(GOAL + 1); expect(now[FAST_MID]!).toBeGreaterThan(was[FAST_MID]! + 3); expect(lost(PAIR)).toBeGreaterThan(80);
    expect(Math.abs(pair([1, 1], [2, 2.001], [1, 1]).det)).toBeLessThan(0.01);
  });
  test("治好出弯的一套和参考车的配方一起上：还是比原来快，和各自相加差不到四成", () => { const both = lost({ ...PAIR, ...RECIPE }); expect(both).toBeLessThan(-40); expect(Math.abs(both - lost(PAIR) - lost(RECIPE))).toBeLessThan(0.3 * lost(PAIR)); });
  test("照列相加：一成以内，十个点里九个差不到 0.12 点；四成就有差几点的；幅度越大差得越多", () => {
    const off = (size: number) => Array.from({ length: 30 }, (_, no) => { const set = trial(no, size), p = predict(set), now = cellsOf(carOf(set)); return [SLOW_IN, FAST_OUT].map((i) => Math.abs(p[i]! - (now[i]! - cellsOf(ref)[i]!))); }).flat().sort((a, b) => a - b), [a, b, c] = [off(0.1), off(0.2), off(0.4)];
    expect(a[53]!).toBeLessThan(0.12); expect(c.at(-1)!).toBeGreaterThan(3); expect(a[30]!).toBeLessThan(b[30]!); expect(b[30]!).toBeLessThan(c[30]!);
  });
  test("[cell] 完整计算的九格就是实验室的表", () => { expect(cellsOf(ref)).toEqual(balanceTable(ref, CORNERS).flatMap((r) => PHASES.map((p) => r.cells[p].balance * 100))); });
});
