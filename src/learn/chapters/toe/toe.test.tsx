import { describe, expect, test } from "bun:test";
import { CORNERS, DEFAULT_SETUP, GT3, type Setup } from "../../../library/index.ts";
import { solve } from "../../../assembly/index.ts";
import { DEG, downforce, G, tyresOf } from "../../../engine/index.ts";
import { slipFor } from "../tyre/index.ts";
import { balance, limits } from "../../model/car.ts";
import { at, carOf, CAUSES, carWith, engine } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { checkChapter, drawAt, mixed, reader, render } from "../../testing.tsx";
import arb from "../arb/index.ts";
import tyre from "../tyre/index.ts";
import { after, back, course, KNOCK, LEFT, outcome, righting, SHOWN as SHOWN_S, SPEED, steerFor, turnIn } from "./back.ts";
import { Curve, Fight, Knock, Steer, Stop, Ruler } from "./figures.tsx";
import { price } from "./lab.ts";
import { arm, term } from "./model.ts";
import { bite, each, extra, gain, lf, lr, most, moved, rear, rearLimit, WEIGHT } from "./pair.ts";
import { ACTS, ROD, shorten, shownAt, TIMES } from "./rod.ts";
import { PEAK, start, STOCK } from "./start.ts";
import { NONE, SAME, STILL, top, trials } from "./trials.ts";
import { STATES } from "./wheels.tsx";

checkChapter("toe", {
  said: {
    step: "+0.1", rodArm: "138 mm", hair: "0.024 mm", give: "0.006°", alone: "401 N", slow5: "0.9 km/h", side5: "9 m",
    nr: "1.43 g", peak: "0.86 g", best: "107 N", bestPart: "1.7%", hairN: "6 N", end: "0.02%", track: "0.85 m", slid: "3.0 mm", byArm: "+0.24", bySmall: "+0.13", byReal: "+0.13",
    aS: "+2.3%", aM: "−2.8%", aF: "−7.2%", bS: "+2.8%", bM: "−2.5%", bF: "−6.8%", cS: "+3.0%", cM: "−2.3%", cF: "−6.6%",
    arms: "6.3 kN·m", M0: "274 N·m", rise: "1.7%", riseM: "44%", l2: "108", b2: "−25", r2: "12", net2: "83 N", drag2: "4 N", drag5: "24 N", l5: "269", b5: "−155", r5: "29",
    way: "6.7°", noseRate: "0.3°", soon: "0.3 秒", turned: "0.1°", rest: "0.9°", less: "4%", frontLess: "14%", worse: "1.8",
    tOut5: "0.59", tOut2: "0.33", tFlat: "0.28", tIn2: "0.27", tIn5: "0.28", eOut5: "1.57", eOut2: "1.02", eFlat: "0.90", eIn2: "0.87", eIn5: "0.90", slowV: "120 km/h", slowT: "0.3 秒", midT: "0.6 秒", fastV: "260 km/h", fastT: "1.1 秒",
    tOut: "3359", t0: "3376", tIn: "3359", tOutLate: "3144", t0Late: "3327", tInLate: "3478",
  },
  given: ["GT7", "0.01°", "0.1°", "0.2°", "0.5°", "1°", "200 km/h", "15 cm", "8°", "16 倍", "24 倍", "40 倍", "12 倍", "60 倍", "14 倍", "16 mm", "2 mm", "0.1 秒", "0.1 到 0.2 秒"],
  done: { toe: { toe: 0.5, n: 0.3, front: -0.2 } },
});

const ALL_FINE = Array.from({ length: 51 }, (_, i) => (i - 25) / 50);
const sum = (x: { out: number; in: number }) => x.out + x.in, ALL = [-0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5], small = (setup: Partial<Setup>, car = REF) => balance(limits(grow([arb.model, ...tyre.model, term], at(setup, car))));

describe("束角：推导", () => {
  test("拉杆：全部范围里，长度的变化都是力臂乘束角", () => { for (const t of ALL) if (t) expect(shorten(t * DEG) / (ROD.arm * t * DEG)).toBeCloseTo(1, 1); });
  test("左右一样重、力和角度成正比：束角消掉", () => { const c = 1e5; for (const t of ALL) expect(c * (0.02 + t * DEG) + c * (0.02 - t * DEG)).toBeCloseTo(2 * c * 0.02, 6); });
  test("[gain] 和两个轮子各算一次比，只差 x³ 那一项", () => {
    for (const n of [0.3, 0.6, 0.86, 1, 1.2, 1.35]) for (const t of ALL) {
      const r = rear(n), x = (t * DEG) / TYRE.full; if (r.al < Math.abs(t * DEG) || r.al + Math.abs(t * DEG) > TYRE.full) continue;
      const g = gain(r.most, r.al, t * DEG); expect(sum(each(r.most, r.al, t * DEG)) - sum(each(r.most, r.al, 0))).toBeCloseTo(g.load + g.bend + x ** 3 * (r.most.out - r.most.in), 6);
    }
  });
  test("左右一样重时只亏；整根轴用满时几乎不变", () => {
    const m = most(WEIGHT.r, 0); for (const t of ALL) if (t) for (const al of [0.005, 0.02, 0.06]) expect(sum(each(m, al, t * DEG))).toBeLessThan(sum(each(m, al, 0)));
    const r = most(WEIGHT.r, 1800); for (const t of ALL) { const d = sum(each(r, TYRE.full, t * DEG)) / sum(r) - 1; expect(d).toBeLessThanOrEqual(0); expect(d).toBeGreaterThan(-0.0003); }
  });
  test("[peak] 逐点扫一遍，最多的地方就在后轴极限的六成", () => {
    for (const t of [0.1, 0.2, 0.3]) { let best = 0, where = 0; for (let n = 0.1; n < 1.43; n += 0.005) { const r = rear(n), x = sum(each(r.most, r.al, t * DEG)) - sum(each(r.most, r.al, 0)); if (x > best) { best = x; where = n; } } expect(Math.abs(where / rearLimit() - 0.6)).toBeLessThan(0.06); }
  });
  test("[arm] 逐个轮子取力矩，等于力臂变长半个轮距乘 sin ε", () => { const Fo = 5000, Fi = 3000, e = 0.4 * DEG, half = REF.track / 2; expect((Fo + Fi) * lr * Math.cos(e) + Fo * Math.sin(e) * half + Fi * Math.sin(e) * half).toBeCloseTo((Fo + Fi) * (lr * Math.cos(e) + arm(e)), 6); });
});

describe("束角：放回整车", () => {
  // 两根轴几乎同时用满、又是外束时，差得最多：前轴的侧偏角在最后一刻猛增，小模型当作已经到头
  test("全部束角、几种防倾杆、两辆车，和完整计算最多差 0.2 点；内束、原始防倾杆时差不到 0.01 点", () => {
    for (const car of [REF, { ...REF, mass: 1600, cgHeight: 0.5 }]) for (const bars of [{}, { "arb.f": 1, "arb.r": 7 }, { "arb.f": 6, "arb.r": 1 }]) for (const f of [-0.5, -0.2, 0, 0.2, 0.5]) for (const r of [-0.5, -0.2, 0, 0.2, 0.5]) {
      const setup = { ...bars, "toe.f": f, "toe.r": r }, d = Math.abs(small(setup, car) - engine(at(setup, car), ["push", "slant", "toe"]).balance);
      expect(d).toBeLessThanOrEqual(term.within); if (car === REF && !Object.keys(bars).length && f >= 0 && r >= 0) expect(d).toBeLessThan(1e-4);
    }
  });
  test("内束总是往转向不足走，每一格弯中都不到一个点", () => {
    const mid = (s: Partial<Setup>) => solve({ ...DEFAULT_SETUP, ...s }).table.map((r) => r.cells.mid.balance);
    for (const key of ["toe.f", "toe.r"] as const) { const [a, b, c] = [-0.5, 0, 0.5].map((v) => mid({ [key]: v })) as [number[], number[], number[]]; CORNERS.forEach((_, i) => { expect(b[i]!).toBeGreaterThan(a[i]!); expect(c[i]!).toBeGreaterThan(b[i]!); expect(c[i]! - a[i]!).toBeLessThan(0.01); }); }
  });
  test("没到极限时，后轮内束让后轴少斜一点：推导和引擎只差百分之十几，全部打开时方向也一样", () => {
    const slip = (on: typeof CAUSES, n: number, t: number) => tyresOf(carWith(at({ "toe.f": 0, "toe.r": t }), on))({ curvature: 1 / 55, curvatureRate: 0, v2: n * G * 55, ax: 0 }).now.slip.r;
    for (const n of [0.4, 0.6, 0.86, 1, 1.2]) {
      const r = rear(n); let lo = 0, hi = TYRE.full; for (let i = 0; i < 50; i++) { const al = (lo + hi) / 2; if (sum(each(r.most, al, 0.2 * DEG)) < n * WEIGHT.r) lo = al; else hi = al; }
      const ours = lo - r.al, real = slip(["push", "slant", "toe"], n, 0.2) - slip(["push", "slant", "toe"], n, 0); expect(ours).toBeLessThan(0); expect(ours / real).toBeGreaterThan(0.85); expect(ours / real).toBeLessThan(1.02); expect(slip(CAUSES, n, 0.2)).toBeLessThan(slip(CAUSES, n, 0));
    }
  });
});

describe("束角：被推歪，和刚打方向", () => {
  const M = (f: number, r: number, over: boolean, al = KNOCK) => back({ f: f * DEG, r: r * DEG }, over, al).M;
  test("摩擦系数不随载荷变：没有空气，两项恰好相等；200 km/h 的空气一加上，后轴就多出几百 N·m，所以正文先把空气关掉", async () => {
    const press = downforce(carOf(at()), SPEED / 3.6), left = (air: number) => 1.5 * bite(1 * DEG) * ((WEIGHT.r + air * press.r) * lr - (WEIGHT.f + air * press.f) * lf);
    expect(left(0)).toBeCloseTo(0, 6); expect(left(1)).toBeGreaterThan(400); expect(left(1)).toBeLessThan(425); expect(press.r).toBeGreaterThan(press.f);
    const page = await render("toe", reader({ toe: {} })), said = page.slice(page.indexOf("两个大数相减"), page.indexOf("还有一个先后问题")); expect(said.indexOf("把空气关掉")).toBeGreaterThan(0); expect(said.indexOf("把空气关掉")).toBeLessThan(said.indexOf("恰好相等")); expect(said).not.toContain("也不继续歪");
  });
  test("载荷搬完：刚被推歪的那一刻，后轮内束多一点往回转的力矩，外束少，到 −0.5° 就反了。前轮反过来", () => {
    for (const al of [0.5, 1, 1.5, 2]) { expect(M(0, 0.2, true, al * DEG)).toBeGreaterThan(M(0, 0, true, al * DEG)); expect(M(0, -0.2, true, al * DEG)).toBeLessThan(M(0, 0, true, al * DEG)); expect(M(-0.2, 0, true, al * DEG)).toBeGreaterThan(M(0, 0, true, al * DEG)); expect(M(0.2, 0, true, al * DEG)).toBeLessThan(M(0, 0, true, al * DEG)); }
    expect(M(0, -0.5, true)).toBeLessThan(0);
  });
  test("载荷还没搬：后轮不管内束外束都少回正", () => { for (const t of ALL) if (t) expect(M(0, t, false)).toBeLessThan(M(0, 0, false)); });
  test("0.2° 以后不划算：再加 0.3°，多得的不到头 0.2° 的六成", () => { expect(M(0, 0.5, true) - M(0, 0.2, true)).toBeLessThan(0.6 * (M(0, 0.2, true) - M(0, 0, true))); });
  test("前轮外束：打多少方向、载荷搬没搬，力都不会更大", () => { for (const t of [-0.5, -0.3, -0.2, -0.1]) for (const s of [0.1, 0.2, 0.5, 1, 2, 4, 6, 8]) for (const over of [false, true]) expect(turnIn(s * DEG, t * DEG, over)).toBeLessThanOrEqual(turnIn(s * DEG, 0, over)); });
  test("算出来的那一份，和两个轮子各算一次只差百分之一", () => {
    const real = back({ f: 0, r: 0.2 * DEG }, true).F.r - back({ f: 0, r: 0 }, true).F.r, g = gain(back({ f: 0, r: 0 }, true).most.r, KNOCK, 0.2 * DEG); expect(Math.abs((g.load + g.bend) / real - 1)).toBeLessThan(0.01);
  });
  test("内束 0.2° 比平行时：前束角 ±0.2° 时，更稳的是外束，内束剩不到一半", () => { expect(righting(0.2, -0.2, true)).toBeGreaterThan(righting(0.2, 0, true)); expect(righting(0.2, 0.2, true)).toBeLessThan(0.5 * righting(0.2, 0, true)); });
  test("过同一个弯：前轮外束要多打方向，第一下的力更大；内束反过来", () => {
    const need = turnIn(DEG, 0, true), first = turnIn(DEG, 0, false);
    for (const t of ALL) if (t) { const s = steerFor(need, t), f = turnIn(s * DEG, t * DEG, false); expect(turnIn(s * DEG, t * DEG, true)).toBeCloseTo(need, 3); expect(Math.sign(s - 1)).toBe(-Math.sign(t)); expect(Math.sign(f - first)).toBe(-Math.sign(t)); }
  });
  test("外侧后轮的力落在轴线后面：前端往外，拉杆受拉，不是受压", () => {
    // 右后轮左转。力朝左（−x），作用点在轴线后面 z = +0.025（往后为正），对竖轴的力矩让前端往右，也就是往外
    const Fx = -1, z = 0.15 / 6, spin = z * Fx, front = -ROD.arm; expect(Math.sign(spin * front)).toBe(1);
  });
  test("拖拽按平方涨，前后都不会变成负的", () => { expect(price(0, 0.4) / price(0, 0.2)).toBeGreaterThan(3.6); expect(price(0, 0.4) / price(0, 0.2)).toBeLessThan(4.1); for (const t of ALL) expect(price(0, t)).toBeGreaterThanOrEqual(0); expect(price(0, -0.3)).toBeCloseTo(price(0, 0.3), 6); });
});

describe("束角：实验", () => {
  const TOES = Array.from({ length: 101 }, (_, i) => (i - 50) / 100);
  /** 后轴要出这么多力，得斜多少；直接按两个轮子的力解，不经过 extra */
  const slipAt = (n: number, toe: number) => { const r = rear(n); let lo = -0.02, hi = TYRE.full + 0.02; for (let i = 0; i < 40; i++) { const al = (lo + hi) / 2; if (sum(each(r.most, al, toe * DEG)) < n * WEIGHT.r) lo = al; else hi = al; } return lo; };
  test("开头是车的默认束角，停在算出来的六成；设定和名字一致", () => {
    expect(start).toEqual({ toe: DEFAULT_SETUP["toe.r"], front: DEFAULT_SETUP["toe.f"], n: 0.86 }); expect(Math.abs(PEAK / rearLimit() - 0.6)).toBeLessThan(0.004);
    expect(trials.pair.presets.map((p) => [p.name, p.set.toe, p.set.n])).toEqual([["最管用的地方", 0.2, 0.86], ["直着开", 0.2, 0], ["到极限", 0.2, 1.43], ["加到 0.5°", 0.5, 0.86], ["改成外束", -0.2, 0.86]]);
    const g = trials.pair.presets.map((p) => extra(p.set.n!, p.set.toe!).all); expect(Math.abs(g[1]!)).toBeLessThan(1); expect(Math.abs(g[2]!)).toBeLessThan(0.05 * g[0]!); expect(-g[4]!).toBeGreaterThan(g[0]!); expect(trials.pair.tell(start)).toContain("正是作用最大的地方");
  });
  test("pair 的那句话：每一个束角、每一个车速，多出还是少出、多少、在最高处的哪一边、后轴多斜还是少斜，都和模型一样", () => {
    for (const toe of TOES) for (let i = 0; i <= 143; i += 3) {
      const n = i / 100, s = trials.pair.tell({ ...start, toe, n }), { out, in: inn, all } = extra(n, toe), at = [toe, n, s]; expect([...at, s.split("。").length]).toEqual([...at, 3]);
      if (!toe) { expect(Math.abs(all)).toBeLessThan(1e-9); expect(s).toContain("平行"); continue; }
      if (Math.abs(all) < NONE) { expect([...at, /几乎是零|只差几牛|换不来力/.test(s)]).toEqual([...at, true]); if (s.includes("弯太缓")) expect(n).toBeLessThan(0.5); if (s.includes("快用满")) expect(n).toBeGreaterThan(1); continue; }
      const less = slipAt(n, toe) - slipFor((n * WEIGHT.r) / sum(rear(n).most)); expect([...at, s.includes("后轴多出"), /后轴(合起来反而)?少出/.test(s)]).toEqual([...at, all > 0, all < 0]); expect([...at, s.includes("少斜一点，更稳"), /车尾要多斜一点/.test(s)]).toEqual([...at, less < 0, less > 0]);
      expect(Math.abs(+s.match(/约 (\d+) N/)![1]! / Math.abs(all) - 1)).toBeLessThan(0.26);
      if (all > 0) { expect(out).toBeGreaterThan(-inn); expect(out).toBeGreaterThan(0); }
      if (toe < 0) expect(out).toBeLessThan(0);
      const step = Math.abs(extra(Math.min(n + 0.01, 1.43), toe).all) - Math.abs(all); if (s.includes("还会变大")) expect([...at, step > 0]).toEqual([...at, true]); if (s.includes("越来越小")) expect([...at, step < 0]).toEqual([...at, true]);
      if (s.includes("正是作用最大")) expect(Math.abs(n / rearLimit() - 0.6)).toBeLessThan(0.2);
    }
    for (const t of [0.1, 0.2, 0.3, -0.1, -0.2, -0.5]) expect(Math.abs(top(t).n / rearLimit() - 0.6)).toBeLessThan(0.08);
  });
  // 每一个滑块位置都查，一共 10201 个；分成十二份，慢的机器上每份也不到两秒
  const PARTS = 12;
  for (let part = 0; part < PARTS; part++) test(`back 的那句话：每一对前后束角都和算出来的走法一样（${part + 1}/${PARTS}）`, () => {
    const was = course(STOCK.r, STOCK.f), bad: unknown[] = [];
    for (const toe of TOES.filter((_, i) => i % PARTS === part)) for (const front of TOES) {
      const s = trials.back.tell({ ...start, toe, front }), { run, time, end } = course(toe, front), must = (ok: boolean, why: string) => { if (!ok) bad.push([toe, front, why, s]); };
      must(s.split("。").length === 3, "两句"); must(!/越歪越多|救|自己转回来/.test(s), "旧的说法");
      // 哪里都会对齐，哪里都回不到原来的方向
      must(time < 0.8 && Math.abs(run.at(-1)!.nose - run.at(-1)!.path) < 1e-5 && end > 0.5, "对齐，但是没有回去");
      must(Math.abs(+s.match(/约 ([\d.]+) 秒/)![1]! - time) <= 0.0501, "几秒"); must(Math.abs(+s.match(/偏出去约 ([\d.]+)°/)![1]! - end) <= 0.0501, "偏多少");
      if (toe === STOCK.r && front === STOCK.f) { must(s.includes("回不到原来的方向"), "原始"); continue; }
      const by = end / was.end - 1, same = Math.abs(by) <= SAME; must(s.includes("几乎一样") === same, "几乎一样"); if (same) { must(Math.abs(time - was.time) < 0.06, "几乎一样，时间也一样"); continue; }
      must(s.includes("又往外转") === end > 1 + STILL, "往外转"); must(s.includes("几乎没有往回转") === (Math.abs(end - 1) <= STILL), "没有转"); must(/往回转得比原来(多|少)/.test(s) === end < 1 - STILL, "往回转");
      if (end < 1 - STILL) { must(s.includes("往回转得比原来多") === end < was.end, "多还是少"); must(righting(toe, front, true) > 0, "箭头也朝回"); } else if (end > 1 + STILL) must(Math.max(...run.map((m) => m.spin)) > 0, "真的往外转过");
      must(s.includes("要多修") === by > 0 && s.includes("少修一点") === by < 0, "要不要多修");
      const said = s.match(/比原来(多|少) (\d+)%/), times = s.match(/原来的 ([\d.]+) 倍/); must(!!said !== !!times, "只说一个"); if (said) must((said[1] === "多") === by > 0 && Math.abs(+said[2]! - Math.abs(by * 100)) <= 0.501, "百分之几"); if (times) must(Math.abs(+times[1]! - end / was.end) <= 0.0501, "几倍");
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });
  test("back 的六个设定：后轮平行和内束 0.5° 几乎没变，后轮外束偏出去差不多两倍，前轮外束少、内束多", () => {
    const says = trials.back.presets.map((p) => trials.back.tell({ ...start, ...p.set })); expect(says[0]).toContain("回不到原来的方向，偏出去约 0.9°"); for (const i of [1, 2]) expect(says[i]).toContain("和原来几乎一样");
    expect(says[3]).toContain("又往外转了一些，约 0.6 秒才对齐"); expect(says[3]).toContain("偏出去约 1.6°，是原来的 1.8 倍"); expect(says[4]).toContain("比原来少 14%"); expect(says[5]).toContain("比原来多 10%");
  });
});

/*
 * 被推歪以后。这里另写一遍：直接从四个轮子的力和两条运动方程出发，不用 back.ts，步子也细得多。
 * tyre 换掉轮胎的两条假设：straight 是曲线从头直到尾，flat 是侧向刚度不跟着载荷涨
 */
function drive(rear: number, front: number, { late = 0, tyre = "", dt = 1e-3, kmh = SPEED, until = 7 } = {}) {
  const v = kmh / 3.6, press = downforce(carOf(at()), v), m = REF.mass, W = { f: WEIGHT.f + press.f, r: WEIGHT.r + press.r }, I = GT3.body.value.yawInertia, cap = (N: number) => TYRE.mu0 * N * (1 + TYRE.s * (1 - N / TYRE.N0));
  const use = (a: number) => (tyre === "straight" ? (3 * a) / TYRE.full : Math.sign(a) * (1 - (1 - Math.min(1, Math.abs(a) / TYRE.full)) ** 3)), pair = (W: number, D: number, a: number, e: number) => { const move = tyre === "flat" ? 0 : D; return cap(W / 2 + move) * use(a + e) + cap(W / 2 - move) * use(a - e); };
  let gap = DEG, spin = 0, nose = DEG, held = 0, time = 0;
  const forces = (n: number, gap: number, spin: number) => ({ f: pair(W.f, moved("f", n), gap - (lf * spin) / v, front * DEG), r: pair(W.r, moved("r", n), gap + (lr * spin) / v, rear * DEG) });
  // 中点法：先走半步，用半路上的变化率走完一整步
  const rate = (gap: number, spin: number, held: number) => { let n = held; for (let i = 0; i < 8; i++) { const F = forces(late ? held : n, gap, spin); n = (F.f + F.r) / (m * G); } const F = forces(late ? held : n, gap, spin), half = REF.track / 2; return { gap: spin - (F.f + F.r) / (m * v), spin: (F.f * (lf - half * Math.sin(front * DEG)) - F.r * (lr + half * Math.sin(rear * DEG))) / I, nose: spin, held: late ? (n - held) / late : 0 }; };
  for (let t = 0; t < until; t += dt) { if (Math.abs(gap) > LEFT * DEG) time = t; const a = rate(gap, spin, held), b = rate(gap + (a.gap * dt) / 2, spin + (a.spin * dt) / 2, held + (a.held * dt) / 2); gap += b.gap * dt; spin += b.spin * dt; nose += b.nose * dt; held += b.held * dt; if (t > 1.5 && Math.abs(gap) + Math.abs(spin) < 1e-7) break; }
  return { time, end: nose / DEG, gap: gap / DEG, spin: spin / DEG };
}
describe("束角：被推歪以后", () => {
  const PLACES = [[0.2, 0], [0, 0], [0.5, 0], [-0.5, 0], [-0.2, 0], [0.2, -0.2], [0.2, 0.2], [-0.5, 0.5], [0.5, -0.5]] as const, run = (rear: number, front: number, late = 0, step?: number) => outcome(after({ f: front * DEG, r: rear * DEG }, late, step));
  test("和另写的一遍一样：几秒对齐，最后偏多少", () => { for (const [rear, front] of PLACES) { const a = course(rear, front), b = drive(rear, front); expect([rear, front, Math.abs(a.time - b.time) < 0.002, Math.abs(a.end - b.end) < 0.0005]).toEqual([rear, front, true, true]); } });
  test("步子缩小二十倍，写出来的每一位数都不变", () => {
    for (const [rear, front] of PLACES) { const a = course(rear, front), b = run(rear, front, 0, 0.0005); expect([rear, front, a.time.toFixed(2), a.end.toFixed(2)]).toEqual([rear, front, b.time.toFixed(2), b.end.toFixed(2)]); }
    const top = (step?: number) => Math.max(...run(0, 0, 0, step).run.map((m) => -m.spin)) / DEG; expect(top().toFixed(2)).toBe(top(0.0005).toFixed(2));
  });
  test("最开始的那一刻，车头怎么加速就是正文里的那个力矩；两种搬载荷的算法只差百分之几", () => { for (const [rear, front] of PLACES) { const M = (-run(rear, front, 0, 1e-3).run[1]!.spin / 1e-3) * GT3.body.value.yawInertia; expect(Math.abs(M - righting(rear, front, true))).toBeLessThan(Math.max(12, 0.07 * Math.abs(M))); } });
  test("力矩朝外，车头也不会越歪越多：外束 0.5° 时夹角一直在变小，停在偏得更远的地方", () => {
    const { run: all, end } = course(-0.5, 0); expect(righting(-0.5, 0, true)).toBeLessThan(0); for (let i = 1; i < all.length; i++) expect(all[i]!.nose - all[i]!.path).toBeLessThan(all[i - 1]!.nose - all[i - 1]!.path); expect(end / course(0.2, 0).end).toBeGreaterThan(1.75);
  });
  test("后束角在 0.2° 多一点时偏得最少，比平行只少百分之几，到 0.5° 又退回去；外束越大偏得越多", () => {
    const end = (t: number) => course(t, 0).end; let best = 0; for (const t of ALL_FINE) if (end(t) < end(best)) best = t; expect(best).toBeGreaterThan(0.18); expect(best).toBeLessThan(0.3);
    expect(1 - end(0.2) / end(0)).toBeLessThan(0.05); expect(Math.abs(end(0.5) / end(0) - 1)).toBeLessThan(0.01); for (const t of ALL_FINE) if (t < 0) expect(end(t)).toBeGreaterThan(end(t + 0.02));
  });
  test("载荷晚 0.1 到 0.2 秒才跟上：六个设定对齐的时间只差百分之几秒", () => { for (const { set } of trials.back.presets) for (const late of [0.1, 0.2]) { const a = run(set.toe!, set.front!, late); expect(Math.abs(a.time - course(set.toe!, set.front!).time)).toBeLessThan(0.05); expect(Math.abs(a.time - drive(set.toe!, set.front!, { late }).time)).toBeLessThan(0.004); } });
  test("换掉轮胎的假设：外束每次都比平行差；刚度不跟着载荷涨时，内束也比平行差", () => {
    for (const tyre of ["", "straight", "flat"]) expect(drive(-0.5, 0, { tyre }).end).toBeGreaterThan(1.2 * drive(0, 0, { tyre }).end);
    for (const t of [0.2, 0.5]) expect(drive(t, 0, { tyre: "flat" }).end).toBeGreaterThan(drive(0, 0, { tyre: "flat" }).end);
  });
  test("外束 0.5°：越快，对齐要的时间越长；三个车速和另写的一遍一样", () => {
    const time = (kmh: number) => outcome(after({ f: 0, r: -0.5 * DEG }, 0, 0.01, kmh)).time; for (let v = 80; v < 270; v += 10) expect([v, time(v + 10) > time(v)]).toEqual([v, true]);
    for (const kmh of [120, 200, 260]) expect(Math.abs(time(kmh) - drive(-0.5, 0, { kmh }).time)).toBeLessThan(0.003);
  });
  test("再快下去就不再对齐：夹角停在一个小角度，车一直拐。平行和内束 0.2° 的车同样快时还能对齐", () => {
    const far = drive(-0.5, 0, { kmh: 330, dt: 4e-3, until: 24 }), later = drive(-0.5, 0, { kmh: 330, dt: 4e-3, until: 30 }); expect(far.gap).toBeGreaterThan(0.2); expect(far.gap).toBeLessThan(1); expect(Math.abs(later.gap / far.gap - 1)).toBeLessThan(0.02);
    expect(far.spin).toBeGreaterThan(1); expect(later.end - far.end).toBeGreaterThan(6); for (const t of [0, 0.2]) expect(Math.abs(drive(t, 0, { kmh: 330, dt: 4e-3 }).gap)).toBeLessThan(0.001);
  });
  test("不再对齐的车速要看倾斜怎么算：实验室的整辆车，轮胎理不理会倾斜，答案差好几 km/h，所以正文不给数", async () => {
    // 弯再急一点，本来要多打方向；到了这个车速，反而不用多打：L·g/v² 加上两根轴侧偏角的差，不再随 n 变大。在几乎直着开的地方问
    const lost = (upright: boolean) => {
      const car = carOf(at({ "toe.f": 0, "toe.r": -0.5 })), { gripX, gripY } = car.tyre, tyres = tyresOf(upright ? { ...car, tyre: { ...car.tyre, gripX: (N) => gripX(N, 0), gripY: (N) => gripY(N, 0) } } : car);
      const more = (kmh: number) => { const v2 = (kmh / 3.6) ** 2, slip = (n: number) => { const s = tyres({ curvature: (n * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip; return s.f - s.r; }; return (WHEELBASE * G) / v2 + (slip(0.03) - slip(0.01)) / 0.02; };
      let lo = 100, hi = 340; for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (more(mid) > 0) lo = mid; else hi = mid; } return lo;
    };
    const a = lost(false), b = lost(true); expect(b - a).toBeGreaterThan(5); for (const v of [a, b]) { expect(v).toBeGreaterThan(260); expect(v).toBeLessThan(300); }
    const page = await render("toe", reader({ toe: {} })); expect(page).toContain("所以这里不给数"); expect(page).not.toContain("一直歪下去");
  });
  test("图：两条线从 1° 和 0° 出发，在画完以前就合到一起，停在读数写的那个角度；后轮外束明显停得更远", async () => {
    const drawn = async (hands: object) => { const page = await render("toe", reader({ toe: hands })), part = page.slice(page.indexOf('id="toe/fig-back"')), ends = (c: string) => [...part.matchAll(new RegExp(`class="line ${c} (?:nose|way)" d="M[\\d.]+ ([\\d.]+)[^"]* ([\\d.]+)"`, "g"))].map((x) => [+x[1]!, +x[2]!]); return { a: ends("a"), b: ends("b") }; };
    const { a, b } = await drawn({ toe: -0.5, front: 0 }), one = a[1]![0]! - a[0]![0]!; for (const [nose, way] of [a, b] as [number[], number[]][]) { expect(way![0]! - nose![0]!).toBeCloseTo(one, 1); expect(Math.abs(way![1]! - nose![1]!)).toBeLessThan(0.04 * one); }
    expect((b[0]![0]! - b[0]![1]!) / one + 1).toBeCloseTo(course(-0.5, 0).run.find((m) => m.t > SHOWN_S - 1e-6)!.nose / DEG, 2); expect(a[0]![1]! - b[0]![1]!).toBeGreaterThan(0.6 * one);
  });
});

describe("束角：图", () => {
  const PINNED = { Ruler: [<Ruler />, 2], Fight: [<Fight />, 4], Curve: [<Curve />, 3], Knock: [<Knock />, 3], Steer: [<Steer />, 3], Stop: [<Stop />, 2] } as const;
  test("换屏时两屏的字不会同时出现，滚到哪里都画得出来", () => { for (const [name, [el, n]] of Object.entries(PINNED)) { expect([name, mixed(el, n)]).toEqual([name, []]); for (let t = -1; t <= n - 1; t += 0.25) expect([name, t, /NaN|undefined|Infinity/.test(drawAt(el, t))]).toEqual([name, t, false]); } });
  test("fight：直着开抵消；一样重时几乎抵消；弯里外侧多出的比内侧少出的多", () => {
    const [, straight, equal, bend] = STATES as [typeof STATES[0], typeof STATES[0], typeof STATES[0], typeof STATES[0]];
    expect(straight!.now.out).toBeCloseTo(-straight!.now.in, 9); expect(straight!.more.all).toBeCloseTo(0, 9); expect(Math.abs(equal!.more.all)).toBeLessThan(0.07 * equal!.more.out); expect(equal!.more.all).toBeLessThan(0);
    expect(bend!.more.out).toBeGreaterThan(-bend!.more.in * 1.5); expect(Math.round(bend!.more.all)).toBe(107);
  });
  test("fight：画里外侧（右）轮的前端更朝左，内侧轮更朝右；角度正好是 α ± ε 放大以后", () => {
    const turns = [...drawAt(<Fight />, 3).matchAll(/rotate\((-?[\d.]+)\)"><rect class="tyre/g)].map((x) => -x[1]!), al = (STATES[3]!.al / DEG) * 12; expect(turns[0]).toBeCloseTo(al + 8, 1); expect(turns[1]).toBeCloseTo(al - 8, 1);
  });
  test("rod：三屏是平行、内束、外束，内束时拉杆短", () => { ACTS.forEach((a, i) => expect(shownAt(i)).toBe(a.toe * TIMES)); expect(shorten(0.5 * DEG)).toBeGreaterThan(0); });
});
