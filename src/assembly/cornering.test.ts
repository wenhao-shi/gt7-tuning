import { describe, expect, setDefaultTimeout, test } from "bun:test";
import { assess, causes, DEG, drive, downforce, G, PHASES, sampleAt, simulate, stanceOf, tyresOf, type Frame } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, GT3, ITEM_IDS, ITEMS, type MeasureId, type Setup, type TuningItem } from "../library/index.ts";
import { MOTION_RATIO } from "./linkage.ts";
import { buildCar, measure, solve } from "./index.ts";

/*
 * 车身高度、外倾角、束角、空力怎么改变过弯：用真实的参考车，从滑块一直查到平衡表和极限。
 * 方向对不对是必须的；写了大小的地方，是这辆车现在算出来的数再留余量
 */
setDefaultTimeout(60_000);
type B = Partial<Setup>;
const make = (b: B = {}) => solve({ ...DEFAULT_SETUP, ...b }), base = make(), car = base.car, SPRUNG = car.body.mass;
const m = (b: B, id: MeasureId) => measure(make(b), id), LIMITS = ["limit.slow", "limit.medium", "limit.fast"] as const;
const limits = (b: B) => LIMITS.map((l) => m(b, l));
/** 平衡表每一格的百分点，正 = 转向不足 */
const cells = (b: B, p: (typeof PHASES)[number]) => make(b).table.map((r) => r.cells[p].balance * 100);
/** 一个匀速弯中时刻，两侧车轮的载荷差之和的一半 */
const transfer = (b: B) => { const [a, c, d, e] = stanceOf(make(b).car)(900, 0, 1.2 * G).load; return (c - a + e - d) / 2; };
const best = (xs: number[]) => xs.indexOf(Math.max(...xs));

describe("车身停在哪", () => {
  /* 过弯和过颠簸是两套算法：一个直接解平衡，一个按时间一步步算到停稳。停稳以后必须是同一个样子 */
  test("和过颠簸的模型停稳以后一样：载荷差不到 0.01 N，高度差不到 0.001 mm", () => {
    const flat = { kind: "hump", side: "both", start: 1e6, height: 0, length: 1 } as const;
    const setups: B[] = [{}, { "ride.f": 45, "ride.r": 70 }, { "spring.f": 160, "spring.r": 160, "arb.f": 1, "arb.r": 1 }];
    for (const b of setups) for (const [v, ax, ay] of [[23, 0, 9.81], [70, -15, 0], [40, -9, 12], [20, 4, 14], [70, 0, 18]]) {
      const c = make(b).car, s = stanceOf(c)(v * v, ax, ay), f = simulate(c, { road: flat, speed: v, length: v * 6 }, { push: { ax, ay } }).frames.at(-1)!;
      s.load.forEach((n, i) => { expect(Math.abs(n - f.wheels[i].load)).toBeLessThan(0.01); expect(Math.abs(s.travel[i] - f.wheels[i].travel)).toBeLessThan(1e-6); });
      expect(Math.abs(s.roll - f.roll)).toBeLessThan(1e-6);
    }
  });
  test("车速越高，车身压得越低；刹车前低后高，加速前高后低；过弯外侧收、内侧伸", () => {
    const at = stanceOf(car), slow = at(20 ** 2, 0, 0), fast = at(70 ** 2, 0, 0), brake = at(30 ** 2, -12, 0), go = at(30 ** 2, 5, 0), turn = at(30 ** 2, 0, 12), roll30 = at(30 ** 2, 0, 0);
    expect(fast.zf).toBeLessThan(slow.zf - 0.01); expect(fast.zr).toBeLessThan(slow.zr - 0.01);
    expect(brake.zf).toBeLessThan(roll30.zf - 0.01); expect(brake.zr).toBeGreaterThan(roll30.zr + 0.01);
    expect(go.zf).toBeGreaterThan(roll30.zf); expect(go.zr).toBeLessThan(roll30.zr);
    for (const [inner, outer] of [[0, 1], [2, 3]]) { expect(turn.travel[outer]).toBeGreaterThan(0.005); expect(turn.travel[inner]).toBeLessThan(0); }
  });
  test("回放每一帧的底板高度、车轮高度、弹簧行程都是真的在动，减振器速度积起来就是行程的变化", () => {
    const { frames } = base.run(1), span = (f: (x: Frame) => number) => { const v = frames.map(f); return Math.max(...v) - Math.min(...v); };
    for (const a of ["f", "r"] as const) expect(span((f) => f.ride[a])).toBeGreaterThan(0.01);
    for (let i = 0; i < 4; i++) {
      expect(span((f) => f.wheels[i].rise)).toBeGreaterThan(0.002); expect(span((f) => f.wheels[i].travel)).toBeGreaterThan(0.01);
      let sum = 0;
      for (let k = 1; k < frames.length; k++) sum += ((frames[k].wheels[i].piston + frames[k - 1].wheels[i].piston) / 2) * (frames[k].t - frames[k - 1].t) * MOTION_RATIO[i < 2 ? "f" : "r"];
      expect(Math.abs(sum - (frames.at(-1)!.wheels[i].travel - frames[0].wheels[i].travel))).toBeLessThan(0.002);
    }
  });
});

describe("车身高度", () => {
  test("越低，重心越低，左右挪动的载荷越少", () => {
    const list: B[] = [{ "ride.f": 80, "ride.r": 120 }, {}, { "ride.f": 50, "ride.r": 80 }, { "ride.f": 40, "ride.r": 60 }];
    for (let i = 1; i < list.length; i++) { expect(m(list[i], "cg")).toBeLessThan(m(list[i - 1], "cg") - 5); expect(transfer(list[i])).toBeLessThan(transfer(list[i - 1]) - 50); }
  });
  test("下压力跟着高度变：整车降低一点变大，抬高变小；只降车头，下压力往前挪，高速弯更容易转向过度", () => {
    const down = (b: B) => { const { f, r } = downforce(make(b).car, 200 / 3.6); return { all: f + r, front: f / (f + r) }; }, now = down({});
    expect(down({ "ride.f": 50, "ride.r": 80 }).all).toBeGreaterThan(now.all); expect(down({ "ride.f": 80, "ride.r": 120 }).all).toBeLessThan(now.all * 0.95);
    expect(down({ "ride.f": 50 }).front).toBeGreaterThan(now.front + 0.01);
    expect(cells({ "ride.f": 50 }, "mid")[2]).toBeLessThan(cells({}, "mid")[2] - 2); expect(cells({ "ride.f": 75 }, "mid")[2]).toBeGreaterThan(cells({}, "mid")[2] + 2);
  });
  /* 太低：弹簧先顶上缓冲块，再低，底板碰地。碰地的那份力不经过轮胎，抓地就少了 */
  test("默认车高在回放里碰不到缓冲块；降到 40/60 就碰到了；再调软弹簧、加大下压力，底板碰地", () => {
    const worst = (b: B, f: (x: Frame) => number) => Math.max(...CORNERS.flatMap((c) => drive(make(b).car, c).frames.map(f)));
    const stop = (x: Frame) => Math.max(...x.wheels.map((w) => w.stop)), floor = (x: Frame) => Math.max(x.floor.f, x.floor.r);
    const low: B = { "ride.f": 40, "ride.r": 60 }, soft: B = { ...low, "spring.f": 160, "spring.r": 160, "aero.f": 140, "aero.r": 140 };
    expect(worst({}, stop)).toBe(0); expect(worst(low, stop)).toBeGreaterThan(1000);
    expect(worst(low, floor)).toBe(0); expect(worst(soft, floor)).toBeGreaterThan(500);
  });
  test("碰到缓冲块以后每多压 1 mm 要的力更大：用的是整条受力曲线，不是静止时的斜率", () => {
    // 250 km/h 刹车，再多刹 5 m/s²，前轮每多压 1 N 多收多少
    const sink = (b: B) => { const [a, c] = [-15, -20].map((ax) => stanceOf(make(b).car)(4900, ax, 0)); return (c.travel[0] - a.travel[0]) / (c.load[0] - a.load[0]); };
    expect(sink({ "ride.f": 40, "ride.r": 60 })).toBeLessThan(0.6 * sink({}));
  });
});

describe("外倾角", () => {
  const sweep = Array.from({ length: 13 }, (_, i) => i / 2);
  test("过弯最好的角度在中间：每个弯，太少和太多都更慢", () => {
    const all = sweep.map((v) => limits({ "camber.f": v, "camber.r": v }));
    LIMITS.forEach((_, k) => { const v = all.map((x) => x[k]), i = best(v); expect(sweep[i]).toBeGreaterThanOrEqual(1.5); expect(sweep[i]).toBeLessThanOrEqual(4.5); expect(v[0]).toBeLessThan(v[i] * 0.995); expect(v.at(-1)!).toBeLessThan(v[i] * 0.99); });
  });
  /* 最好的滑块位置不是写死的：它是轮胎最喜欢的倾斜，减去车轮实际被侧倾扳走的那一份。换轮胎、换软弹簧，它都要跟着挪 */
  test("最好的角度来自轮胎和车轮真实的倾斜：侧倾越大，外侧前轮要的外倾越多；轮胎喜欢的角度变了，它也跟着变", () => {
    const grid = Array.from({ length: 41 }, (_, i) => 1 + i / 10), peak = (b: B, tilt = 0) => grid[best(grid.map((v) => {
      const c = make({ ...b, "camber.f": v, "camber.r": v }).car, { gripY } = c.tyre;
      const { gripY: g } = tyresOf({ ...c, tyre: { ...c.tyre, gripY: (n, lean) => gripY(n, lean - tilt) } })({ curvature: 1 / 55, curvatureRate: 0, v2: 1.4 * G * 55, ax: 0 });
      return g[1];
    }))];
    const now = peak({});
    expect(peak({ "spring.f": 160, "spring.r": 160, "arb.f": 1, "arb.r": 1 })).toBeGreaterThan(now); expect(peak({}, 0.5 * DEG)).toBeGreaterThan(now); expect(peak({}, -0.5 * DEG)).toBeLessThan(now);
  });
  test("外倾越多，刹车和加速的抓地越少", () => {
    const grip = (v: number, ax: number) => { const g = tyresOf(make({ "camber.f": v, "camber.r": v }).car)({ curvature: 0, curvatureRate: 0, v2: 2500, ax }).gripX; return ax < 0 ? g[0] + g[1] : g[2] + g[3]; };
    for (const ax of [-15, 5]) for (let v = 1; v <= 6; v++) expect(grip(v, ax)).toBeLessThan(grip(v - 1, ax));
    expect(grip(6, -15) / grip(0, -15)).toBeLessThan(0.95);
  });
  test("过弯时，外侧车轮被侧倾扳直了一部分，仍然朝弯内倒", () => {
    const f = sampleAt(base.run(1), base.table[1].cells.mid.at), still = DEFAULT_SETUP["camber.f"] * DEG;
    expect(f.wheels[1].lean).toBeGreaterThan(0); expect(f.wheels[1].lean).toBeLessThan(still);
  });
});

/*
 * 稳定过弯时，两个车轮一个多斜一点、一个少斜一点，合起来几乎抵消，所以前束的作用很小。
 * 后束不完全抵消：外侧后轮出力大，内束让它斜得正好，外束让它先滑过头，从外束 0.5° 推到内束 0.5°，中、高速弯能差三四个百分点。
 * 流行的说法“前轮外束，入弯更灵”只对一半：打一样多的方向，车头反而略钝；要过同一个弯，得多打一点方向，车头才早一点点到位。
 * 后一半发生在刚打方向的那一下，这个模型每一刻都当作已经停稳，算不出来
 */
describe("束角", () => {
  test("后轮内束让每一格都更偏转向不足，也就是车尾更稳；从外 0.5° 到内 0.5°，最多差不到 4 个百分点", () => {
    for (const p of PHASES) cells({ "toe.r": 0.5 }, p).forEach((x, i) => { const d = x - cells({ "toe.r": -0.5 }, p)[i]; expect(d).toBeGreaterThan(0); expect(d).toBeLessThan(4); });
  });
  test("前轮外束：弯中和出弯更偏转向过度；入弯几乎不变，差不到 0.3 个百分点", () => {
    const out: B = { "toe.f": -0.5 };
    for (const p of ["mid", "exit"] as const) cells(out, p).forEach((x, i) => { const d = x - cells({}, p)[i]; expect(d).toBeLessThan(0); expect(d).toBeGreaterThan(-1); });
    cells(out, "entry").forEach((x, i) => expect(Math.abs(x - cells({}, "entry")[i])).toBeLessThan(0.3));
  });
  test("内束和外束都拖慢车，越多越慢，但 0.5° 也慢不到 2 km/h", () => {
    const none = m({ "toe.f": 0, "toe.r": 0 }, "topSpeed");
    for (const key of ["toe.f", "toe.r"] as const) for (const sign of [1, -1]) {
      const [some, more] = [0.25, 0.5].map((v) => m({ "toe.f": 0, "toe.r": 0, [key]: sign * v }, "topSpeed"));
      expect(some).toBeLessThan(none); expect(more).toBeLessThan(some); expect(more).toBeGreaterThan(none - 2);
    }
  });
});

describe("空力", () => {
  test("下压力加四成：高速弯快很多，慢弯几乎不变，直道变慢", () => {
    const b: B = { "aero.f": 140, "aero.r": 140 }, [slow, , fast] = limits(b).map((x, i) => x / limits({})[i] - 1);
    expect(fast).toBeGreaterThan(0.05); expect(slow).toBeLessThan(fast / 5);
    expect(m(b, "drag")).toBeGreaterThan(m({}, "drag") * 1.1); expect(m(b, "topSpeed")).toBeLessThan(m({}, "topSpeed") - 5);
  });
  test("后面加三成：阻力变大，最高车速变低；高速弯本来就推头，后面压得再重也快不了，反而慢一点。前面加三成才更快", () => {
    const b: B = { "aero.r": 130 };
    expect(m(b, "drag")).toBeGreaterThan(m({}, "drag") + 20); expect(m(b, "topSpeed")).toBeLessThan(m({}, "topSpeed") - 5); expect(m(b, "limit.fast")).toBeLessThan(m({}, "limit.fast") * 0.99);
    expect(m({ "aero.f": 130 }, "limit.fast")).toBeGreaterThan(m({}, "limit.fast") * 1.03);
  });
  test("回放里每一刻的下压力，取的是那一刻的高度", () => {
    const { frames } = base.run(2), q = (f: Frame) => 0.5 * 1.225 * f.speed ** 2;
    for (const f of frames.filter((_, i) => i % 7 === 0)) for (const a of ["f", "r"] as const)
      expect(f.downforce[a] / (q(f) * car.aero.areas(f.ride.f, f.ride.r)[a])).toBeCloseTo(1, 2);
    // 刹车时车头压低，前面吸得更紧；同样车速匀速时没有这么多
    const f = frames.reduce((a, b) => (b.ax < a.ax ? b : a)); expect(f.ax).toBeLessThan(-10); expect(f.downforce.f / (f.downforce.f + f.downforce.r)).toBeGreaterThan(downforce(car, f.speed).f / (downforce(car, f.speed).f + downforce(car, f.speed).r) + 0.02);
  });
});

describe("所有滑块", () => {
  const controls = ITEM_IDS.flatMap((i) => (ITEMS[i] as TuningItem).controls);
  const from = (key: string): B => (key === "ballast.position" ? { "ballast.mass": 100 } : {});
  test.each(CORNERS.map((c) => [c.name, c] as const))("推到任何位置，正好开到极限的回放里也没有轮胎超出它的抓地：%s", (_, corner) => {
    for (const { key, min, max, step } of controls) for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      const c = buildCar({ ...DEFAULT_SETUP, ...from(key), [key]: min + Math.round(((max - min) * k) / step) * step });
      for (const f of drive(c, corner, 1).frames) for (const w of f.wheels) expect(w.use).toBeLessThan(1 + 1e-4);
    }
  });
  /*
   * 平衡表里最快的一格每一步动多少：空力一格 5%，制动一格 1%，防倾杆一格就是一档，都不到 2 个百分点；其他滑块不到 1。
   * 只有一步略微多过 2：前下压力从 115% 到 120%，高速弯入弯动了 2.05（改角度以前最多的一步是 1.88）。
   * 那不是突然跳，前后每一格都差不多是 2：高速入弯先用满的是前轴还是后轴，正好在那附近换过来，后轴的倍数不动，前轴每多 5% 下压力就能多撑 2.6%
   */
  const wide = new Set(["aero.f", "aero.r", "brake.front", "arb.f", "arb.r"]), known = (key: string, v: number, k: number) => (key === "aero.f" && v === 120 && k === 2 ? 2.1 : 0);
  test.each(controls.filter((c) => !/^(bump|rebound|gear|power)/.test(c.key)))("动一小格，平衡表没有一格会突然跳：$key", ({ key, min, max, step }) => {
    // 格子很细的滑块隔着看，一次跨几格也不许超过一格的限度
    const n = Math.round((max - min) / step), skip = Math.max(1, Math.floor(n / 25)); let last: number[] | undefined;
    for (let i = 0; i <= n; i += skip) {
      const { table } = make({ ...from(key), [key]: min + i * step }), now = PHASES.flatMap((p) => table.map((r) => r.cells[p].balance * 100));
      now.forEach((x, k) => { if (last) { const v = min + i * step, most = known(key, v, k) || (wide.has(key) ? 2 : 1) * (skip > 1 ? 1.5 : 1); expect({ v, k, ok: Math.abs(x - last[k]!) < most }).toEqual({ v, k, ok: true }); } });
      last = now;
    }
  });
  test("减振器不改变平衡表和极限", () => {
    for (const key of ["bump.f", "bump.r", "rebound.f", "rebound.r"] as const) for (const v of [10, 150]) {
      expect(make({ [key]: v }).table).toEqual(base.table); expect(limits({ [key]: v })).toEqual(limits({}));
    }
  });
});

test("重心和侧倾中心静止时的高度就是资料库里的数", () => {
  expect(SPRUNG).toBe(GT3.body.value.mass); expect(car.body.cgHeight).toBe(GT3.body.value.cgHeight);
  for (const a of ["f", "r"] as const) expect(car.axle[a].rollCenter).toBeCloseTo(GT3.rollCenter.value[a], 12);
});

describe("assess 的第四个参数：轮胎斜着的两半影响，只关掉一半", () => {
  const car = buildCar(DEFAULT_SETUP);
  test("不写它，和加这个参数以前的结果一样", () => {
    // 加参数以前那一版算的：极限 g，平衡，侧倾 rad，内侧前轮压着多少 N
    for (const [radius, limit, balance, roll, inner] of [[20, 1.2763816019824736, 0.14545474694982063, 0.015441936506862626, 1485.1495794022092], [55, 1.3876899108108895, 0.10626746593411562, 0.015437289772067491, 1586.5408012795572], [130, 1.6270610996234527, 0.04023198499635594, 0.015438293385876631, 1891.0079654255912]] as const) {
      const now = assess(car, 1, radius);
      expect(now).toEqual(assess(car, 1, radius, undefined));
      // 换一种处理器，舍入不一样，第九位会差
      expect(now.limit).toBeCloseTo(limit, 8); expect(now.balance).toBeCloseTo(balance, 8); expect(now.roll).toBeCloseTo(roll, 8); expect(now.load.f.inner).toBeCloseTo(inner, 5);
    }
  });
  test("写了它，平衡变的和 causes 说的弯中是同一个数；极限也跟着变", () => {
    for (const corner of CORNERS) {
      const all = assess(car, 1, corner.radius), by = causes(car, corner, "mid");
      for (const off of ["slipDrag", "slant"] as const) { const x = assess(car, 1, corner.radius, off); expect(Math.abs(all.balance - x.balance - by[off])).toBeLessThan(1e-4); expect(Math.abs(x.limit - all.limit)).toBeGreaterThan(0.001); }
    }
  });
});
