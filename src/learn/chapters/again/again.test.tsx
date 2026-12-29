import { describe, expect, test } from "bun:test";
import { assess, tyresOf, type CarModel } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { BOOK } from "../../book.ts";
import { limits, type Terms } from "../../model/car.ts";
import { grow, partly } from "../../model/grow.ts";
import { at, carOf, carWith, CAUSES, engine, ladder, steady, type CauseId } from "../../model/gap.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { checkChapter, drawAt, mixed, reader, render } from "../../testing.tsx";
import { EVERY, shareOf, simple, STEPS, STOCK, SWING, withBars, type Bars } from "../arb/index.ts";
import { rearAxle } from "../diff/index.ts";
import { turning } from "../../model/turn.ts";
import { airDrag, dragArea, pushNeeded, sideLeft, wider } from "../tyre/index.ts";
import { lift, moment, tug } from "../tyre/tilt.ts";
import { Account, Cars, Fails, Ladder, Pairs, Path, Swing } from "./figures.tsx";
import { halves } from "./ladder.tsx";
import { behind, COUPE, DOUBTS, ends, extra, fades, frontWheels, full, grouped, GROUPS, grown, HARD, ledger, mean, pull, reach, rough, SETS, span, stepAfter, swung, TALL, TERMS, worthTimes } from "./model.ts";
import { start } from "./start.ts";
import { ALIKE, carOfHands, ratio, STILL, TINY, TOP, trials } from "./trials.ts";

type G3 = (typeof GROUPS)[number];
checkChapter("again", {
  said: {
    realB: "+10.6%", smallB: "+10.6%", gap: "4.4", off: "+6.19%", Bfine: "+6.20%", fadeF: "0.24", fadeR: "0.08", realShare: "0.555", pushB: "−3.3%", slantB: "+5.3%", airF: "+5.8%", airR: "+10.3%", diffBy: "+0.1", pushKept: "−6.8", airKept: "+3.8", pushSays: "−5.3", airSays: "+4.5", pushAlong: "−4.2", pushIs: "−4.3", airIs: "+4.5", eOld: "0.10", eFrom: "0.41", eMean: "0.78", windOld: "0.25", windFrom: "0.17", diffAlone: "+3.3", diffPush: "+1.4", diffSlant: "+4.3", pushAlone: "−5.4", pushSlant: "−4.1", slantAlone: "+9.6", slantAir: "+10.1", path1: "1645 N", weight1: "1345 N", path2: "1375 N", weight2: "1813 N", path3: "1661 N", weight3: "1513 N", apartLo: "4.1", apartHi: "5.4", need: "−2.0", needS: "−1.7", slope: "1.18", swingG: "7.1", swingR: "7.1", combos: "42", best: "D1 / D7", bestLimit: "1.41", bestB: "+7.6%", worth: "0.60", worthModel: "0.54", worthTimes: "1.7", swingTimes: "1.4", swingTimesS: "1.6", frontCoupe: "2.4%", frontBest: "3.1%", frontTall: "1.2%", tall: "0.62 m", topH: "0.60 m", waste: "1.2%", heavier: "1.02", heavierS: "1.08", higher: "1.3", higherS: "0.8", swingS: "5.7", soft5: "+12.0%", soft9: "+10.1%", picky: "−1.7%", exit: "−10.4%", exitLow: "−12.4%", exitHigh: "−7.7%", slowB: "+14.5%", fastB: "+4.0%",
  },
  given: ["GT7", "GT3", "1 g", "5°", "9°"],
  done: { arb: { bars: { f: 6, r: 3 } }, again: { on: ["squash", "push"], bars: { f: 6, r: 3 } } },
});

describe("回到整体：一本账", () => {
  const where = at(), stepOf = (id: CauseId) => ledger().find((r) => r.id === id)!;
  test("平衡动多少，就是两根轴的极限各变几成之差：九步都差不到半个点", () => {
    for (const r of ledger()) { expect(Math.sign(r.r - r.f)).toBe(Math.sign(r.by)); expect(Math.abs(r.r - r.f - r.by)).toBeLessThan(0.005); }
    // 由平衡推出来的另一根轴，和小模型直接算的一样
    const { f, r } = ends(full(STOCK)); expect(f).toBeLessThan(r); expect(f).toBeCloseTo(1.388, 2); expect(r).toBeCloseTo(1.535, 2);
  });
  test("e 是 4bΔ²/C，1+e 一路都是正的；推车以后，后轴的 e 大了好几倍", async () => {
    const { grow } = await import("../../model/grow.ts"), { limits } = await import("../../model/car.ts"), { axleGrip } = await import("../../model/tyre.ts");
    const m = grow(TERMS.slice(0, 1), where), n = limits(m), W = m.weight("f", n.f), D = m.share(n.f) * m.moved(n.f), b = (TYRE.mu0 * TYRE.s) / TYRE.N0;
    expect(fades(m, "f", n.f)).toBeCloseTo((4 * b * D ** 2) / axleGrip(TYRE, W, D), 4);
    TERMS.forEach((_, i) => { const now = grow(TERMS.slice(0, i + 1), where), e = limits(now); for (const a of ["f", "r"] as const) expect(1 + fades(now, a, e[a])).toBeGreaterThan(0.5); });
  });
  test("一阶的式子：每一步正负都对；除了推车，差不到零点二个点。下压力那一步要用换进来以后的 e", () => {
    for (const r of rough()) { expect(Math.sign(r.says)).toBe(Math.sign(r.is)); if (!r.covers.includes("push")) expect(Math.abs(r.says - r.is)).toBeLessThan(0.002); }
    const air = rough().find((r) => r.covers.includes("air"))!, was = grow(TERMS.slice(0, 7), where), now = grow(TERMS.slice(0, 8), where), n = limits(was).r;
    expect(Math.abs(air.kept - air.is)).toBeGreaterThan(0.005); expect(fades(now, "r", n)).toBeLessThan(fades(was, "r", n) - 0.05);
    expect(TERMS).toEqual(BOOK.terms.map(({ id: _id, ...t }) => t));
  });
  test("推车估不准，是因为 e 在路上变：沿路取平均，差就只剩零点二个点；把前轮的侧偏角定住，推车那一步的 e 就几乎不变了", () => {
    const of = (id: CauseId) => rough().find((r) => r.covers.includes(id))!, base = grow(TERMS.slice(0, 4), where), next = grow(TERMS.slice(0, 5), where), from = limits(base).r, to = limits(next).r;
    const r = of("push"); expect(Math.abs(r.says - r.is)).toBeGreaterThan(0.009); expect(Math.abs(r.along - r.is)).toBeLessThan(0.002);
    expect(fades(next, "r", from)).toBeCloseTo(fades(next, "r", to), 1);
    // 量两头得到的平均，和沿路一点一点取的一样
    const N = 200, sampled = (m: Terms) => Array.from({ length: N }, (_, i) => fades(m, "r", from + ((to - from) * (i + 0.5)) / N)).reduce((s, v) => s + v, 0) / N;
    expect(Math.abs(sampled(next) - mean(next, "r", from, to))).toBeLessThan(0.03);
    // 后轴的极限真的穿过前轴的；前轮的侧偏角一定住，沿路的平均就回到两头那么大
    const front = limits(base).f; expect(from).toBeGreaterThan(front); expect(to).toBeLessThan(front);
    const need = pushNeeded(base, where), still = (n: number) => { const p = need(n); return (p.air + p.rear + base.demand("f", n) * Math.sin(TYRE.full)) / 2; };
    const fixed: Terms = { ...base, grip: (a, side, N, n) => { const most = base.grip(a, side, N, n); return a === "f" ? most : sideLeft(most, still(n) * wider(most, base.along?.(a, side, N, n))); } };
    expect(sampled(fixed)).toBeLessThan(0.5); expect(sampled(next)).toBeGreaterThan(0.75);
  });
  test("四种办法的说法：谁动了，谁没动", () => {
    // 载荷守恒，亏掉的抓地不守恒：从搬得多的前轴挪走，前轴省的比后轴赔的多
    for (const id of ["links", "squash"] as const) expect(stepOf(id).f).toBeGreaterThan(-1.2 * stepOf(id).r); const loss = (part: number) => part ** 2 + (1 - part) ** 2;
    expect(loss(0.6) - loss(0.5)).toBeCloseTo(0.02, 9); expect(loss(full(STOCK).share) / loss(0.5) - 1).toBeLessThan(0.02);
    for (const id of ["links", "squash", "camber"] as const) { expect(stepOf(id).f).toBeGreaterThan(0.005); expect(stepOf(id).r).toBeLessThan(-0.003); }
    expect(Math.abs(stepOf("push").f)).toBeLessThan(0.0005); expect(stepOf("push").r).toBeLessThan(-0.04);
    expect(stepOf("slant").f).toBeLessThan(-0.03); expect(stepOf("slant").r).toBeGreaterThan(0.03);
    // 差速器让两头各降一点，正好抵掉；束角也不到一个点
    expect(stepOf("diff").f).toBeLessThan(-0.004); expect(stepOf("diff").r).toBeLessThan(-0.004); expect(Math.abs(stepOf("diff").by)).toBeLessThan(0.002); expect(Math.abs(stepOf("toe").by)).toBeLessThan(0.01);
    expect(stepOf("lean").f).toBeLessThan(0); expect(stepOf("lean").r).toBeLessThan(0);
    expect(Math.min(stepOf("air").f, stepOf("air").r)).toBeGreaterThan(0.05); expect(stepOf("air").r).toBeGreaterThan(stepOf("air").f);
    const size = (id: CauseId) => Math.abs(stepOf(id).f) + Math.abs(stepOf(id).r); expect(CAUSES.reduce((x, y) => (size(y) > size(x) ? y : x))).toBe("air");
  });
  test("梯子：两头都是前轴先用满，中间只有推车那一行是后轴先用满；小模型每一步也这样说", () => {
    const { from, steps } = ladder(where); expect(from.balance).toBeGreaterThan(0.03);
    for (const [i, s] of steps.entries()) { const n = limits(partly(TERMS, where, CAUSES.slice(0, i + 1))); expect([s.id, s.balance < 0, n.r < n.f]).toEqual([s.id, s.id === "push", s.id === "push"]); expect(Math.abs(n.r / n.f - 1 - s.balance)).toBeLessThan(0.002); expect(Math.abs(Math.min(n.f, n.r) - s.limit)).toBeLessThan(0.001); }
  });
  test("两笔大账：每个弯都相反，加起来总往推头；弯越快推车的那笔越大、斜着的越小。慢弯和中速弯里斜着总更大，快弯里谁更大要看先算哪一笔", () => {
    const [slow, medium, fast] = halves() as [ReturnType<typeof halves>[number], ReturnType<typeof halves>[number], ReturnType<typeof halves>[number]];
    for (const c of [slow, medium, fast]) { expect(c.push).toBeLessThan(-0.03); expect(c.slant).toBeGreaterThan(0.03); expect(c.sum).toBeGreaterThan(0); expect(c.end).toBeGreaterThan(0.02); }
    for (const [x, y] of [[slow, medium], [medium, fast]] as const) { expect(y.push).toBeLessThan(x.push); expect(y.slant).toBeLessThan(x.slant); expect(y.sum).toBeLessThan(x.sum); expect(y.end).toBeLessThan(x.end); }
    const pushLarger = (radius: number) => { const w = at({}, REF, radius), rest = CAUSES.filter((c) => c !== "push" && c !== "slant"); return [[], rest].flatMap((s) => { const b = (...on: CauseId[]) => engine(w, [...s, ...on]).balance, both = b("push", "slant"); return [b() - b("push") > both - b("push"), b("slant") - both > b("slant") - b()]; }); };
    expect([20, 55].flatMap(pushLarger)).not.toContain(true); expect(new Set(pushLarger(130)).size).toBe(2);
  });
});

describe("回到整体：先后", () => {
  test("没有人推，差速器也动平衡：靠的是初始扭矩。去掉它，就几乎不动了。有人推以后，往推头的那一步变小", () => {
    const only = (car: CarModel) => assess(car, 1, RADIUS).balance, none = carWith(at(), []), alone = carWith(at(), ["diff"]), { diff } = alone.drive, without = { ...alone, drive: { ...alone.drive, diff: { ...diff, preload: 0 } } };
    expect(tyresOf(alone)({ curvature: 1 / RADIUS, curvatureRate: 0, v2: 1.3 * G * RADIUS, ax: 0 }).now.fx[2]).toBeCloseTo(diff.preload / alone.drive.wheelRadius / 2, 0);
    expect(only(alone) - only(none)).toBeGreaterThan(0.03); expect(Math.abs(only(without) - only(none))).toBeLessThan(1e-4);
    expect(stepAfter("diff", ["push"])).toBeLessThan(stepAfter("diff", []) - 0.015);
  });
  test("差速器会翻：只有推车打开、车头还没有斜着的时候。前五件都开，往甩尾；车头一斜，就再也没有往甩尾的", () => {
    const over = SETS.filter((s) => !s.includes("diff") && stepAfter("diff", s) < -1e-4); expect(over.length).toBeGreaterThan(10);
    for (const s of over) { expect(s).toContain("push"); expect(s).not.toContain("slant"); }
    expect(stepAfter("diff", CAUSES.slice(0, 5))).toBeLessThan(-0.01); expect(stepAfter("diff", ["push"])).toBeGreaterThan(0.01); expect(stepAfter("diff", ["push", "slant"])).toBeGreaterThan(stepAfter("diff", ["push"]) + 0.02);
  });
  test("两项打架：前五件都开，第二项变大，第一项变小；车头再斜着，前轴用满得早，内侧后轮也更实，两项又往回走", () => {
    const [push, five, six] = [behind(["push"]), behind(CAUSES.slice(0, 5)), behind(CAUSES.slice(0, 6))];
    expect(push.Pd).toBeGreaterThan(0); expect(five.Pd).toBeLessThan(-300); expect(five.path).toBeLessThan(push.path); expect(five.weight).toBeLessThan(push.weight); expect(six.Pd).toBeGreaterThan(0); expect(six.path).toBeGreaterThan(five.path); expect(six.weight).toBeGreaterThan(five.weight);
    const inner = (n: number, k: number) => rearAxle(partly(TERMS, at(), CAUSES.slice(0, k)), at())(n, "f").side.in, a = five.before.f, b = six.before.f; expect(b).toBeLessThan(a - 0.03); expect(inner(b, 5)).toBeGreaterThan(inner(a, 5) + 50); expect(inner(b, 6)).toBeGreaterThan(inner(b, 5) + 20);
  });
  test("全部先后：七件事从不变号，变号的只有差速器和重心歪出去；慢弯里差速器从不变号", () => {
    const sign = (id: CauseId, R = RADIUS) => { const { lo, hi } = span(id, at({}, REF, R)); return hi < 0 ? -1 : lo > -1e-6 ? 1 : 0; };
    expect(CAUSES.map((c) => [c, sign(c)])).toEqual([["links", -1], ["squash", -1], ["lean", 0], ["camber", -1], ["push", -1], ["slant", 1], ["diff", 0], ["air", 1], ["toe", 1]]);
    expect(sign("diff", 20)).toBe(1);
  });
  test("牵得最紧的四对，都有推车或者斜着；剩下的三十二对平均不到一个点，多半会变号", () => {
    const all = CAUSES.flatMap((x, i) => CAUSES.slice(i + 1).map((y) => ({ key: `${x},${y}`, ...pull(x, y) }))).sort((a, b) => Math.abs(b.mean) - Math.abs(a.mean));
    expect(all).toHaveLength(36); expect(all.slice(0, 4).map((p) => p.key)).toEqual(["push,diff", "slant,diff", "push,slant", "slant,air"]); expect(all[0]!.mean).toBeLessThan(0); for (const p of all.slice(1, 4)) expect(p.mean).toBeGreaterThan(0.01);
    const rest = all.slice(4); expect(Math.abs(rest[0]!.mean)).toBeLessThan(0.01); expect(rest.filter((p) => p.lo * p.hi < 0).length).toBeGreaterThan(rest.length / 2);
  });
  test("为什么牵着：车头斜着，后轴压得重；有下压力，前轴用满时外侧前轮拽得更狠，后轴用满时往后搬的更多", () => {
    const n = 1.3, rear = (slant: boolean) => { const { N } = moment(n, "r", { slant }); return N.ri + N.ro; }; expect(rear(true)).toBeGreaterThan(rear(false) + 100);
    const w = at(), [a, b] = ([["push", "slant"], ["push", "slant", "air"]] as CauseId[][]).map((on) => { const m = partly(TERMS, w, on), l = limits(m), ask = turning(m.turn!.base, w, (n) => airDrag(dragArea(w), n * G * RADIUS), m.turn!.ways); return { more: tug(ask(l.f, "f")).more, moved: lift(l.r, ask(l.r, "r")).moved }; });
    expect(b!.more).toBeGreaterThan(1.03 * a!.more); expect(b!.moved).toBeGreaterThan(1.03 * a!.moved);
    expect(stepAfter("push", ["slant"])).toBeGreaterThan(stepAfter("push", []) + 0.01); expect(stepAfter("slant", ["air"])).toBeGreaterThan(stepAfter("slant", []));
  });
});

describe("回到整体：方向和大小", () => {
  test("轿跑：四件事按比例抵得差不多，都过半；另外五件在两辆车上添得差不多，没有跟着放大，先后怎么排都一样", () => {
    const [a, b] = [grouped(REF), grouped(COUPE)], times = b.from / a.from, part = (x: typeof a) => -x.by[0]!.by / x.from;
    for (const x of [a, b]) { expect(part(x)).toBeGreaterThan(0.5); expect(part(x)).toBeLessThan(0.65); } expect(Math.abs(part(a) - part(b))).toBeLessThan(0.06);
    expect(a.to).toBeCloseTo(full(SWING).balance - full(STOCK).balance, 8); expect(b.to).toBeCloseTo(full(SWING, COUPE).balance - full(STOCK, COUPE).balance, 8);
    const [x, y, z] = GROUPS as [G3, G3, G3];
    for (const order of [[x, y, z], [x, z, y], [y, x, z], [y, z, x], [z, x, y], [z, y, x]]) { const late = (car: typeof REF) => grouped(car, order).by.filter((r) => r.name !== x.name).reduce((sum, r) => sum + r.by, 0), more = late(COUPE) / late(REF); expect(late(REF)).toBeLessThan(0); expect(more).toBeGreaterThan(0.85); expect(more).toBeLessThan(1.35); expect(more).toBeLessThan(0.85 * times); }
  });
  test("前杆越硬，外倾帮前轴越多，车头也被拽得越狠；后杆越软，内侧后轮越实，差速器越往推头推", () => {
    const row = (b: Bars, id: CauseId) => ledger(withBars(b)).find((r) => r.id === id)!;
    expect(row(HARD, "camber").f).toBeGreaterThan(row(SWING, "camber").f + 0.003); expect(row(HARD, "diff").by).toBeGreaterThan(row(SWING, "diff").by + 0.015); expect(row(HARD, "slant").by).toBeGreaterThan(row(SWING, "slant").by + 0.005);
    const tugs = (b: Bars) => { const m = partly(TERMS, withBars(b), CAUSES.slice(0, 6)), n = 1.28, ask = rearAxle(m, withBars(b))(n, "f"); return { in: ask.side.in, front: m.share(n) }; }; expect(tugs(HARD).front).toBeGreaterThan(tugs(SWING).front); expect(tugs(HARD).in).toBeGreaterThan(tugs(SWING).in);
  });
  test("换进九件事的小模型，42 种档位和完整计算差的几乎是同一个数", () => { const off = EVERY.map((b) => full(b).balance - grown(b)); expect(Math.max(...off) - Math.min(...off)).toBeLessThan(0.0005); expect(Math.max(...off.map(Math.abs))).toBeLessThan(0.0015); });
  test("假设换到一头：只有挑剔的外倾那一行变号，杆的方向也只有它守不住；轮胎斜多少才用满，两笔一起变大，剩下的差不到一个半点", () => {
    const zero = simple(STOCK).balance;
    const against = DOUBTS.map(({ change }) => { const real = assess(change(carOf(at())), 1, RADIUS).balance; return EVERY.filter((b) => { const x = simple(b).balance - zero, y = assess(change(carOf(withBars(b))), 1, RADIUS).balance - real; return Math.abs(x) > 0.003 && x * y < 0; }).length; });
    expect(against.map((n) => n > 0)).toEqual([false, false, false, true, false, false]);
    const row = DOUBTS.map(({ change }) => { const c = change(carOf(at())), b = (off?: "slant" | "slipDrag") => assess(c, 1, RADIUS, off).balance; return { b: b(), push: b() - b("slipDrag"), slant: b() - b("slant") }; });
    expect(row.map((x) => x.b < 0)).toEqual([false, false, false, true, false, false]); for (const x of row) if (x.b > 0) expect(Math.abs(x.b - row[0]!.b)).toBeLessThan(0.015);
    const [now, five, nine] = [row[0]!, row[1]!, row[2]!]; for (const [a, b] of [[five, now], [now, nine]] as const) { expect(b.push).toBeLessThan(a.push - 0.01); expect(b.slant).toBeGreaterThan(a.slant + 0.005); }
  });
});

const SOME: Bars[] = [STOCK, SWING, { f: STEPS.f, r: 1 }, { f: 1, r: 1 }, STEPS], walk = (bars: Bars, order: readonly CauseId[] = CAUSES) => ladder(withBars(bars), order);
describe("回到整体：说法", () => {
  test("九件事全关掉，完整的引擎就是小模型", () => {
    for (const bars of SOME) { const { from } = walk(bars, []), mine = simple(bars); expect(Math.abs(from.balance - mine.balance)).toBeLessThan(0.0005); expect(Math.abs(from.limit - mine.limit)).toBeLessThan(0.0005); }
  });
  test("全打开，就是实验室中速弯弯中那一格", () => {
    // 实验室的弯是一段段画出来的，半径和 55 m 差一点点，平衡差在百分点的千分位以后
    for (const bars of SOME) { const cell = solve({ ...DEFAULT_SETUP, "arb.f": bars.f, "arb.r": bars.r }).table[1]!.cells.mid; expect(full(bars).balance).toBeCloseTo(cell.balance, 4); expect(walk(bars).steps.at(-1)!.balance).toBe(full(bars).balance); }
  });
  const turned = CAUSES.map((_, i) => [...CAUSES.slice(i), ...CAUSES.slice(0, i)]), by = (order: readonly CauseId[], id: CauseId) => walk(STOCK, order).steps.find((s) => s.id === id)!.by;
  test("换打开的顺序：两头不变，斜着永远是最大的一项，差速器会变号", () => {
    for (const order of [...turned, ...turned.map((o) => o.toReversed())]) { const { from, steps } = walk(STOCK, order); expect(from.balance + steps.reduce((sum, s) => sum + s.by, 0)).toBeCloseTo(full(STOCK).balance, 8); }
    // 三十六万种先后一次查完：别的每一步，和同一种先后里可能遇到的每一个“斜着”比。它在后面，前面就已经有这一步；它在前面，这一步的前面就已经有它
    const bit = (id: CauseId) => 1 << CAUSES.indexOf(id), all = SETS.map((s) => engine(at(), s).balance), S = bit("slant"), less: number[] = [];
    const slants = SETS.flatMap((_, i) => (i & S ? [] : [{ i, by: all[i | S]! - all[i]! }]));
    for (const id of CAUSES) if (id !== "slant") for (let i = 0; i < all.length; i++) if (!(i & bit(id))) { const by = Math.abs(all[i | bit(id)]! - all[i]!), then = i | bit(id); for (const t of slants) if (i & S ? (t.i | S | i) === i : (t.i & then) === then) less.push(t.by - by); }
    expect(less.length).toBeGreaterThan(5000); expect(less.reduce((x, y) => Math.min(x, y))).toBeGreaterThan(0);
    expect(by(CAUSES, "diff")).toBeLessThan(0.002); expect(by(["diff", ...CAUSES.filter((c) => c !== "diff")], "diff")).toBeGreaterThan(0.03);
  });
  test("每个原因的说法站得住", () => {
    const car = carOf(at()), n = full(STOCK).limit, front = n / (1 + full(STOCK).balance), tyres = (g: number) => tyresOf(car)({ curvature: 1 / RADIUS, curvatureRate: 0, v2: g * G * RADIUS, ax: 0 });
    // 后面的侧倾中心更高
    expect(car.axle.r.rollCenter).toBeGreaterThan(car.axle.f.rollCenter);
    // 外侧前轮离最好的倾斜角更近
    const [, fo, , ro] = tyres(n).lean, best = GT3.tyre.value.camberBest;
    expect(Math.abs(best - fo)).toBeLessThan(Math.abs(best - ro));
    // 匀速也要推车，而且前轮不推
    const now = tyres(front).now.fx; expect(now[0]).toBe(0); expect(now[1]).toBe(0);
    // 前轴快用满时，内侧后轮推得更多
    expect(now[2]).toBeGreaterThan(1.3 * now[3]);
    // 下压力后面更大，而且大得比重量的比例还多
    const { downF, downR } = steady(car, RADIUS, n); expect(downR / (downF + downR)).toBeGreaterThan(1 - REF.frontWeight);
    // 轮胎压扁把前后拉近
    const { steps } = walk(STOCK); expect(steps[1]!.share).toBeLessThan(steps[0]!.share);
  });
  test("动防倾杆：方向从来不反；轮胎压扁削弱它，差速器补回来的更多", () => {
    const zero = simple(STOCK).balance, real = full(STOCK).balance;
    for (const s of EVERY) { const x = simple(s).balance - zero, y = full(s).balance - real; if (Math.abs(x) > 0.002) expect(Math.sign(y)).toBe(Math.sign(x)); }
    const hard = walk({ f: STEPS.f, r: 1 }), soft = walk(SWING), swing = (id: CauseId) => { const i = CAUSES.indexOf(id); return hard.steps[i]!.balance - soft.steps[i]!.balance; };
    expect(swing("squash")).toBeLessThan(0.7 * (hard.from.balance - soft.from.balance)); expect(swing("diff")).toBeGreaterThan(1.5 * swing("slant")); expect(swing("toe")).toBeGreaterThan(hard.from.balance - soft.from.balance);
  });
  test("粗算的公式和小模型差不到两成；轿跑的变化更大，方向一样", () => {
    const b = (TYRE.mu0 * TYRE.s) / TYRE.N0, d = (simple(STOCK).balance - simple(SWING).balance) / (shareOf(STOCK) - shareOf(SWING)), rough = 8 * b * 1.4 * REF.mass * G * (REF.cgHeight / REF.track) ** 2;
    expect(Math.abs(rough / d - 1)).toBeLessThan(0.2);
    for (const f of [simple, full]) { const ref = f(SWING).balance - f(STOCK).balance, coupe = f(SWING, COUPE).balance - f(STOCK, COUPE).balance; expect(ref).toBeLessThan(0); expect(coupe).toBeLessThan(1.2 * ref); }
  });
  test("重心抬高：前杆先是更管用，内侧前轮离地以后就不灵了", () => {
    for (let i = 47; i <= TOP * 100; i++) expect(reach(i / 100)).toBeGreaterThan(reach((i - 1) / 100)); expect(reach(TOP + 0.01)).toBeLessThan(reach(TOP)); expect(reach(TALL.cgHeight)).toBeLessThan(0.6 * reach(0.5)); expect(reach(0.65)).toBeLessThan(reach(0.5) / 5);
    expect(full({ f: STEPS.f, r: STOCK.r }, TALL).inner).toBeLessThan(1); expect(frontWheels(TALL.cgHeight, 1).inner).toBeGreaterThan(0);
  });
  test("档位从防倾杆那一章接过来，也带进实验室；轿跑那两个只差一点的数来自两份代码", async () => {
    expect(await render("again", reader({ arb: { bars: { f: 6, r: 3 } } }))).toContain("arb.f=6&amp;arb.r=3");
    expect(((simple(SWING, COUPE).balance - simple(STOCK, COUPE).balance) * 100).toFixed(1)).toBe("-4.4"); expect((grouped(COUPE).from * 100).toFixed(1)).toBe("-4.5");
  });
});

/** 一个实验的那句话 */
const say = (id: keyof typeof trials, set: object) => trials[id].tell({ ...start, ...set }), points = (s: string) => +s.match(/约 ([\d.]+) 个点/)![1]!;
describe("回到整体：那句话和模型对得上", () => {
  test("差速器：256 种开关，每一种说的方向、谁多推、动多少都和模型一样", () => {
    for (const on of SETS.filter((s) => !s.includes("diff"))) {
      const x = behind(on), s = say("order", { on }), key = on.join();
      expect([key, s.includes("几乎不动平衡")]).toEqual([key, on.includes("push") && Math.abs(x.step) < STILL]);
      if (s.includes("几乎不动平衡")) { expect([key, Math.abs(x.Pd) < 200]).toEqual([key, true]); continue; }
      expect([key, s.includes("往推头走"), s.includes("内侧后轮多推") || s.includes("内侧后轮被往前拧")]).toEqual([key, x.step > 0, x.Pd > 0]); expect(Math.abs(points(s) - Math.abs(x.step * 100))).toBeLessThan(0.051);
      // 路和载荷两份加起来，就是画出来的那一份
      expect(x.path + x.weight).toBeCloseTo(x.Pd, 2); expect(x.in - x.out).toBeCloseTo(x.Pd, 6); expect(Math.sign(x.r - x.f)).toBe(Math.sign(x.step));
    }
  });
  test("两份推力加起来，和完整计算里两个后轮的差只差几牛", () => {
    // 完整计算只能在车还到得了的地方比：后轴已经先用满的组合，前轴用满那一刻车早就滑了
    let seen = 0; for (const on of SETS.filter((s) => !s.includes("diff") && s.includes("push") === s.includes("slant"))) { const { before: { f, r }, Pd } = behind(on); if (f > r * 0.999) continue; seen++; const fx = tyresOf(carWith(at(), [...on, "diff"]))({ curvature: 1 / RADIUS, curvatureRate: 0, v2: f * G * RADIUS, ax: 0 }).now.fx; expect([on.join(), Math.abs(fx[2]! - fx[3]! - Pd) < 5]).toEqual([on.join(), true]); } expect(seen).toBeGreaterThan(80);
  });
  test("两根杆：42 种档位，都是车头先滑，比原来轻还是重、极限高了还是低了、是小模型说的几倍", () => {
    const real = full(STOCK).balance, zero = simple(STOCK).balance;
    for (const bars of EVERY) {
      const s = say("retry", { bars }), { balance } = full(bars), by = balance - real, says = simple(bars).balance - zero;
      expect([bars, balance > 0.05, s.includes("车头先滑"), s.includes("车尾先滑")]).toEqual([bars, true, true, false]);
      if (s.includes("比原来轻")) { expect(by).toBeLessThan(-TINY); expect(full(bars).limit).toBeGreaterThan(full(STOCK).limit); } if (s.includes("比原来更重")) { expect(by).toBeGreaterThan(TINY); expect(full(bars).limit).toBeLessThan(full(STOCK).limit); }
      const times = s.match(/约 ([\d.]+) 倍/); if (times) expect(Math.abs(+times[1]! - ratio(bars))).toBeLessThan(0.0501); else if (Math.abs(says) >= TINY) expect(Math.abs(ratio(bars) - 1)).toBeLessThan(0.05);
    }
  });
  test("没见过的车：滑块能到的范围里，搬多搬少、几倍、离没离地", () => {
    const ref = swung(); expect(worthTimes(COUPE)).toBeCloseTo(1.7, 1);
    for (const mass of [1200, 1440, 1600, 1700]) for (const h of [0.36, 0.43, 0.5, 0.58]) for (const track of [1.5, 1.6, 1.7, 1.8]) for (const front of [0.44, 0.48, 0.54]) {
      const set = { mass, h, track, front }, s = say("stranger", set), x = swung(carOfHands(set)), r = x.by / ref.by; expect(x.by).toBeLessThan(0); if (mass === start.mass && h === start.h && track === start.track && front === start.front) continue;
      expect([set, s.includes("离了地")]).toEqual([set, x.inner <= 0]); const said = s.match(/的约 ([\d.]+) 倍/); if (said) expect(Math.abs(+said[1]! - r)).toBeLessThan(0.051); else expect(Math.abs(r - 1)).toBeLessThan(ALIKE);
      const load = s.match(/比参考车(多|少)约 (\d+)%/); if (load) expect(Math.abs((load[1] === "多" ? 1 : -1) * +load[2]! - (x.moved / ref.moved - 1) * 100)).toBeLessThan(0.51);
    }
  });
  test("只加高：小模型里内侧前轮先离地，所以它说变小；完整计算里还压着，说变大", () => {
    const high = { ...REF, cgHeight: COUPE.cgHeight }, inner = (on: CauseId[]) => { const w = withBars(STOCK, high), e = engine(w, on), n = ends(e).f; return steady(carWith(w, on), RADIUS, n).load[0]; };
    expect(inner([])).toBeLessThan(1); expect(inner(CAUSES)).toBeGreaterThan(150); expect(swung(high).small / swung().small).toBeLessThan(0.9); expect(swung(high).by / swung().by).toBeGreaterThan(1.2);
  });
  test("只加重：小模型说更管用，完整计算里几乎不变", () => { for (const mass of [1200, 1300, 1600, 1700]) expect(Math.abs(swung({ ...REF, mass }).by / swung().by - 1)).toBeLessThan(0.035); expect(swung({ ...REF, mass: 1700 }).small / swung().small).toBeGreaterThan(1.1); });
  test("重心抬高：每一格的数、更管用还是更不管用、哪一档离地", () => {
    for (let i = 46; i <= 66; i++) {
      const cg = i / 100, s = say("taller", { cg }), said = +s.match(/约 ([\d.]+)%/)![1]!, soft = frontWheels(cg, 1), hard = frontWheels(cg, STEPS.f); expect(Math.abs(said - reach(cg) * 100)).toBeLessThan(0.051);
      expect([cg, s.includes("还没调到最硬"), s.includes("最软时，内侧前轮就已经离地")]).toEqual([cg, soft.inner > 0 && hard.inner <= 0, soft.inner <= 0]);
      if (s.includes("前杆更管用")) expect(reach(cg)).toBeGreaterThan(reach(start.cg)); if (s.includes("没那么管用")) expect(reach(cg)).toBeLessThan(reach(start.cg));
      // 离地的高度：压着的时候是零，离了地以后随重心越来越高
      for (const w of [soft, hard]) expect(w.gap > 0).toBe(w.inner <= 0);
    }
    expect(frontWheels(0.66, STEPS.f).gap).toBeGreaterThan(frontWheels(0.6, STEPS.f).gap);
  });
});

describe("回到整体：钉住的图", () => {
  const PINNED = [["account", <Account />, 4], ["gap", <Ladder />, 5], ["path", <Path />, 2], ["pairs", <Pairs />, 3], ["swing", <Swing />, 2], ["cars", <Cars />, 2], ["fails", <Fails />, 2]] as const;
  test("换屏的时候，前后两屏各自的字不会同时出现", () => { for (const [id, el, n] of PINNED) expect([id, mixed(el, n)]).toEqual([id, []]); });
  test("梯子：正在讲的几件才有百分数，斜着那一屏写着两根轴各往哪边", () => { expect(drawAt(<Ladder />, 2)).toContain("−4.3%"); const need = drawAt(<Ladder />, 3); expect(need).toContain("−4.2%"); expect(need).toContain("+4.3%"); });
});
