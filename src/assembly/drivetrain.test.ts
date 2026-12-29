import { describe, expect, test } from "bun:test";
import { downforce, G, sampleAt, straight, straightDrag, type CarModel } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, GT3, ITEMS, type Setup } from "../library/index.ts";
import { measure, settingOf, solve, type Solved } from "./index.ts";

const make = (s: Partial<Setup> = {}) => solve({ ...DEFAULT_SETUP, ...s });
const KMH = 3.6, base = make(), spec = GT3.engine.value, box = GT3.gearbox.value;
const engineOf = (s: Partial<Setup> = {}) => settingOf("gearbox", { ...DEFAULT_SETUP, ...s }, "r").engine;
const torque = (s: Partial<Setup>, rpm: number) => (engineOf(s).power(rpm) * 30) / Math.PI / rpm;
/** 空气阻力，加上束角让车轮斜着滚的阻力 */
const drag = (car: CarModel, v: number) => straightDrag(car, v * v);
const speeds = Array.from({ length: 400 }, (_, i) => 5 + i / 5);
const revs = Array.from({ length: 59 }, (_, i) => 2000 + i * 100);
/** 平衡表的一格 */
const cell = (x: Solved, corner: number, phase: "entry" | "mid" | "exit") => x.table[corner].cells[phase].balance;
const ACCEL = ["accel.50", "accel.100", "accel.150", "accel"] as const;
const limits = (x: Solved) => (["limit.slow", "limit.medium", "limit.fast"] as const).map((m) => measure(x, m));

describe("发动机", () => {
  test("最大扭矩、最大功率正好是资料里的数，功率的最高点在最大扭矩之后、最高转速之前", () => {
    const at = Array.from({ length: spec.redline - 1000 }, (_, i) => 1000 + i), best = (f: (n: number) => number) => at.reduce((a, b) => (f(b) > f(a) ? b : a));
    expect(best((n) => torque({}, n))).toBe(4800); expect(torque({}, 4800)).toBeCloseTo(625, 9);
    const n = best((k) => engineOf().power(k));
    expect(engineOf().power(n)).toBeCloseTo(373e3, 0); expect(n).toBeGreaterThan(6300); expect(n).toBeLessThan(6600);
  });
  test("算出来的换挡转速和手册的换挡灯（约 7030 转）对得上，低挡之间差得远，换得更晚", () => {
    const { frames } = base.straight, at: number[] = [];
    for (let i = 1; i < frames.length; i++) if (frames[i].gear !== frames[i - 1].gear) at.push(frames[i - 1].rpm);
    expect(at.length).toBe(5); expect(at[4]).toBeGreaterThan(6800); expect(at[4]).toBeLessThan(7100);
    for (let i = 1; i < at.length; i++) expect(at[i]).toBeLessThan(at[i - 1] + 50);
    expect(at[0]).toBeLessThan(spec.redline);
  });
  test("输出调整把每个转速都减小同一个比例；动力限制器不动低转速，只封住高转速", () => {
    for (const n of revs) expect(torque({ "power.output": 80 }, n)).toBeCloseTo(torque({}, n) * 0.8, 9);
    const cap = 0.8 * spec.power;
    for (const n of revs) expect(engineOf({ "power.restrictor": 80 }).power(n)).toBeCloseTo(Math.min(engineOf().power(n), cap), 6);
    expect(torque({ "power.restrictor": 80 }, 4000)).toBe(torque({}, 4000)); expect(torque({ "power.restrictor": 80 }, 6500)).toBeLessThan(torque({}, 6500) * 0.85);
  });
  test("最大功率减得一样多时，动力限制器在 50–100 km/h 比输出调整快", () => {
    const eased = make({ "power.output": 80 }), choked = make({ "power.restrictor": 80 });
    expect(measure(eased, "power")).toBeCloseTo(measure(choked, "power"), 0);
    expect(measure(choked, "accel.50")).toBeLessThan(measure(eased, "accel.50") - 0.05);
  });
});

describe("变速箱", () => {
  const SETUPS: Partial<Setup>[] = [{}, { "gear.top": 220 }, { "gear.top": 340 }, { "power.restrictor": 70 }, { "power.output": 70, "gear.1": 2.6 }, { "gear.6": 0.95, "gear.3": 2.02 }];
  test("显示的挡位和转速，正好给出计算用的推力；换成别的挡都不会更有力", () => {
    for (const s of SETUPS) {
      const { drive } = make(s).car, engine = engineOf(s), { ratios, top } = settingOf("gearbox", { ...DEFAULT_SETUP, ...s }, "r");
      // 不用被测的代码，按定义重新算一遍：原装 6 挡在“最高速度”时正好转到最高转速
      const per = ratios.map((r) => (engine.redline * r) / box.topRatio / (top / KMH));
      for (const v of speeds) {
        const force = (k: number) => { const n = Math.max(v * per[k], box.launch); return n > engine.redline ? 0 : (engine.power(n) * box.efficiency * per[k]) / n; };
        const { gear, rpm } = drive.gearAt(v), push = drive.push(v);
        expect(push).toBeCloseTo(force(gear - 1), 6); expect(push).toBeCloseTo(Math.max(...ratios.map((_, k) => force(k))), 3);
        if (push > 0) expect(rpm).toBeCloseTo(Math.max(v * per[gear - 1], box.launch), 6);
      }
    }
  });
  test("加速时只升挡，不来回跳", () => {
    for (const s of SETUPS) { const { drive } = make(s).car; let last = 1; for (const v of speeds) { const { gear } = drive.gearAt(v); expect(gear).toBeGreaterThanOrEqual(last); last = gear; } }
  });
  test("每个齿比滑块只动自己那个挡；相邻两挡的范围不重叠", () => {
    expect(DEFAULT_SETUP["gear.6"]).toBe(box.topRatio);
    const ratios = ITEMS.gears.controls.filter((c) => c.key !== "gear.top");
    for (let i = 1; i < ratios.length; i++) expect(ratios[i].max).toBeLessThan(ratios[i - 1].min);
    // 调长 6 挡，还没用到 6 挡的车速不受影响
    const long = make({ "gear.6": 0.95 }).car.drive;
    for (const v of speeds) if (base.car.drive.gearAt(v).gear < 6 && long.gearAt(v).gear < 6) expect(long.push(v)).toBe(base.car.drive.push(v));
  });
  test("原装的六个齿比已经很合适：单独把一个挡调长或调短，加速最多快百分之一，最多慢百分之五", () => {
    for (const { key, min, max } of ITEMS.gears.controls.slice(1)) for (const v of [min, max]) for (const m of ACCEL) {
      const change = measure(make({ [key]: v }), m) / measure(base, m) - 1;
      expect(change).toBeGreaterThan(-0.01); expect(change).toBeLessThan(0.05);
    }
  });
  test("齿比调短：同一个挡推得更狠、更早到头，加速更快，最高车速更低", () => {
    const [short, long] = [make({ "gear.top": 220 }), make({ "gear.top": 340 })];
    // 慢到两边都还在 1 挡、扭矩都没过最高点时，推力差不多就是齿比的倍数
    const v = 45 / KMH; expect(short.car.drive.gearAt(v).gear).toBe(1); expect(long.car.drive.gearAt(v).gear).toBe(1);
    expect(short.car.drive.push(v)).toBeGreaterThan(long.car.drive.push(v) * 1.4);
    for (const m of ["accel.50", "accel"] as const) expect(measure(short, m)).toBeLessThan(measure(long, m));
    // 但总时间差得很少：换挡不花时间，总能换到合适的挡，两边都一直在最大功率附近
    expect(measure(short, "accel") / measure(long, "accel")).toBeGreaterThan(0.98); expect(measure(short, "accel.150")).toBeCloseTo(measure(long, "accel.150"), 2);
    expect(measure(short, "topSpeed")).toBeLessThan(measure(base, "topSpeed")); expect(measure(base, "topSpeed")).toBeLessThan(measure(long, "topSpeed"));
  });
});

describe("最高车速", () => {
  test("空气阻力和最高挡转到头，谁先到算谁", () => {
    // 调短：最高挡转到头，那一刻推力还有富余
    const short = make({ "gear.top": 220 }), vs = short.straight.topSpeed;
    expect(vs * KMH).toBeCloseTo(220, 3); expect(short.car.drive.push(vs * 0.9999)).toBeGreaterThan(drag(short.car, vs) * 1.5); expect(short.car.drive.push(vs * 1.0001)).toBe(0);
    // 默认和调长：阻力追上推力，还没转到头
    for (const x of [base, make({ "gear.top": 340 })]) {
      const v = x.straight.topSpeed;
      expect(x.car.drive.push(v) / drag(x.car, v)).toBeCloseTo(1, 6); expect(x.car.drive.gearAt(v).rpm).toBeLessThan(spec.redline);
    }
  });
  test("推力中途掉到阻力以下，车就停在那里，不会算到后面推力又够的地方", () => {
    // 不要束角，阻力就只剩空气阻力，和车速平方成正比
    const { car } = make({ "toe.f": 0, "toe.r": 0 }), k = drag(car, 1), push = (v: number) => (v > 40 && v < 45 ? 0.9 : v > 60 ? 0 : 1.1) * k * v * v + 1e-6;
    expect(straight({ ...car, drive: { ...car.drive, push } }).topSpeed).toBeCloseTo(40, 4);
  });
  test("每项滑块推到两头，直道都算得出来，时间一直增加", () => {
    for (const { key, min, max } of [...ITEMS.gears.controls, ...ITEMS.power.controls]) for (const v of [min, max]) {
      const x = make({ [key]: v }), { frames, topSpeed } = x.straight;
      for (let i = 1; i < frames.length; i++) expect(frames[i].t).toBeGreaterThan(frames[i - 1].t);
      expect(frames.at(-1)!.speed).toBeCloseTo(topSpeed * 0.995, 9);
      for (const m of ACCEL) expect(Number.isFinite(measure(x, m))).toBe(true);
    }
  });
});

/** 慢弯出弯的读数点，两个后轮往前推用掉了多少抓地 */
const spin = (x: Solved) => { const { wheels, ax } = sampleAt(x.run(0), x.table[0].cells.exit.at); return { ax, push: wheels[2].fx + wheels[3].fx }; };
test("动力越小，慢弯出弯后轮推得越轻，越不容易甩尾；动力限制器减得不多时没有作用，因为那时转速还低", () => {
  // 极限车速只算到十万分之一，所以没有作用的那几格也会差这么一点
  const list = [100, 90, 80, 70].map((v) => make({ "power.output": v }));
  for (let i = 1; i < list.length; i++) {
    expect(spin(list[i]).push).toBeLessThanOrEqual(spin(list[i - 1]).push * (1 + 1e-5)); expect(cell(list[i], 0, "exit")).toBeGreaterThanOrEqual(cell(list[i - 1], 0, "exit") - 1e-5);
  }
  expect(spin(list[3]).push).toBeLessThan(spin(list[0]).push * 0.95); expect(cell(list[3], 0, "exit")).toBeGreaterThan(cell(list[0], 0, "exit") + 0.015);
  expect(cell(make({ "power.restrictor": 90 }), 0, "exit")).toBeCloseTo(cell(base, 0, "exit"), 4);
  // 动力不改变弯中：匀速过弯用不到这么多力
  CORNERS.forEach((_, i) => expect(cell(list[3], i, "mid")).toBeCloseTo(cell(base, i, "mid"), 6));
});

describe("配重", () => {
  test("重心按杠杆移动，总重不变；放得离重心越远，车头越难转动", () => {
    const at = (p: number) => make({ "ballast.mass": 100, "ballast.position": p }).car.body, [f, m, r] = [-50, 0, 50].map(at), { wheelbase, mass, frontWeight } = GT3.body.value;
    const share = (d: number) => (mass * frontWeight + 100 * (0.5 - d / wheelbase)) / (mass + 100);
    for (const [body, d] of [[f, -1.2], [m, 0], [r, 1.2]] as const) { expect(body.frontWeight).toBeCloseTo(share(d), 9); expect(body.mass).toBe(1540); }
    expect(f.yawInertia).toBeGreaterThan(m.yawInertia); expect(r.yawInertia).toBeGreaterThan(m.yawInertia);
  });
  test("越靠后，弯中越往甩尾走；刹车分配不变，后面压得重、前面压得轻，慢弯和中速弯入弯越往推头走，高速弯反过来", () => {
    const list = [-50, -25, 0, 25, 50].map((p) => make({ "ballast.mass": 100, "ballast.position": p }));
    CORNERS.forEach((_, c) => {
      for (let i = 1; i < list.length; i++) expect(cell(list[i], c, "mid")).toBeLessThan(cell(list[i - 1], c, "mid"));
      // 高速弯入弯和另外两个弯方向相反，这里只记下结果，没有拆开查原因
      if (c < 2) expect(cell(list[4], c, "entry")).toBeGreaterThan(cell(list[0], c, "entry") + 0.02); else expect(cell(list[4], c, "entry")).toBeLessThan(cell(list[0], c, "entry") - 0.02);
      // 慢弯出弯给油最重，后轮压得重也抓得牢，和重心靠后带来的正好抵消大半：先少一点甩尾，再多一点，来回不到 2 个百分点
      if (c > 0) expect(cell(list[4], c, "exit")).toBeLessThan(cell(list[0], c, "exit")); else { const all = list.map((x) => cell(x, c, "exit")); expect(Math.max(...all) - Math.min(...all)).toBeLessThan(0.02); }
    });
  });
  test("加重但重心不动：加速更慢，每个弯的极限都更低，最高车速几乎不变", () => {
    const { wheelbase, frontWeight } = GT3.body.value, position = ((0.5 - frontWeight) * wheelbase * 50) / GT3.ballast.value.reach;
    const heavy = make({ "ballast.mass": 100, "ballast.position": position });
    expect(heavy.car.body.frontWeight).toBeCloseTo(frontWeight, 9);
    // 下压力没有变大，车却更重
    const [a, b] = [heavy, base].map((x) => downforce(x.car, 50)); for (const k of ["f", "r"] as const) expect(Math.abs(a[k] / b[k] - 1)).toBeLessThan(0.002); expect(heavy.car.body.mass * G).toBeGreaterThan(base.car.body.mass * G);
    for (const m of ACCEL) expect(measure(heavy, m)).toBeGreaterThan(measure(base, m) * 1.01);
    limits(heavy).forEach((g, i) => expect(g).toBeLessThan(limits(base)[i] - 0.005));
    expect(heavy.straight.topSpeed).toBeCloseTo(base.straight.topSpeed, 1);
  });
});
