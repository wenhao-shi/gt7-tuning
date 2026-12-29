import type { ReactNode } from "react";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { causes, G, tyresOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { radian } from "../../kit/format.ts";
import { balance, limits, type Terms } from "../../model/car.ts";
import { at, CAUSES, carOf, carWith, engine, type At } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { RADIUS, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import { useLearn } from "../../state.ts";
import { checkChapter, drawAt, integral, mixed, render } from "../../testing.tsx";
import arb, { EVERY } from "../arb/index.ts";
import camber from "../camber/index.ts";
import links from "../links/index.ts";
import spring from "../spring/index.ts";
import { both, pull } from "./bristle.ts";
import { frontEdge, wheels } from "./drive.ts";
import { atExit, atSteady, eased, exitMoment, exits, medium, rearNow, why } from "./exit.ts";
import { pushTerm, sideLeft, slipFor, term, termFor } from "./model.ts";
import { reach } from "./reach.ts";
import { apart, atTop, BENDS, byAngle, cross, EASED, full, gains, pushed, small, softer, stages, top } from "./numbers.ts";
import { INNER_MOST, TENTH } from "./inner.ts";
import { PUSH_MAX, start } from "./start.ts";
import { coastEnds, coasting, ends, lift, moment, need, PER_G, spare, stairs, tilts, tug } from "./tilt.ts";
import { cruise as steadyAt, next, onCircle, pressed, slanted, trials } from "./trials.ts";
import { facing } from "./tilted.tsx";
import { Bristles, Knobs, Nose, Pitch, Product, Rear, Round, Scrub, Slant, SlantReads, Soft, Throttle, ThrottleReads, Tip, Tug } from "./figures.tsx";

checkChapter("tyre", {
  said: {
    coast: "0.14 g", inner: "1860 N", innerMost: "2975 N", half: "87%", tenth: "1297 N", tenthShare: "44%", apart: "1%", apart80: "6%", area: "1.15 m²", p10: "1025 N", p13: "2053 N", times: "2.0",
    nTenth: "1.347", best: "6.9°", nr0: "1.432", nr1: "1.359", nf: "1.349", P: "2998 N", frontPart: "43%", each: "1499 N", lostIn: "406 N", lostOut: "149 N", lost: "555 N", uneven: "392 N", B1: "+0.8%", real1: "+0.8%",
    be: "2.8°", de: "5.6°", alf: "7.0°", alr: "4.1°", back: "1.3°", round: "2.7°", be20: "0.3°", de20: "10.4°", be130: "3.8°", de130: "3.8°", more: "7581 N", tug: "742 N", Fe: "240 N", FeShare: "2.7%",
    ahead: "0.06 g", perG: "2310 N", lift: "144 N", liftShare: "2.1%", beLate: "6.1°", liftLate: "356 N", nf2: "1.293", nr2: "1.444", B2: "+11.7%", mid20: "+14.5%", mid130: "+4.0%",
    P5: "2166 N", by5: "−2.7", by9: "−6.2", slant5: "+7.1", slant9: "+11.9", fwd: "+24.0%", softB: "−0.1",
    cross: "0.4 g", gain: "0.21 g", naive: "0.06 g", gain2: "0.22 g", gain3: "0.06 g", coastB: "+8.0%", easedTo: "96%", easedOff: "95%", exitAx: "0.17 g", exitShare: "46%", exitTimes: "2.1", exitLoss: "2.3", exitSaved: "68%", exitOuter: "89%", mid: "−10.4%",
    stockIn: "+13.0%", stockMid: "+10.6%", bestIn: "+17.4%", bestMid: "+16.7%", bestOut: "−6.3%", lockIn: "+12.9%", lockMid: "+10.3%", lockOut: "−6.2%", wingIn: "+18.1%", wingMid: "+16.1%", wingOut: "−5.9%", yaw: "−8.9", slantOut: "+8.7",
  },
  given: ["GT7", "GT3", "1 m", "1.0 g", "1.3 g", "8°", "5°", "9°", "90°", "5%", "95%", "不推车时是 0", "从 0 到 1", "停着是 0", "时是 0", "每 1 g", "0 是没有影响"],
  done: { tyre: { push: 1297, alpha: 8, n: 1.345, ax: 0.2, nx: 1.23 } },
});

const before = (where: At) => limits(grow([arb.model], where)), real = tyresOf(carWith(at(), ["push", "slant"]));
/** 引擎里的同一刻：横向 n 个 g，沿着路线再加速 a 个 g。弯多急不变，车头转得就要跟着车速一起变快，这一点小模型里没有，所以让它不变 */
const lab = (n: number, a = 0) => { const v2 = n * G * RADIUS; return real({ curvature: 1 / RADIUS, curvatureRate: (-a * G) / RADIUS / v2, v2, ax: a * G }); };
describe("轮胎：刷毛和圆", () => {
  test("把往两个方向歪的刷毛一根根加起来，就是写出来的式子；不管朝哪边，最大都一样", () => {
    const full = Math.tan(TYRE.full);
    for (const size of [0.02, 0.07, 0.12, 0.2]) for (const way of [0, 0.4, 1, 1.5]) {
      const sx = size * Math.sin(way), sy = size * Math.cos(way), t = size / full, p = pull(sx, sy);
      const one = (part: number) => integral((u) => { const want = 6 * t * u, most = 6 * u * (1 - u); return Math.min(want, most) * (part / size); }, 0, 1);
      expect(p.x).toBeCloseTo(one(sx), 5); expect(p.y).toBeCloseTo(one(sy), 5); if (size >= full) expect(Math.hypot(p.x, p.y)).toBeCloseTo(1, 10);
    }
  });
  test("不推车时回到第一页的曲线，只差 tan α 和 α 那一点", () => { for (let d = 0; d <= 10; d += 0.5) expect(Math.abs(both(radian(d), 0).y - slipUse(TYRE, radian(d)))).toBeLessThan(0.005); });
  test("推一半还剩 87%；推得不多时推力加倍亏四倍，越靠近圆边越不止", () => {
    expect(sideLeft(1, 0.5)).toBeCloseTo(Math.sqrt(0.75), 12); const lost = (x: number) => 1 - sideLeft(1, x);
    expect(lost(0.1) / lost(0.05)).toBeCloseTo(4, 1); let last = 4; for (const x of [0.1, 0.2, 0.3, 0.4, 0.45, 0.5]) { const times = lost(2 * x) / lost(x); expect(times).toBeGreaterThan(last); last = times; } expect(last).toBeGreaterThan(7); for (const x of [0.1, 0.3, 0.5]) expect(Math.abs(x ** 2 / 2 / lost(x) - 1)).toBeLessThan(0.08);
  });
  test("实验室在圆里面的捷径：碰到圆边一样，里面差得不多，八成推力时差得多", () => {
    for (const fx of [0, 0.3, 0.6]) expect(both(radian(12), fx).y).toBeCloseTo(sideLeft(1, fx), 6);
    expect(apart(full().each / full().most.ri)).toBeLessThan(0.02); expect(apart(0.8)).toBeGreaterThan(0.05);
  });
});

describe("轮胎：匀速要推多少", () => {
  test("第一步的极限和引擎只开推车时一样；前轴的极限和推不推车没有关系", () => {
    for (const [, radius] of BENDS) { const now = ends({ slant: false, radius }), e = engine(at({}, REF, radius), ["push"]); expect(Math.abs(balance(now) - e.balance)).toBeLessThan(0.001); expect(Math.abs(Math.min(now.f, now.r) / e.limit - 1)).toBeLessThan(0.001); }
    expect(frontEdge()).toBeCloseTo(pushed().f, 3); expect(pushed().f).toBeCloseTo(before(at()).f, 3);
  });
  test("推力就是三份相加：和小模型解出来的此刻一样", () => { for (const n of [0.4, 0.8, 1, 1.2, 1.3, 1.34]) { const now = moment(n, "now", { slant: false }), w = wheels(n); expect(Math.abs(now.push / w.P - 1)).toBeLessThan(0.005); expect(Math.abs(now.f.slip / w.alf - 1)).toBeLessThan(0.005); expect(Math.abs(now.r.slip / w.alr - 1)).toBeLessThan(0.005); } });
  test("越接近极限涨得越陡", () => { let last = 0; for (let n = 0.4; n < 1.34; n += 0.05) { const slope = wheels(n + 0.01).P - wheels(n).P; expect(slope).toBeGreaterThan(last); last = slope; } });
  test("两步都换进小模型以后，和引擎差不到 0.1 个点；只换第一步也一样：全部防倾杆、三个弯、下压力、车高、几种车", () => {
    const first = pushTerm(), near = (where: At) => { for (const [t, on] of [[term, ["push", "slant"]], [first, ["push"]]] as const) expect(Math.abs(balance(limits(grow([arb.model, t], where))) - engine(where, on).balance)).toBeLessThanOrEqual(t === first ? 0.0011 : t.within); };
    for (const radius of [20, 55, 130]) {
      for (const b of EVERY) near(at({ "arb.f": b.f, "arb.r": b.r }, REF, radius));
      for (const f of [60, 140]) for (const r of [60, 140]) near(at({ "aero.f": f, "aero.r": r }, REF, radius));
      for (const f of [40, 90]) for (const r of [60, 120]) near(at({ "ride.f": f, "ride.r": r }, REF, radius));
      for (const mass of [1200, 1640]) for (const cgHeight of [0.38, 0.5]) for (const frontWeight of [0.44, 0.54]) near(at({}, { ...REF, mass, cgHeight, frontWeight }, radius));
    }
  });
  test("轮子倒着时按椭圆扣：外倾的全部范围、三个弯都和引擎对得上，按圆就对不上；没有说往前能推多少，就是原来的圆", () => {
    const parts = [arb.model!, spring.model!, links.model!, camber.model!], circle = { ...term, replace: (m: Terms, where: At) => term.replace({ ...m, along: undefined }, where) };
    let round = 0;
    for (const radius of [20, 55, 130]) for (const f of [0, 3, 6]) for (const r of [0, 2.5, 6]) {
      const where = at({ "camber.f": f, "camber.r": r }, REF, radius), real = engine(where, ["squash", "lean", "links", "camber", "push", "slant"]).balance, off = (t: typeof term) => Math.abs(balance(limits(grow([...parts, t], where))) - real);
      expect(off(term)).toBeLessThan(0.001); round = Math.max(round, off(circle));
    }
    expect(round).toBeGreaterThan(0.005);
    const where = at(), plain = grow([arb.model!], where), same = term.replace(plain, where), told = term.replace({ ...plain, along: plain.grip }, where);
    for (const N of [0, 500, 3000, 6000]) expect(told.grip!("r", "out", N, 1.2)).toBe(same.grip!("r", "out", N, 1.2));
  });
  test("不管哪个次序，推车总往转向过度走，斜着总往转向不足走；中速弯里斜着都是最大的一项", () => {
    const n = CAUSES.length, all = 1 << n, B = Array.from({ length: all }, (_, set) => engine(at(), CAUSES.filter((_, i) => (set >> i) & 1)).balance), push = CAUSES.indexOf("push"), me = CAUSES.indexOf("slant");
    for (let set = 0; set < all; set++) { if (!((set >> push) & 1)) expect(B[set | (1 << push)]!).toBeLessThan(B[set]!); if (!((set >> me) & 1)) expect(B[set | (1 << me)]!).toBeGreaterThan(B[set]!); }
    // 所有次序里，走到 set 之前、离开 set 之后，别的事最大一步有多大
    const step = (set: number, i: number) => Math.abs(B[set | (1 << i)]! - B[set]!), had = Array<number>(all).fill(0), left = Array<number>(all).fill(0);
    for (let set = 0; set < all; set++) for (let i = 0; i < n; i++) if (i !== me && !((set >> i) & 1)) had[set | (1 << i)] = Math.max(had[set | (1 << i)]!, had[set]!, step(set, i));
    for (let set = all - 1; set >= 0; set--) for (let i = 0; i < n; i++) if (i !== me && !((set >> i) & 1)) left[set] = Math.max(left[set]!, left[set | (1 << i)]!, step(set, i));
    for (let set = 0; set < all; set++) if (!((set >> me) & 1)) expect(step(set, me)).toBeGreaterThan(Math.max(had[set]!, left[set | (1 << me)]!));
  });
});

describe("轮胎：车头和车轮斜着", () => {
  const over = [20, 30, 55, 90, 130], angles = [5, 6.5, 8, 9].map(radian);
  test("写出来的四条式子，和一起解出来的一样：车头、前轮、拽车头的那一份、往前的那一份", () => {
    const lr = WHEELBASE * REF.frontWeight;
    for (const [, radius] of BENDS) {
      const { n, nose, steer, f, r, ...rest } = atTop(radius), now = { n, nose, steer, f, r, ...rest };
      expect(Math.abs(r.slip - lr / radius - nose)).toBeLessThan(radian(0.15)); expect(Math.abs(WHEELBASE / radius + f.slip - r.slip - steer)).toBeLessThan(radian(0.15));
      // 前轴要多出的：把“往后拽”的力臂收成零再解一遍，前轴少要的就是它；后轴反过来
      const { more } = tug(now), without = moment(n, "f", { radius, spare: "tug" }), lost = f.need - without.f.need; expect(more).toBeGreaterThan(0); expect(lost / more).toBeGreaterThan(0.9); expect(lost / more).toBeLessThan(1.1); expect(r.need).toBeLessThan(without.r.need);
      // 从前轴搬到后轴的：四个轮子压着的加起来，就少了这么多
      const { moved, g } = lift(n, now), { N } = now, still = moment(n, "f", { radius, spare: "both" }).N; expect(g).toBeCloseTo(n * Math.sin(nose), 9); expect(moved).toBeCloseTo(g * PER_G, 9); expect(Math.abs(still.fi + still.fo - N.fi - N.fo - moved)).toBeLessThan(6); expect(N.ri + N.ro - still.ri - still.ro).toBeGreaterThan(moved - 6);
    }
  });
  test("心里算的那一遍：正弦约十分之一，轴距约是半个轮距的三倍，前轴多出三分之一左右", () => {
    const now = atTop(), { back, more } = tug(now); expect(Math.sin(now.steer)).toBeGreaterThan(0.09); expect(Math.sin(now.steer)).toBeLessThan(0.11); const arm = WHEELBASE / (REF.track / 2); expect(arm).toBeGreaterThan(2.7); expect(arm).toBeLessThan(3.3); expect(back / more).toBeCloseTo(arm, 9);
  });
  test("极限少掉的和前轴多出的那几成差不多；弯越急前轮斜得越多，弯越缓车头斜得越多；再快一点两样都更多", () => {
    const now = atTop(), without = ends({ spare: "tug" }).f; expect(Math.abs((1 - now.n / without) / (tug(now).more / (REF.mass * G * REF.frontWeight * now.n)) - 1)).toBeLessThan(0.3);
    let last = { nose: -1, steer: 9 }; for (const radius of over) { const { nose, steer } = atTop(radius); expect(nose).toBeGreaterThan(last.nose); expect(steer).toBeLessThan(last.steer); expect(nose).toBeGreaterThan(0); expect(steer).toBeGreaterThan(0); last = { nose, steer }; }
    const late = moment(ends().r, "r"); expect(late.nose).toBeGreaterThan(2 * now.nose);
  });
  test("第一步总往转向过度，第二步总往转向不足而且更大，加起来总是推头：弯从 20 m 到 130 m，轮胎从 5° 到 9°", () => {
    for (const radius of over) { let push = 0, slant = 0; for (const f of angles) { const s = stairs({ radius, full: f }), a = s.push - s.from, b = s.all - s.push; expect(a).toBeLessThan(push); expect(b).toBeGreaterThan(slant); expect(b).toBeGreaterThan(-a); expect(s.all).toBeGreaterThan(0.07); push = a; slant = b; } }
  });
  test("整车上，匀速过慢弯和中速弯也是第二样更大；快弯里第一样追上来，甚至更大，因为后轮要推得多", () => {
    const [slow, medium, fast] = CORNERS.map((c) => causes(carOf(at()), c, "mid")), more = (x: typeof slow) => x!.slant + x!.slipDrag;
    for (const x of [slow, medium, fast]) { expect(x!.slipDrag).toBeLessThan(0); expect(x!.slant).toBeGreaterThan(0); }
    expect(more(slow)).toBeGreaterThan(0.03); expect(more(medium)).toBeGreaterThan(0.03); expect(more(fast)).toBeLessThan(0); expect(more(fast)).toBeGreaterThan(-0.06);
    expect(fast!.slipDrag).toBeLessThan(1.5 * medium!.slipDrag); expect(medium!.slipDrag).toBeLessThan(1.5 * slow!.slipDrag); expect(Math.abs(fast!.slant / medium!.slant - 1)).toBeLessThan(0.25);
  });
  test("两件事都让前轮先不够用；急弯主要靠拽车头，缓弯主要靠载荷往后搬；两件都放下，剩下的不到两个点", () => {
    let tugs = Infinity, lifts = 0; for (const radius of over) { const s = stairs({ radius }), a = s.tugged - s.push, b = s.all - s.tugged; expect(a).toBeGreaterThan(0.005); expect(b).toBeGreaterThan(0.005); expect(a).toBeLessThan(tugs); expect(b).toBeGreaterThan(lifts); tugs = a; lifts = b; expect(Math.abs(tilts({ radius, spare: "both" }) - s.push)).toBeLessThan(0.02); }
    const [slow, , fast] = BENDS.map(([, radius]) => stairs({ radius })); expect(slow!.tugged - slow!.push).toBeGreaterThan(2 * (slow!.all - slow!.tugged)); expect(fast!.all - fast!.tugged).toBeGreaterThan(2 * (fast!.tugged - fast!.push));
  });
  test("前轴的极限掉下去，后轴的升上来；实验室三个弯的弯中都推头，快弯离中性最近", () => {
    const was = pushed(), now = ends(); expect(now.f).toBeLessThan(was.f - 0.03); expect(now.r).toBeGreaterThan(was.r + 0.03);
    const mids = solve(DEFAULT_SETUP).table.map((r) => r.cells.mid.balance); expect(Math.min(...mids)).toBe(mids[2]!); for (const x of mids) expect(x).toBeGreaterThan(0.02);
  });
});

describe("轮胎：放回整车", () => {
  test("后轴亏在哪里：内侧亏得多，前轮的账占四成，比左右压得不均还多", () => {
    const f = full(); expect(f.inner).toBeGreaterThan(2 * f.outer); expect(f.front / f.P).toBeGreaterThan(0.35);
    expect(f.inner + f.outer).toBeGreaterThan(2 * grip(TYRE, REF.mass * G * (1 - REF.frontWeight) / 2) - f.most.ri - f.most.ro); expect(slipFor(1)).toBe(TYRE.full);
  });
  test("加速和拐弯的两条线：和引擎差不到千分之八；先是前轴定，大约 0.4 g 起换成后轴，后轴掉得快", () => {
    const find = (a: number, axle: "f" | "r") => { let lo = 0.8, hi = 1.6; for (let i = 0; i < 13; i++) { const n = (lo + hi) / 2; if (lab(n, a).slide(axle) < 1) lo = n; else hi = n; } return lo; };
    for (const a of [0, 0.17, 0.3, 0.45]) { const now = ends({ ahead: a }); expect(Math.abs(now.f / find(a, "f") - 1)).toBeLessThan(0.008); expect(Math.abs(now.r / find(a, "r") - 1)).toBeLessThan(0.008); }
    const line = [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((ahead) => ends({ ahead })), falls = (axle: "f" | "r") => line.slice(1).map((x, i) => line[i]![axle] - x[axle]);
    expect(line.map(({ f, r }) => f < r)).toEqual([true, true, true, true, cross() > 0.4, false]); expect(cross()).toBeGreaterThan(0.35); expect(cross()).toBeLessThan(0.45);
    const f = falls("f"), r = falls("r"); for (const x of f) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(1.6 * Math.min(...f)); } for (let i = 1; i < r.length; i++) expect(r[i]!).toBeGreaterThan(r[i - 1]!); expect(r.at(-1)!).toBeGreaterThan(2 * f.at(-1)!);
  });
  test("每次让出 5%：头两次各换来三倍还多，第三次轮到后轴定，几乎换不来", () => {
    const step = 0.05 * top(), [a, b, c] = [gains(0.95), gains(0.9) - gains(0.95), gains(0.85) - gains(0.9)]; expect(a!).toBeGreaterThan(3 * step); expect(b!).toBeGreaterThan(3 * step); expect(c!).toBeLessThan(step); expect(c!).toBeGreaterThan(0);
    expect(spare(EASED(), "front")).toBeLessThan(spare(EASED())); expect(spare(0.85 * top())).toBeLessThan(spare(0.85 * top(), "front"));
  });
  test("四个轮子分着推：圆一样大时，不管推多少，两根轴加起来最多亏一半，推得越狠省得越多", () => {
    const lost = (x: number) => 1 - sideLeft(1, x); let last = 0.5; for (const x of [0.2, 0.4, 0.6, 0.8, 0.95]) { const part = (2 * lost(x / 2)) / lost(x); expect(part).toBeLessThan(last); last = part; } expect(last).toBeLessThan(0.35);
  });
  test("出弯和匀速用同一套计算比：加速度真的没变；少掉的侧向力比推力涨得快，不到平方；拿掉加速省得最多", () => {
    const e = atExit(), s = atSteady(), { ax, at: moment } = exitMoment(), m = moment(e.v2), times = e.total / s.total, lost = e.lost / s.lost;
    expect(e.speedUp / REF.mass).toBeCloseTo(ax, 9); expect(m.ax).toBe(ax); expect(tyresOf(carOf(at()))(m).slide("r")).toBeCloseTo(0.999, 6);
    // 按轮子一个个加：和引擎说后轴还剩多少对得上
    const t = tyresOf(carOf(at()))(m); expect(t.gripY[2] + t.gripY[3] - e.lost).toBeCloseTo(t.now.room.r, -1);
    expect(lost).toBeGreaterThan(times + 0.1); expect(lost).toBeLessThan(times + 0.4); expect(lost).toBeLessThan(0.6 * times ** 2); const steady = tyresOf(carOf(at()))({ curvature: 1 / RADIUS, curvatureRate: 0, v2: s.v2, ax: 0 }); expect(steady.slide("r")).toBeLessThan(0.95);
    expect(e.push.out - s.push.out).toBeGreaterThan(2 * (e.push.in - s.push.in)); expect(e.most.in).toBeGreaterThan(1.1 * s.most.in);
    const calm = carOf(at()), still = { ...calm, aero: { ...calm.aero, areas: (f: number, r: number) => ({ ...calm.aero.areas(f, r), drag: 0 }) } };
    expect(rearNow({ ...m, ax: 0 }).lost).toBeLessThan(rearNow(m, still).lost / 2); expect(e.speedUp).toBeGreaterThan(e.scrub); expect(e.scrub).toBeGreaterThan(e.air);
  });
  test("出弯：三份推力加起来就是全部；拖拽是最大的原因，只有斜着和下压力在往回拉；弹簧和防倾杆调到头也救不回来", () => {
    const e = atExit(), w = why(); expect(e.speedUp + e.scrub + e.air).toBeCloseTo(e.total, 0);
    for (const id of ["slant", "pedal", "airDrag", "yaw", "diff", "downforce"] as const) expect(Math.abs(w.slipDrag)).toBeGreaterThan(Math.abs(w[id]));
    for (const id of ["slipDrag", "pedal", "airDrag", "yaw", "diff"] as const) expect(w[id]).toBeLessThan(-0.03); expect(w.slant).toBeGreaterThan(0.05); expect(w.slant + w.slipDrag + w.pedal + w.airDrag).toBeLessThan(0);
    const best = exits({ "spring.f": 380, "spring.r": 160, "arb.f": 6, "arb.r": 1 }); for (const x of best) expect(x).toBeLessThan(0); expect(best[1]).toBeLessThan(-0.05);
    for (const s of [{ "arb.f": 1 }, { "arb.r": 7 }, { "spring.f": 160 }, { "spring.r": 280 }]) exits({ ...DEFAULT_SETUP, ...s }).forEach((x, i) => expect(x).toBeLessThan(best[i]!));
  });
  test("中速弯：弹簧和防倾杆让出弯好多少，入弯就至少推头多少；加速灵敏度只动出弯；后下压力三段都动", () => {
    const was = medium(), by = (s: Parameters<typeof medium>[0]) => { const x = medium(s); return { entry: x.entry - was.entry, mid: x.mid - was.mid, exit: x.exit - was.exit }; };
    const hard = by({ "spring.f": 380, "spring.r": 160, "arb.f": 6, "arb.r": 1 }), lock = by({ "diff.accel": 5 }), wing = by({ "aero.r": 140 });
    expect(hard.entry).toBeGreaterThan(hard.exit); expect(lock.exit).toBeGreaterThan(hard.exit); for (const x of [lock.entry, lock.mid]) expect(Math.abs(x)).toBeLessThan(lock.exit / 10); expect(solve({ ...DEFAULT_SETUP, "diff.accel": 5 }).table[0]!.cells.mid.balance).toBeLessThan(solve(DEFAULT_SETUP).table[0]!.cells.mid.balance - 0.02); expect(wing.entry).toBeGreaterThan(0.03);
  });
  test("差速器松一点、后轮压重一点，三个弯的出弯都往回走", () => { const was = exits(); for (const s of [{ "diff.accel": 5 }, { "aero.r": 140 }]) exits(s).forEach((x, i) => expect(x).toBeGreaterThan(was[i]! + 0.015)); });
  test("换成前轮推，平衡往转向不足走；抓地变大，平衡只动一点", () => {
    expect(balance(small(termFor(TYRE.full, "f")))).toBeGreaterThan(balance(before(at())) + 0.05);
    for (const mu0 of [1.4, 1.6]) { const where = at({}, { ...REF, tyre: { ...TYRE, mu0 } }); expect(Math.abs(balance(small(term, where)) - balance(small()))).toBeLessThan(mu0 > 1.5 ? 0.002 : 0.013); }
  });
  test("弯中松油门：前轴撑得更多，后轴少一点，推头变轻但还是推头", () => { const a = coasting(top()), was = ends(), now = coastEnds(); expect(a).toBeLessThan(-0.05); expect(Math.abs(moment(top(), "now", { ahead: a }).push)).toBeLessThan(20); expect(now.f).toBeGreaterThan(was.f); expect(now.r).toBeLessThan(was.r); expect(balance(now)).toBeLessThan(balance(was) - 0.02); expect(balance(now)).toBeGreaterThan(0.02); });
  test("出弯把油门收到维持车速，三个弯的后轴都有余量；再整脚松开，中速弯只多一点，慢弯反而更差", () => { const hold = eased(0), off = eased(-1); for (const x of Object.values(hold)) expect(x).toBeLessThan(0.98); for (const x of Object.values(off)) expect(x).toBeLessThan(0.98); expect(hold.medium - off.medium).toBeGreaterThan(0); expect(hold.medium - off.medium).toBeLessThan(0.01); expect(off.slow).toBeGreaterThan(hold.slow); });
  test("斜着、推着，后下压力加到最大：弯中更推头，过弯也更慢", () => { const was = solve(DEFAULT_SETUP).table[1]!.cells.mid, now = solve({ ...DEFAULT_SETUP, "aero.r": 140 }).table[1]!.cells.mid; expect(now.balance).toBeGreaterThan(was.balance); expect(engine(at({ "aero.r": 140 })).limit).toBeLessThan(engine(at()).limit); });
});

/** 滑块能到的每一格，那句话说了什么，就拿模型核对什么 */
describe("轮胎：跟着滑块走的那句话", () => {
  const range = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => +(from + i * by).toFixed(4)), two = (s: string) => expect(s.split("。").length).toBeLessThanOrEqual(3), whole = (x: number) => `${(x * 100).toFixed(0)}%`;
  test("起点是正文说的那几个数", () => { expect(start.nx).toBeCloseTo(EASED(), 2); expect([start.radius, radian(start.soft)]).toEqual([RADIUS, TYRE.full]); expect(PUSH_MAX).toBe(2975); expect(INNER_MOST - PUSH_MAX).toBeLessThan(1); expect(radian(start.alpha)).toBeCloseTo(TYRE.full, 9); expect(TENTH).toBeCloseTo(1297, 0); });
  test("circle：到没到圆边、推了几成、侧面还剩几成、车尾怎样，每一格都对", () => {
    let last = 0;
    for (const alpha of range(0, 9, 0.3)) for (const push of [...range(0, PUSH_MAX, 25)]) {
      const s = trials.circle.tell({ ...start, alpha, push }), x = Math.min(1, push / INNER_MOST), f = both(radian(alpha), x), left = Math.sqrt(1 - x * x), at = onCircle({ alpha, push }); two(s);
      expect(f.x ** 2 + f.y ** 2).toBeLessThan(1 + 1e-9);
      expect(s.includes("没到圆边")).toBe(f.use <= 0.995);
      if (f.use <= 0.995) { expect(s).toContain(`用掉 ${whole(f.use)}`); expect(f.y).toBeLessThan(at.left + 1e-9); expect(s.includes("余量不多")).toBe(f.use > 0.9); continue; }
      // 碰到圆边，现在出的就是最多能出的
      expect(f.x ** 2 + f.y ** 2).toBeGreaterThan(0.989);
      if (push) expect(s).toContain(`还剩 ${whole(left)}`);
      if (s.includes("白送")) expect(1 - left).toBeLessThan(0.03);
      if (s.includes("越来越快")) { const more = (d: number) => Math.sqrt(1 - (x + d) ** 2); expect(left - more(0.05)).toBeGreaterThan(more(-0.05) - left); }
      if (s.includes("一大截")) expect(left).toBeLessThan(0.65 + 1e-9);
      last = Math.max(last, x);
    }
    expect(last).toBe(1);
    // 设定的名字
    const at = (name: string) => onCircle({ ...start, ...trials.circle.presets.find((p) => p.name === name)!.set }); expect(at("推一点").left).toBeGreaterThan(0.97); expect(at("侧面少一成").left).toBeCloseTo(0.9, 3); expect(at("全拿去推").left).toBeLessThan(0.001); expect(at("斜得少").edge).toBe(false);
  });
  test("steady：几倍、后轴少几成、还剩多少余量，每一格都对；三份加起来就是要推的", () => {
    const was = wheels(start.n).P;
    for (const n of range(0.4, 1.345, 0.005)) {
      const s = trials.steady.tell({ ...start, n }), w = wheels(n), c = steadyAt(n), room = Math.sqrt(w.most.ri ** 2 - (w.P / 2) ** 2) + Math.sqrt(w.most.ro ** 2 - (w.P / 2) ** 2), lost = 1 - room / (w.most.ri + w.most.ro); two(s);
      expect(w.air + w.front + w.rear).toBeCloseTo(w.P, 6); expect(c.lost).toBeCloseTo(lost, 9); expect(Math.max(w.useF, w.useR)).toBeLessThan(1);
      if (Math.abs(n - start.n) > 1e-9) { expect(s).toContain(` ${+(w.P / was).toFixed(1)} 倍`); expect([s.includes("横向多"), s.includes("横向少")]).toEqual([n > start.n, n < start.n]); }
      expect(s.includes("快用满")).toBe(Math.max(w.useF, w.useR) > 0.98); if (s.includes("快用满")) expect(Math.min(w.useF, w.useR)).toBeGreaterThan(0.95);
      if (s.includes("还有余量")) expect(w.useR).toBeLessThanOrEqual(0.9); if (s.includes("不到 1%")) expect(lost).toBeLessThan(0.01); else if (s.includes("侧面因此")) expect(s).toContain(whole(lost));
    }
  });
  test("能出的：两根轴各用掉几成，和引擎里的同一刻一样；用不满的时候，车真的站得住", () => {
    for (const nx of [0.8, 1, 1.15, 1.25, 1.35]) for (const ax of [0, 0.2, 0.35, 0.5]) {
      const now = need(nx, ax), by = lab(nx, ax), { f, r } = moment(nx, "now", { ahead: ax }); expect(now.front).toBeGreaterThan(0);
      for (const [mine, axle, half] of [[now.front, "f", f], [now.rear, "r", r]] as const) { if (mine < 1.1) expect([nx, ax, axle, Math.abs(mine - by.slide(axle)) < 0.015]).toEqual([nx, ax, axle, true]); if (Math.max(now.front, now.rear) < 0.999) expect(Math.abs(half.have / half.need - 1)).toBeLessThan(0.002); }
    }
    expect(need(1.35, 0.5).rear).toBeGreaterThan(1.2);
  });
  test("slant：弯更急还是更缓、车头和前轮斜多了还是少了、哪一样更大、推头重了还是轻了，每一格都对", () => {
    const was = slanted(start), names = trials.slant.presets.map((p) => p.set);
    for (const h of [...names, ...range(20, 130, 15).map((radius) => ({ radius, soft: 8 })), ...range(5, 9, 1).map((soft) => ({ radius: RADIUS, soft })), ...[30, 90, 130].flatMap((radius) => [5.5, 9].map((soft) => ({ radius, soft })))]) {
      const radius = h.radius!, soft = h.soft!, s = trials.slant.tell({ ...start, radius, soft }), now = slanted({ radius, soft }), one = +(radius !== start.radius) + +(soft !== start.soft) < 2; expect(s.split("。").length).toBeLessThanOrEqual(4); expect(now.all).toBeGreaterThan(0.02);
      if (radius === start.radius && soft === start.soft) { expect(now.f).toBeLessThan(now.r); continue; }
      expect(s.includes("弯更急")).toBe(radius < start.radius); expect(s.includes("弯更缓")).toBe(radius > start.radius);
      if (s.includes("前轮打得更多")) { expect(now.steer).toBeGreaterThan(was.steer); expect(now.tugged - now.push).toBeGreaterThan(was.tugged - was.push); }
      if (s.includes("载荷往后轮搬得更多")) { expect(now.nose).toBeGreaterThan(was.nose); expect(now.all - now.tugged).toBeGreaterThan(was.all - was.tugged); }
      if (one && s.includes("车头斜得更少")) expect(now.nose).toBeLessThan(was.nose); if (one && s.includes("车头斜得更多")) expect(now.nose).toBeGreaterThan(was.nose);
      if (s.includes("更重")) expect(now.all).toBeGreaterThan(was.all + 0.0019); if (s.includes("轻一点")) expect(now.all).toBeLessThan(was.all - 0.0019);
    }
  });
  // 只有急弯里车头才会还朝着弯外
  test.each([[20, 45, [-1, 1]], [50, 85, [1]], [90, 130, [1]]] as [number, number, number[]][])("slant：车头朝弯里，前轴变轻；朝弯外，前轴变重。读数和那句话都这么说：%i 到 %i m", (from, to, sides) => {
    const seen = new Set<number>();
    for (const radius of range(from, to, 5)) for (const soft of range(5, 9, 0.5)) {
      const c = { radius, full: radian(soft) }, now = moment(ends(c).f, "f", c), { moved } = lift(ends(c).f, now), flat = moment(ends(c).f, "f", { ...c, spare: "both" }).N, side = Math.sign(now.nose), told = facing(now.nose); seen.add(side);
      // 搬走多少，两种算法同一个方向：按加速度那一份算，和一起解出来的前轴载荷
      expect([radius, soft, Math.sign(moved)]).toEqual([radius, soft, side]); if (Math.abs(moved) > 10) expect(Math.sign(flat.fi + flat.fo - now.N.fi - now.N.fo)).toBe(side);
      if (told !== "0.0°") expect(told.startsWith(side > 0 ? "往弯里 " : "往弯外 ")).toBe(true); expect(trials.slant.tell({ ...start, radius, soft }).includes("车头还朝着弯外")).toBe(side < 0);
    }
    expect([...seen].sort()).toEqual(sides);
  });
  test("slant：那一行的名字、读数和旁边的说明都分朝哪边，又急又硬也一样", async () => {
    const at = (name: string) => { const s = useLearn.getInitialState(), was = s.hands; s.hands = { ...was, tyre: { ...start, ...trials.slant.presets.find((p) => p.name === name)!.set } }; try { return renderToStaticMarkup(<><Slant /><SlantReads /></>); } finally { s.hands = was; } };
    expect(at("又急又硬")).toContain("往弯外 1.1°"); expect(at("原始 中速弯")).toContain("往弯里 2.8°"); for (const name of ["又急又硬", "原始 中速弯"]) { expect(at(name)).toContain("车头斜，载荷前后搬"); expect(at(name)).not.toContain("载荷搬到后轴"); }
    const page = await render("tyre"); expect(page).toContain("朝弯里，前轴变轻；朝弯外，前轴变重。"); expect(page).not.toContain("两件事都让前轮先不够用");
  });
  test("reach：不用出力就是 0，用满正好是 1，一个圆接不住推力就是空转；推力不随角度变时，回到直角三角形", () => {
    const base = { side: { f: 3, r: 4 }, front: 6, circles: [5], push: () => 3 }; expect(reach(base).front).toBe(0.5); expect(reach(base).rear).toBeCloseTo(1, 9); expect(reach(base).spin).toBeCloseTo(0.6, 9);
    expect(reach({ ...base, side: { f: 0, r: 0 }, push: () => 5 })).toEqual({ front: 0, rear: 0, spin: 1 }); expect(reach({ ...base, push: () => 5.1 })).toMatchObject({ rear: Infinity }); expect(reach({ ...base, front: 0 }).front).toBe(Infinity);
    expect(reach({ ...base, circles: [2, 8], push: () => 5 }).spin).toBeCloseTo(1.25, 9); expect(reach({ ...base, circles: [0, 8], push: () => 0 }).spin).toBe(0);
  });
  test("throttle：哪根轴不够用、差多少、空不空转、该收油门还是少拐一点，每一格都对", () => {
    const seen = new Set<string>(), said = new Set<string>(), lifted = new Set<boolean>();
    for (const nx of [...range(0.8, 1.1, 0.1), ...range(1.13, 1.4, 0.03), 1.165, 1.18]) {
      const stop = { f: spare(nx, "front"), r: spare(nx) }, calm = need(nx, 0), fits = Math.max(calm.front, calm.rear) <= 1, ease = coasting(nx), off = lab(nx, ease), lifts = Math.max(off.slide("f"), off.slide("r"));
      for (const ax of [...range(0, 0.5, 0.05), 0.23, 0.42, 0.48]) {
        const s = trials.throttle.tell({ ...start, nx, ax }), { front, rear, spin } = need(nx, ax), most = Math.max(front, rear, spin), over = most > 1, spins = spin > 1; two(s); seen.add(pressed({ nx, ax }).state);
        expect(s.includes("都还有余量")).toBe(most <= 0.985); expect(s.includes("要出的，比能出的")).toBe(over && !spins); expect(s.includes("空转")).toBe(spins);
        if (over && !spins) { expect(s.startsWith("后轴")).toBe(rear >= front); expect(s.includes("车尾")).toBe(rear >= front); expect(s.includes("车头")).toBe(rear < front); if (most > 1.01 && most <= 2) expect(s).toContain(`多 ${whole(most - 1)}，`); expect(s.includes("多一倍还不止")).toBe(most > 2); }
        if (s.includes("再加一点油门")) { const on = need(nx, ax + 0.005); expect(Math.max(on.front, on.rear, on.spin)).toBeLessThan(1); }
        if (s.includes("差不多用满")) { said.add(s.slice(0, 3)); expect(s.includes("两根轴都差不多")).toBe(Math.min(front, rear) > 0.985); expect(s.includes("先是车尾")).toBe(stop.r <= stop.f); if (!s.startsWith("两根")) expect(s.startsWith("后轴")).toBe(rear > front); expect(Math.min(stop.f, stop.r) - ax).toBeLessThan(0.1); }
        // 收油门有没有用
        if (over) expect(s.includes("收一点油门")).toBe(fits);
        // 匀速撑不住：油门全松、只靠拖拽慢下来的那一刻，拿引擎再问一次撑不撑得住。贴着界线的两边都算对
        if (over && !fits) { expect(ease).toBeLessThan(-0.05); expect(s.includes("把油门松开")).toBe(!s.includes("油门全松也不够")); if (Math.abs(lifts - 1) > 0.01) expect([nx, ax, s.includes("把油门松开")]).toEqual([nx, ax, lifts < 1]); lifted.add(s.includes("把油门松开")); }
        // 内侧后轮连推力都给不出时，后轴的侧面一定也不够，不会说成还有余量
        if (spins) expect(rear).toBe(Infinity);
      }
    }
    expect([...seen].sort()).toEqual(["full", "over", "spare"]); expect([...said].sort()).toEqual(["两根轴", "前轴差", "后轴差"]);
    // 先走的是哪一头：油门加到小的那一个再多一点点，和引擎说的一样
    for (const nx of [1.1, 1.14, 1.2, 1.25]) { const a = Math.min(spare(nx, "front"), spare(nx)) + 0.004, by = lab(nx, a); expect([nx, next({ nx })]).toEqual([nx, by.slide("r") > by.slide("f") ? "r" : "f"]); }
    const at = (name: string) => pressed({ ...start, ...trials.throttle.presets.find((p) => p.name === name)!.set }), told = (name: string) => trials.throttle.tell({ ...start, ...trials.throttle.presets.find((p) => p.name === name)!.set });
    expect(at("原始 匀速").state).toBe("spare"); expect(told("刚好用满")).toBe("前轴差不多用满了。再加油门，先是车头往外推。"); expect(told("给多了")).toBe("前轴要出的，比能出的多 3%，车头往外推。收一点油门，或者再回一点方向。"); expect(at("再回点方向").state).toBe("spare"); expect(told("油门太狠")).toBe("后轴要出的，比能出的多 10%，车尾往外甩。收一点油门，或者再回一点方向。"); expect([at("方向太满").state, at("方向太满").end]).toEqual(["over", "f"]); expect(told("方向太满")).toBe("前轴要出的，比能出的多 2%，车头往外推。匀速也不够：把油门松开，或者先少拐一点。"); expect(lifted.size).toBe(2);
  });
  test("throttle：图和读数跟那句话说的是同一件事；设定都停在滑块的格子上", () => {
    for (const { set } of trials.throttle.presets) for (const x of [set.ax! / 0.005, (set.nx! - 0.8) / 0.005]) expect(Math.abs(x - Math.round(x))).toBeLessThan(1e-9);
    const shown = (hands: { nx: number; ax: number }) => { const s = useLearn.getInitialState(), was = s.hands; s.hands = { ...was, tyre: { ...start, ...hands } }; try { return [renderToStaticMarkup(<Throttle />), renderToStaticMarkup(<ThrottleReads />)] as const; } finally { s.hands = was; } };
    for (const nx of range(0.8, 1.4, 0.15)) for (const ax of range(0, 0.5, 0.1)) { const { front, rear, spin } = need(nx, ax), over = Math.max(front, rear, spin) > 1, [fig, reads] = shown({ nx, ax }); expect([nx, ax, reads.split("—").length - 1]).toEqual([nx, ax, over ? 2 : 0]); expect([nx, ax, fig.includes("推不出来")]).toEqual([nx, ax, spin > 1]); expect(fig.includes("内侧轮空转")).toBe(spin > 1); expect(fig.includes("还在线上")).toBe(!over); expect(/Infinity|NaN/.test(fig + reads)).toBe(false); expect(fig.split('"bar over"').length - 1).toBe(+(front > 1) + +(rear > 1)); }
  });
});

describe("轮胎：图", () => {
  test("几屏共用的图：换屏的时候，两屏的字不会叠在一起", () => { for (const [name, el, n] of [["bristles", <Bristles />, 3], ["round", <Round />, 2], ["scrub", <Scrub />, 3], ["rear", <Rear />, 3], ["nose", <Nose />, 2], ["tug", <Tug />, 2], ["soft", <Soft />, 2], ["knobs", <Knobs />, 2]] as [string, ReactNode, number][]) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("每个字母都标在讲它的那一屏", () => {
    const seen = (el: ReactNode, t: number) => { const out = new Set<string>(), open: boolean[] = []; for (const [tag, close, attrs = ""] of drawAt(el, t).matchAll(/<(\/?)g((?:\s[^>]*)?)>/g)) { if (close) open.pop(); else if (!tag.endsWith("/>")) { open.push((open.at(-1) ?? true) && !/visibility="hidden"/.test(attrs) && !/\sopacity="0(\.0\d*)?"/.test(attrs)); const s = attrs.match(/data-s="tyre\/(\w+)"/)?.[1]; if (s && open.at(-1)) out.add(s); } } return [...out]; };
    for (const [el, t, want] of [[<Bristles />, 1, ["al", "sx", "sy", "sig"]], [<Bristles />, 2, ["t", "Fx", "Fy"]], [<Round />, 0, ["mu", "Fx", "Fy"]], [<Round />, 1, ["Fx", "Fy"]], [<Scrub />, 0, ["al", "F", "Fd"]], [<Scrub />, 1, ["v", "Fa", "ra", "Ad"]], [<Scrub />, 2, ["Ff", "Fr", "alf", "alr", "P", "Fa"]], [<Rear />, 0, ["Fi", "Fo", "P"]], [<Rear />, 1, ["nf", "nr"]], [<Soft />, 0, ["as"]], [<Soft />, 1, ["as"]], [<Nose />, 0, ["be", "alr", "lr", "R"]], [<Nose />, 1, ["alf", "de"]], [<Tug />, 0, ["Ffo", "Ffi"]], [<Tug />, 1, ["Ffo", "Ffi", "de", "T", "L", "Fe"]], [<Tip />, 0, ["n", "ab", "be"]], [<Pitch />, 0, ["ax", "h", "m", "Dx", "L"]], [<Product />, 0, ["Ff", "alf"]]] as [ReactNode, number, string[]][]) expect(seen(el, t)).toEqual(expect.arrayContaining(want));
  });
  test("放大的圆里，推 1 份和 2 份，亏的正好差四倍左右；面积图说的“两倍半”", () => {
    const x = Math.sqrt(1 - 0.81), lost = (p: number) => 1 - sideLeft(1, p); expect(Math.abs(lost(x) / lost(x / 2) - 4)).toBeLessThan(0.25);
    const a = wheels(1), b = wheels(1.3); expect(b.front / a.front).toBeGreaterThan(2.4); expect(b.front / a.front).toBeLessThan(2.6); expect(b.rear / a.rear).toBeGreaterThan(2.2); expect((b.Ff / a.Ff) * (Math.sin(b.alf) / Math.sin(a.alf))).toBeCloseTo(b.front / a.front, 9);
  });
  test("别的图里的数和正文是同一个：角度越大越偏甩尾；软胎几乎不动；弹簧那条线三段都往上，差速器只有出弯", () => {
    for (const d of [5, 6, 7, 8]) { expect(byAngle(d + 1).push).toBeLessThan(byAngle(d).push); expect(byAngle(d + 1).slant).toBeGreaterThan(byAngle(d).slant); } expect(Math.abs(balance(softer()) - balance(ends()))).toBeLessThan(0.01);
    const { stock, best, lock, wing } = stages(); for (const w of ["entry", "mid", "exit"] as const) { expect(best[w]).toBeGreaterThan(stock[w]); expect(wing[w]).toBeGreaterThan(stock[w]); } expect(Math.abs(lock.entry - stock.entry)).toBeLessThan(0.002); expect(lock.exit).toBeGreaterThan(stock.exit + 0.04);
  });
});
