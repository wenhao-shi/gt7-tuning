import { describe, expect, test } from "bun:test";
import { assess, stanceOf, tyresOf, type CarModel } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { BOOK } from "../../book.ts";
import { mark } from "../../kit/Experiment.tsx";
import { limits, type Terms } from "../../model/car.ts";
import { grow } from "../../model/grow.ts";
import { at, carOf, carWith, CAUSES, engine, ladder, type CauseId } from "../../model/gap.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { checkChapter, reader, render } from "../../testing.tsx";
import { EVERY, shareOf, simple, STEPS, STOCK, SWING, withBars, type Bars } from "../arb/index.ts";
import { rearAxle } from "../diff/index.ts";
import { pushNeeded, sideLeft, wider } from "../tyre/index.ts";
import { checks } from "./checks.ts";
import { COUPE, DOUBTS, ends, extra, fades, full, grouped, GROUPS, grown, HARD, ledger, LOADS, mean, pull, rough, SETS, span, stepAfter, TALL, TERMS, tug } from "./model.ts";
import { start } from "./start.ts";

type G3 = (typeof GROUPS)[number];
checkChapter("again", {
  said: {
    realB: "−2.5%", smallB: "−2.4%", gap: "8.7", off: "+6.19%", Bfine: "+6.20%", fadeF: "0.24", fadeR: "0.08", realShare: "0.558", airF: "+6.7%", airR: "+9.6%", diffBy: "−1.7", pushKept: "−7.6", airKept: "+2.9", pushSays: "−5.6", airSays: "+1.5", pushAlong: "−4.5", airAlong: "+2.8", pushIs: "−4.7", airIs: "+2.6", eOld: "0.10", eFrom: "0.48", eTo: "0.43", eMean: "0.84", diffAlone: "+3.3", diffPush: "+1.7", leanCamber: "−0.5", leanAlone: "+0.1", path1: "1650 N", weight1: "1346 N", path2: "1485 N", weight2: "1538 N", squashAlone: "−2.3", squashAfter: "−1.5", apartLo: "8.1", apartHi: "9.2", need: "+2.5", needS: "+3.0", slope: "0.83", swingG: "4.9", swingR: "4.9", combos: "42", best: "D6 / D3", bestLimit: "1.47", bestB: "−0.05%", worth: "0.60", worthModel: "0.54", worthTimes: "1.7", swingTimes: "1.4", swingTimesS: "1.6", frontCoupe: "3.2", frontTall: "0.4", tall: "0.62 m", exit: "−19.0%", exitLow: "−21.3%", exitHigh: "−15.9%", slowB: "+2.8%", fastB: "−6.8%",
  },
  given: ["GT7", "±0.25%"],
  done: { arb: { bars: { f: 6, r: 3 } }, again: { on: ["squash", "push"], tries: [{ f: 6, r: 3 }] } },
});

describe("回到整体：一本账", () => {
  const where = at(), stepOf = (id: CauseId) => ledger().find((r) => r.id === id)!;
  test("平衡动多少，就是两根轴的极限各变几成之差：八步都差不到半个点里的零头", () => {
    for (const r of ledger()) { expect(Math.sign(r.r - r.f)).toBe(Math.sign(r.by)); expect(Math.abs(r.r - r.f - r.by)).toBeLessThan(0.0035); }
    // 由平衡推出来的另一根轴，和小模型直接算的一样
    const { f, r } = ends(full(STOCK)); expect(r).toBeLessThan(f); expect(f).toBeCloseTo(1.497, 2);
  });
  test("e 是 4bΔ²/C，1+e 一路都是正的；推车以后，后轴的 e 大了好几倍", async () => {
    const { grow } = await import("../../model/grow.ts"), { limits } = await import("../../model/car.ts"), { axleGrip } = await import("../../model/tyre.ts");
    const m = grow(TERMS.slice(0, 1), where), n = limits(m), W = m.weight("f", n.f), D = m.share(n.f) * m.moved(n.f), b = (TYRE.mu0 * TYRE.s) / TYRE.N0;
    expect(fades(m, "f", n.f)).toBeCloseTo((4 * b * D ** 2) / axleGrip(TYRE, W, D), 4);
    TERMS.forEach((_, i) => { const now = grow(TERMS.slice(0, i + 1), where), e = limits(now); for (const a of ["f", "r"] as const) expect(1 + fades(now, a, e[a])).toBeGreaterThan(0.5); });
  });
  test("一阶的式子：每一步正负都对；除了推车和下压力，差不到零点二个点", () => {
    for (const r of rough()) { expect(Math.sign(r.says)).toBe(Math.sign(r.is)); if (!r.covers.includes("push") && !r.covers.includes("air")) expect(Math.abs(r.says - r.is)).toBeLessThan(0.002); }
    expect(TERMS).toEqual(BOOK.terms.map(({ id: _id, ...t }) => t));
  });
  test("推车和下压力估不准，是因为 e 在路上变：沿路取平均，差就只剩零点二个点；把前轮的侧偏角定住，推车那一步的 e 就几乎不变了", () => {
    const of = (id: CauseId) => rough().find((r) => r.covers.includes(id))!, base = grow(TERMS.slice(0, 4), where), next = grow(TERMS.slice(0, 5), where), from = limits(base).r, to = limits(next).r;
    for (const id of ["push", "air"] as const) { const r = of(id); expect(Math.abs(r.says - r.is)).toBeGreaterThan(0.009); expect(Math.abs(r.along - r.is)).toBeLessThan(0.002); }
    // 量两头得到的平均，和沿路一点一点取的一样
    const N = 200, sampled = (m: Terms) => Array.from({ length: N }, (_, i) => fades(m, "r", from + ((to - from) * (i + 0.5)) / N)).reduce((s, v) => s + v, 0) / N;
    expect(Math.abs(sampled(next) - mean(next, "r", from, to))).toBeLessThan(0.03);
    // 后轴的极限真的穿过前轴的；前轮的侧偏角一定住，沿路的平均就回到两头那么大
    const front = limits(base).f; expect(from).toBeGreaterThan(front); expect(to).toBeLessThan(front);
    const need = pushNeeded(base, where), still = (n: number) => { const p = need(n); return (p.air + p.rear + base.demand("f", n) * Math.sin(TYRE.full)) / 2; };
    const fixed: Terms = { ...base, grip: (a, side, N, n) => { const most = base.grip(a, side, N, n); return a === "f" ? most : sideLeft(most, still(n) * wider(most, base.along?.(a, side, N, n))); } };
    expect(sampled(fixed)).toBeLessThan(0.5); expect(sampled(next)).toBeGreaterThan(0.75);
  });
  test("下压力那一步：前轴的极限穿过后轴快用满的一段，那里内侧多推的一份掉得快，e 是负的；过了以后几乎是零", () => {
    const next = grow(TERMS.slice(0, 7), where), from = limits(grow(TERMS.slice(0, 6), where)).f, to = limits(next).f, rear = limits(next).r;
    expect(from).toBeLessThan(rear); expect(to).toBeGreaterThan(rear);
    expect(fades(next, "f", from)).toBeLessThan(-0.3); expect(Math.abs(fades(next, "f", to))).toBeLessThan(0.1);
    const x = rearAxle(grow([...TERMS.slice(0, 4), TERMS[6]!], where), where); expect(x(1.43, "f").al).toBeGreaterThan(x(from, "f").al); expect(x(1.43, "f").Pd).toBeLessThan(0.6 * x(from, "f").Pd);
  });
  test("四种办法的说法：谁动了，谁没动", () => {
    // 载荷守恒，亏掉的抓地不守恒：从搬得多的前轴挪走，前轴省的比后轴赔的多
    for (const id of ["links", "squash"] as const) expect(stepOf(id).f).toBeGreaterThan(-1.2 * stepOf(id).r); const loss = (part: number) => part ** 2 + (1 - part) ** 2;
    expect(loss(0.6) - loss(0.5)).toBeCloseTo(0.02, 9); expect(loss(full(STOCK).share) / loss(0.5) - 1).toBeLessThan(0.02);
    for (const id of ["links", "squash", "camber"] as const) { expect(stepOf(id).f).toBeGreaterThan(0.005); expect(stepOf(id).r).toBeLessThan(-0.005); }
    expect(Math.abs(stepOf("push").f)).toBeLessThan(0.0005); expect(stepOf("push").r).toBeLessThan(-0.04);
    expect(stepOf("diff").f).toBeGreaterThan(0); expect(stepOf("diff").r).toBeLessThan(0); expect(stepOf("lean").f).toBeLessThan(0); expect(stepOf("lean").r).toBeLessThan(0);
    expect(Math.min(stepOf("air").f, stepOf("air").r)).toBeGreaterThan(0.06); expect(stepOf("air").r).toBeGreaterThan(stepOf("air").f);
  });
});

describe("回到整体：先后", () => {
  test("没有人推，差速器也动平衡：靠的是初始扭矩。去掉它，就几乎不动了。有人推以后，往推头的那一步变小", () => {
    const only = (car: CarModel) => assess(car, 1, RADIUS).balance, none = carWith(at(), []), alone = carWith(at(), ["diff"]), { diff } = alone.drive, without = { ...alone, drive: { ...alone.drive, diff: { ...diff, preload: 0 } } };
    expect(tyresOf(alone)({ curvature: 1 / RADIUS, curvatureRate: 0, v2: 1.3 * G * RADIUS, ax: 0 }).now.fx[2]).toBeCloseTo(diff.preload / alone.drive.wheelRadius / 2, 0);
    expect(only(alone) - only(none)).toBeGreaterThan(0.03); expect(Math.abs(only(without) - only(none))).toBeLessThan(1e-4);
    expect(stepAfter("diff", ["push"])).toBeLessThan(stepAfter("diff", []) - 0.015);
  });
  test("差速器翻过来：一件不够；推车加上轮胎或者摆臂就够，别的两件都不行", () => {
    const others = CAUSES.filter((c) => c !== "diff"), over = SETS.filter((s) => !s.includes("diff") && stepAfter("diff", s) < 0);
    expect(Math.min(...over.map((s) => s.length))).toBe(2); expect(over.filter((s) => s.length === 2).map((s) => s.join())).toEqual(["links,push", "squash,push"]);
    for (const s of over) expect(s).toContain("push"); expect(others).toHaveLength(7);
    expect(checks.order({ ...start, on: ["squash"] })).toContain("推车"); expect(checks.order({ ...start, on: ["push"] })).toContain("diff/apart"); expect(checks.order({ ...start, on: ["links", "squash", "push"] })).toContain("更少"); expect(checks.order({ ...start, on: ["push", "links"] })).toBe("");
  });
  test("两项打架：载荷挪到后轴，第二项变大，第一项变小", () => {
    const [none, squash, links] = [tug([]), tug([LOADS.squash]), tug([LOADS.squash, LOADS.links])];
    expect(none.path + none.weight).toBeGreaterThan(0);
    for (const x of [squash, links]) { expect(x.path).toBeLessThan(none.path); expect(x.weight).toBeLessThan(none.weight); expect(x.path + x.weight).toBeLessThan(0); }
    expect(tug([LOADS.links]).path + tug([LOADS.links]).weight).toBeLessThan(0);
  });
  test("全部先后：六件事从不变号，变号的只有差速器和重心歪出去；慢弯里差速器从不变号", () => {
    const sign = (id: CauseId, R = RADIUS) => { const { lo, hi } = span(id, at({}, REF, R)); return hi < 0 ? -1 : lo > -1e-6 ? 1 : 0; };
    expect(CAUSES.map((c) => [c, sign(c)])).toEqual([["links", -1], ["squash", -1], ["lean", 0], ["camber", -1], ["push", -1], ["diff", 0], ["air", 1], ["toe", 1]]);
    expect(sign("diff", 20)).toBe(1);
  });
  test("牵得最紧的五对：方向从不变，推车和差速器远远领先；剩下的平均不到零点七", () => {
    const all = CAUSES.flatMap((x, i) => CAUSES.slice(i + 1).map((y) => ({ key: `${x},${y}`, ...pull(x, y) }))).sort((a, b) => Math.abs(b.mean) - Math.abs(a.mean));
    expect(all).toHaveLength(28); expect(all.slice(0, 5).map((p) => p.key).sort()).toEqual(["lean,camber", "links,diff", "links,squash", "push,diff", "squash,diff"]);
    for (const p of all.slice(0, 5)) expect(p.lo * p.hi).toBeGreaterThan(0);
    expect(all[0]!.key).toBe("push,diff"); expect(Math.abs(all[0]!.mean)).toBeGreaterThan(3 * Math.abs(all[1]!.mean)); expect(Math.abs(all[5]!.mean)).toBeLessThan(0.007);
    const rest = all.slice(5); expect(rest.filter((p) => p.lo * p.hi < 0).length).toBeGreaterThan(rest.length / 2);
  });
  test("摆臂那一份在轮胎压扁以后打折；车身一歪，外倾帮后轴的更少", () => {
    const share = (...on: CauseId[]) => engine(at(), on).share;
    expect(share("squash", "links") - share("squash")).toBeGreaterThan(0.75 * (share("links") - share())); expect(share("links")).toBeLessThan(share());
    const move = (a: "f" | "r") => ends(engine(at(), ["camber", "lean"]))[a] / ends(engine(at(), ["camber"]))[a] - 1; expect(move("r")).toBeLessThan(move("f"));
    expect(extra("push", "diff")).toBeLessThan(-0.01);
  });
});

describe("回到整体：方向和大小", () => {
  test("轿跑：四件事按比例抵得差不多，都过半；推车和差速器添得比按比例的少，先后怎么排都一样", () => {
    const [a, b] = [grouped(REF), grouped(COUPE)], times = b.from / a.from, part = (x: typeof a) => -x.by[0]!.by / x.from;
    for (const x of [a, b]) { expect(part(x)).toBeGreaterThan(0.5); expect(part(x)).toBeLessThan(0.65); } expect(Math.abs(part(a) - part(b))).toBeLessThan(0.06);
    expect(a.to).toBeCloseTo(full(SWING).balance - full(STOCK).balance, 8); expect(b.to).toBeCloseTo(full(SWING, COUPE).balance - full(STOCK, COUPE).balance, 8);
    const [x, y, z] = GROUPS as [G3, G3, G3];
    for (const order of [[x, y, z], [x, z, y], [y, x, z], [y, z, x], [z, x, y], [z, y, x]]) { const at = (car: typeof REF) => grouped(car, order).by.find((r) => r.name === y.name)!.by; expect(at(REF)).toBeLessThan(0); expect(at(COUPE)).toBeLessThan(0); expect(Math.abs(at(COUPE))).toBeLessThan(0.65 * times * Math.abs(at(REF))); }
  });
  test("前杆越硬，外倾帮前轴越多；后杆越软，差速器越不往甩尾推", () => {
    const row = (b: Bars, id: CauseId) => ledger(withBars(b)).find((r) => r.id === id)!;
    expect(row(HARD, "camber").f).toBeGreaterThan(row(SWING, "camber").f + 0.003); expect(row(HARD, "diff").by).toBeGreaterThan(row(SWING, "diff").by + 0.015);
  });
  test("换进八件事的小模型，42 种档位和完整计算差的几乎是同一个数", () => { const off = EVERY.map((b) => full(b).balance - grown(b)); expect(Math.max(...off) - Math.min(...off)).toBeLessThan(0.0005); expect(Math.max(...off.map(Math.abs))).toBeLessThan(0.0015); });
  test("假设换到一头：平衡会变号；杆的方向只有挑剔的外倾那一行守不住", () => {
    const zero = simple(STOCK).balance;
    const against = DOUBTS.map(({ change }) => { const real = assess(change(carOf(at())), 1, RADIUS).balance; return EVERY.filter((b) => { const x = simple(b).balance - zero, y = assess(change(carOf(withBars(b))), 1, RADIUS).balance - real; return Math.abs(x) > 0.003 && x * y < 0; }).length; });
    expect(against.map((n) => n > 0)).toEqual([false, false, false, true, false, false]);
    expect(assess(DOUBTS[1]!.change(carOf(at())), 1, RADIUS).balance).toBeGreaterThan(0.02);
  });
});

const SOME: Bars[] = [STOCK, SWING, { f: STEPS.f, r: 1 }, { f: 1, r: 1 }, STEPS], walk = (bars: Bars, order: readonly CauseId[] = CAUSES) => ladder(withBars(bars), order);
describe("回到整体：说法", () => {
  test("八件事全关掉，完整的引擎就是小模型", () => {
    for (const bars of SOME) { const { from } = walk(bars, []), mine = simple(bars); expect(Math.abs(from.balance - mine.balance)).toBeLessThan(0.0005); expect(Math.abs(from.limit - mine.limit)).toBeLessThan(0.0005); }
  });
  test("全打开，就是实验室中速弯弯中那一格", () => {
    // 实验室的弯是一段段画出来的，半径和 55 m 差一点点，平衡差在百分点的千分位以后
    for (const bars of SOME) { const cell = solve({ ...DEFAULT_SETUP, "arb.f": bars.f, "arb.r": bars.r }).table[1]!.cells.mid; expect(full(bars).balance).toBeCloseTo(cell.balance, 4); expect(walk(bars).steps.at(-1)!.balance).toBe(full(bars).balance); }
  });
  const turned = CAUSES.map((_, i) => [...CAUSES.slice(i), ...CAUSES.slice(0, i)]), by = (order: readonly CauseId[], id: CauseId) => walk(STOCK, order).steps.find((s) => s.id === id)!.by;
  test("换打开的顺序：两头不变，推车总是最大的一项，差速器会变号", () => {
    for (const order of [...turned, ...turned.map((o) => o.toReversed())]) {
      const { from, steps } = walk(STOCK, order);
      expect(from.balance + steps.reduce((sum, s) => sum + s.by, 0)).toBeCloseTo(full(STOCK).balance, 8);
      expect(steps.reduce((x, y) => (Math.abs(y.by) > Math.abs(x.by) ? y : x)).id).toBe("push");
    }
    expect(by(CAUSES, "diff")).toBeLessThan(-0.01); expect(by(["diff", ...CAUSES.filter((c) => c !== "diff")], "diff")).toBeGreaterThan(0.01);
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
    // 前轴快用满时，外侧后轮推得更多
    expect(now[3]).toBeGreaterThan(1.3 * now[2]);
    // 下压力后面更大，而且大得比重量的比例还多
    const { downF, downR } = stanceOf(car)(n * G * RADIUS, 0, n * G); expect(downR / (downF + downR)).toBeGreaterThan(1 - REF.frontWeight);
    // 轮胎压扁把前后拉近
    const { steps } = walk(STOCK); expect(steps[1]!.share).toBeLessThan(steps[0]!.share);
  });
  test("动防倾杆：方向从来不反；轮胎压扁削弱它，差速器补回来一些", () => {
    const zero = simple(STOCK).balance, real = full(STOCK).balance;
    for (const s of EVERY) { const x = simple(s).balance - zero, y = full(s).balance - real; if (Math.abs(x) > 0.002) expect(Math.sign(y)).toBe(Math.sign(x)); }
    const hard = walk({ f: STEPS.f, r: 1 }), soft = walk(SWING), swing = (id: CauseId) => { const i = CAUSES.indexOf(id); return hard.steps[i]!.balance - soft.steps[i]!.balance; };
    expect(swing("squash")).toBeLessThan(0.7 * (hard.from.balance - soft.from.balance)); expect(swing("diff")).toBeGreaterThan(1.5 * swing("push"));
  });
  test("粗算的公式和小模型差不到两成；轿跑的变化更大，方向一样", () => {
    const b = (TYRE.mu0 * TYRE.s) / TYRE.N0, d = (simple(STOCK).balance - simple(SWING).balance) / (shareOf(STOCK) - shareOf(SWING)), rough = 8 * b * 1.4 * REF.mass * G * (REF.cgHeight / REF.track) ** 2;
    expect(Math.abs(rough / d - 1)).toBeLessThan(0.2);
    for (const f of [simple, full]) { const ref = f(SWING).balance - f(STOCK).balance, coupe = f(SWING, COUPE).balance - f(STOCK, COUPE).balance; expect(ref).toBeLessThan(0); expect(coupe).toBeLessThan(1.2 * ref); }
  });
  test("重心抬高：前杆先是更管用，内侧前轮离地以后就不灵了", () => {
    const reach = (h: number) => { const car = { ...COUPE, cgHeight: h }; return full({ f: STEPS.f, r: STOCK.r }, car).balance - full({ f: 1, r: STOCK.r }, car).balance; };
    expect(reach(0.56)).toBeGreaterThan(reach(0.5)); expect(reach(TALL.cgHeight)).toBeLessThan(reach(0.5) / 5);
    expect(full({ f: STEPS.f, r: STOCK.r }, TALL).inner).toBeLessThan(1); expect(full({ f: 1, r: STOCK.r }, TALL).inner).toBeLessThan(50);
  });
  test("检查：调反了不算；手算四舍五入以后也能过；档位带进实验室", async () => {
    expect(checks.retry({ ...start, tries: [SWING] })).not.toBe(""); expect(mark(checks.stranger, 1.7).ok).toBe(true);
    expect(await render("again", reader({ arb: { bars: { f: 6, r: 3 } } }))).toContain("arb.f=6&amp;arb.r=3");
  });
  test("轿跑那两个只差一点的数，来自两份代码，名字写得清楚；重心抬高的图跟在“下面这张图”后面；开关不叫滑块", async () => {
    const shut = await render("again"), open = await render("again", reader({}, { guess: { "again/stranger": 0 }, passed: { "again/stranger": true } }));
    expect(((simple(SWING, COUPE).balance - simple(STOCK, COUPE).balance) * 100).toFixed(1)).toBe("-4.4"); expect((grouped(COUPE).from * 100).toFixed(1)).toBe("-4.5");
    expect(open.includes("完整计算，八件全关")).toBe(true); expect(open.includes("轿跑：小模型")).toBe(true);
    const told = open.indexOf("下面这张图是新的"), drawn = open.indexOf("轿跑的重心高（m）"); expect(told).toBeGreaterThan(0); expect(drawn).toBeGreaterThan(told); expect(open.indexOf("轿跑的重心高（m）", drawn + 1)).toBe(-1); expect(shut.includes("轿跑的重心高（m）")).toBe(false);
    for (const say of ["七个开关和读数就出来", "要算的题就出来"]) expect(shut.includes(say)).toBe(true);
  });
});
