import { describe, expect, test } from "bun:test";
import { assess, bump, rates, stanceOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { BUMPS, DEFAULT_SETUP, GT3, type Setup } from "../../../library/index.ts";
import { springState, wireOf } from "../../../parts/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { at, atLimit, CAUSES, carOf, engine, type CauseId } from "../../model/gap.ts";
import { G, RADIUS as CORNER, REF } from "../../model/reference.ts";
import { checkChapter, integral } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { STEPS } from "../arb/index.ts";
import { benchStrokes, BENCH_VIEW } from "./bench.ts";
import { checks } from "./checks.ts";
import { ACTS, LENGTH, RADIUS, strokes, twistPerTurn, viewOf, wire } from "./coil.ts";
import { brakeLoad, brakeOf, cornerMass, extraOf, FIXED, goalRate, hertzOf, REACH, rollAngle, rollStiffness, shareOf, simple, SOFT, STOCK, term, toSetup, TYRE_RATE, wheelRateOf } from "./model.ts";
import { coilRate, withTyre } from "./rates.ts";

checkChapter("spring", {
  said: {
    B: "+4.1%", KF: "330", KR: "197", KbF: "93", KbHard: "176", KsF: "237", KsSoft: "153", Kt: "491", KxF: "197", KxR: "140", a130: "−6.8%", a20: "+2.8%", a55: "−2.5%", b130: "−11.2%", b20: "−0.9%", b55: "−5.7%",
    barHigh: "+6.6%", barLow: "+2.2%", both130: "−6.8%", both20: "+2.8%", both55: "−2.6%", bothRoll: "0.95°", c130: "−8.0%", c20: "+2.8%", c55: "−2.6%", diveHigh: "9 mm", diveLow: "17 mm", diveNow: "10 mm", extra: "1.8%",
    few: "764 MPa", fewKg: "1.4 kg", fixB: "+4.1%", goal: "3.0 Hz", goalK: "202 N/mm", hzF: "3.72 Hz", hzHigh: "4.11 Hz", hzLow: "2.67 Hz", hzR: "2.63 Hz", i: "1.375", i2: "1.89", inner: "60 mm", kHigh: "380 N/mm", kLow: "160 N/mm",
    ksF: "310 N/mm", ksR: "170 N/mm", kt: "340 N/mm", kwF: "164 N/mm", la130: "1.60", la20: "1.35", la55: "1.46", lamX: "0.584", lb130: "1.58", lb20: "1.38", lb55: "1.44", lc130: "1.60", lc20: "1.35", lc55: "1.46",
    brake: "0.39", brakeSag: "7 mm", brakeTyre: "3 mm", leanBy: "+0.15", leanRef: "1.5%", leanSuv: "16%", leftF: "60%", leftR: "71%", lift: "6.1", many: "332 MPa", manyKg: "6.5 kg", msF: "301 kg", need: "177", now: "451 MPa", nowKg: "3.6 kg", other: "0.52", otherUp: "0.46",
    roll1: "1.05°", sagF: "18 mm", shakeHigh: "19%", shakeLow: "15%", shakeNow: "18%", sinkHigh: "11 mm", sinkLow: "22 mm", sinkNow: "12 mm", slowHard: "+3.1%", softB: "+1.6%", softK: "200 N/mm", softLam: "0.538", splitHz: "0.65",
    springHigh: "+5.6%", springLow: "−2.9%", square: "0.65", squash: "+3.9%", stiffer: "1.8", sumX: "338", thicker: "20%", twist: "2.4°", wireR: "15.6 mm",
  },
  given: ["GT7", "GT3", "45 kg", "1 g", "只走 1", "2.2", "2.6 Hz", "2.9 Hz", "0.7 米", "1.6 米", "1.3 Hz", "D6", "0.1 个点"],
  done: { spring: { front: SOFT, pick: FIXED } },
});

const list = ([lo, hi]: readonly number[], step: number) => Array.from({ length: Math.floor((hi! - lo!) / step) + 1 }, (_, i) => lo! + i * step);
const FRONT = list(REACH.f, 20), REAR = list(REACH.r, 20), BARS = [[STOCK.barF, STOCK.barR], [1, STEPS.r], [STEPS.f, 1], [1, 1], [STEPS.f, STEPS.r]] as const, RADII = [20, 55, 130];
const mine: CauseId[] = [...term.covers], spec = GT3.spring.value;

describe("弹簧：推导", () => {
  test("把每一小段钢丝的扭转加起来，就是实验室的弹簧刚度", () => {
    for (const k of list(REACH.f, 10)) {
      const d = wireOf(spec, k * 1000), D = spec.id + d, J = integral((r) => 2 * Math.PI * r ** 3, 0, d / 2), short = integral(() => ((D / 2) * (D / 2)) / (79.3e9 * J), 0, Math.PI * D * spec.active);
      expect(1 / short / (k * 1000)).toBeCloseTo(1, 5); expect(coilRate(d, D, spec.active) / (k * 1000)).toBeCloseTo(1, 6);
    }
  });
  test("图里的那一圈：只把钢丝拧一点，两头就靠近 D/2 乘拧过的角度，差不到百分之二", () => {
    const high = (load: number) => { const [a, b] = wire({ curl: 1, load }, 400, 1).tips; return a[1] - b[1]; };
    expect((high(0) - high(1)) / (RADIUS * twistPerTurn() * (LENGTH / (2 * Math.PI * RADIUS)))).toBeCloseTo(1, 1.7);
    // 拉直以后，两条胳膊往相反的方向转
    const [a, b] = wire({ curl: 0, load: 1 }).tips; expect(a[1]).toBeCloseTo(-b[1], 9); expect(a[1]).toBeLessThan(-0.003);
  });
  test("折算到车轮、频率、侧倾刚度，和引擎用的一样", () => {
    for (const f of FRONT) for (const r of REAR) for (const [barF, barR] of BARS) {
      const setup = toSetup({ f, r, barF, barR }), e = rates(carOf(at(setup)));
      for (const a of ["f", "r"] as const) { expect(wheelRateOf(a, setup) / e.wheel[a]).toBeCloseTo(1, 6); expect(hertzOf(a, setup)).toBeCloseTo(e.rideFrequency[a], 5); expect(rollStiffness(a, setup).both / e.roll[a]).toBeCloseTo(1, 6); }
    }
  });
  test("刹车：前弹簧压下去的，是竖直 1 g 的一个固定倍数，和车重无关；加上轮胎压扁的，就是引擎的点头", () => {
    for (const k of FRONT) {
      const setup = { "spring.f": k }, sag = G / (2 * Math.PI * hertzOf("f", setup)) ** 2, dive = -stanceOf(carOf(at(setup)))(1e-6, -G, 0).zf;
      expect((brakeOf() * sag + brakeLoad() / TYRE_RATE) / dive).toBeCloseTo(1, 4);
    }
    // 车重一倍，车轮也重一倍：m/m_s 不变
    const twice = { ...REF, mass: REF.mass * 2 }, heavy = brakeLoad(twice) / ((cornerMass("f", twice) - GT3.body.value.unsprung) * G); expect(heavy / brakeOf()).toBeCloseTo(1, 9);
  });
  test("弹簧上的质量按频率晃：一小步一小步算，周期就是 1/f", () => {
    const w = wheelRateOf("f") / cornerMass("f"); let z = 1, v = 0, t = 0, crossed = 0; const dt = 1e-5;
    while (crossed < 2) { const was = z; v -= w * z * dt; z += v * dt; t += dt; if (was > 0 !== z > 0) crossed++; }
    expect(t / (0.75 / hertzOf("f"))).toBeCloseTo(1, 3);
  });
  test("车身歪多少、多搬多少，和只打开轮胎和重心的引擎一样", () => {
    for (const setup of [{}, toSetup(FIXED), { "spring.f": 380, "spring.r": 280 }]) {
      const c = carOf(at(setup)), off = { ...c, axle: { f: { ...c.axle.f, rollCenter: 0 }, r: { ...c.axle.r, rollCenter: 0 } }, aero: { ...c.aero, areas: () => ({ ...c.aero.areas(0.06, 0.09), f: 0, r: 0 }) } }, s = stanceOf(off)(1, 0, G);
      expect(s.roll / rollAngle(1, setup)).toBeCloseTo(1, 4); expect((s.load[1] - s.load[0] + s.load[3] - s.load[2]) / 2 / ((REF.mass * G * REF.cgHeight * extraOf(setup)) / REF.track)).toBeCloseTo(1, 4);
    }
  });
  test("用频率写的 λ，和用刚度算的差不到 0.01，全部弹簧都是", () => {
    const w = REF.frontWeight;
    for (const f of FRONT) for (const r of REAR) { const s = { "spring.f": f, "spring.r": r }, a = w * hertzOf("f", s) ** 2, b = (1 - w) * hertzOf("r", s) ** 2, kf = wheelRateOf("f", s), kr = wheelRateOf("r", s); expect(Math.abs(a / (a + b) - kf / (kf + kr))).toBeLessThan(0.01); }
  });
});

describe("弹簧：放回整车", () => {
  test("弹簧和防倾杆的全部范围，小模型和只打开这两件事的引擎对得上", () => {
    for (const car of [REF, { ...REF, mass: 1600, cgHeight: 0.5 }]) for (const f of FRONT) for (const r of REAR) for (const [barF, barR] of BARS) { const setup = toSetup({ f, r, barF, barR }); expect(Math.abs(simple(setup, car).balance - engine(at(setup, car), mine).balance)).toBeLessThanOrEqual(term.within); }
  });
  test("前面加硬往推头走，后面加硬往甩尾走：小模型和三个弯的完整计算，每一种杆都一样", () => {
    for (const [barF, barR] of BARS) for (const [key, all, sign] of [["f", FRONT, 1], ["r", REAR, -1]] as const) for (const balance of [(s: Partial<Setup>) => simple(s).balance, ...RADII.map((R) => (s: Partial<Setup>) => engine(at(s, REF, R)).balance)]) {
      const row = all.map((k) => balance(toSetup({ ...STOCK, barF, barR, [key]: k })) * sign);
      // 慢弯里前弹簧硬到后来几乎不起作用，允许差 0.02 个点
      row.slice(1).forEach((b, i) => expect(b - row[i]!).toBeGreaterThan(-2e-4)); expect(row.at(-1)! - row[0]!).toBeGreaterThan(0.004);
    }
  });
  test("越硬的悬挂被轮胎吃掉的越多，再硬也越不过轮胎，前后因此被拉近", () => {
    const Kt = 5e5; let last = 1;
    for (const K of [1e5, 2e5, 4e5, 1e7]) { const left = withTyre(K, Kt) / K; expect(left).toBeLessThan(last); expect(withTyre(K, Kt)).toBeLessThan(Kt); last = left; }
    for (const f of FRONT) for (const r of REAR) { const s = { "spring.f": f, "spring.r": r }, a = rollStiffness("f", s).both, b = rollStiffness("r", s).both; expect(Math.abs(shareOf(s) - 0.5)).toBeLessThanOrEqual(Math.abs(a / (a + b) - 0.5)); }
  });
  test("放软前弹簧再拧硬前杆：慢弯和中速弯回来了，快弯差的那一点来自下压力", () => {
    const soft = toSetup({ ...STOCK, f: SOFT }), fixed = toSetup(FIXED), off = (s: object, R: number, on: readonly CauseId[] = CAUSES) => engine(at(s, REF, R), on).balance - engine(at({}, REF, R), on).balance, still = CAUSES.filter((c) => c !== "air");
    for (const R of RADII) expect(off(soft, R)).toBeLessThan(-0.03);
    const [slow, mid, fast] = RADII.map((R) => Math.abs(off(fixed, R))) as [number, number, number]; expect(slow).toBeLessThan(0.0025); expect(mid).toBeLessThan(0.0025); expect(fast).toBeGreaterThan(0.01);
    expect(slow).toBeLessThan(mid); expect(mid).toBeLessThan(fast); expect(Math.abs(off(fixed, 130, still))).toBeLessThan(0.0005);
    const nose = (s: object) => { const { downF, downR, zf } = atLimit(at(s, REF, 130)); return { zf, share: downF / (downF + downR) }; }; expect(nose(fixed).zf).toBeLessThan(nose({}).zf); expect(nose(fixed).share).toBeGreaterThan(nose({}).share);
  });
  test("前弹簧放软：慢弯更快，快弯更慢；原始设定慢弯前轴先用满，快弯后轴先", () => {
    const top = (s: object, R: number) => engine(at(s, REF, R)).limit, soft = { "spring.f": SOFT };
    expect(top(soft, 20)).toBeGreaterThan(top({}, 20) + 0.02); expect(top(soft, 130)).toBeLessThan(top({}, 130) - 0.02); expect(engine(at({}, REF, 20)).balance).toBeGreaterThan(0); expect(engine(at({}, REF, 130)).balance).toBeLessThan(0);
  });
  test("前后按同样的比例变，平衡几乎不动，三个弯都是；实验室的表说的是同一回事", () => {
    const both = { "spring.f": 380, "spring.r": 210 }; for (const R of RADII) expect(Math.abs(engine(at(both, REF, R)).balance - engine(at({}, REF, R)).balance)).toBeLessThan(0.0015);
    solve({ ...DEFAULT_SETUP, ...both }).table.forEach((row, i) => expect(row.cells.mid.balance).toBeCloseTo(engine(at(both, REF, RADII[i]!)).balance, 3));
  });
  test("车头沉多少、刹车沉多少，弹簧管，防倾杆一点不管；越硬，路面上压得越不稳", () => {
    const flat = (s: object) => { const f = stanceOf(carOf(at(s))); return [f((200 / 3.6) ** 2, 0, 0).zf, f(1e-6, -G, 0).zf]; }, rough = (k: number) => { const [a, b] = bump(carOf(at({ "spring.f": k })), BUMPS.find((b) => b.id === "rough")!).variation; return (a + b) / 2; };
    for (const [f, r] of BARS) flat({ "arb.f": f, "arb.r": r }).forEach((z, i) => expect(z).toBeCloseTo(flat({})[i]!, 9));
    const sink = FRONT.map((k) => flat({ "spring.f": k })); sink.slice(1).forEach((x, i) => x.forEach((z, j) => expect(z).toBeGreaterThan(sink[i]![j]!)));
    const shake = FRONT.map(rough); shake.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(shake[i]!));
  });
  test("零件的说法：圈数越少越轻、应力越大；弹簧能改的平衡比杆多；默认过弯碰不到缓冲块", () => {
    const of = (n: number) => { const s = { ...spec, active: n, turns: n + 2 }, d = wireOf(s, 170e3); return { stress: springState(s, 170e3, 0.04).shear, mass: d ** 2 * (s.id + d) * s.turns }; };
    expect(of(4).stress).toBeGreaterThan(of(8).stress); expect(of(8).stress).toBeGreaterThan(of(12).stress); expect(of(4).mass).toBeLessThan(of(8).mass); expect(of(8).mass).toBeLessThan(of(12).mass);
    const slim = wireOf(spec, SOFT * 1000) / wireOf(spec, STOCK.f * 1000); expect(slim).toBeGreaterThan(0.85); expect(slim).toBeLessThan(0.9);
    const span = (all: object[]) => { const b = all.map((s) => simple(s).balance); return Math.max(...b) - Math.min(...b); };
    expect(span(FRONT.flatMap((f) => REAR.map((r) => ({ "spring.f": f, "spring.r": r }))))).toBeGreaterThan(1.5 * span(BARS.map(([f, r]) => ({ "arb.f": f, "arb.r": r }))));
    for (const R of RADII) { const { travel } = atLimit(at({}, REF, R)); expect(travel[1] / 1.375).toBeLessThan(GT3.bumpStop.f.value.gap); expect(travel[3] / 1.375).toBeLessThan(GT3.bumpStop.r.value.gap); }
  });
  test("检查：手算四舍五入也能过，D6 正好在里面；滑块拖到最接近的一档，频率就是要的", () => {
    expect(mark(checks.hertz, 200).ok && mark(checks.hertz, 202).ok && mark(checks.pair, 177).ok).toBe(true); expect(mark(checks.pair, rollStiffness("f", toSetup(FIXED)).bar / 1000).ok).toBe(true);
    expect(Math.abs(goalRate() - SOFT)).toBeLessThan(REACH.step / 2); expect(hertzOf("f", { "spring.f": SOFT })).toBeCloseTo(3, 1); expect(assess(carOf(at()), 1, CORNER).roll).toBeLessThan(rollAngle(1));
  });
});

test("弹簧：线条图里，零件和力的箭头都在画面以内", () => {
  const inside = (view: typeof BENCH_VIEW, all: ReturnType<typeof strokes>) => { const see = project(view), wide = view.half[0] / view.half[1]; for (const { at } of all) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(1); expect(Math.abs(x)).toBeLessThan(wide); } };
  for (const { id } of ACTS) inside(viewOf(id), strokes(id).filter((s) => s.as)); for (const k of FRONT) inside(BENCH_VIEW, benchStrokes(k));
});
