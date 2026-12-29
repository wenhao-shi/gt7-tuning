import { describe, expect, test } from "bun:test";
import {
  AIR_DENSITY, assess, balanceTable, compare, drive, G, PHASES, sample, sampleAt,
  type AxleModel, type CarModel, type Frame,
} from "./index.ts";
import { lockedShift, type DiffModel } from "./diff.ts";
import { buildPath } from "./path.ts";
import { fullThrottle, steadyLimit2 } from "./profile.ts";
import { asker, axleMargin, balanceOf, downforce, FACTOR_MAX, tyresOf, verdictOf } from "./wheels.ts";

/** 只有几个数字的假车：引擎的测试不需要零件库和资料库 */
interface Spec {
  barF?: number; barR?: number; spring?: number; downforceArea?: number; dragArea?: number;
  frontShare?: number; brakeFront?: number; power?: number;
  /** 完全滑动时的侧偏角 rad。0 = 没有任何角度：车头正对路线，车轮不斜，也就没有侧偏拖拽 */
  slipPeak?: number;
  /** 轮胎上下压缩的刚度 N/m */
  tyreRate?: number;
  /** 每个车轮的簧下质量 kg */
  unsprung?: number;
  diff?: DiffModel;
}
const EFFICIENCY = 0.9, circle = (n: number) => (n <= 0 ? 0 : 1.5 * (1 - 0.14 * (n / 3433 - 1)) * n);
const OPEN: DiffModel = { preload: 0, power: 0, coast: 0 }, LSD: DiffModel = { preload: 200, power: 0.4, coast: 0.5 };
const make = ({
  barF = 120e3, barR = 80e3, spring = 200e3, downforceArea = 3, dragArea = 1, frontShare = 0.45, brakeFront = 0.7, power = 370e3, slipPeak = 0.14, tyreRate = 340e3, unsprung = 45, diff = OPEN,
}: Spec = {}): CarModel => {
  const axle = (k: number, rollCenter: number): AxleModel =>
    ({ rollCenter, motionRatio: 1.4, barTravel: 0.6, spring: (x) => spring * x, bar: (x) => k * x,
      damper: (v) => 6000 * v, bumpStop: (x) => 4e5 * Math.max(x - 0.03, 0), rideHeight: 0.07, camber: 0, camberGain: 0, toe: 0 });
  return {
    body: { mass: 1400, wheelbase: 2.6, track: 1.7, frontWeight: 0.48, cgHeight: 0.43, unsprung, yawInertia: 2000, pitchInertia: 1700, rollInertia: 480, brakeFront },
    aero: { areas: () => ({ f: downforceArea * frontShare, r: downforceArea * (1 - frontShare), drag: dragArea }) },
    drive: { push: (v) => (power * EFFICIENCY) / v, gearAt: () => ({ gear: 1, rpm: 6000 }), wheelRadius: 0.35, engineBrake: 1000, diff },
    axle: { f: axle(barF, 0.05), r: axle(barR, 0.08) },
    tyre: {
      gripX: circle, gripY: circle, verticalRate: tyreRate, verticalDamping: 0,
      slip: (use) => Math.sign(use) * slipPeak * (1 - Math.cbrt(1 - Math.min(Math.abs(use), 1))),
      grab: (angle) => (slipPeak > 0 ? 1 - (1 - Math.min(angle / slipPeak, 1)) ** 3 : 1),
      slipRatio: 0.1,
    },
  };
};
const still = { downforceArea: 0, dragArea: 0 };
const A = make(), hardF = make({ barF: 230e3 }), hardR = make({ barR: 160e3 });
const CARS = [A, hardF, hardR, make(still), make({ brakeFront: 0.6 }), make({ brakeFront: 0.8 }), make({ diff: LSD }), make({ diff: { preload: 1e6, power: 0, coast: 0 } })];
const slow = { radius: 20, angle: 90, ease: 16 }, medium = { radius: 55, angle: 100, ease: 43 }, fast = { radius: 130, angle: 70, ease: 71 };
const CORNERS = [slow, medium, fast];
const total = (f: Frame, k: "load" | "fx" | "fy") => f.wheels.reduce((n, w) => n + w[k], 0);
/** 正好在极限上时，用量会因为计算误差超出 1 这么多：求极限时侧偏拖拽和车速都只算到一定精度 */
const FULL = 2e-4;
/** 每辆车、每个弯、每种回放比例的全部帧。一个弯一个测试，机器忙的时候也不会超时 */
const everyFrame = (name: string, see: (f: Frame, car: CarModel, pace: number) => void) => test.each([["低速弯", slow], ["中速弯", medium], ["高速弯", fast]] as const)(`%s：${name}`, (_, c) => {
  for (const car of CARS) for (const pace of [0.7, 0.85, 1]) for (const f of drive(car, c, pace).frames) see(f, car, pace);
});

/*
 * 手算一个弯中状态：半径 50 m，车速² = 600（88 km/h），不加速不减速，所有角度都当作 0。
 *   横向加速度 = 600 ÷ 50 = 12 m/s²
 * 侧倾刚度（N·m/rad）：
 *   车轮处弹簧刚度 = 200000 ÷ 1.4² = 102041 N/m，换成侧倾刚度 ½ × 102041 × 1.7² = 147449
 *   加上防倾杆 2 × k × 0.6²：前 147449 + 86400 = 233849，后 147449 + 57600 = 205049
 *   轮胎 ½ × 340000 × 1.7² = 491300，和悬挂串联：前 233849 × 491300 ÷ 725149 = 158436，后 144670
 * 不经过弹簧、直接压到外侧车轮上的力矩：
 *   沿摆臂：前 672 × 12 × 0.05 = 403.2，后 728 × 12 × 0.08 = 698.9 N·m
 *   车轮、轮毂自己的离心力，每根轴 2 × 45 × 12 = 1080 N，离地 0.35 m，其中侧倾中心以下的已经算在上一行：前 1080 × 0.30 = 324，后 1080 × 0.27 = 291.6
 *   合起来 前 727.2，后 990.5 N·m
 * 侧倾角：
 *   弹簧和防倾杆要扛的 = 1400 × 12 × 0.43 − 727.2 − 990.5 = 5506.3 N·m
 *   直接传走的也压扁轮胎，让车身多倾：158436 × 727.2 ÷ 491300 + 144670 × 990.5 ÷ 491300 = 526.2 N·m
 *   重心到侧倾轴 = 0.43 −（0.05 × 0.48 + 0.08 × 0.52）= 0.3644 m
 *   侧倾角 =（5506.3 + 526.2）÷（303106 − 1400 × 9.81 × 0.3644）= 6032.5 ÷ 298101 = 0.020236 rad
 * 载荷：
 *   悬挂的力矩 前 158436 ×（0.020236 − 727.2 ÷ 491300）= 2971.7，后 144670 ×（0.020236 − 990.5 ÷ 491300）= 2635.9
 *   转移 前 =（2971.7 + 727.2）÷ 1.7 = 2175.8 N，后 =（2635.9 + 990.5）÷ 1.7 = 2133.2 N
 *   下压力 = 0.5 × 1.225 × 3 × 600 = 1102.5 N，前 45%
 *   轴荷 前 = 672 × 9.81 + 496.1 = 7088.4 N，后 = 728 × 9.81 + 606.4 = 7748.1 N
 *   四轮 = 1368.4 / 5720.0 / 1740.8 / 6007.2 N
 * 圆的大小 = 1.5 ×（1 − 0.14 ×（载荷 ÷ 3433 − 1））× 载荷 = 2225.4 / 7779.8 / 2791.5 / 8064.9 N
 * 侧向：车身匀速转动，所以前后按重量分，前 1400 × 12 × 0.48 = 8064 N，后 8736 N
 *   前轴用掉 8064 ÷（2225.4 + 7779.8）= 0.80598
 * 纵向：后轮只要抵消空气阻力 0.5 × 1.225 × 1 × 600 = 367.5 N，左右各 183.75 N
 *   剩下的侧向能力 √(圆² − 183.75²)：后内 2785.4，后外 8062.8 N
 *   后轴用掉 8736 ÷（2785.4 + 8062.8）= 0.80530
 * 有角度时没有这样一步步算得出来的例子，由下面“四个车轮的力”那一组把画出来的力加起来核对
 */
test("和手算的弯中状态一致", () => {
  const t = tyresOf(make({ slipPeak: 0 }))({ curvature: 1 / 50, curvatureRate: 0, v2: 600, ax: 0 });
  const near = (got: number[], want: number[], digits: number) => got.forEach((x, i) => expect(x).toBeCloseTo(want[i], digits));
  expect(t.ay).toBeCloseTo(12, 9); expect(t.roll).toBeCloseTo(0.020236, 6);
  near(t.load, [1368.42, 5720.03, 1740.85, 6007.21], 1);
  near(t.gripX, [2225.45, 7779.81, 2791.46, 8064.88], 1);
  const { fx, fy, room, slip, drag } = t.now;
  near(fx, [0, 0, 183.75, 183.75], 6);
  near([fy.f, fy.r], [8064, 8736], 6);
  near([fy.f / room.f, fy.r / room.r], [0.80598, 0.80530], 5);
  near([slip.f, slip.r, t.nose, t.steer], [0, 0, 0, 0], 12);
  expect(drag).toBeCloseTo(367.5, 6);
});

describe("稳定过弯", () => {
  /*
   * 参考值来自改写前的 limit(car, "mid", 0)：每根轴一个圆，没有下压力和阻力。
   * 所有角度当作 0，就没有任何纵向力；旧算法里轮胎压不扁，车轮也不单算离心力，所以这里把轮胎调到极硬、簧下质量调成 0。两种算法是同一件事，应当完全相同。
   */
  test.each([
    ["默认", {}, 1.392465, [816.83, 5775.49, 1165.61, 5976.07], "r"],
    ["前杆硬", { barF: 230e3 }, 1.370355, [569.10, 6023.22, 1498.08, 5643.60], "f"],
    ["后杆硬", { barR: 160e3 }, 1.373723, [1105.64, 5486.68, 948.02, 6193.66], "r"],
  ] as [string, Spec, number, number[], "f" | "r"][])("所有角度当作 0，和旧算法的弯中极限一致：%s", (_, spec, g, loads, first) => {
    const car = make({ ...spec, ...still, slipPeak: 0, tyreRate: 1e12, unsprung: 0 }), tyres = tyresOf(car), v2 = steadyLimit2(car, tyres, 1 / 40);
    const t = tyres({ curvature: 1 / 40, curvatureRate: 0, v2, ax: 0 });
    // 求极限算到车速平方的十万分之一
    expect(Math.abs(t.ay / G / g - 1)).toBeLessThan(1.5e-5);
    t.load.forEach((n, i) => expect(Math.abs(n - loads[i])).toBeLessThan(0.1));
    expect(t.use(first)).toBeCloseTo(1, 4); expect(t.use(first === "f" ? "r" : "f")).toBeLessThan(1);
  });
  /*
   * 有了角度，弯中往推头走，极限也变低，三辆车都一样：
   * - 前轮打着方向，侧向力往后歪；外侧前轮出力大，还把车头往弯外拽，前轴要多出力
   * - 过弯的加速度有一小份落在车身的“往前”上，把载荷从前轴搬到后轴
   * - 后轮要给油抵消拖拽，这一份往甩尾走，但比不过前两份
   */
  test.each([
    ["默认", {}], ["前杆硬", { barF: 230e3 }], ["后杆硬", { barR: 160e3 }],
  ] as [string, Spec][])("有了角度，弯中往推头走、极限变低；后轮给的油正好抵消拖拽：%s", (_, spec) => {
    const car = make({ ...spec, ...still }), off = assess(make({ ...spec, ...still, slipPeak: 0 }), 1, 40), on = assess(car, 1, 40);
    const v2 = on.limit * G * 40, t = tyresOf(car)({ curvature: 1 / 40, curvatureRate: 0, v2, ax: 0 }).now;
    expect(on.balance).toBeGreaterThan(off.balance + 0.02); expect(on.limit).toBeLessThan(off.limit * 0.99);
    expect(t.fx[2] + t.fx[3]).toBeCloseTo(t.drag, 6); expect(t.fx[0] + t.fx[1]).toBe(0);
    // 拖拽 = 每根轴的侧向力 × 侧偏角的正弦，两根轴最多都斜 0.14 rad
    const most = (Math.abs(t.fy.f) + Math.abs(t.fy.r)) * Math.sin(0.14);
    expect(t.drag).toBeLessThan(most * (1 + 1e-9)); expect(t.drag).toBeGreaterThan(most * 0.6);
  });
  test("侧偏角越大的轮胎，拖拽越大，弯中越往推头走，极限越低", () => {
    const at = [0, 0.09, 0.14, 0.16].map((slipPeak) => assess(make({ slipPeak }), 1, 55));
    for (let i = 1; i < at.length; i++) { expect(at[i].balance).toBeGreaterThan(at[i - 1].balance); expect(at[i].limit).toBeLessThan(at[i - 1].limit); }
  });
  test("前杆越硬越推头，后杆越硬越容易甩尾；任何一处加硬都减少侧倾", () => {
    const base = assess(A, 1, 55);
    expect(assess(hardF, 1, 55).balance).toBeGreaterThan(base.balance); expect(assess(hardR, 1, 55).balance).toBeLessThan(base.balance);
    for (const c of [hardF, hardR, make({ spring: 300e3 })]) expect(assess(c, 1, 55).roll).toBeLessThan(base.roll);
  });
  test("有下压力，弯越快极限越高；没有下压力、阻力和角度，所有弯速的极限和平衡都相同", () => {
    const at = (c: CarModel) => [15, 30, 60, 120, 180].map((r) => assess(c, 1, r)), up = at(A), flat = at(make({ ...still, slipPeak: 0 }));
    for (let i = 1; i < up.length; i++) {
      expect(up[i].limit).toBeGreaterThan(up[i - 1].limit);
      expect(flat[i].limit).toBeCloseTo(flat[0].limit, 4); expect(flat[i].balance).toBeCloseTo(flat[0].balance, 4);
    }
  });
  test("下压力压在哪根轴上，另一根轴就更容易先滑", () => {
    const at = (frontShare: number) => assess(make({ frontShare }), 1, 130).balance;
    expect(at(0.35)).toBeGreaterThan(at(0.45)); expect(at(0.45)).toBeGreaterThan(at(0.55));
  });
  test("摩擦系数不变、下压力和车重前后分配相同、没有任何阻力时，极限 = 摩擦系数 ×（1 + 下压力 ÷ 车重）", () => {
    const car = make({ downforceArea: 6, dragArea: 0, frontShare: 0.48, slipPeak: 0 }), c = { ...car, tyre: { ...car.tyre, gripX: (n: number) => 1.5 * n, gripY: (n: number) => 1.5 * n } };
    for (const r of [20, 60, 120]) {
      const { limit } = assess(c, 1, r), v2 = limit * G * r;
      expect(limit).toBeCloseTo(1.5 * (1 + (0.5 * AIR_DENSITY * 6 * v2) / (1400 * G)), 4);
    }
  });
});

describe("每个车轮的力", () => {
  everyFrame("四轮载荷之和等于车重加下压力，没有负数；极限和回放里没有轮胎超出摩擦圆", (f, car, pace) => {
    const air = downforce(car, f.speed);
    expect(total(f, "load")).toBeCloseTo(1400 * G + air.f + air.r, 6);
    for (const w of f.wheels) { expect(w.load).toBeGreaterThanOrEqual(0); expect(w.use).toBeLessThan(1 + FULL); if (pace < 1) expect(w.use).toBeLessThan(0.999); }
  });
  test("内侧轮离地时载荷为零，总和不变", () => {
    let lifted = 0;
    for (const ax of [-15, 0, 8]) for (const ay of [15, 25, 40]) {
      const { load } = tyresOf(hardR)({ curvature: ay / 900, curvatureRate: 0, v2: 900, ax });
      expect(load.reduce((n, x) => n + x, 0)).toBeCloseTo(1400 * G + 0.5 * AIR_DENSITY * 3 * 900, 6);
      expect(Math.min(...load)).toBeGreaterThanOrEqual(0); if (Math.min(...load) === 0) lifted++;
    }
    expect(lifted).toBeGreaterThan(0);
  });
  /** 从上面看这辆车，按画面上的朝向摆好四个车轮，把每个车轮的力加起来。沿路线、往弯内、绕重心 */
  const onRoad = (f: Frame, car: CarModel, road: number) => {
    const { wheelbase: L, frontWeight: w, track: T } = car.body, turn = ([x, y]: number[], by: number) => [x * Math.cos(by) - y * Math.sin(by), x * Math.sin(by) + y * Math.cos(by)];
    let along = 0, across = 0, twist = 0;
    f.wheels.forEach((wheel, i) => {
      const arm = turn([i < 2 ? L * (1 - w) : -L * w, i % 2 ? -T / 2 : T / 2], f.heading - road), force = turn([wheel.fx, wheel.fy], f.heading - road + (i < 2 ? f.steer : 0));
      along += force[0]; across += force[1]; twist += arm[0] * force[1] - arm[1] * force[0];
    });
    return { along, across, twist };
  };
  /** 路线在这里朝哪 */
  const roadAt = (c: typeof slow, s: number) => { const { heading, step } = buildPath(c), i = Math.min(Math.floor(s / step), heading.length - 2); return heading[i] + (heading[i + 1] - heading[i]) * (s / step - i); };
  test("四个车轮的力按各自的朝向加起来，正好是车要的纵向、横向和转动的加速度；空气阻力贴着路线往后", () => {
    for (const car of CARS) for (const c of CORNERS) for (const pace of [0.7, 0.85, 1]) for (const f of drive(car, c, pace).frames) {
      const { mass, yawInertia } = car.body, sum = onRoad(f, car, roadAt(c, f.s)), air = 0.5 * AIR_DENSITY * car.aero.areas(0, 0).drag * f.speed ** 2;
      expect(Math.abs(sum.along - mass * f.ax - air)).toBeLessThan(0.05); expect(Math.abs(sum.across - mass * f.ay)).toBeLessThan(0.05);
      expect(Math.abs(sum.twist - yawInertia * f.yawAccel)).toBeLessThan(1e-3);
      expect(total(f, "fx") - f.drag).toBeCloseTo(mass * f.ax, 5);
    }
  });
  test("阻力 = 空气阻力 + 每个车轮的侧向力往后歪的那一份，不论刹车、滑行还是给油", () => {
    for (const car of CARS) for (const c of CORNERS) for (const f of drive(car, c).frames) {
      const nose = f.heading - roadAt(c, f.s); let want = 0.5 * AIR_DENSITY * car.aero.areas(0, 0).drag * f.speed ** 2;
      f.wheels.forEach((w, i) => { const at = nose + (i < 2 ? f.steer : 0); want += w.fy * Math.sin(at) + w.fx * (1 - Math.cos(at)); });
      expect(Math.abs(f.drag - want)).toBeLessThan(1e-3);
    }
  });
  /* causes 和 assess 用的两个开关：轮胎斜着，只关掉拖拽，或者只关掉别的 */
  const MOMENTS = [[0, 0], [3, -0.0008], [-6, 0.0008]].map(([ax, curvatureRate]) => ({ curvature: 1 / 50, curvatureRate, v2: 480, ax }));
  /** 四个车轮的力按各自的朝向加起来。侧向力和纵向力分开 */
  const added = (car: CarModel, off: "slipDrag" | "slant" | undefined, m: (typeof MOMENTS)[number]) => {
    const { nose, steer, now, load } = asker(car, off)(m), at = [0, 1, 2, 3].map((i) => nose + (i < 2 ? steer : 0)), sum = (f: (i: number) => number) => [0, 1, 2, 3].reduce((n, i) => n + f(i), 0);
    return { nose, steer, now, load, pushed: sum((i) => now.fx[i] * Math.cos(at[i])), back: sum((i) => now.side[i] * Math.sin(at[i])), across: sum((i) => now.side[i] * Math.cos(at[i]) + now.fx[i] * Math.sin(at[i])) };
  };
  const air = (car: CarModel, v2: number) => 0.5 * AIR_DENSITY * car.aero.areas(0, 0).drag * v2;
  test("只关掉拖拽：车头和车轮照样斜着，侧向力照样往后歪，但车轮推的力正好只够加速和空气阻力", () => {
    for (const car of CARS) for (const m of MOMENTS) {
      const { mass, wheelbase, frontWeight } = car.body, x = added(car, "slipDrag", m);
      expect(Math.abs(x.pushed - mass * m.ax - air(car, m.v2))).toBeLessThan(0.05); expect(Math.abs(x.across - mass * m.v2 * m.curvature)).toBeLessThan(0.05);
      expect(x.back).toBeGreaterThan(300); expect(x.nose).toBeCloseTo(x.now.slip.r - Math.asin(wheelbase * frontWeight * m.curvature * Math.cos(x.now.slip.r)), 9);
    }
  });
  test("只关掉斜着：车头和车轮顺着路线，载荷和没有角度时一样；拖拽还是侧向力 × sin 侧偏角，照样要推", () => {
    for (const barF of [120e3, 230e3]) for (const m of MOMENTS) {
      const car = make({ barF }), { mass } = car.body, x = added(car, "slant", m), flat = added(make({ barF, slipPeak: 0 }), undefined, m), { slip, side } = x.now;
      expect([x.nose, x.steer]).toEqual([0, 0]); expect(Math.min(slip.f, slip.r)).toBeGreaterThan(0.03);
      const drag = (side[0] + side[1]) * Math.sin(slip.f) + (side[2] + side[3]) * Math.sin(slip.r);
      expect(Math.abs(x.pushed - mass * m.ax - air(car, m.v2) - drag)).toBeLessThan(0.05); expect(Math.abs(x.across - mass * m.v2 * m.curvature)).toBeLessThan(0.05);
      x.load.forEach((n, i) => expect(Math.abs(n - flat.load[i])).toBeLessThan(0.05));
    }
  });
  everyFrame("刹车左右相同，前后按制动比例；驱动只在后轮。差速器三项都是 0 时，左右后轮永远相同；否则力差不超过离合片扛得住的", (f, car) => {
    const [fl, fr, rl, rr] = f.wheels.map((w) => w.fx), sum = fl + fr + rl + rr, { diff: { preload, power, coast }, wheelRadius, engineBrake } = car.drive;
    const hold = preload + (sum > 0 ? power * sum * wheelRadius : coast * Math.min(-(rl + rr) * wheelRadius, engineBrake));
    expect(fl).toBe(fr); expect(Math.abs(rl - rr) * wheelRadius).toBeLessThanOrEqual(hold + 1e-6);
    if (car.drive.diff === OPEN) expect(rl).toBe(rr);
    if (sum < -1) expect((fl + fr) / sum).toBeCloseTo(car.body.brakeFront, 9); else if (sum > 1) expect(fl + fr).toBe(0);
  });
  test("开放式差速器在弯里给油给到极限，先空转的是内侧后轮", () => {
    let seen = 0;
    for (const car of CARS.filter((c) => c.drive.diff === OPEN)) for (const c of CORNERS) for (const f of drive(car, c, 1).frames)
      if (f.ay > 0.5 && f.margin.r.reason === "spin") { seen++; expect(f.margin.r.wheel).toBe(2); expect(f.wheels[2].use).toBeGreaterThan(f.wheels[3].use); }
    expect(seen).toBeGreaterThan(50);
  });
});

describe("限滑差速器", () => {
  const free = { ...still, slipPeak: 0 }, at = (diff: DiffModel, spec: Spec = {}) => make({ ...spec, diff });
  const cells = (car: CarModel, c = CORNERS) => balanceTable(car, c).map((r) => r.cells);
  /** 差速器自己让车转弯的力矩 N·m，负数是阻碍 */
  const help = (f: Frame) => ((f.wheels[3].fx - f.wheels[2].fx) * 1.7) / 2;

  test("锁死时两个后轮转速相同，合力不变；扛不住时停在最大值；三项是 0 时不分左右", () => {
    const lean = (fx: number, grip: number) => fx / Math.sqrt(grip ** 2 - fx ** 2);
    for (const each of [-1500, 0, 900, 2500]) for (const gap of [0, 0.1, 0.8, 3]) {
      const axle = { each, inner: 2800, outer: 8000, gap }, shift = lockedShift({ ...axle, hold: 1e9 });
      expect(lean(each + shift / 2, 2800) - lean(each - shift / 2, 8000)).toBeCloseTo(gap, 4);
      expect(lockedShift({ ...axle, hold: 0 })).toBe(0);
      const some = Math.abs(shift) / 2;
      expect(lockedShift({ ...axle, hold: some })).toBeCloseTo(Math.sign(shift) * some, 3);
    }
  });
  test("给油越重、锁止越强，内侧轮越不容易空转，能用的加速度越大", () => {
    const spins = (power: number, c: typeof slow) => drive(at({ ...OPEN, power }), c, 1).frames.filter((f) => f.ay > 0.5 && f.margin.r.reason === "spin").length;
    // 同一处、同一车速，后轴用满之前最多能给多少加速度
    const pull = (power: number, { radius }: typeof slow) => {
      const tyres = tyresOf(at({ ...OPEN, power }));
      let lo = 0, hi = 20;
      for (let i = 0; i < 30; i++) { const ax = (lo + hi) / 2; if (tyres({ curvature: 0.75 / radius, curvatureRate: 0, v2: 14 * radius, ax }).use("r") < 1) lo = ax; else hi = ax; }
      return lo;
    };
    for (const c of CORNERS) {
      expect(spins(0.6, c)).toBeLessThanOrEqual(spins(0, c)); expect(pull(0.3, c)).toBeGreaterThan(pull(0, c));
    }
    const all = (power: number) => CORNERS.reduce((n, c) => n + spins(power, c), 0);
    expect(all(0)).toBeGreaterThan(3); expect(all(0.6)).toBeLessThan(all(0) / 3);
  });
  test("给油时锁得越强，出弯越往甩尾走", () => {
    for (const c of CORNERS) {
      const b = [0, 0.15, 0.3, 0.45].map((power) => cells(at({ ...OPEN, power }), [c])[0].exit.balance);
      for (let i = 1; i < b.length; i++) expect(b[i]).toBeLessThan(b[i - 1]);
    }
  });
  test("松油门时锁得越强、预紧越大，入弯越往推头走，直到完全锁死", () => {
    for (const key of ["coast", "preload"] as const) for (const c of CORNERS) {
      const b = [0, 0.2, 0.4, 0.6].map((v) => cells(at({ ...OPEN, [key]: key === "coast" ? v : v * 500 }), [c])[0].entry.balance);
      for (let i = 1; i < b.length; i++) expect(b[i]).toBeGreaterThan(b[i - 1] - 1e-4);
      expect(b[3]).toBeGreaterThan(b[0] + 0.01);
    }
  });
  /*
   * 弯中要分开说。匀速过弯也要给油，抵消空气阻力和侧偏拖拽：
   * - 不用给油时，预紧只会拖住外侧轮，每个弯都往推头走
   * - 要给油时，内侧轮压得轻，出它那一半会先打滑。弯不急时，锁止把力挪给外侧轮，反而帮助转弯，往甩尾走；弯很急时仍然往推头走
   */
  test("弯中：不用给油时，预紧让每个弯都往推头走；要给油时，急弯往推头、快弯往甩尾", () => {
    const some: DiffModel = { preload: 300, power: 0, coast: 0 }, hairpin = { radius: 9, angle: 120, ease: 8.5 };
    const moved = (spec: Spec, c: typeof slow) => cells(at(some, spec), [c])[0].mid.balance - cells(at(OPEN, spec), [c])[0].mid.balance;
    for (const c of [hairpin, ...CORNERS]) expect(moved(free, c)).toBeGreaterThan(0);
    expect(moved({}, hairpin)).toBeGreaterThan(0); expect(moved({}, fast)).toBeLessThan(0);
    // 收油比例在弯中不起作用：这时发动机在往前推
    for (const c of CORNERS) expect(cells(at({ ...some, coast: 0.8 }), [c])[0].mid.balance).toBeCloseTo(cells(at(some), [c])[0].mid.balance, 4);
  });
  test("锁死的差速器在慢而急的弯里阻碍转弯，在快弯里大力给油时帮助转弯", () => {
    const lock = at({ preload: 1e6, power: 0, coast: 0 }, still);
    const yaw = (radius: number, lateral: number, forward: number) => {
      const { fx } = tyresOf(lock)({ curvature: 1 / radius, curvatureRate: 0, v2: lateral * G * radius, ax: forward * G }).now;
      return ((fx[3] - fx[2]) * 1.7) / 2;
    };
    expect(yaw(20, 0.3, 0.1)).toBeLessThan(yaw(20, 1.1, 0.22)); expect(yaw(20, 1.1, 0.22)).toBeLessThan(0); expect(yaw(130, 1.1, 0.22)).toBeGreaterThan(0);
    expect(help(sampleAt(drive(lock, slow, 0.3), buildPath(slow).read.mid))).toBeLessThan(0);
  });
});

describe("极限车速和回放", () => {
  test("加速度和车速、转动和路线对得上：用相邻两帧的差来核对", () => {
    for (const c of CORNERS) {
      const { frames } = drive(A, c), path = buildPath(c);
      const yaw = frames.map((f) => { const p = f.s / path.step, i = Math.min(Math.floor(p), path.x.length - 2); return f.speed * (path.curvature[i] + (path.curvature[i + 1] - path.curvature[i]) * (p - i)); });
      let worst = 0;
      for (let i = 1; i < frames.length; i++) {
        const [a, b] = [frames[i - 1], frames[i]], dt = b.t - a.t;
        // 两帧各在一段正中，中间换一次加速度
        const gain = (b.speed - a.speed) / dt;
        expect(gain).toBeGreaterThan(Math.min(a.ax, b.ax) - 1e-6); expect(gain).toBeLessThan(Math.max(a.ax, b.ax) + 1e-6);
        worst = Math.max(worst, Math.abs((yaw[i] - yaw[i - 1]) / dt - (a.yawAccel + b.yawAccel) / 2));
      }
      expect(worst).toBeLessThan(0.12);
    }
  });
  /** 路线上某处，方向回掉了几成 */
  const unwound = (c: typeof slow, s: number) => { const { curvature, step } = buildPath(c), i = Math.min(Math.floor(s / step), curvature.length - 2); return 1 - (curvature[i] + (curvature[i + 1] - curvature[i]) * (s / step - i)) * c.radius; };
  test("极限车速处处贴着极限：不是抓地用满，就是功率用满，或者油门已经给到方向回掉的比例", () => {
    for (const car of CARS) for (const c of CORNERS) {
      const { frames } = drive(car, c, 1), engine = car.drive.push;
      const free = frames.filter((f) => Math.min(f.margin.f.factor, f.margin.r.factor) > 1.005 && total(f, "fx") < 0.98 * engine(f.speed)
        && f.ax < 0.97 * unwound(c, f.s) * fullThrottle(car, f.speed ** 2) - 0.02);
      // 允许个别点：开始刹车、刚进和刚出弯心的那几个点。方向的快慢在这里突然改变，车速要迁就后面那一段
      expect(free.length).toBeLessThanOrEqual(5);
    }
  });
  test("出弯时，方向回掉几成，油门就给几成；四个圆和发动机不允许时给得更少。换弹簧和防倾杆不改变这把尺子", () => {
    for (const car of CARS) for (const c of CORNERS) {
      const run = drive(car, c, 1), { marks, read } = buildPath(c);
      for (const f of run.frames.filter((f) => f.s > marks.mid)) expect(f.ax).toBeLessThan(unwound(c, f.s) * fullThrottle(car, f.speed ** 2) * 1.02 + 0.02);
      const f = sampleAt(run, read.exit);
      expect(unwound(c, read.exit)).toBeCloseTo(0.25, 3); expect(f.ax / fullThrottle(car, f.speed ** 2)).toBeCloseTo(0.25, 2);
    }
    for (const v2 of [200, 800, 2000]) expect(fullThrottle(hardF, v2)).toBe(fullThrottle(A, v2));
  });
  test("直道上踩满油门：真的有一个用满，不是后轮就是发动机", () => {
    for (const car of [A, make({ power: 150e3 }), make(still)]) for (const v2 of [150, 400, 900, 2500]) {
      const t = tyresOf(car)({ curvature: 0, curvatureRate: 0, v2, ax: fullThrottle(car, v2) });
      expect(Math.max(t.use("r"), t.push / car.drive.push(Math.sqrt(v2)))).toBeCloseTo(1, 4);
    }
  });
  test("缓和段放不进弯里就报错，不悄悄改短", () => expect(() => buildPath({ radius: 20, angle: 90, ease: 32 })).toThrow());
  test("驱动功率不超过发动机给得出的", () => {
    for (const power of [150e3, 370e3]) for (const c of CORNERS)
      for (const f of drive(make({ power }), c, 1).frames) expect(total(f, "fx") * f.speed).toBeLessThan(power * 0.9 * (1 + 1e-9));
  });
  test("刹车带进弯里，油门在方向回正之前就开始", () => {
    for (const car of CARS) for (const c of CORNERS) {
      const run = drive(car, c), { marks, read } = buildPath(c);
      expect(sampleAt(run, marks.turnIn).ax).toBeLessThan(-8); expect(sampleAt(run, read.entry).ax).toBeLessThan(-1);
      expect(sampleAt(run, read.exit).ax).toBeGreaterThan(0.5); expect(read.exit).toBeLessThan(marks.end);
    }
  });
  test("回放车速的平方是极限的固定比例，方向打向弯内，车身向外倾，外侧车轮更重", () => {
    for (const c of CORNERS) {
      const full = drive(A, c, 1), run = drive(A, c, 0.7), { read } = buildPath(c);
      run.frames.forEach((f, i) => expect(f.speed ** 2).toBeCloseTo(0.7 * full.frames[i].speed ** 2, 6));
      const f = sampleAt(run, read.mid);
      expect(f.steer).toBeGreaterThan(0); expect(f.roll).toBeGreaterThan(0); expect(f.wheels[1].load).toBeGreaterThan(f.wheels[0].load);
    }
  });
  test("按时间和按里程查到的是同一刻，超出范围停在首尾", () => {
    const run = drive(A, medium), end = run.frames.at(-1)!;
    for (const s of [10, 57.3, 101, 180]) { const f = sampleAt(run, s); expect(sample(run, f.t).speed).toBeCloseTo(f.speed, 6); expect(sample(run, f.t).s).toBeCloseTo(s, 6); }
    expect(sample(run, -1)).toBe(run.frames[0]); expect(sample(run, 1e9)).toBe(end); expect(sampleAt(run, 1e9)).toBe(end);
  });
  test("连续播放时，车走过的路和显示的车速对得上，车在路线上，受力自己对得上，也不会一帧一跳", () => {
    // 屏幕每秒 60 或 120 次，按原速或半速播放；1/480 秒用来确认是连续的
    for (const car of [A, make({ diff: LSD })]) for (const c of CORNERS) for (const dt of [1 / 60, 1 / 120, 1 / 240, 1 / 480]) {
      const run = drive(car, c), { step, x, y, length } = buildPath(c), end = run.frames.at(-1)!.t;
      let last = sample(run, 0);
      for (let t = dt; t < end; t += dt) {
        const f = sample(run, t), i = Math.min(Math.floor(f.s / step), x.length - 2), k = f.s / step - i;
        const moved = Math.hypot(f.x - last.x, f.y - last.y), mean = (f.speed + last.speed) / 2;
        expect(Math.abs(moved / dt / mean - 1)).toBeLessThan(0.001);
        expect(f.s).toBeLessThan(length); expect(Math.hypot(f.x - (x[i] + (x[i + 1] - x[i]) * k), f.y - (y[i] + (y[i + 1] - y[i]) * k))).toBeLessThan(1e-9);
        const air = downforce(car, f.speed);
        expect(total(f, "load")).toBeCloseTo(1400 * G + air.f + air.r, 6); expect(total(f, "fx")).toBeCloseTo(1400 * f.ax + f.drag, 2);
        // 每 1/480 秒最多变这么多。不连续的话，时间再短也跳得一样大
        if (dt === 1 / 480) f.wheels.forEach((w, n) => {
          expect(Math.abs(w.load - last.wheels[n].load)).toBeLessThan(80); expect(Math.abs(w.use - last.wheels[n].use)).toBeLessThan(0.05);
        });
        last = f;
      }
    }
  });
  test("对比时两车走同一条路线；设定相同则完全相同，同一辆车的结果直接沿用", () => {
    const { a, b } = compare(A, make(), medium), other = compare(A, hardF, medium).b;
    expect(b.frames).toEqual(a.frames); expect(compare(A, hardF, medium).a).toBe(a);
    other.frames.forEach((f, i) => { expect(f.x).toBe(a.frames[i].x); expect(f.y).toBe(a.frames[i].y); });
    expect(other.frames.at(-1)!.t).not.toBe(a.frames.at(-1)!.t);
  });
});

describe("平衡", () => {
  test("结论和界面写出来的数一致：先取整到 0.1 个百分点，再看在不在 2% 以内", () => {
    for (let i = -400; i <= 400; i++) {
      const balance = i / 1e4, shown = Math.round(balance * 1000) / 10;
      expect(verdictOf(balance)).toBe(shown > 2 ? "understeer" : shown < -2 ? "oversteer" : "neutral");
    }
    expect([-0.0204, 0.0204, -0.0206, 0.0206].map(verdictOf)).toEqual(["neutral", "neutral", "oversteer", "understeer"]);
  });
  test("倍数说的是真的：车速平方乘上它，那根轴刚好用满", () => {
    for (const car of CARS) for (const c of CORNERS) {
      const run = drive(car, c), { read, curvature, curvatureRate, step } = buildPath(c), tyres = tyresOf(car);
      for (const p of PHASES) {
        const f = sampleAt(run, read[p]), i = Math.floor(read[p] / step), k = read[p] / step - i;
        const at = (v: Float64Array) => v[i] + (v[i + 1] - v[i]) * k;
        for (const a of ["f", "r"] as const) {
          const { factor, reason, wheel } = f.margin[a];
          const t = tyres({ curvature: at(curvature), curvatureRate: at(curvatureRate), v2: f.speed ** 2 * factor, ax: f.ax * factor });
          // 找倍数时，用到 99.9% 就算用满
          const used = reason === "slide" ? t.slide(a) : Math.abs(t.now.fx[wheel]) / t.gripX[wheel];
          // 另一根轴已经撑不住时，它停在最好的角度；那个角度附近几乎一样好，从不同的地方算起会差百分之几度，拖拽跟着变，这根轴的用量就差一两个万分点
          const gone = t.now, b = a === "f" ? "r" : "f", other = Math.abs(gone.fy[b]) > gone.room[b] * 0.999;
          expect(Math.abs(used - 0.999)).toBeLessThan(other ? 2e-4 : 5e-5);
        }
      }
    }
  });
  test("在同样的车速和加速度下，前杆加硬总是往推头走，后杆加硬总是往甩尾走，有没有限滑差速器都一样", () => {
    for (const diff of [OPEN, LSD]) for (const c of CORNERS) {
      const { read, curvature, curvatureRate, step } = buildPath(c);
      for (const p of PHASES) {
        const f = sampleAt(drive(make({ diff }), c, 1), read[p]), i = Math.round(read[p] / step);
        const m = { curvature: curvature[i], curvatureRate: curvatureRate[i], v2: f.speed ** 2, ax: f.ax };
        const at = (spec: Spec) => { const tyres = tyresOf(make({ diff, ...spec })); return balanceOf({ f: axleMargin(tyres, m, "f"), r: axleMargin(tyres, m, "r") }); };
        expect(at({ barF: 150e3 })).toBeGreaterThan(at({})); expect(at({ barR: 105e3 })).toBeLessThan(at({}));
      }
    }
  });
  everyFrame("没有用到的轴，倍数停在上限，不会变成无穷大", (f) => { for (const a of ["f", "r"] as const) expect(f.margin[a].factor).toBeLessThanOrEqual(FACTOR_MAX); expect(Number.isFinite(f.balance)).toBe(true); });
  test("制动太靠前，入弯写的是抱死或推头；太靠后，后轴先用满", () => {
    const entry = (brakeFront: number) => balanceTable(make({ brakeFront }), [slow])[0].cells.entry;
    expect(entry(0.85).verdict).toBe("understeer"); expect(entry(0.5).verdict).toBe("oversteer");
  });
});
