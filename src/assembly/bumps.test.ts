import { describe, expect, test } from "bun:test";
import { assess, bump, dampingSweep, downforce, G, PHASES, rates, type BumpCase, type BumpRun, type CarModel } from "../engine/index.ts";
import { BUMPS, DEFAULT_SETUP, GT3, type BumpId, type Setup } from "../library/index.ts";
import { buildCar, settingOf, solve } from "./index.ts";
import { MOTION_RATIO } from "./linkage.ts";

const on = (id: BumpId) => BUMPS.find((b) => b.id === id)!, KERB = on("kerb"), HUMP = on("hump"), ROUGH = on("rough");
const build = (s: Partial<Setup> = {}) => buildCar({ ...DEFAULT_SETUP, ...s });
const damping = (bump: number, rebound: number): Partial<Setup> => ({ "bump.f": bump, "bump.r": bump, "rebound.f": rebound, "rebound.r": rebound });
const SOFT = build(damping(10, 20)), CAR = build(), STIFF = build(damping(150, 150));
/** 被压到的右侧两个车轮里更糟的一个，和界面上的数字同一种读法 */
const right = (four: readonly number[]) => Math.max(four[1], four[3]);
const most = (r: BumpRun, f: (w: BumpRun["frames"][number]["wheels"][number]) => number) => Math.max(...r.frames.flatMap((x) => x.wheels.map(f)));

test("减振器：力从 0 开始，压缩、回弹各按自己的百分比，快过 40 mm/s 以后斜率减半", () => {
  const { critical } = settingOf("damper", DEFAULT_SETUP, "f"), law = CAR.axle.f.damper, own = (1440 * 0.48) / 2 - 45;
  // 100% 是减振器处的临界阻尼，不含轮胎
  expect(critical).toBeCloseTo(2 * Math.sqrt((310e3 / MOTION_RATIO.f ** 2) * own) * MOTION_RATIO.f ** 2, 6);
  expect(law(0)).toBeCloseTo(0, 9); expect(law(0.04)).toBeCloseTo(0.45 * critical * 0.04, 6); expect(law(-0.04)).toBeCloseTo(-0.9 * critical * 0.04, 6);
  expect(law(0.14) - law(0.04)).toBeCloseTo(0.45 * critical * 0.1 * 0.5, 6);
});
test("缓冲块的间隙：车身降低 20 mm，减振器处就少 20 ÷ 运动比", () => {
  const gap = (c: CarModel) => { let x = 0; while (c.axle.f.bumpStop(x) === 0) x += 1e-5; return x; };
  expect(gap(CAR)).toBeCloseTo(0.025, 4); expect(gap(CAR) - gap(build({ "ride.f": 40 }))).toBeCloseTo(0.02 / MOTION_RATIO.f, 4);
});
test("停着时四轮接地力和 assess 一样", () => {
  // assess 贴着弯慢慢爬，差速器的预紧会让前后轴互相较劲，载荷差几牛。这里看的是停着，所以换成开放式
  const open: CarModel = { ...CAR, drive: { ...CAR.drive, diff: { preload: 0, power: 0, coast: 0 } } };
  const still: BumpCase = { road: { kind: "hump", side: "both", start: 0, height: 0, length: 1 }, speed: 1e-6, length: 1e-6 }, { f, r } = assess(open, 0, 55).load;
  bump(CAR, still).frames.at(-1)!.wheels.forEach((w, i) => expect(w.load).toBeCloseTo([f.inner, f.outer, r.inner, r.outer][i], 5));
});

/*
 * 和 docs/grip-and-bumps.md 的推算核对。那时弹簧是 210 / 190，阻尼是一条直线、两个方向相同，没有下压力和缓冲块。
 * 阻尼比按车轮处算，不含轮胎
 */
describe("和当初的推算一致", () => {
  const old = build({ "spring.f": 210, "spring.r": 190 }), r = rates(old);
  const plain = (ratio: number): CarModel => {
    const axle = (a: "f" | "r") => {
      const c = 2 * ratio * Math.sqrt(r.wheel[a] * (r.mass[a] / 2 - 45)) * MOTION_RATIO[a] ** 2;
      return { ...old.axle[a], damper: (v: number) => c * v, bumpStop: () => 0 };
    };
    return { ...old, aero: { areas: () => ({ f: 0, r: 0, drag: 0 }) }, axle: { f: axle("f"), r: axle("r") } };
  };
  const peak = (ratio: number, b: BumpCase) => Math.max(...bump(plain(ratio), b).frames.map((f) => f.wheels[1].load)) / ((r.mass.f * G) / 2);
  test("100 km/h 左右一起压过 25 mm 颠簸，前轮接地力峰值约 3.15 倍静载；阻尼从小到大只差两成", () => {
    expect(peak(0.45, HUMP)).toBeCloseTo(3.15, 1); expect(peak(1.5, HUMP) / peak(0.1, HUMP)).toBeLessThan(1.2);
  });
  test("左右一起压上 50 mm 路肩：峰值、最低和车身冲击", () => {
    const both: BumpCase = { ...KERB, road: { ...KERB.road, side: "both" } as BumpCase["road"] };
    [[0.1, 3.98], [0.45, 4.36], [0.7, 4.55], [1.5, 4.89]].forEach(([ratio, want]) => expect(Math.abs(peak(ratio, both) - want)).toBeLessThan(0.05));
  });
  test("A 级粗糙路面、180 km/h：接地力最稳的阻尼比在 0.3–0.45，0.2 到 0.5 之间只差 2 个百分点", () => {
    // 路取长一些，避免碰巧
    const long: BumpCase = { ...ROUGH, length: 1500 }, list = [0.1, 0.2, 0.25, 0.3, 0.34, 0.39, 0.45, 0.5, 0.7, 1.5];
    const v = list.map((ratio) => 100 * bump(plain(ratio), long).variation[1]), best = Math.min(...v), at = (x: number) => v[list.indexOf(x)];
    expect(list[v.indexOf(best)]).toBeGreaterThanOrEqual(0.3); expect(list[v.indexOf(best)]).toBeLessThanOrEqual(0.45); expect(best).toBeGreaterThan(14); expect(best).toBeLessThan(17);
    for (const x of [0.2, 0.25, 0.45, 0.5]) expect(at(x) - best).toBeLessThan(2);
    expect(at(0.1)).toBeGreaterThan(1.2 * best); expect(at(1.5)).toBeGreaterThan(1.2 * best);
  });
});

describe("玩家看到的结论", () => {
  test("每种路面都是 U 形：阻尼太小、太大，接地力都更不稳。锯齿路肩除外，它太快，阻尼几乎帮不上忙", () => {
    for (const b of [KERB, HUMP, ROUGH]) {
      const v = dampingSweep(CAR, b).map((p) => right(p.variation)), best = Math.min(...v);
      expect(v[0]).toBeGreaterThan(1.2 * best); expect(v.at(-1)!).toBeGreaterThan(1.2 * best); expect([0.5, 0.75, 1]).toContain(dampingSweep(CAR, b)[v.indexOf(best)].scale);
    }
    const teeth = dampingSweep(CAR, on("teeth")).map((p) => right(p.variation)); expect(Math.max(...teeth) / Math.min(...teeth)).toBeLessThan(1.1);
  });
  test("粗糙路面画面上只放 150 m，结论和 3 km 长路一样，相差不到一成", () => {
    const long = dampingSweep(CAR, { ...ROUGH, length: 3000 }, [0.3, 0.75, 2]);
    dampingSweep(CAR, ROUGH, [0.3, 0.75, 2]).forEach((p, i) => p.variation.forEach((x, k) => expect(Math.abs(x / long[i].variation[k] - 1)).toBeLessThan(0.1)));
  });
  test("压上路肩：阻尼太小要晃好几倍的时间；太大，车身受的冲击更大，车轮还会离地", () => {
    const [soft, now, stiff] = [SOFT, CAR, STIFF].map((c) => bump(c, KERB));
    expect(soft.settle!).toBeGreaterThan(3 * now.settle!); expect(stiff.settle!).toBeLessThan(1.2 * now.settle!);
    expect(stiff.jolt).toBeGreaterThan(1.1 * now.jolt); expect(right(now.airborne)).toBe(0);
    expect(right(stiff.airborne)).toBeGreaterThan(0.01); expect(right(soft.airborne)).toBeGreaterThan(0.01);
    // 单个颠簸上，阻尼越大冲击越大
    const [a, b, c] = [SOFT, CAR, STIFF].map((x) => bump(x, HUMP).jolt); expect(a).toBeLessThan(b); expect(b).toBeLessThan(c);
  });
  /* 这一条和直觉相反，讲解时不能说“阻尼越小，冲击越小”：在路肩上，阻尼太小会一路压到缓冲块，冲击反而最大 */
  test("压上路肩：阻尼太小会狠狠撞上缓冲块，车身冲击比默认还大；拿掉缓冲块就没有这回事", () => {
    const free = (c: CarModel): CarModel => ({ ...c, axle: { f: { ...c.axle.f, bumpStop: () => 0 }, r: { ...c.axle.r, bumpStop: () => 0 } } });
    expect(most(bump(SOFT, KERB), (w) => w.stop)).toBeGreaterThan(5 * most(bump(CAR, KERB), (w) => w.stop));
    expect(bump(SOFT, KERB).jolt).toBeGreaterThan(1.15 * bump(CAR, KERB).jolt); expect(bump(free(SOFT), KERB).jolt).toBeLessThan(1.02 * bump(free(CAR), KERB).jolt);
  });
  test("车身低，压路肩时重重撞上缓冲块，冲击变大；弹簧硬，车身冲击和接地力波动都更大", () => {
    const low = bump(build({ "ride.f": 40, "ride.r": 60 }), KERB), now = bump(CAR, KERB);
    expect(most(low, (w) => w.stop)).toBeGreaterThan(5 * most(now, (w) => w.stop)); expect(low.jolt).toBeGreaterThan(1.1 * now.jolt);
    const [soft, hard] = [{ "spring.f": 160, "spring.r": 160 }, { "spring.f": 380, "spring.r": 280 }].map((s) => bump(build(s), KERB));
    expect(hard.jolt).toBeGreaterThan(soft.jolt); expect(right(hard.variation)).toBeGreaterThan(right(soft.variation));
  });
  test("压缩、回弹调到哪里，平衡表都一个数也不变", () => {
    const table = (s: Partial<Setup>) => solve({ ...DEFAULT_SETUP, ...s }).table.flatMap((row) => PHASES.map((p) => row.cells[p].balance)), now = table({});
    for (const key of ["bump.f", "bump.r", "rebound.f", "rebound.r"] as const) for (const v of [10, 150]) expect(table({ [key]: v })).toEqual(now);
  });
  test("开始时已经被下压力压低：车速越快压得越低，两种情形都没有碰到地面", () => {
    const [slow, fast] = [KERB, ROUGH].map((b) => bump(CAR, b).frames[0]), high = GT3.body.value.mass * G;
    expect(slow.ride.f).toBeLessThan(0.06); expect(fast.ride.f).toBeLessThan(slow.ride.f); expect(fast.ride.f).toBeGreaterThan(0);
    // 两个模型各自停稳，算出的下压力要相同：都取车身被压低以后的高度
    for (const f of [slow, fast]) { const air = downforce(CAR, f.speed); expect(f.wheels.reduce((n, w) => n + w.load, 0)).toBeCloseTo(high + air.f + air.r, 2); }
  });
});
