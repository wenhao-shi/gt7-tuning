import { describe, expect, test } from "bun:test";
import { bump, rates, stanceOf } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { BUMPS, DEFAULT_SETUP, GT3, type Setup } from "../../../library/index.ts";
import { springState, wireOf } from "../../../parts/index.ts";
import { at, atLimit, CAUSES, carOf, engine, type CauseId } from "../../model/gap.ts";
import { G, REF } from "../../model/reference.ts";
import { degree, share } from "../../kit/format.ts";
import { checkChapter, drawAt, integral, mixed, reader, render } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { barK, STEPS } from "../arb/index.ts";
import { benchStrokes, BENCH_VIEW, plate, press, rest, TIMES } from "./bench.ts";
import { ACTS, GOAL as POSE, LENGTH, motionAt, RADIUS, strokes, twistPerTurn, viewAt, viewOf, wire } from "./coil.ts";
import { Play } from "../../kit/Play.tsx";
import { bounce, CarsArt } from "./corner.tsx";
import { Agree, Cars, Corner, Jobs, Lean, Sag, Split, Turns, Tyre, Use, Wheel, Wire } from "./figures.tsx";
import { brakeLoad, brakeOf, cornerMass, extraOf, FIXED, goalRate, hertzOf, REACH, rollAngle, rollStiffness, shareOf, simple, SOFT, STOCK, term, toSetup, tyreRoll, TYRE_RATE, wheelRateOf } from "./model.ts";
import { coilRate, hertz, withTyre } from "./rates.ts";
import { start } from "./start.ts";
import { trials } from "./trials.ts";

checkChapter("spring", {
  said: {
    B: "+4.1%", KF: "330", KR: "197", KbF: "93", KbHard: "176", KsF: "237", KsSoft: "153", Kt: "491", KxF: "197", KxR: "140", a130: "+4.0%", a20: "+14.5%", a55: "+10.6%", b130: "−0.4%", b20: "+11.9%", b55: "+6.3%",
    barHigh: "+6.6%", barLow: "+2.2%", bothRoll: "0.95°", swing: "6 mm", oneSide: "20%", c130: "+2.7%", c20: "+14.5%", c55: "+10.4%", diveHigh: "9 mm", diveLow: "17 mm", diveNow: "10 mm", extra: "1.8%",
    few: "746 MPa", fewKg: "1.4 kg", fixB: "+4.1%", goal: "3.0 Hz", goalK: "202 N/mm", hzF: "3.72 Hz", hzHigh: "4.11 Hz", hzLow: "2.67 Hz", hzR: "2.63 Hz", i: "1.375", i2: "1.89", inner: "60 mm", kHigh: "380 N/mm", kLow: "160 N/mm",
    ksF: "310 N/mm", ksR: "170 N/mm", kt: "340 N/mm", kwF: "164 N/mm", la130: "1.63", la20: "1.28", la55: "1.39", lamX: "0.584", lb130: "1.67", lb20: "1.29", lb55: "1.42", ld130: "1.66", ld20: "1.29", ld55: "1.44",
    brake: "0.39", brakeSag: "7 mm", brakeTyre: "3 mm", leanBy: "+0.15", leanRef: "1.5%", leanSuv: "16%", leftF: "60%", leftR: "71%", lift: "6.1", many: "324 MPa", manyKg: "6.5 kg", msF: "301 kg", need: "177", now: "441 MPa", nowKg: "3.6 kg", other: "0.52", otherUp: "0.46",
    roll1: "1.05°", sagF: "18 mm", shakeHigh: "19%", shakeLow: "15%", shakeNow: "18%", sinkHigh: "11 mm", sinkLow: "22 mm", sinkNow: "12 mm", slowHard: "+15.8%", softB: "+1.6%", softK: "200 N/mm", softLam: "0.538", splitHz: "0.65",
    springHigh: "+5.6%", springLow: "−2.9%", square: "0.65", squash: "+3.9%", stiffer: "1.8", sumX: "338", thicker: "20%", twist: "2.4°", wireR: "15.6 mm",
  },
  given: ["0.5 到 1.5 Hz", "1.5 到 2 Hz", "3 到 5 Hz", "GT7", "GT3", "45 kg", "1 g", "只走 1", "2.2", "2.6 Hz", "2.9 Hz", "0.7 米", "1.6 米", "1.3 Hz", "D6", "0.1 个点", "没拧时是 0", "从 0 量起", "前 380、后 210 N"],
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
      const c = carOf(at(setup)), off = { ...c, body: { ...c.body, unsprung: 0 }, axle: { f: { ...c.axle.f, rollCenter: 0 }, r: { ...c.axle.r, rollCenter: 0 } }, aero: { ...c.aero, areas: () => ({ ...c.aero.areas(0.06, 0.09), f: 0, r: 0 }) } }, s = stanceOf(off)(1, 0, G);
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
    for (const R of RADII) expect(off(soft, R)).toBeLessThan(-0.025);
    const [slow, mid, fast] = RADII.map((R) => Math.abs(off(fixed, R))) as [number, number, number]; expect(slow).toBeLessThan(0.0025); expect(mid).toBeLessThan(0.0025); expect(fast).toBeGreaterThan(0.01);
    expect(slow).toBeLessThan(mid); expect(mid).toBeLessThan(fast); expect(Math.abs(off(fixed, 130, still))).toBeLessThan(0.0005);
    const nose = (s: object) => { const { downF, downR, zf } = atLimit(at(s, REF, 130)); return { zf, share: downF / (downF + downR) }; }; expect(nose(fixed).zf).toBeLessThan(nose({}).zf); expect(nose(fixed).share).toBeGreaterThan(nose({}).share);
  });
  test("前弹簧放软：三种弯都更快。慢弯和中速弯一路快到最软；快弯到 200 就到头，再软后轴先滑，慢了回来，还是比原始快", () => {
    const down = FRONT.filter((k) => k <= STOCK.f + 10).reverse(), at_ = (k: number, R: number) => engine(at({ "spring.f": k }, REF, R)), tops = (R: number) => list(REACH.f, REACH.step).map((k) => ({ k, ...at_(k, R) }));
    for (const R of [20, 55]) { const row = down.map((k) => at_(k, R)); row.slice(1).forEach((x, i) => { expect(x.limit).toBeGreaterThan(row[i]!.limit); expect(x.balance).toBeGreaterThan(0.03); }); }
    const fast = tops(130), best = fast.reduce((a, b) => (b.limit > a.limit ? b : a)); expect(Math.abs(best.k - SOFT)).toBeLessThanOrEqual(10); expect(Math.abs(at_(SOFT, 130).balance)).toBeLessThan(0.005);
    expect(at_(REACH.f[0], 130).balance).toBeLessThan(-0.02); expect(at_(REACH.f[0], 130).limit).toBeLessThan(best.limit - 0.01); expect(at_(REACH.f[0], 130).limit).toBeGreaterThan(at_(STOCK.f, 130).limit);
    for (const R of RADII) expect(at_(STOCK.f, R).balance).toBeGreaterThan(0);
  });
  test("前后按同样的比例变，平衡几乎不动，三个弯都是；实验室的表说的是同一回事", () => {
    const both = { "spring.f": 380, "spring.r": 210 }; for (const R of RADII) expect(Math.abs(engine(at(both, REF, R)).balance - engine(at({}, REF, R)).balance)).toBeLessThan(0.002);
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
  test("降到 3 Hz：最接近的一档就是那个设定，拧到 D6 差不到百分之一", () => {
    expect(Math.abs(goalRate() - SOFT)).toBeLessThan(REACH.step / 2); expect(hertzOf("f", { "spring.f": SOFT })).toBeCloseTo(3, 1);
    expect(rollStiffness("f", toSetup(FIXED)).both / rollStiffness("f").both).toBeCloseTo(1, 1.7);
    expect(trials.hertz.presets.map((p) => p.set.front)).toEqual([STOCK.f, SOFT, ...REACH.f]); expect(trials.pair.presets.slice(0, 3).map((p) => p.set.pick)).toEqual([STOCK, { ...STOCK, f: SOFT }, FIXED]);
  });
});

test("弹簧：线条图里，零件和力的箭头都在画面以内", () => {
  const inside = (view: typeof BENCH_VIEW, all: ReturnType<typeof strokes>) => { const see = project(view), wide = view.half[0] / view.half[1]; for (const { at } of all) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(1); expect(Math.abs(x)).toBeLessThan(wide); } };
  for (const { id } of ACTS) inside(viewOf(id), strokes(id).filter((s) => s.as)); for (const k of FRONT) inside(BENCH_VIEW, benchStrokes(k));
});

/** 滑块能到的每一处，那句话说了什么，就拿模型核对什么 */
describe("弹簧：跟着滑块走的那句话", () => {
  test("hertz：软了多少、多压多少、慢了多少，车头刹车时沉得更多", () => {
    const dive = (k: number) => -stanceOf(carOf(at({ "spring.f": k })))(1e-6, -G, 0).zf, sag = (k: number) => G / (2 * Math.PI * hertzOf("f", { "spring.f": k })) ** 2;
    for (const front of list(REACH.f, REACH.step)) {
      const s = trials.hertz.tell({ ...start, front }), k = front / STOCK.f, f = hertzOf("f", { "spring.f": front }) / hertzOf("f"), mm = (rest(front) - rest(STOCK.f)) * 1000; expect(s.split("。").length).toBe(3); expect(f).toBeCloseTo(Math.sqrt(k), 9);
      if (front === STOCK.f) { expect(s).toContain("3.7 次"); expect(s).toContain("13 mm"); continue; }
      const soft = front < STOCK.f; expect(s).toContain(`弹簧${soft ? "软" : "硬"}了 ${share(Math.abs(k - 1))}`); expect(s).toContain(`${soft ? "多" : "少"}压短 ${Math.abs(mm) < 9.95 ? Math.abs(mm).toFixed(1) : Math.round(Math.abs(mm))} mm`); expect(mm > 0).toBe(soft);
      expect(s).toContain(`只${soft ? "少" : "多"} ${share(Math.abs(f - 1))}`); expect(Math.abs(f - 1)).toBeLessThan(Math.abs(k - 1));
      expect([s.includes("软的动得更多"), s.includes("硬的动得更少")]).toEqual([soft, !soft]);
      // 这次松手，两根晃得一样大；同样大的力去压，软的才走得更多
      const swing = (x: number) => press(x, 0) - rest(x), pushed = (x: number) => 500 / (x * 1000); expect(s).toContain("晃得一样大"); expect(s).not.toMatch(/更慢、更大|更快、更小/); expect(swing(front)).toBeCloseTo(swing(STOCK.f), 12); expect(pushed(front) > pushed(STOCK.f)).toBe(soft);
      expect(sag(front) > sag(STOCK.f)).toBe(soft); expect(dive(front) > dive(STOCK.f)).toBe(soft);
    }
  });
  // 一万两千多种，按前弹簧分成几份
  const ALL = list(REACH.f, REACH.step), size = Math.ceil(ALL.length / 4), was = simple(), K = (a: "f" | "r", p: typeof STOCK) => rollStiffness(a, toSetup(p)).both / rollStiffness(a).both - 1;
  for (const part of [0, 1, 2, 3]) test(`pair：哪根轴硬了软了，谁多搬，车往哪边走，全部设定都对（${part + 1}/4）`, () => {
    for (const f of ALL.slice(part * size, (part + 1) * size)) for (const r of list(REACH.r, REACH.step)) for (let barF = 1; barF <= STEPS.f; barF++) for (let barR = 1; barR <= STEPS.r; barR++) {
      const pick = { f, r, barF, barR }, s = trials.pair.tell({ ...start, pick }), now = simple(toSetup(pick)), by = now.balance - was.balance, kf = K("f", pick), kr = K("r", pick), lam = shareOf(toSetup(pick)) - shareOf(), roll = rollAngle(1, toSetup(pick)) / rollAngle(1) - 1, bad: string[] = [], must = (ok: boolean, what: string) => { if (!ok) bad.push(what); };
      must(s.split("。").length === 3, "两句");
      if (s.includes("前轴比后轴硬")) { must(f === STOCK.f && r === STOCK.r && barF === STOCK.barF && barR === STOCK.barR, "原始"); must(s.includes("58%") && s.includes("车头先滑"), "原始的数"); must(!bad.length, s); expect(bad).toEqual([]); continue; }
      if (/前轴变硬|前后都变硬/.test(s)) must(kf >= 0.02, "前硬"); if (/前轴变软|前后都变软/.test(s)) must(kf <= -0.02, "前软"); if (/后轴变硬|前后都变硬/.test(s)) must(kr >= 0.02, "后硬"); if (/后轴变软|前后都变软/.test(s)) must(kr <= -0.02, "后软");
      if (Math.abs(kf) >= 0.02) must(/前轴变|前后都变/.test(s), "漏了前轴"); if (Math.abs(kr) >= 0.02) must(/后轴变|前后都变/.test(s), "漏了后轴");
      if (s.includes("正好抵消")) must(Math.abs(kf) < 0.02 && Math.abs(kr) < 0.02 && ((f - STOCK.f) * (barF - STOCK.barF) < 0 || (r - STOCK.r) * (barR - STOCK.barR) < 0), "抵消"); if (s.includes("差不多硬")) must(Math.abs(kf) < 0.02 && Math.abs(kr) < 0.02, "差不多硬");
      if (s.includes("车身")) must(s.includes(`${roll > 0 ? "多" : "少"}歪 ${share(Math.abs(roll))}`), "歪"); else must(Math.abs(roll) < 0.01, "歪没说");
      must(s.includes("平衡几乎不动") === Math.abs(by) < 0.003, "几乎不动");
      if (Math.abs(by) >= 0.003) { must(s.includes(`${lam > 0 ? "前" : "后"}轴多搬 ${Math.abs(lam) < 0.0995 ? Math.abs(lam * 100).toFixed(1) : Math.round(Math.abs(lam * 100))} 个`), "多搬"); must(by > 0 === lam > 0, "分法和平衡同向"); must(s.includes("更容易推头") === by > 0 && s.includes("往甩尾走") === by < 0, "方向"); }
      const near = Math.abs(now.balance) < 0.003; must(s.includes("差不多同时滑") === near, "同时"); if (!near) must(s.includes("车头先滑") === now.f < now.r && s.includes("车尾先滑") === now.r < now.f, "谁先滑");
      if (bad.length) expect([pick, s, bad]).toEqual([]);
    }
  });
});

describe("弹簧：画面", () => {
  const PICTURES = { Corner: [<Corner />, 2], Sag: [<Sag />, 2], Cars: [<Cars />, 2], Wire: [<Wire />, 2], Turns: [<Turns />, 1], Wheel: [<Wheel />, 1], Split: [<Split />, 1], Tyre: [<Tyre />, 2], Lean: [<Lean />, 3], Agree: [<Agree />, 1], Jobs: [<Jobs />, 2], Use: [<Use />, 2] } as const;
  test("滚到哪里都画得出来；停下来时，字都在画布以内", () => {
    for (const [name, [el, n]] of Object.entries(PICTURES)) for (let t = -1; t <= n - 1; t += 0.25) {
      const html = drawAt(el, t); expect([name, t, /NaN|undefined|Infinity/.test(html)]).toEqual([name, t, false]);
      if (t >= 0 && !(t % 1)) for (const [, x, y] of html.matchAll(/<text[^>]*? x="([\d.-]+)" y="([\d.-]+)"/g)) expect([name, t, +x! > 8 && +x! < 712 && +y! > 8 && +y! < 600]).toEqual([name, t, true]);
    }
  });
  test("换段的时候，两段的字不会同时出现", () => { for (const [name, [el, n]] of Object.entries(PICTURES)) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("每一段看得见的量，正是那一段在讲的", () => {
    const seen = (el: React.ReactNode, t: number) => { const out = new Set<string>(), open: boolean[] = []; for (const [tag, close, attrs = ""] of drawAt(el, t).matchAll(/<(\/?)g((?:\s[^>]*)?)>/g)) { if (close) { open.pop(); continue; } if (tag.endsWith("/>")) continue; open.push((open.at(-1) ?? true) && !attrs.includes('visibility="hidden"')); const s = attrs.match(/data-s="spring\/(\w+)"/)?.[1]; if (s && open.at(-1)) out.add(s); } return [...out].sort(); };
    const has = (el: React.ReactNode, t: number, ...yes: string[]) => expect(seen(el, t)).toEqual(yes.sort());
    has(<Corner />, 0, "z", "kw", "ms"); has(<Corner />, 1, "z", "fq"); has(<Sag />, 0, "zg", "g", "ms"); has(<Sag />, 1, "m", "h", "L"); has(<Cars />, 0); has(<Cars />, 1, "ff", "fr");
    has(<Wire />, 0, "Fs", "Dm", "psi", "J", "dw"); has(<Wire />, 1, "xs", "Fs", "Z", "Dm", "dw"); has(<Wheel />, 0, "xs", "i", "ks", "kw"); has(<Split />, 0, "ff", "fr", "Wf", "Wr", "lam");
    has(<Tyre />, 0, "ph", "Kt", "Kx", "kt", "T"); has(<Tyre />, 1, "Kxf", "Kxr", "Kt", "lam"); has(<Lean />, 0, "ph", "h", "n", "m", "Kxf"); has(<Lean />, 1, "ph", "h", "Df", "Dr", "T"); has(<Lean />, 2);
  });
  test("三维画面停下来的那一刻，就是那一段说的样子；往回滚还是同样的样子", () => {
    ACTS.forEach(({ id }, i) => { expect(motionAt(i)).toEqual(POSE[id]); expect(viewAt(i)).toEqual(viewOf(id)); }); expect(motionAt(-1)).toEqual(POSE.spring); expect(motionAt(1.5).curl).toBeCloseTo(0.5, 9);
  });
  test("会放的画面只看时间：同一刻画出来一模一样；右边三角车身每一刻都一样高，左边不是", () => {
    const at = (t: number) => drawAt(<Play name="压一下再放开" length={1} rest={t}><CarsArt /></Play>, 0), dots = (t: number) => [...at(t).matchAll(/<circle class="here" r="5" cx="[\d.]+" cy="([\d.]+)"/g)].map((x) => +x[1]!); expect(at(0.37)).toBe(at(0.37)); expect(at(0.37)).not.toBe(at(0.2));
    expect(dots(0.4)).toHaveLength(4); expect(new Set(dots(0.4).slice(0, 3).map((y) => y.toFixed(1))).size).toBe(3);
    const bottoms = [...at(0.4).matchAll(/<rect class="mass"[^>]*? height="([\d.]+)" y="([\d.-]+)"/g)].map((x) => +x[1]! + +x[2]!); expect(bottoms).toHaveLength(6); expect(new Set(bottoms.slice(3).map((y) => y.toFixed(3))).size).toBe(1); expect(new Set(bottoms.slice(0, 3).map((y) => y.toFixed(3))).size).toBe(3);
    // 越重的停得越低、晃得越慢；从最低处放开，过一个来回又在最低处
    const k = wheelRateOf("f"); expect(hertz(k, 200)).toBeGreaterThan(hertz(k, 300)); expect(hertz(k, 300)).toBeGreaterThan(hertz(k, 400)); for (const f of [2, 3.7]) { expect(bounce(f)(0)).toBe(-1); expect(bounce(f)(1 / f)).toBeCloseTo(-1, 9); expect(bounce(f)(0.5 / f)).toBeCloseTo(1, 9); }
  });
  test("试验台：压缩量绕着停着的位置晃，两根一样大；画的高度差就是放大三倍的压缩差；弹簧始终被压着", () => {
    for (const k of FRONT) { const f = hertzOf("f", { "spring.f": k }), swing = press(k, 0) - rest(k); expect(swing).toBeCloseTo(press(STOCK.f, 0) - rest(STOCK.f), 12); expect(press(k, 0.25 / f)).toBeCloseTo(rest(k), 9); expect(plate(STOCK.f) - plate(k)).toBeCloseTo((rest(k) - rest(STOCK.f)) * TIMES, 12); expect(rest(k) - swing).toBeGreaterThan(0); }
  });
  test("只抬一侧车轮，杆也出力：那个车轮硬两成，压路肩时轮子贴得差；左右一起动时杆不管", () => {
    const { track } = REF, z = 0.01, force = (barK("f", STOCK.barF) * (z / track)) / track; expect(force / z / wheelRateOf("f")).toBeCloseTo(0.195, 2);
    const inner = (step: number, id: string) => { const v = bump(carOf(at({ "arb.f": step })), BUMPS.find((b) => b.id === id)!).variation; return Math.max(v[0], v[1]); }; expect(inner(STEPS.f, "kerb")).toBeGreaterThan(inner(1, "kerb") + 0.005); expect(inner(STEPS.f, "hump")).toBeCloseTo(inner(1, "hump"), 3);
    const dive = (step: number) => stanceOf(carOf(at({ "arb.f": step })))(1e-6, -G, 0).zf; expect(dive(STEPS.f)).toBeCloseTo(dive(1), 9);
  });
  test("两份歪的角度按真的比例画；车身歪出去的弧度就是多搬的那几成", () => {
    const { both, real } = rollStiffness("f"), Kt = tyreRoll(); expect(1 / both + 1 / Kt).toBeCloseTo(1 / real, 12); expect(extraOf() - 1).toBeCloseTo(rollAngle(1), 9); expect(degree(rollAngle(1))).toBeCloseTo(1.05, 2);
  });
  test("图 pair 里的平衡和那句话是同一个意思；写明先滑的是哪一头来自小模型", async () => {
    const show = (pick: typeof STOCK) => render("spring", reader({ spring: { pick } })), soft = await show({ ...STOCK, f: SOFT }), hard = await show({ ...STOCK, f: 380 }), fixed = await show(FIXED);
    expect([soft.includes("，往甩尾走</text>"), hard.includes("，往推头走</text>"), fixed.includes("，几乎不动</text>")]).toEqual([true, true, true]); expect(soft).toContain("慢弯还是车头先滑，中速弯两头差不多同时滑，快弯才是车尾先滑");
    const split = trials.pair.presets.find((p) => p.name === "前软后硬")!.set.pick!, [slow, mid, fast] = RADII.map((R) => engine(at(toSetup(split), REF, R)).balance); expect(slow).toBeGreaterThan(0.02); expect(Math.abs(mid!)).toBeLessThan(0.01); expect(fast).toBeLessThan(-0.02);
  });
});
