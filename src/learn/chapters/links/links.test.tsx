import { describe, expect, test } from "bun:test";
import { buildCar, camberGainAt, solve, solveCorner } from "../../../assembly/index.ts";
import { drive, rates, sampleAt, stanceOf, tyresOf } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, GT3, type Setup } from "../../../library/index.ts";
import { loads, loadsWith } from "../../model/car.ts";
import { at, atLimit, carOf, engine, type CauseId } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, REF } from "../../model/reference.ts";
import { checkChapter, drawAt, mixed, reader, render } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import arb, { STEPS } from "../arb/index.ts";
import spring, { cornerMass, shareOf as withoutArms } from "../spring/index.ts";
import { centreOf } from "./arms.ts";
import { armsAt, AXLES, bare, centreAt, drawnHeight, EVEN, evenFront, full, GOAL, handed, heightsOf, HUB, jackOf, lowered, ownOf, partOf, PIVOT, pivotCentre, pivotFor, pivotHeight, pushRolled, rollAngle, shareOf, sidesOf, simple, splitOf, squeeze, STOCK, term, tiltAt, TOGETHER, REAR, weight, type Heights } from "./model.ts";
import { moment, movedPerNewton, rollPerG } from "./split.ts";
import { at as spot, Centre, ETA, FAR, HC as DRAWN, HIGH as UPO, LOW, PILES, TILTED, UP, WHEELS, Work } from "./axle.tsx";
import { Point } from "./figures.tsx";
import { start } from "./start.ts";
import { CANCEL, LEVEL, RIGHT, STILL, trials } from "./trials.ts";
import { ACTS, GOAL as LIFTED, liftAt, strokes, viewAt, viewOf } from "./view3d.ts";
import { Carry, Design, Even, High, Lift, linkage, MEAN, Own, PAIRS, Parts, Ride, Used } from "./whole.tsx";

checkChapter("links", {
  said: {
    B: "+2.3%", Qf: "0.060", Qr: "0.097", by: "486 N", hub: "0.35 m", MuF: "265", MuR: "238", ownPart: "8%", lamOwn: "0.576", flung: "214 N", drawn: "45 mm", e130: "+6.6%", e20: "+16.4%", e55: "+13.4%", eta: "0.053", even: "145 mm", force: "10 kN", goalO: "1.80 m", high: "200 mm", keptF: "60%", keptR: "71%",
    lam: "0.552", lamP: "0.584", leaning: "41 mm", low20: "18 mm", offBy: "0.01", out10: "0.5 mm", outF: "8259 N", outN: "6141 N", perMm: "1.4", pivot: "445 mm", rcF: "50 mm", rcR: "80 mm", rise0: "0 mm", riseHigh: "8 mm", riseNow: "3 mm", riseTop: "18 mm",
    roll: "0.88°", roll0: "0.98°", rollHigh: "0.69°", rollLow: "1.05°", rollTop: "0.37°", s130: "+4.0%", s20: "+14.5%", s55: "+10.6%", scrub0: "0 mm", scrubHigh: "7 mm", scrubNow: "3 mm", scrubTop: "15 mm", short: "0.1 mm",
    swing0: "0.072", swingHigh: "0.040", swingNow: "0.061", swingTop: "0.002", tiltLow: "0.22°", tiltNow: "0.32°", tiltUp: "0.14°", tiltWas: "0.18°", top: "430 mm", travel: "11 mm", up20: "73 mm", upR: "521 N", weightF: "0.48", wheelKg: "45 kg", wheelN: "441 N", xO: "3.18 m", yO: "0.17 m",
    z130: "+6.5%", z20: "+15.9%", z55: "+12.9%",
  },
  given: ["GT7", "30 mm", "1 g", "10 mm", "20 mm", "50 mm", "1 米", "1°", "1 mm", "1 平方厘米", "1 N", "0.1 个点", "0 是前后", "横轴的 0", "地面是 0", "一整条是 1", "从 0 到 1"],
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
  test("压在地上的，等于弹簧和杆、摆臂、车轮自己的重量、车轮自己往外甩的四份；重量左右一样，相减就没了", async () => {
    const own = GT3.body.value.unsprung * G, n = simple().limit;
    for (const a of AXLES) {
      const { outer, inner, load, push } = jackOf(a, n), W = weight(a), rest = cornerMass(a) * G, { moved, arms, own: flung } = splitOf(), thrown = n * flung[a], springs = n * (moved[a] - arms[a] - flung[a]), U = push * (outer - inner);
      // 摆臂把车身抬起来一点，弹簧少扛的一份左右平分（block jack）；引擎不算
      const S = { out: rest + springs - U / 2, in: rest - springs - U / 2 }, N = { out: load, in: W - load };
      expect(W / 2 - rest).toBeCloseTo(own, 6); expect(N.out - S.out - push * outer - thrown).toBeCloseTo(own, 6); expect(N.in - S.in + push * inner + thrown).toBeCloseTo(own, 6);
      expect((N.out - N.in) / 2).toBeCloseTo((S.out - S.in) / 2 + (push * (outer + inner)) / 2 + thrown, 6);
    }
    const page = (await render("links")).replace(/<[^>]+>/g, ""); expect(page).toContain("先把车轮当成没有质量"); expect(page).toContain("是车轮自己的重量"); expect(page).toContain("是它自己往外甩压过来的");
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
  test("车轮自己的离心力：重心高 HUB 和引擎用的是同一个数，和侧倾中心一样高时就不另外搬", () => {
    // 弹簧、杆、轮胎的软硬都不变，只让车轮有质量或者没有：直接搬过去的那一份，弹簧和杆就少扳一份
    const free = (hc: number, unsprung: number) => { const c = carOf(at()), s = stanceOf({ ...c, body: { ...c.body, unsprung }, axle: { f: { ...c.axle.f, rollCenter: hc }, r: { ...c.axle.r, rollCenter: hc } } })(0, 0, G); return (s.load[1] - s.load[0]) / 2; };
    const { unsprung } = GT3.body.value;
    for (const hc of [0, 0.08, HUB]) {
      const small = (own: boolean) => { const { f, r } = sidesOf({ f: hc, r: hc }), a = own ? f : { ...f, own: 0 }, b = own ? r : { ...r, own: 0 }; return moment(a, rollPerG(a, b, REF.cgHeight)) / REF.track; };
      expect(Math.abs(free(hc, unsprung) - free(hc, 0) - (small(true) - small(false)))).toBeLessThan(0.3); expect(Math.abs(ownOf(HUB))).toBeLessThan(1e-9);
    }
    // 前轴比后轴硬：每根轴的弹簧和杆少扳的不一样，前轴一共反而少搬一点
    expect(free(0, unsprung) - free(0, 0)).toBeLessThan(-5);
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
    const swing = HIGH.map((h) => splitOf(both(h), { "arb.f": STEPS.f, "arb.r": 1 }).share - splitOf(both(h), { "arb.f": 1, "arb.r": STEPS.r }).share); swing.slice(1).forEach((x, i) => expect(x).toBeLessThan(swing[i]!)); expect(Math.abs(swing.at(-1)!)).toBeLessThan(2e-3);
    // 轮胎也压不扁的时候，正好按重量分，车一点不歪
    expect(Math.abs(down.at(-1)! - REF.frontWeight)).toBeLessThan(0.01);
  });
  test("越高歪得越少，放到地面以下歪得更多；抬升和横着蹭都跟着变大，后面被抬得多", () => {
    const roll = HIGH.map((h) => splitOf(both(h)).roll); roll.slice(1).forEach((x, i) => expect(x).toBeLessThan(roll[i]!));
    const rise = HIGH.map((h) => jackOf("r", simple(both(h)).limit, both(h)).rise); rise.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(rise[i]!)); expect(rise[0]).toBeLessThan(0); expect(rise[1]).toBeCloseTo(0, 12);
    const n = simple().limit; expect(jackOf("r", n).rise).toBeGreaterThan(jackOf("f", n).rise); const f = jackOf("f", n); expect(f.outer + f.inner).toBeCloseTo(n * weight("f"), 6);
  });
  test("近似的 λ 和不近似的差不到 0.003；两个高度的比例对了，摆臂就不动 λ，三个弯的完整计算也大致回到原样，最多差半个点左右", () => {
    const Q = (a: "f" | "r", h: number) => partOf(a, { f: h, r: h }).Q, arms = (a: "f" | "r", h: number) => partOf(a, { f: h, r: h }).arms, l = withoutArms();
    for (const f of [0, 0.05, 0.1, 0.145]) for (const r of [0, 0.05, 0.1, 0.15]) expect(Math.abs(l + (1 - l) * Q("f", f) - l * Q("r", r) - splitOf({ f, r }).share)).toBeLessThan(0.003);
    expect((1 - l) * arms("f", evenFront())).toBeCloseTo(l * arms("r", GOAL), 9); expect(evenFront() / GOAL).toBeGreaterThan(1.7); const e = rates(carOf(at())); expect((e.roll.f / weight("f")) / (e.roll.r / weight("r"))).toBeCloseTo(evenFront() / GOAL, 6);
    for (const R of RADII) { const none = full(both(0), {}, R).balance; const left = Math.abs(full(EVEN, {}, R).balance - none); expect(left).toBeLessThan(0.006); expect(full(STOCK, {}, R).balance).toBeLessThan(none - 0.004); expect(left).toBeLessThan((none - full(STOCK, {}, R).balance) / 2); }
    for (const R of RADII) expect(full(STOCK, {}, R).balance).toBeCloseTo(engine(at({}, REF, R)).balance, 9);
  });
  test("不经过弹簧的占几成：两根轴的加起来，正好是弹簧和杆少扳的；车轮自己那一份前后差不多，把 λ 往一半拉，摆臂再往后轴拉", () => {
    for (const hc of [STOCK, both(0), EVEN]) { const { f, r } = sidesOf(hc), lift = REF.mass * G * REF.cgHeight; expect(rollPerG(f, r, REF.cgHeight) * (f.Kx + r.Kx - (lift - f.W * f.hc - r.W * r.hc))).toBeCloseTo(lift * (1 - partOf("f", hc).Q - partOf("r", hc).Q), 6); }
    const { f, r } = { f: ownOf(STOCK.f), r: ownOf(STOCK.r) }; expect(Math.abs(f / r - 1)).toBeLessThan(0.15); expect(bare()).toBeLessThan(withoutArms() - 0.005); expect(bare()).toBeGreaterThan(0.5); expect(shareOf()).toBeLessThan(bare() - 0.01);
  });
  test("前轴比按重量分的多出几百牛时，小模型多搬多少载荷，和引擎一样；没有换进摆臂，就什么也不变", () => {
    for (const [bars, hc] of [[{}, STOCK], [{ "arb.f": 7, "arb.r": 1 }, STOCK], [{}, { f: 0.145, r: 0.08 }], [{}, { f: 0.05, r: 0.15 }]] as const) {
      // 车身不歪出去、没有空气时，小模型和引擎算的是同一件事
      const where = at(bars), car = carOf(where), still = stanceOf({ ...car, axle: { f: { ...car.axle.f, rollCenter: hc.f }, r: { ...car.axle.r, rollCenter: hc.r } } }), { f, r } = sidesOf(hc, bars), per = movedPerNewton(f, r, REF.cgHeight, REF.track);
      const by = (extra: number) => { const a = still(0, 0, G, extra).load, b = still(0, 0, G).load; return { f: (a[1] - a[0] - b[1] + b[0]) / 2, r: (a[3] - a[2] - b[3] + b[2]) / 2 }; };
      for (const extra of [-600, 300]) for (const a of AXLES) expect(Math.abs(by(extra)[a] - per[a] * extra)).toBeLessThan(0.2);
      if (hc === STOCK) for (const [terms, moves] of [[[arb.model!, spring.model!, term], true], [[arb.model!, spring.model!], false]] as const) {
        const m = grow(terms, where), a = loadsWith(m, 1, 300), b = loads(m, 1); expect(a.fo - b.fo).toBeCloseTo(moves ? per.f * 300 : 0, 6); expect(a.ro - b.ro).toBeCloseTo(moves ? per.r * 300 : 0, 6);
      }
    }
  });
  test("摆臂那一份用的是这根轴真正出的侧向力：引擎里改回按重量分，弯中几乎不变，入弯和出弯差零点几个点，没有一格变号", () => {
    const car = carOf(at()), { mass, frontWeight, track } = car.body, part = { f: mass * frontWeight, r: mass * (1 - frontWeight) }, tyres = tyresOf(car);
    // 引擎用真正的侧向力。把侧倾中心按“重量那一份是它的几倍”缩放，摆臂传走的就变回按重量分的那一份
    const plain = (F: Record<"f" | "r", number>, ay: number) => { const axle = (a: "f" | "r") => ({ ...car.axle[a], rollCenter: (car.axle[a].rollCenter * part[a] * ay) / F[a] }); return tyresOf({ ...car, axle: { f: axle("f"), r: axle("r") } }); };
    const move = { entry: [] as number[], mid: [] as number[], exit: [] as number[] };
    solve(DEFAULT_SETUP).table.forEach((row, i) => { for (const phase of ["entry", "mid", "exit"] as const) {
      const f = sampleAt(drive(car, CORNERS[i]!), row.cells[phase].at), v2 = f.speed ** 2, curvature = f.ay / v2, moment = (k: number) => ({ curvature, curvatureRate: (f.yawAccel - f.ax * curvature) / v2, v2: v2 * k, ax: f.ax * k });
      const edge = (a: "f" | "r", real: boolean) => { let lo = 0.6, hi = 2.2; for (let j = 0; j < 30; j++) { const k = (lo + hi) / 2, m = moment(k); let t = tyres(m); if (!real) for (let q = 0; q < 4; q++) t = plain(t.now.fy, f.ay * k)(m); if (t.slide(a) < 1) lo = k; else hi = k; } return lo; };
      const was = edge("r", false) / edge("f", false) - 1, now = edge("r", true) / edge("f", true) - 1; move[phase].push(now - was); expect(Math.sign(now)).toBe(Math.sign(was));
      // 直接差的那一份载荷转移：入弯最多几十牛，弯中二十几牛
      const { fy } = tyres(moment(1)).now, direct = AXLES.map((a) => Math.abs(((fy[a] - part[a] * f.ay) * car.axle[a].rollCenter) / track)); for (const d of direct) expect(d).toBeLessThan(phase === "entry" ? 65 : 30);
    } });
    // 差速器换了，两根轴的侧向力变了，四个轮子压着的也跟着变一点；一共压着多少不变
    const slow = { curvature: 1 / 20, curvatureRate: 0, v2: 1.2 * G * 20, ax: 0 }, a = tyres(slow), b = tyresOf({ ...car, drive: { ...car.drive, diff: { preload: 0, power: 0, coast: 0 } } })(slow); expect(a.now.fy.f - b.now.fy.f).toBeGreaterThan(200); const by = a.load.map((n, i) => n - b.load[i]!); expect(Math.max(...by.map(Math.abs))).toBeGreaterThan(5); expect(Math.max(...by.map(Math.abs))).toBeLessThan(40); expect(Math.abs(by.reduce((x, y) => x + y))).toBeLessThan(0.1);
    for (const x of move.mid) expect(Math.abs(x)).toBeLessThan(0.003);
    for (const x of move.entry) { expect(x).toBeGreaterThan(0.003); expect(x).toBeLessThan(0.009); } for (const x of move.exit) { expect(x).toBeLessThan(0); expect(x).toBeGreaterThan(-0.006); } expect(Math.min(...move.exit)).toBeLessThan(-0.004);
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
  test("设定：手算出来的高度，滑块停在最近的一档也对得上", () => {
    expect(RIGHT).toBe(445); expect(Math.abs(pivotHeight(RIGHT) - GOAL)).toBeLessThan(5e-4); expect(Math.abs(pivotFor(GOAL) - RIGHT)).toBeLessThan(1); expect(Math.abs(splitOf(EVEN).share - splitOf(both(0)).share)).toBeLessThan(1e-3);
  });
});

test("摆臂：线条图里，零件和力的箭头都在画面以内", () => {
  for (const { id } of ACTS) { const view = viewOf(id), see = project(view), wide = view.half[0] / view.half[1]; for (const { at: line } of strokes(id).filter((s) => s.as)) for (const p of line) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(1); expect(Math.abs(x)).toBeLessThan(wide); } }
});

describe("摆臂：实验里的那句话", () => {
  const two = (s: string) => expect([s, s.match(/。/g)?.length, s.endsWith("。")]).toEqual([s, 2, true]);
  test("挪上摆臂：滑块的每一档，O 的远近、侧倾中心的高低、摆臂传多少、车身歪多少都说对", () => {
    const { tell } = trials.pivot!, was = { far: 1 / pivotCentre(PIVOT).tilt, h: pivotHeight(PIVOT) }, roll = (h: number) => splitOf({ f: STOCK.f, r: h }).roll;
    for (let pivot = 420; pivot <= 520; pivot += 5) {
      const s = tell({ ...start, pivot }), O = pivotCentre(pivot), h = pivotHeight(pivot), says = (word: RegExp) => word.test(s); two(s);
      if (pivot === PIVOT) { expect(1 / O.tilt).toBeGreaterThan(REF.track); expect(h).toBeLessThan(0.05); expect(says(/另一侧外面.*很低/)).toBe(true); continue; }
      expect([pivot, says(/O 靠近/), says(/跑得更远/), says(/无穷远/), says(/车轮外侧/)]).toEqual([pivot, O.tilt > 0 && 1 / O.tilt < was.far, O.tilt > 1e-9 && 1 / O.tilt > was.far, Math.abs(O.tilt) < 1e-9, O.tilt < -1e-9]);
      expect([pivot, says(/升高/), says(/降低/), says(/到地面上/), says(/地面以下/)]).toEqual([pivot, h > was.h, h < was.h && h > 1e-9, Math.abs(h) < 1e-9, h < -1e-9]);
      expect([pivot, says(/多传走/), says(/少传走/), says(/都不传/), says(/帮着掀/)]).toEqual([pivot, h > was.h, h < was.h && h > 1e-9, Math.abs(h) < 1e-9, h < -1e-9]);
      expect([pivot, says(/歪得更少/), says(/歪得更(多|厉害)/)]).toEqual([pivot, roll(h) < roll(was.h), roll(h) > roll(was.h)]);
    }
  });
  test("两个侧倾中心：滑块的全部范围，摆臂、弹簧、前轴分走几成、平衡都说对，完整计算也同意方向", () => {
    const { tell } = trials.height!, was = splitOf(), b0 = simple(STOCK).balance, full0 = RADII.map((R) => full(STOCK, {}, R).balance), held = (x: typeof was, a: "f" | "r") => x.moved[a] - x.arms[a] - x.own[a];
    const grid: Heights[] = Object.values(trials.height!.presets).map((p) => p.set.hc!); for (let f = -50; f <= 430; f += 20) for (let r = -50; r <= 430; r += 20) grid.push({ f: f / 1000, r: r / 1000 });
    let still = 0, cancel = 0, mixed = 0, differ = 0;
    grid.forEach((hc, i) => {
      const s = tell({ ...start, hc }), now = splitOf(hc), by = now.share - was.share, ctx = `${hc.f} ${hc.r} ${s}`; two(s); if (hc.f === STOCK.f && hc.r === STOCK.r) return;
      const [did, end] = s.split("。") as [string, string], ok = (x: boolean) => expect([ctx, x]).toEqual([ctx, true]);
      if (/掀车/.test(did)) for (const [a, name] of [["f", "前轴"], ["r", "后轴"]] as const) ok(did.includes(name) === now.arms[a] < 0);
      else if (/一点都不传/.test(did)) ok(now.arms.f === 0 && now.arms.r === 0);
      else if (/^两头/.test(did)) { const k = /都多传/.test(did) ? 1 : -1; for (const a of AXLES) { ok(Math.sign(now.arms[a] - was.arms[a]) === k); ok(Math.sign(held(now, a) - held(was, a)) === -k); } ok(did.includes(k > 0 ? "弹簧和杆少" : "弹簧和杆多")); }
      else if (/^前轴的摆臂.传一份/.test(did)) { ok(did.includes(now.arms.f > was.arms.f ? "前轴的摆臂多" : "前轴的摆臂少")); ok(did.includes(now.arms.r > was.arms.r ? "后轴的多" : "后轴的少")); }
      else { const a = did[0] === "前" ? "f" : "r", other = a === "f" ? "r" : "f"; ok(now.arms[other] === was.arms[other]); ok(did.includes(now.arms[a] > was.arms[a] ? "摆臂多" : "摆臂少")); ok(did.includes(held(now, a) < held(was, a) ? "弹簧和杆少" : "弹簧和杆多")); }
      const real = i < 5 || i % 7 === 0 ? RADII.map((R, k) => full(hc, {}, R).balance - full0[k]!) : [], small = simple(hc).balance - b0;
      if (/要看弯有多快/.test(end)) { mixed++; ok(Math.abs(by) < 0.02 && Math.sign(hc.f - STOCK.f) === Math.sign(hc.r - STOCK.r)); for (const x of real) ok(Math.abs(x) < 0.025); if (new Set(real.map(Math.sign)).size > 1) differ++; const lean = Math.round((now.roll / was.roll - 1) * 100); ok(Number(end.match(/(\d+)%/)![1]) === Math.abs(lean) && end.includes(lean < 0 ? "少歪" : "多歪")); return; }
      if (/几乎不动/.test(end)) { still++; ok(Math.abs(by) < STILL); for (const x of [small, ...real]) ok(Math.abs(x) < 0.01); const lean = Math.round((now.roll / was.roll - 1) * 100), n = Number(end.match(/(\d+)%/)?.[1] ?? 0); ok(/几乎一样/.test(end) ? Math.abs(lean) <= 1 : n === Math.abs(lean) && end.includes(lean < 0 ? "少歪" : "多歪")); return; }
      for (const x of [by, small, ...real]) ok(end.includes(x > 0 ? "推头" : "甩尾"));
      if (/抵消/.test(end)) { cancel++; ok(Math.abs(now.share - bare()) < CANCEL && now.arms.f > 0 && now.arms.r > 0); } else ok(end.includes(by > 0 ? "前轴比原来多" : "前轴比原来少"));
    });
    expect(mixed).toBeLessThan(80); expect(differ).toBeGreaterThan(0); expect(still).toBeGreaterThan(1); expect(cancel).toBeGreaterThan(0);
    const first = tell(start); expect(first).toContain("10%"); expect(first).toContain("21%"); expect(was.share).toBeLessThan(bare()); for (const [k, R] of RADII.entries()) expect(full0[k]!).toBeLessThan(full(both(0), {}, R).balance);
  });
  test("设定名副其实：后轴的 80 mm、平行、一起抬而平衡不动", () => {
    expect(pivotHeight(LEVEL)).toBeCloseTo(0, 9); expect(handed(RIGHT)).toBe(GOAL); expect(REAR.f).toBe(STOCK.f); expect(REAR.r).toBeGreaterThan(STOCK.r); expect(EVEN.r).toBe(STOCK.r); expect(EVEN.f).toBeGreaterThan(STOCK.f);
    for (const a of AXLES) expect(TOGETHER[a]).toBeGreaterThan(STOCK[a] + 0.04); expect(Math.abs(splitOf(TOGETHER).share - splitOf().share)).toBeLessThan(5e-4);
    for (const R of RADII) expect(Math.abs(full(TOGETHER, {}, R).balance - full(STOCK, {}, R).balance)).toBeLessThan(0.004);
  });
  test("第一个实验挪动以后，后轴的高度交给第二个；没挪过就用实验室假设的，图下面写明是哪一个", async () => {
    expect(start.hc).toEqual(STOCK); expect(handed(PIVOT)).toBe(STOCK.r); for (let mm = 420; mm <= 520; mm += 5) if (mm !== PIVOT) expect(Math.abs(handed(mm) - pivotHeight(mm))).toBeLessThanOrEqual(5e-4);
    for (const { set } of trials.pivot!.presets) expect(set.hc!.r).toBe(handed(set.pivot!));
    const line = async (hands: object) => { const html = await render("links", reader({ links: hands })), from = html.slice(html.indexOf('id="links/fig-height"')); return from.match(/<p class="caveat">(后轴现在用.*?)<\/p>/)![1]!.replace(/<[^>]*>/g, ""); };
    expect(await line({})).toMatch(/80 mm.*假设.*45 mm/); expect(await line({ pivot: 500, hc: { f: 0.05, r: handed(500) } })).toMatch(/用 0 mm，是.*画出来的高度/); expect(await line({ hc: REAR })).toMatch(/150 mm，是滑块上放的/);
  });
});

describe("摆臂：定义图", () => {
  const PICTURES = { point: [<Point />, 2], work: [<Work />, 2], centre: [<Centre />, 3], used: [<Used />, 2], carry: [<Carry />, 2], parts: [<Parts />, 2], own: [<Own />, 1], even: [<Even />, 1], high: [<High />, 2], lift: [<Lift />, 2], design: [<Design />, 3], ride: [<Ride />, 1] } as const;
  /** t 这一刻看得见的字母 */
  const marksAt = (el: React.ReactNode, t: number) => {
    const open: boolean[] = [], marks: string[] = [];
    for (const [, close, attrs = ""] of drawAt(el, t).matchAll(/<(\/?)g((?:\s[^>]*)?)>/g)) { if (close) { open.pop(); continue; } open.push((open.at(-1) ?? true) && !/visibility="hidden"/.test(attrs) && !/\sopacity="0(\.0\d*)?"/.test(attrs)); const s = attrs.match(/data-s="links\/(\w+)"/)?.[1]; if (s && open.at(-1)) marks.push(s); }
    return marks;
  };
  test("每一屏都画得出来", () => { for (const [name, [el, n]] of Object.entries(PICTURES)) for (let t = 0; t < n; t++) expect([name, t, /NaN|undefined|Infinity/.test(drawAt(el, t))]).toEqual([name, t, false]); });
  test("换屏的时候，两屏的字不会同时出现", () => { for (const [name, [el, n]] of Object.entries(PICTURES)) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("要讲的量，在讲它的那一屏标出来", () => {
    const want: [keyof typeof PICTURES, number, string[]][] = [["point", 0, ["O"]], ["point", 1, ["O", "xO", "yO", "eta"]], ["work", 0, ["Nout", "Fout", "Sout", "Nin", "Fin", "Sin", "z"]], ["work", 1, ["O", "xO", "yO", "Nout", "Fout"]], ["centre", 0, ["D"]], ["centre", 1, ["O", "hc", "T"]], ["centre", 2, ["F", "hc"]], ["used", 0, ["hcf", "hcr"]], ["used", 1, ["eta"]], ["own", 0, ["mw", "hu", "hc", "Mu"]], ["carry", 0, ["K", "D", "n", "Mu"]], ["carry", 1, ["Qf", "Qr", "Q"]], ["parts", 0, ["hb", "h", "ph"]], ["parts", 1, ["lamp", "lam", "Qf", "Qr"]], ["lift", 0, ["U", "eta", "Fout", "Fin"]], ["lift", 1, ["eta"]]];
    for (const [name, t, ids] of want) { const marks = marksAt(PICTURES[name][0], t); expect([name, t, ids.filter((s) => !marks.includes(s))]).toEqual([name, t, []]); }
  });
  test("画出来的几何是对的：延长线交于 O，连线在中线上正好高 h_c，力的长短满足式子", () => {
    const on = (arm: typeof LOW | typeof UP) => arm.ball[1] + ((arm.pivot[1] - arm.ball[1]) / (arm.pivot[0] - arm.ball[0])) * (FAR - arm.ball[0]); expect(on(LOW)).toBeCloseTo(UPO, 9); expect(on(UP)).toBeCloseTo(UPO, 9);
    const foot = spot(1, 0, 0), O = spot(1, FAR, UPO), half = foot[0] - 360; expect(foot[1] + ((O[1] - foot[1]) / (O[0] - foot[0])) * -half).toBeCloseTo(foot[1] - DRAWN, 9);
    for (const { s, n, f, p } of WHEELS) expect(Math.abs(n - (p + s * ETA * f))).toBeLessThan(1);
    const { rest, S, arms } = PILES; expect(S.out + arms.out - rest).toBe(rest - (S.in - arms.in)); expect(Math.abs(arms.out / arms.in - WHEELS[0].f / WHEELS[1].f)).toBeLessThan(0.05);
    expect(TILTED.out).toBeLessThan(ETA); expect(TILTED.in).toBeGreaterThan(ETA);
  });
  test("平行的车轮抬起来还是直的，我们的往车内倒；镜头和车轮在每一屏停在该停的地方", () => {
    const lean = (k: keyof typeof PAIRS, up: number) => { const p = PAIRS[k], q = linkage(p.low, p.lowBall, p.high, p.highBall, up); return Math.atan2(q.b[0] - q.a[0], q.a[1] - q.b[1]); };
    expect(lean("same", 46)).toBeCloseTo(lean("same", 0), 9); expect(lean("ours", 46)).toBeLessThan(lean("ours", 0) - 0.03); const p = PAIRS.ours, rest = linkage(p.low, p.lowBall, p.high, p.highBall, 0); expect(rest.b[0]).toBeCloseTo(p.highBall[0], 6);
    ACTS.forEach(({ id }, i) => { expect(liftAt(i)).toBeCloseTo(LIFTED[id], 9); const a = viewAt(i), b = viewOf(id); for (const k of ["from", "at", "half"] as const) a[k].forEach((x, j) => expect(x).toBeCloseTo(b[k][j]!, 9)); });
  });
  test("“这辆车”的点落在一起抬的曲线上；降 10 mm，侧倾中心降得比重心多", () => {
    const swing = (hc: Heights) => splitOf(hc, { "arb.f": STEPS.f, "arb.r": 1 }).share - splitOf(hc, { "arb.f": 1, "arb.r": STEPS.r }).share;
    expect(Math.abs(splitOf(both(MEAN)).roll / splitOf().roll - 1)).toBeLessThan(0.01); expect(Math.abs(swing(both(MEAN)) - swing(STOCK))).toBeLessThan(5e-4);
    const a = lowered(0), b = lowered(10); expect(a.h - b.h).toBeGreaterThan(0.005); expect(a.hc - b.hc).toBeGreaterThan(a.h - b.h); expect(Math.abs((b.h - b.hc) / (a.h - a.hc) - 1)).toBeLessThan(0.02);
  });
});
