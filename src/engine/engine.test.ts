import { describe, expect, test } from "bun:test";
import {
  AIR_DENSITY, assess, balanceTable, compare, drive, G, PHASES, sample, sampleAt,
  type AxleModel, type CarModel, type Frame,
} from "./index.ts";
import { splitDrive } from "./diff.ts";
import { buildPath } from "./path.ts";
import { steadyLimit2 } from "./profile.ts";
import { axleUse, downforce, FACTOR_MAX, slideUse, tyresOf } from "./wheels.ts";

/** 只有几个数字的假车：引擎的测试不需要零件库和资料库 */
interface Spec {
  barF?: number; barR?: number; spring?: number; downforceArea?: number; dragArea?: number;
  frontShare?: number; brakeFront?: number; power?: number;
}
const make = ({
  barF = 120e3, barR = 80e3, spring = 200e3, downforceArea = 3, dragArea = 1, frontShare = 0.45, brakeFront = 0.7, power = 370e3,
}: Spec = {}): CarModel => {
  const axle = (k: number, rollCenter: number): AxleModel =>
    ({ rollCenter, motionRatio: 1.4, barTravel: 0.6, spring: (x) => spring * x, bar: (x) => k * x });
  return {
    body: { mass: 1400, wheelbase: 2.6, track: 1.7, frontWeight: 0.48, cgHeight: 0.43, unsprung: 45, yawInertia: 2000, brakeFront },
    aero: { downforceArea, dragArea, frontShare },
    drive: { power, efficiency: 0.9 },
    axle: { f: axle(barF, 0.05), r: axle(barR, 0.08) },
    tyre: {
      capacity: (n) => (n <= 0 ? 0 : 1.5 * (1 - 0.14 * (n / 3433 - 1)) * n),
      slip: (use) => Math.sign(use) * 0.14 * (1 - Math.cbrt(1 - Math.min(Math.abs(use), 1))),
    },
  };
};
const still = { downforceArea: 0, dragArea: 0 };
const A = make(), hardF = make({ barF: 230e3 }), hardR = make({ barR: 160e3 });
const CARS = [A, hardF, hardR, make(still), make({ brakeFront: 0.6 }), make({ brakeFront: 0.8 })];
const slow = { radius: 20, angle: 90 }, medium = { radius: 55, angle: 100 }, fast = { radius: 130, angle: 70 };
const CORNERS = [slow, medium, fast];
const total = (f: Frame, k: "load" | "fx" | "fy") => f.wheels.reduce((n, w) => n + w[k], 0);
/** 每辆车、每个弯、每种回放比例的全部帧 */
const everyFrame = (see: (f: Frame, car: CarModel, pace: number) => void) => {
  for (const car of CARS) for (const c of CORNERS) for (const pace of [0.7, 0.85, 1]) for (const f of drive(car, c, pace).frames) see(f, car, pace);
};

/*
 * 手算一个弯中状态：半径 50 m，车速² = 600（88 km/h），不加速不减速。
 *   横向加速度 = 600 ÷ 50 = 12 m/s²
 * 侧倾：
 *   车轮处弹簧刚度 = 200000 ÷ 1.4² = 102041 N/m，换成侧倾刚度 ½ × 102041 × 1.7² = 147449 N·m/rad
 *   加上防倾杆 2 × k × 0.6²：前 147449 + 86400 = 233849，后 147449 + 57600 = 205049
 *   重心到侧倾轴 = 0.43 −（0.05 × 0.48 + 0.08 × 0.52）= 0.3644 m
 *   侧倾角 = 1400 × 12 × 0.3644 ÷（438898 − 1400 × 9.81 × 0.3644）= 6121.9 ÷ 433893 = 0.014109 rad
 * 载荷：
 *   转移 前 =（233849 × 0.014109 + 672 × 12 × 0.05）÷ 1.7 = 2178.0 N，后 =（205049 × 0.014109 + 728 × 12 × 0.08）÷ 1.7 = 2112.9 N
 *   下压力 = 0.5 × 1.225 × 3 × 600 = 1102.5 N，前 45%
 *   轴荷 前 = 672 × 9.81 + 496.1 = 7088.4 N，后 = 728 × 9.81 + 606.4 = 7748.1 N
 *   四轮 = 1366.2 / 5722.2 / 1761.1 / 5987.0 N
 * 圆的大小 = 1.5 ×（1 − 0.14 ×（载荷 ÷ 3433 − 1））× 载荷 = 2222.0 / 7782.1 / 2821.8 / 8045.1 N
 * 纵向：后轮要抵消阻力 0.5 × 1.225 × 1 × 600 = 367.5 N，左右各 183.75 N
 *   剩下的侧向能力 √(圆² − 183.75²)：后内 2815.8，后外 8043.0 N；前轮不变
 * 侧向：车身匀速转动，所以前后按重量分，前 1400 × 12 × 0.48 = 8064 N，后 8736 N
 *   前轴用掉 8064 ÷（2222.0 + 7782.1）= 0.80607，后轴 8736 ÷（2815.8 + 8043.0）= 0.80451
 *   四轮侧向力 = 1791.1 / 6272.9 / 2265.3 / 6470.7 N
 */
test("和手算的弯中状态一致", () => {
  const t = tyresOf(A)({ curvature: 1 / 50, curvatureRate: 0, v2: 600, ax: 0 });
  const near = (got: number[], want: number[], digits: number) => got.forEach((x, i) => expect(x).toBeCloseTo(want[i], digits));
  expect(t.ay).toBeCloseTo(12, 9); expect(t.roll).toBeCloseTo(0.014109, 6);
  near(t.load, [1366.2, 5722.2, 1761.1, 5987.0], 0);
  near(t.grip, [2222.0, 7782.1, 2821.8, 8045.1], 0);
  near(t.fx, [0, 0, 183.75, 183.75], 6);
  near([t.fy.f, t.fy.r], [8064, 8736], 6);
  near([slideUse(t, "f"), slideUse(t, "r")], [0.80607, 0.80451], 5);
});

describe("稳定过弯", () => {
  /*
   * 参考值来自改写前的 limit(car, "mid", 0)：每根轴一个圆，没有下压力和阻力。
   * 没有纵向力时，两种算法是同一件事，所以应当完全相同。
   */
  test.each([
    ["默认", {}, 1.392465, [816.83, 5775.49, 1165.61, 5976.07], "r"],
    ["前杆硬", { barF: 230e3 }, 1.370355, [569.10, 6023.22, 1498.08, 5643.60], "f"],
    ["后杆硬", { barR: 160e3 }, 1.373723, [1105.64, 5486.68, 948.02, 6193.66], "r"],
  ] as [string, Spec, number, number[], "f" | "r"][])("没有刹车、油门、下压力时，和旧算法的弯中极限一致：%s", (_, spec, g, loads, first) => {
    const car = make({ ...spec, ...still }), tyres = tyresOf(car), v2 = steadyLimit2(car, tyres, 1 / 40);
    const t = tyres({ curvature: 1 / 40, curvatureRate: 0, v2, ax: 0 });
    expect(t.ay / G).toBeCloseTo(g, 5);
    t.load.forEach((n, i) => expect(Math.abs(n - loads[i])).toBeLessThan(0.1));
    expect(axleUse(t, first)).toBeCloseTo(1, 6); expect(axleUse(t, first === "f" ? "r" : "f")).toBeLessThan(1);
  });
  test("前杆越硬越推头，后杆越硬越容易甩尾；任何一处加硬都减少侧倾", () => {
    const base = assess(A, 1, 55);
    expect(assess(hardF, 1, 55).balance).toBeGreaterThan(base.balance); expect(assess(hardR, 1, 55).balance).toBeLessThan(base.balance);
    for (const c of [hardF, hardR, make({ spring: 300e3 })]) expect(assess(c, 1, 55).roll).toBeLessThan(base.roll);
  });
  test("有下压力，弯越快极限越高；没有下压力和阻力，所有弯速的极限和平衡都相同", () => {
    const at = (c: CarModel) => [15, 30, 60, 120, 180].map((r) => assess(c, 1, r)), up = at(A), flat = at(make(still));
    for (let i = 1; i < up.length; i++) {
      expect(up[i].limit).toBeGreaterThan(up[i - 1].limit);
      expect(flat[i].limit).toBeCloseTo(flat[0].limit, 6); expect(flat[i].balance).toBeCloseTo(flat[0].balance, 6);
    }
  });
  test("下压力压在哪根轴上，另一根轴就更容易先滑", () => {
    const at = (frontShare: number) => assess(make({ frontShare }), 1, 130).balance;
    expect(at(0.35)).toBeGreaterThan(at(0.45)); expect(at(0.45)).toBeGreaterThan(at(0.55));
  });
  test("摩擦系数不变、下压力和车重前后分配相同时，极限 = 摩擦系数 ×（1 + 下压力 ÷ 车重）", () => {
    const c = { ...make({ downforceArea: 6, dragArea: 0, frontShare: 0.48 }), tyre: { ...A.tyre, capacity: (n: number) => 1.5 * n } };
    for (const r of [20, 60, 120]) {
      const { limit } = assess(c, 1, r), v2 = limit * G * r;
      expect(limit).toBeCloseTo(1.5 * (1 + (0.5 * AIR_DENSITY * 6 * v2) / (1400 * G)), 6);
    }
  });
});

describe("每个车轮的力", () => {
  test("四轮载荷之和等于车重加下压力，没有负数；极限和回放里没有轮胎超出摩擦圆", () => {
    everyFrame((f, car, pace) => {
      const air = downforce(car, f.speed);
      expect(total(f, "load")).toBeCloseTo(1400 * G + air.f + air.r, 6);
      for (const w of f.wheels) { expect(w.load).toBeGreaterThanOrEqual(0); expect(w.use).toBeLessThan(1 + 1e-6); if (pace < 1) expect(w.use).toBeLessThan(0.999); }
    });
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
  test("四个车轮的力合起来，正好是车要的纵向、横向和转动的加速度", () => {
    everyFrame((f, car) => {
      const { mass, wheelbase, frontWeight, track, yawInertia } = car.body, [fl, fr, rl, rr] = f.wheels;
      const drag = 0.5 * AIR_DENSITY * car.aero.dragArea * f.speed ** 2;
      expect(total(f, "fx") - drag).toBeCloseTo(mass * f.ax, 5);
      expect(total(f, "fy")).toBeCloseTo(mass * f.ay, 5);
      const moment = wheelbase * ((1 - frontWeight) * (fl.fy + fr.fy) - frontWeight * (rl.fy + rr.fy))
        + (track / 2) * (fr.fx - fl.fx + rr.fx - rl.fx);
      expect(moment).toBeCloseTo(yawInertia * f.yawAccel, 5);
    });
  });
  test("刹车左右相同，前后按制动比例；驱动只在后轮，左右相同", () => {
    everyFrame((f, car) => {
      const [fl, fr, rl, rr] = f.wheels.map((w) => w.fx), sum = fl + fr + rl + rr;
      expect(fl).toBe(fr); expect(rl).toBe(rr);
      if (sum < -1) expect((fl + fr) / sum).toBeCloseTo(car.body.brakeFront, 9); else if (sum > 1) expect(fl + fr).toBe(0);
    });
    expect(splitDrive({ force: 1000, load: [500, 5000], grip: [800, 7000], speed: 20, yawRate: 0.5, track: 1.7 })).toEqual([500, 500]);
  });
  test("弯里给油给到极限，先空转的是内侧后轮", () => {
    let seen = 0;
    for (const car of CARS) for (const c of CORNERS) for (const f of drive(car, c, 1).frames)
      if (f.ay > 0.5 && f.margin.r.reason === "spin") { seen++; expect(f.margin.r.wheel).toBe(2); expect(f.wheels[2].use).toBeGreaterThan(f.wheels[3].use); }
    expect(seen).toBeGreaterThan(50);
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
        expect((b.speed - a.speed) / dt).toBeCloseTo(a.ax, 6);
        worst = Math.max(worst, Math.abs((yaw[i] - yaw[i - 1]) / dt - (a.yawAccel + b.yawAccel) / 2));
      }
      expect(worst).toBeLessThan(0.12);
    }
  });
  test("极限车速处处贴着极限：不是抓地用满，就是功率用满", () => {
    for (const car of CARS) for (const c of CORNERS) {
      const { frames } = drive(car, c, 1), limitPower = car.drive.power * car.drive.efficiency;
      const free = frames.filter((f) => Math.min(f.margin.f.factor, f.margin.r.factor) > 1.005 && total(f, "fx") * f.speed < 0.98 * limitPower);
      // 允许个别点：开始刹车、刚进和刚出弯心的那一两个点
      expect(free.length / frames.length).toBeLessThan(0.02);
    }
  });
  test("驱动功率不超过发动机给得出的", () => {
    for (const power of [150e3, 370e3]) for (const c of CORNERS)
      for (const f of drive(make({ power }), c, 1).frames) expect(total(f, "fx") * f.speed).toBeLessThan(power * 0.9 * (1 + 1e-9));
  });
  test("刹车带进弯里，油门在方向回正之前就开始", () => {
    for (const car of CARS) for (const c of CORNERS) {
      const run = drive(car, c), { marks, read } = buildPath(c);
      expect(sampleAt(run, marks.turnIn).ax).toBeLessThan(-8); expect(sampleAt(run, read.entry).ax).toBeLessThan(-1);
      expect(sampleAt(run, read.exit).ax).toBeGreaterThan(1); expect(read.exit).toBeLessThan(marks.end);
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
  test("对比时两车走同一条路线；设定相同则完全相同，同一辆车的结果直接沿用", () => {
    const { a, b } = compare(A, make(), medium), other = compare(A, hardF, medium).b;
    expect(b).toEqual(a); expect(compare(A, hardF, medium).a).toBe(a);
    other.frames.forEach((f, i) => { expect(f.x).toBe(a.frames[i].x); expect(f.y).toBe(a.frames[i].y); });
    expect(other.frames.at(-1)!.t).not.toBe(a.frames.at(-1)!.t);
  });
});

describe("平衡", () => {
  test("倍数说的是真的：车速平方乘上它，那根轴刚好用满", () => {
    for (const car of CARS) for (const c of CORNERS) {
      const run = drive(car, c), { read, curvature, curvatureRate, step } = buildPath(c), tyres = tyresOf(car);
      for (const p of PHASES) {
        const f = sampleAt(run, read[p]), i = Math.floor(read[p] / step), k = read[p] / step - i;
        const at = (v: Float64Array) => v[i] + (v[i + 1] - v[i]) * k;
        for (const a of ["f", "r"] as const) {
          const { factor, reason, wheel } = f.margin[a];
          const t = tyres({ curvature: at(curvature), curvatureRate: at(curvatureRate), v2: f.speed ** 2 * factor, ax: f.ax * factor });
          expect(axleUse(t, a)).toBeCloseTo(1, 6);
          expect(reason === "slide" ? slideUse(t, a) : Math.abs(t.fx[wheel]) / t.grip[wheel]).toBeCloseTo(1, 6);
        }
      }
    }
  });
  test("没有用到的轴，倍数停在上限，不会变成无穷大", () => {
    everyFrame((f) => { for (const a of ["f", "r"] as const) expect(f.margin[a].factor).toBeLessThanOrEqual(FACTOR_MAX); expect(Number.isFinite(f.balance)).toBe(true); });
  });
  test("制动太靠前，入弯写的是抱死或推头；太靠后，后轴先用满", () => {
    const entry = (brakeFront: number) => balanceTable(make({ brakeFront }), [slow])[0].cells.entry;
    expect(entry(0.85).verdict).toBe("understeer"); expect(entry(0.5).verdict).toBe("oversteer");
  });
});
