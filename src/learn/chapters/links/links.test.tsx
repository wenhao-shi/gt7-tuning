import { describe, expect, test } from "bun:test";
import { buildCar, camberGainAt, solve, solveCorner } from "../../../assembly/index.ts";
import { drive, rates, sampleAt, stanceOf, tyresOf } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { at, atLimit, carOf, engine, type CauseId } from "../../model/gap.ts";
import { G, REF } from "../../model/reference.ts";
import { checkChapter } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { STEPS } from "../arb/index.ts";
import { rollStiffness, shareOf as withoutArms } from "../spring/index.ts";
import { centreOf } from "./arms.ts";
import { checks } from "./checks.ts";
import { armsAt, AXLES, centreAt, drawnHeight, EVEN, evenFront, full, GOAL, heightsOf, jackOf, pivotFor, pivotHeight, pushRolled, rollAngle, shareOf, simple, splitOf, squeeze, STOCK, term, tiltAt, weight, type Heights } from "./model.ts";
import { ACTS, strokes, viewOf } from "./view3d.ts";

checkChapter("links", {
  said: {
    B: "+2.6%", Qf: "0.033", Qr: "0.069", by: "487 N", drawn: "45 mm", e130: "−4.7%", e20: "+3.5%", e55: "−0.5%", eta: "0.053", even: "145 mm", force: "10 kN", goalO: "1.81 m", high: "200 mm", keptF: "60%", keptR: "71%",
    lam: "0.558", lamP: "0.584", leaning: "41 mm", low20: "18 mm", offBy: "0.01", out10: "0.5 mm", outF: "8283 N", outN: "6166 N", perMm: "1.4", pivot: "445 mm", rcF: "50 mm", rcR: "80 mm", rise0: "0 mm", riseHigh: "8 mm", riseNow: "3 mm", riseTop: "18 mm",
    roll: "0.94°", roll0: "1.05°", rollHigh: "0.72°", rollLow: "1.13°", rollTop: "0.35°", s130: "−6.8%", s20: "+2.8%", s55: "−2.5%", scrub0: "0 mm", scrubHigh: "7 mm", scrubNow: "3 mm", scrubTop: "15 mm", short: "0.1 mm",
    swing0: "0.080", swingHigh: "0.043", swingNow: "0.068", swingTop: "0.000", tiltLow: "0.22°", tiltNow: "0.32°", tiltUp: "0.14°", tiltWas: "0.18°", top: "430 mm", travel: "14 mm", up20: "73 mm", upR: "512 N", weightF: "0.48", xO: "3.18 m", yO: "0.17 m",
    z130: "−4.8%", z20: "+3.4%", z55: "−0.7%",
  },
  given: ["GT7", "20 m", "55 m", "130 m", "30 mm", "1 g", "10 mm", "20 mm", "50 mm", "1 米", "1°", "1 mm", "1 平方厘米", "1 N", "0.1 个点"],
  done: { links: { pivot: 445, hc: { f: 0.145, r: 0.08 } } },
});

const RIDE = { f: [40, 50, 60, 75, 90], r: [60, 70, 80, 90, 105, 120] }, RADII = [20, 55, 130], BARS = [[1, STEPS.r], [STEPS.f, 1], [3, 4], [1, 1], [STEPS.f, STEPS.r]] as const, SPRINGS = [[160, 120], [160, 280], [380, 120], [310, 170], [380, 280]] as const;
const BAR = DEFAULT_SETUP["arb.f"];
const mine: CauseId[] = [...term.needs ?? [], ...term.covers], HEAVY = { ...REF, mass: 1600, cgHeight: 0.5 }, both = (h: number): Heights => ({ f: h, r: h });
const HIGH = [-0.05, 0, 0.05, 0.1, 0.2, 0.3, REF.cgHeight];

describe("摆臂：几何", () => {
  test("车高的全部范围，侧倾中心和外倾变化都和装配算的一样", () => {
    for (const f of RIDE.f) for (const r of RIDE.r) { const s = { "ride.f": f, "ride.r": r }, car = buildCar({ ...DEFAULT_SETUP, ...s }), h = heightsOf(s); for (const a of AXLES) expect(h[a]).toBeCloseTo(car.axle[a].rollCenter, 9); }
    for (const up of [-0.03, -0.02, 0, 0.02, 0.03]) expect(Math.abs(tiltAt(up) - camberGainAt(up))).toBeLessThan(2e-4);
  });
  test("真的把车轮抬一点，接地点挪的就是 η，倒的就是 1/x_O", () => {
    // 接地点固定在车轮上，用两个球头的位置定出车轮的位置，不借用瞬心
    const step = 1e-4, { lower, upper } = armsAt(), swing = (arm: typeof lower, up: number) => { const long = Math.hypot(arm.ball.across - arm.pivot.across, arm.ball.up - arm.pivot.up), y = arm.ball.up + up; return { across: arm.pivot.across - Math.sqrt(long ** 2 - (y - arm.pivot.up) ** 2), up: y }; };
    const foot = (up: number) => {
      const b = swing(lower, up), long = Math.hypot(upper.ball.across - lower.ball.across, upper.ball.up - lower.ball.up); let lo = up - 0.01, hi = up + 0.01;
      for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2, t = swing(upper, mid); if (Math.hypot(t.across - b.across, t.up - b.up) > long) hi = mid; else lo = mid; }
      const t = swing(upper, lo), turn = Math.atan2(t.across - b.across, t.up - b.up) - Math.atan2(upper.ball.across - lower.ball.across, upper.ball.up - lower.ball.up), c = Math.cos(turn), s = Math.sin(turn), x = -lower.ball.across, y = -lower.ball.up;
      return { across: b.across + x * c + y * s, up: b.up - x * s + y * c, turn };
    };
    const a = foot(-step), b = foot(step), rise = b.up - a.up; expect(-(b.across - a.across) / rise).toBeCloseTo(centreAt().push, 4); expect((b.turn - a.turn) / rise).toBeCloseTo(centreAt().tilt, 3);
  });
  test("两臂都水平时 η 是零；上摆臂车身端越低，侧倾中心越高；臂加长一倍，侧倾中心跑得慢", () => {
    const flat = (up: number) => ({ ball: { across: 0.1, up }, pivot: { across: 0.5, up } }); expect(centreOf(flat(0.17), flat(0.5))).toEqual({ tilt: 0, push: 0 });
    const row = [500, 485, 470, 455, 440, 420].map(pivotHeight); row.slice(1).forEach((h, i) => expect(h).toBeGreaterThan(row[i]!)); expect(pivotHeight(pivotFor(GOAL))).toBeCloseTo(GOAL, 9);
    const moved = (long: number) => { const { lower, upper } = armsAt(), at = (up: number) => { const arm = ({ ball, pivot }: typeof lower) => ({ ball, pivot: { across: ball.across + (pivot.across - ball.across) * long, up: ball.up + (pivot.up - ball.up) * long + up } }); return centreOf(arm(lower), arm(upper)).push; }; return at(0.01) - at(-0.01); };
    expect(moved(2)).toBeLessThan(moved(1) * 0.7); expect(moved(1)).toBeGreaterThan(0);
  });
  test("车身每降 1 mm，侧倾中心降得更多；车身歪了以后，外侧 η 变小、内侧变大", () => {
    for (const up of [-0.03, -0.01, 0.01, 0.03]) expect((drawnHeight(up) - drawnHeight()) / up).toBeGreaterThan(1.2);
    expect(pushRolled(0, "out")).toBeCloseTo(centreAt().push, 6); expect(pushRolled(0.017, "out")).toBeLessThan(centreAt().push); expect(pushRolled(0.017, "in")).toBeGreaterThan(centreAt().push);
    expect(solveCorner(0, 0).ball[1]).toBeCloseTo(armsAt().lower.ball.up, 6);
  });
  test("对下摆臂的力另算一遍：两根摆臂和弹簧的力，加上地面的力，合起来是零", () => {
    const { force, short } = squeeze(), { outer: F, load: N } = jackOf("f", simple().limit), { lower, upper } = armsAt(), drop = (upper.ball.up - upper.pivot.up) / (upper.pivot.across - upper.ball.across), pull = force - F;
    // 对接地点取力矩：弹簧和上摆臂的竖直分力，下球头那里一起顶住
    const down = N - drop * pull; expect(force * lower.ball.up - pull * upper.ball.up - down * lower.ball.across - drop * pull * upper.ball.across).toBeCloseTo(0, 6);
    expect(force).toBeGreaterThan(F); expect(short * 50).toBeLessThan(atLimit(at()).travel[1]);
  });
});

describe("摆臂：放回整车", () => {
  test("只要没压到缓冲块，车高、弹簧、杆的全部范围里小模型都和引擎对得上；差得多的，都压到了", () => {
    let hits = 0, worst = 0;
    for (const car of [REF, HEAVY]) for (const f of RIDE.f) for (const r of RIDE.r) for (const [bf, br] of BARS) for (const [sf, sr] of SPRINGS) {
      const setup = { "ride.f": f, "ride.r": r, "arb.f": bf, "arb.r": br, "spring.f": sf, "spring.r": sr }, e = engine(at(setup, car), mine), off = Math.abs(simple(undefined, setup, car).balance - e.balance), c = carOf(at(setup, car));
      const { travel } = stanceOf({ ...c, aero: { ...c.aero, areas: () => ({ ...c.aero.areas(0.06, 0.09), f: 0, r: 0 }) } })(1, 0, e.limit * G), hit = AXLES.some((a, i) => [0, 1].some((k) => c.axle[a].bumpStop(travel[i * 2 + k]! / c.axle[a].motionRatio) > 0));
      if (hit) hits++; else { expect(off).toBeLessThanOrEqual(term.within); if (car === REF) worst = Math.max(worst, off); }
    }
    expect(hits).toBeGreaterThan(0); expect(worst).toBeLessThan(0.001);
  });
  test("车身歪多少、每根轴搬多少，和引擎一样", () => {
    for (const setup of [{}, { "ride.f": 50, "ride.r": 105 }, { "arb.f": 6, "spring.r": 280 }] as Partial<Setup>[]) {
      const c = carOf(at(setup)), s = stanceOf({ ...c, aero: { ...c.aero, areas: () => ({ ...c.aero.areas(0.06, 0.09), f: 0, r: 0 }) } })(1, 0, G), car = { ...REF, cgHeight: c.body.cgHeight }, m = splitOf(heightsOf(setup), setup, car);
      expect(s.roll / m.roll).toBeCloseTo(1, 3); expect((s.load[1] - s.load[0]) / 2 / m.moved.f).toBeCloseTo(1, 3); expect((s.load[3] - s.load[2]) / 2 / m.moved.r).toBeCloseTo(1, 3);
    }
  });
  test("前面抬高一定往推头走，后面抬高一定往甩尾走：小模型和三个弯的完整计算", () => {
    for (const balance of [(hc: Heights) => simple(hc).balance, (hc: Heights) => splitOf(hc).share, ...RADII.map((R) => (hc: Heights) => full(hc, {}, R).balance)]) {
      const front = HIGH.map((f) => balance({ f, r: STOCK.r })), rear = HIGH.map((r) => balance({ f: STOCK.f, r }));
      front.slice(1).forEach((b, i) => expect(b).toBeGreaterThan(front[i]!)); rear.slice(1).forEach((b, i) => expect(b).toBeLessThan(rear[i]!));
    }
  });
  test("一起抬高：λ 走向重量的比例，杆越来越没用；车头重、前面软的车方向相反", () => {
    const nose = { ...REF, frontWeight: 0.62 }, soft = { "spring.f": 160, "arb.f": 1, "arb.r": 7, "spring.r": 280 };
    const down = HIGH.map((h) => splitOf(both(h)).share), up = HIGH.map((h) => splitOf(both(h), soft, nose).share); down.slice(1).forEach((x, i) => expect(x).toBeLessThan(down[i]!)); up.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(up[i]!));
    const swing = HIGH.map((h) => splitOf(both(h), { "arb.f": STEPS.f, "arb.r": 1 }).share - splitOf(both(h), { "arb.f": 1, "arb.r": STEPS.r }).share); swing.slice(1).forEach((x, i) => expect(x).toBeLessThan(swing[i]!)); expect(Math.abs(swing.at(-1)!)).toBeLessThan(1e-3);
    // 轮胎也压不扁的时候，正好按重量分，车一点不歪
    expect(Math.abs(down.at(-1)! - REF.frontWeight)).toBeLessThan(0.01);
  });
  test("越高歪得越少，放到地面以下歪得更多；抬升和横着蹭都跟着变大，后面被抬得多", () => {
    const roll = HIGH.map((h) => splitOf(both(h)).roll); roll.slice(1).forEach((x, i) => expect(x).toBeLessThan(roll[i]!));
    const rise = HIGH.map((h) => jackOf("r", simple(both(h)).limit, both(h)).rise); rise.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(rise[i]!)); expect(rise[0]).toBeLessThan(0); expect(rise[1]).toBeCloseTo(0, 12);
    const n = simple().limit; expect(jackOf("r", n).rise).toBeGreaterThan(jackOf("f", n).rise); const f = jackOf("f", n); expect(f.outer + f.inner).toBeCloseTo(n * weight("f"), 6);
  });
  test("近似的 λ 和不近似的差不到 0.003；两个高度的比例对了，摆臂就不动 λ，三个弯的完整计算也几乎回到原样", () => {
    const kept = (a: "f" | "r") => { const { both: K, real } = rollStiffness(a); return real / K; }, Q = (a: "f" | "r", h: number) => (kept(a) * weight(a) * h) / (REF.mass * G * REF.cgHeight), l = withoutArms();
    for (const f of [0, 0.05, 0.1, 0.145]) for (const r of [0, 0.05, 0.1, 0.15]) expect(Math.abs(l + (1 - l) * Q("f", f) - l * Q("r", r) - splitOf({ f, r }).share)).toBeLessThan(0.003);
    expect((1 - l) * Q("f", evenFront())).toBeCloseTo(l * Q("r", GOAL), 9); expect(evenFront() / GOAL).toBeGreaterThan(1.7); const e = rates(carOf(at())); expect((e.roll.f / weight("f")) / (e.roll.r / weight("r"))).toBeCloseTo(evenFront() / GOAL, 6);
    for (const R of RADII) { const none = full(both(0), {}, R).balance; expect(Math.abs(full(EVEN, {}, R).balance - none)).toBeLessThan(0.003); expect(full(STOCK, {}, R).balance).toBeLessThan(none - 0.004); }
    for (const R of RADII) expect(full(STOCK, {}, R).balance).toBeCloseTo(engine(at({}, REF, R)).balance, 9);
  });
  test("摆臂那一份该用这根轴真正出的侧向力：换进引擎里重新算，弯中几乎不变，入弯和出弯差零点几个点，没有一格变号", () => {
    const car = carOf(at()), { mass, frontWeight, track } = car.body, part = { f: mass * frontWeight, r: mass * (1 - frontWeight) }, tyres = tyresOf(car);
    // 引擎按重量给每根轴的侧向力。把侧倾中心按“真正的力是它的几倍”放大，摆臂传走的就是真正的那一份
    const fed = (F: Record<"f" | "r", number>, ay: number) => { const axle = (a: "f" | "r") => ({ ...car.axle[a], rollCenter: (car.axle[a].rollCenter * F[a]) / (part[a] * ay) }); return tyresOf({ ...car, axle: { f: axle("f"), r: axle("r") } }); };
    const move = { entry: [] as number[], mid: [] as number[], exit: [] as number[] };
    solve(DEFAULT_SETUP).table.forEach((row, i) => { for (const phase of ["entry", "mid", "exit"] as const) {
      const f = sampleAt(drive(car, CORNERS[i]!), row.cells[phase].at), v2 = f.speed ** 2, curvature = f.ay / v2, moment = (k: number) => ({ curvature, curvatureRate: (f.yawAccel - f.ax * curvature) / v2, v2: v2 * k, ax: f.ax * k });
      const edge = (a: "f" | "r", real: boolean) => { let lo = 0.6, hi = 2.2; for (let j = 0; j < 30; j++) { const k = (lo + hi) / 2, m = moment(k); let t = tyres(m); if (real) for (let q = 0; q < 4; q++) t = fed(t.now.fy, f.ay * k)(m); if (t.slide(a) < 1) lo = k; else hi = k; } return lo; };
      const was = edge("r", false) / edge("f", false) - 1, now = edge("r", true) / edge("f", true) - 1; move[phase].push(now - was); expect(Math.sign(now)).toBe(Math.sign(was));
      // 直接差的那一份载荷转移：入弯最多几十牛，弯中二十几牛
      const { fy } = tyres(moment(1)).now, direct = AXLES.map((a) => Math.abs(((fy[a] - part[a] * f.ay) * car.axle[a].rollCenter) / track)); for (const d of direct) expect(d).toBeLessThan(phase === "entry" ? 65 : 30);
    } });
    // 引擎真的没有跟着改：差速器换了，两根轴的侧向力变了，四个轮子压着的一点没变
    const slow = { curvature: 1 / 20, curvatureRate: 0, v2: 1.2 * G * 20, ax: 0 }, a = tyres(slow), b = tyresOf({ ...car, drive: { ...car.drive, diff: { preload: 0, power: 0, coast: 0 } } })(slow); expect(a.now.fy.f - b.now.fy.f).toBeGreaterThan(200); expect(a.load).toEqual(b.load);
    for (const x of move.mid) expect(Math.abs(x)).toBeLessThan(0.002);
    for (const x of move.entry) { expect(x).toBeGreaterThan(0.004); expect(x).toBeLessThan(0.009); } for (const x of move.exit) { expect(x).toBeLessThan(0); expect(x).toBeGreaterThan(-0.006); } expect(Math.min(...move.exit)).toBeLessThan(-0.004);
  });
  test("前面比后面高，不等于前轴多分；抬高前面，前轴才比原来多分", () => {
    const none = splitOf(both(0)).share; expect(splitOf({ f: 0.1, r: GOAL }).share).toBeLessThan(none); expect(splitOf({ f: 0.1, r: GOAL }).share).toBeGreaterThan(splitOf(STOCK).share);
  });
  test("最后几条建议：降车身几乎不减侧倾；只降一头的方向；降 10 mm 抵不上前杆从默认挪一格", () => {
    // 车身高度也会改重心高，这里用装配算的重心
    const ride = (f: number, r: number) => { const s = { "ride.f": f, "ride.r": r }, car = { ...REF, cgHeight: buildCar({ ...DEFAULT_SETUP, ...s }).body.cgHeight }; return { roll: rollAngle(1, s, car), moved: splitOf(heightsOf(s), s, car).all }; }, now = ride(60, 90);
    expect(buildCar({ ...DEFAULT_SETUP, "ride.f": 50, "ride.r": 80 }).body.cgHeight).toBeLessThan(REF.cgHeight); expect(Math.abs(ride(50, 80).roll / now.roll - 1)).toBeLessThan(0.02); expect(ride(50, 80).moved).toBeLessThan(now.moved);
    for (const f of [40, 50]) expect(shareOf({ "ride.f": f })).toBeLessThan(shareOf()); for (const r of [60, 70, 80]) expect(shareOf({ "ride.r": r })).toBeGreaterThan(shareOf());
    const lower = Math.abs(shareOf({ "ride.f": 50 }) - shareOf()); for (const b of [BAR - 1, BAR + 1]) expect(Math.abs(shareOf({ "arb.f": b }) - shareOf())).toBeGreaterThan(lower);
  });
  test("检查：手算四舍五入也能过，滑块停在最近的一档也对得上", () => {
    for (const v of [444, 445, 447]) expect(mark(checks.pivot, v).ok).toBe(true); for (const v of [143, 145, 147]) expect(mark(checks.height, v).ok).toBe(true);
    expect(Math.abs(pivotHeight(445) - GOAL)).toBeLessThan(5e-4); expect(Math.abs(splitOf(EVEN).share - splitOf(both(0)).share)).toBeLessThan(1e-3);
  });
});

test("摆臂：线条图里，零件和力的箭头都在画面以内", () => {
  for (const { id } of ACTS) { const view = viewOf(id), see = project(view), wide = view.half[0] / view.half[1]; for (const { at: line } of strokes(id).filter((s) => s.as)) for (const p of line) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(1); expect(Math.abs(x)).toBeLessThan(wide); } }
});
