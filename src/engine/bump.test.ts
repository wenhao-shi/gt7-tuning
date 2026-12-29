import { describe, expect, test } from "bun:test";
import { assess, drive, G, roadHeight, tyresOf, type AxleModel, type BumpCase, type BumpRun, type CarModel, type Law } from "./index.ts";
import { simulate, type Push } from "./bump.ts";
import { rates } from "./rates.ts";

/** 数值和参考车相近的假车。每侧的弹簧、阻尼写车轮处的值，方便和四分之一车对照 */
interface Spec {
  /** 车轮处的弹簧刚度 N/m */
  k?: [number, number];
  /** 车轮处的阻尼：速度 m/s → N */
  damper?: Law;
  bar?: number; tyre?: number; downforce?: number; high?: number; gap?: number; body?: Partial<CarModel["body"]>;
}
const MR = 1.375, knee: Law = (v) => { const c = v > 0 ? 5200 : 10400, a = Math.abs(v), at = 0.055; return Math.sign(v) * c * (Math.min(a, at) + 0.5 * Math.max(a - at, 0)); };
const make = ({ k = [164e3, 90e3], damper = knee, bar = 1e5, tyre = 340e3, downforce = 3.2, high = 0.06, gap = 0.025, body }: Spec = {}): CarModel => {
  const axle = (rate: number, rollCenter: number): AxleModel => ({
    rollCenter, motionRatio: MR, barTravel: 0.6, spring: (x) => rate * MR ** 2 * x, bar: (x) => bar * x, damper: (v) => damper(v * MR) * MR,
    bumpStop: (x) => 4e5 * Math.max(x - gap, 0), rideHeight: high, camber: 0, camberGain: 0, toe: 0,
  });
  const grip = (n: number) => 1.5 * Math.max(n, 0);
  return {
    body: { mass: 1440, wheelbase: 2.63, track: 1.7, frontWeight: 0.48, cgHeight: 0.43, unsprung: 45, yawInertia: 2400, pitchInertia: 2000, rollInertia: 480, brakeFront: 0.7, ...body },
    aero: { areas: () => ({ f: downforce * 0.44, r: downforce * 0.56, drag: 1 }) }, axle: { f: axle(k[0], 0.05), r: axle(k[1], 0.08) },
    drive: { push: (v) => 333e3 / v, gearAt: () => ({ gear: 1, rpm: 6000 }), wheelRadius: 0.35, engineBrake: 1000, diff: { preload: 100, power: 0.3, coast: 0.4 } },
    tyre: { gripX: grip, gripY: grip, slip: (u) => 0.14 * u, grab: (a) => Math.min(a / 0.14, 1), slipRatio: 0.1, verticalRate: tyre, verticalDamping: 0 },
  };
};
const at = (kmh: number) => kmh / 3.6;
const HUMP: BumpCase = { road: { kind: "hump", side: "both", start: 8, height: 0.025, length: 0.8 }, speed: at(100), length: 65 };
const KERB: BumpCase = { road: { kind: "kerb", side: "right", start: 8, height: 0.05, ramp: 0.8 }, speed: at(100), length: 65 };
const TEETH: BumpCase = { road: { kind: "teeth", side: "right", start: 8, height: 0.025, pitch: 0.8, count: 12 }, speed: at(100), length: 65 };
const ROUGH: BumpCase = { road: { kind: "rough", side: "both", start: 8, roughness: 16e-6 }, speed: at(180), length: 150 };
const flat = (speed: number, seconds: number): BumpCase => ({ road: { kind: "hump", side: "both", start: 0, height: 0, length: 1 }, speed, length: speed * seconds });

/*
 * 对照用的四分之一车：一个车轮加它上面的车身，另写一遍，用另一种算法（四阶龙格–库塔）和细十倍的步长。
 * 四轮车的点头惯量正好等于“车身质量 × 重心到前轴 × 重心到后轴”时，前后互不影响；左右一起压时没有侧倾。这时每个车轮都应当和它一模一样
 */
const SPRUNG = 300.6, UNSPRUNG = 45, STATIC = (SPRUNG + UNSPRUNG) * G;
const alone = (o: Spec) => { const half = 2.63 / 2, mass = 4 * (SPRUNG + UNSPRUNG); return make({ downforce: 0, gap: 1, ...o, body: { mass, frontWeight: 0.5, pitchInertia: 4 * SPRUNG * half ** 2 } }); };
function quarter(k: number, damper: Law, { road, speed, length }: BumpCase, tyre = 340e3) {
  const dt = 1 / 20000, n = Math.round(length / speed / dt), load = new Float64Array(n + 1), body = new Float64Array(n + 1);
  const rate = ([zs, zu, vs, vu]: number[], t: number) => {
    const contact = Math.max(0, STATIC + tyre * (roadHeight(road, "right", speed * t) - zu)), x = zu - zs, lift = Math.max(k * x, -SPRUNG * G) + damper(vu - vs);
    return { d: [vs, vu, lift / SPRUNG, (contact - STATIC - lift) / UNSPRUNG], contact };
  };
  let y = [0, 0, 0, 0];
  const add = (d: number[], h: number) => y.map((v, i) => v + d[i] * h);
  for (let i = 0; i <= n; i++) {
    const t = i * dt, a = rate(y, t), b = rate(add(a.d, dt / 2), t + dt / 2), c = rate(add(b.d, dt / 2), t + dt / 2), d = rate(add(c.d, dt), t + dt);
    load[i] = a.contact; body[i] = y[0];
    y = y.map((v, j) => v + (dt / 6) * (a.d[j] + 2 * b.d[j] + 2 * c.d[j] + d.d[j]));
  }
  return { load, body, dt };
}

describe("和四分之一车对照", () => {
  test("车身和车轮的自然频率：三种弹簧都和公式、和 docs/grip-and-bumps.md 的表一致", () => {
    for (const [k, body, wheel] of [[84.6e3, 2.382, 15.507], [111e3, 2.643, 16.008], [201e3, 3.228, 17.636]]) {
      const kt = 340e3, b = k / SPRUNG + (k + kt) / UNSPRUNG, c = (k * kt) / (SPRUNG * UNSPRUNG), root = Math.sqrt(b * b - 4 * c);
      // 没有阻尼，轻轻颠一下（1 mm，不会离地），然后数每种晃法来回多少次
      const { frames } = simulate(alone({ k: [k, k], damper: () => 0 }), { ...HUMP, road: { ...HUMP.road, height: 0.001, start: 1 } as BumpCase["road"], length: 280 });
      for (const [w2, want] of [[(b - root) / 2, body], [(b + root) / 2, wheel]]) {
        expect(Math.sqrt(w2) / 2 / Math.PI).toBeCloseTo(want, 2);
        const shape = 1 - (SPRUNG * w2) / k, y = (f: (typeof frames)[number]) => SPRUNG * (f.ride.f - 0.06) + UNSPRUNG * shape * f.wheels[0].rise, cross: number[] = [];
        for (let i = 100; i < frames.length; i++) { const p = y(frames[i - 1]), q = y(frames[i]); if (p < 0 && q >= 0) cross.push(frames[i - 1].t + (0.002 * p) / (p - q)); }
        expect((cross.length - 1) / (cross.at(-1)! - cross[0])).toBeCloseTo(want, 2);
      }
    }
  });
  test("左右一起压：接地力、车身高度全程和四分之一车一样，包括离地的一段", () => {
    for (const damper of [(v: number) => 5200 * v, knee]) for (const on of [HUMP, { ...KERB, road: { ...KERB.road, side: "both" } as BumpCase["road"] }]) {
      const run = simulate(alone({ k: [111e3, 111e3], damper }), on), one = quarter(111e3, damper, on);
      let load = 0, body = 0, lowest = Infinity;
      for (const f of run.frames) {
        const i = Math.min(Math.round(f.t / one.dt), one.load.length - 1);
        for (const w of [0, 1]) load = Math.max(load, Math.abs(f.wheels[w].load - one.load[i]) / STATIC);
        body = Math.max(body, Math.abs(f.ride.f - 0.06 - one.body[i])); lowest = Math.min(lowest, f.wheels[0].load);
      }
      expect(load).toBeLessThan(0.01); expect(body).toBeLessThan(5e-5); if (on === HUMP) expect(lowest).toBe(0);
    }
  });
});

describe("停稳时和过弯的计算一致", () => {
  const settled = (c: CarModel, speed: number, push: Push, dt?: number) => simulate(c, flat(speed, 5), { push, dt }).frames.at(-1)!;
  const A = make(), loads = (f: { wheels: readonly { load: number }[] }) => f.wheels.map((w) => w.load);
  test("停着：四轮接地力就是静载，悬挂在静止位置", () => {
    // 贴着弯慢慢爬时，差速器和走不同方向的左右轮会互相较劲，载荷差一点。这里看的是停着，所以按直线算
    const f = simulate(A, flat(1e-6, 1)).frames.at(-1)!, { load } = tyresOf(A)({ curvature: 0, curvatureRate: 0, v2: 0, ax: 0 });
    load.forEach((n, i) => { expect(f.wheels[i].load).toBeCloseTo(n, 6); expect(f.wheels[i].travel).toBeCloseTo(0, 9); });
    expect(f.ride.f).toBeCloseTo(0.06, 9);
  });
  test("只刹车、只加速、只有下压力：和 drive 的每一帧分毫不差", () => {
    for (const f of drive(A, { radius: 55, angle: 90, ease: 39 }).frames.filter((f, i) => i % 6 === 0 && Math.abs(f.ay) < 1e-9)) {
      loads(settled(A, f.speed, { ax: f.ax, ay: 0 })).forEach((n, i) => expect(Math.abs(n - f.wheels[i].load)).toBeLessThan(1));
    }
  });
  /*
   * 过颠簸时车头正对着路，不算车头和车轮的角度，也不算差速器，所以两边比的都是没有角度、开放式差速器的车。
   * 过弯时有差别，因为换算刚度的公式没有算轮胎压缩：外侧轮胎压扁、内侧鼓起，整根轴也跟着歪，
   * 相当于弹簧和防倾杆后面再串一根弹簧。越硬的那根轴被它分走越多，所以左右转移少一些。
   * 把轮胎换成硬一百倍的，两边就一样；按串联算，也和停稳的结果一样。这说明差别全部来自这里
   */
  test("稳定转弯：轮胎硬一百倍时和 assess 一样；真实轮胎时，差别正好等于轮胎压缩造成的", () => {
    const level = (car: CarModel): CarModel => ({ ...car, tyre: { ...car.tyre, slip: () => 0, grab: () => 1 }, drive: { ...car.drive, diff: { preload: 0, power: 0, coast: 0 } } }), g = 1.2, near = make({ tyre: 340e5 }), a = assess(level(near), g, 55);
    const hard = settled(near, a.speed, { ay: g * G, ax: 0 }, 1 / 16000);
    [a.load.f.inner, a.load.f.outer, a.load.r.inner, a.load.r.outer].forEach((n, i) => expect(Math.abs(hard.wheels[i].load - n)).toBeLessThan(0.1));
    expect(hard.roll / a.roll).toBeCloseTo(1, 1);

    const { roll: k, mass, arm } = rates(A), tyre = 0.5 * 340e3 * 1.7 ** 2, ay = g * G, soft = settled(A, a.speed, { ay, ax: 0 }), axles = ["f", "r"] as const;
    const low = (x: "f" | "r") => (mass[x] * A.axle[x].rollCenter + 2 * 45 * (0.35 - A.axle[x].rollCenter)) * ay, sum = (f: (x: "f" | "r") => number) => f("f") + f("r");
    // 不经过弹簧的有两份：侧倾中心以下的，和车轮、轮毂自己的离心力（离地 0.35 m）。剩下的侧倾力矩由悬挂出
    const lean = 1440 * arm, roll = (1440 * 0.43 * ay - sum(low) + sum((x) => (k[x] * low(x)) / (tyre + k[x]))) / (sum((x) => (tyre * k[x]) / (tyre + k[x])) - lean * G);
    expect(soft.roll).toBeCloseTo(roll, 5);
    axles.forEach((x, n) => {
      const moved = (tyre * (k[x] * roll + low(x))) / (tyre + k[x]) / 1.7, [inner, outer] = soft.wheels.slice(2 * n);
      expect(Math.abs((outer.load - inner.load) / 2 - moved)).toBeLessThan(2);
      // 差别不大：不超过这根轴左右转移的一成
      const was = assess(level(A), g, 55).transfer[x]; expect(Math.abs(moved / was - 1)).toBeLessThan(0.1);
    });
  });
});

describe("零件各管各的", () => {
  const most = (r: BumpRun, f: (w: BumpRun["frames"][number]["wheels"][number]) => number) => Math.max(...r.frames.flatMap((x) => x.wheels.map(f)));
  test("左右一起压，防倾杆不起作用；只压一侧，它把两边连起来", () => {
    const [soft, hard] = [2e4, 3e5].map((bar) => [HUMP, KERB].map((on) => simulate(make({ bar }), on)));
    soft[0].variation.forEach((v, i) => expect(hard[0].variation[i]).toBeCloseTo(v, 9)); expect(hard[0].jolt).toBeCloseTo(soft[0].jolt, 9);
    // 只有右前轮上了路肩、后轮还没到的那一段：杆越硬，左前轮被提得越轻
    const left = (r: BumpRun) => { const part = r.frames.filter((f) => f.s > 8 && f.s < 8 + 2.63); return part.reduce((n, f) => n + f.wheels[0].load, 0) / part.length; };
    expect(left(hard[1])).toBeLessThan(0.9 * left(soft[1]));
  });
  test("缓冲块碰到才有力；间隙小就碰得更重，车身受的冲击也更大", () => {
    const [wide, tight] = [0.1, 0.01].map((gap) => simulate(make({ gap }), KERB));
    expect(most(wide, (w) => w.stop)).toBe(0); expect(most(tight, (w) => w.stop)).toBeGreaterThan(2000); expect(tight.jolt).toBeGreaterThan(1.1 * wide.jolt);
  });
  test("底板碰地：车高到 0 以下就是碰到，陷下去不超过 3 mm，之后弹开", () => {
    const c = make({ high: 0.011, damper: (v) => 1500 * v }), run = simulate(c, { ...HUMP, road: { ...HUMP.road, height: 0.04 } as BumpCase["road"] });
    const low = Math.min(...run.frames.map((f) => Math.min(f.ride.f, f.ride.r)));
    expect(run.frames[0].ride.f).toBeGreaterThan(0); expect(low).toBeLessThan(0); expect(low).toBeGreaterThan(-3e-3); expect(run.frames.at(-1)!.ride.f).toBeGreaterThan(0);
  });
  test("轮胎拉不住地面：离地时接地力正好是 0，时间和帧里看到的对得上", () => {
    const run = simulate(make({ damper: (v) => 800 * v }), KERB), off = run.frames.filter((f) => f.wheels[1].load === 0).length * 0.002;
    expect(run.airborne[1]).toBeGreaterThan(0.02); expect(Math.abs(run.airborne[1] - off)).toBeLessThan(0.005); expect(most(run, (w) => -w.load)).toBeLessThanOrEqual(0);
  });
  test("下压力随车高变时，也是停稳了才出发", () => {
    const c = make(), heavy: CarModel = { ...c, aero: { areas: (f, r) => ({ f: 1.4 + 8 * (0.06 - f), r: 1.8 + 5 * (0.06 - r), drag: 1 }) } }, { frames } = simulate(heavy, { ...KERB, speed: at(250) });
    const before = frames.filter((f) => f.s < 7.5), q = 0.5 * 1.225 * at(250) ** 2;
    for (const f of before) { expect(f.ride.f).toBeCloseTo(before[0].ride.f, 8); expect(f.wheels[0].load - (1440 * 0.48 * G) / 2).toBeCloseTo((q * (1.4 + 8 * (0.06 - f.ride.f))) / 2, 1); }
  });
});

test("步长减半，汇总数字变化不到 1%", () => {
  for (const factor of [0.2, 1, 2]) for (const on of [KERB, TEETH, HUMP, ROUGH]) {
    const c = make({ damper: (v) => factor * knee(v) }), a = simulate(c, on), b = simulate(c, on, { dt: 1 / 4000 });
    const close = (x: number, y: number, floor: number) => expect(Math.abs(x - y)).toBeLessThanOrEqual(0.01 * Math.max(Math.abs(y), floor));
    for (let i = 0; i < 4; i++) { close(a.variation[i], b.variation[i], 0.01); close(a.airborne[i], b.airborne[i], 0.01); }
    close(a.jolt, b.jolt, 0); close(a.settle ?? 0, b.settle ?? 0, 0);
  }
});
test("路太短、还没停稳，也照样算出要晃多久", () => {
  const c = make({ damper: (v) => 0.15 * knee(v) }), short = simulate(c, KERB), long = simulate(c, { ...KERB, length: 300 });
  expect(short.settle!).toBeGreaterThan(65 / at(100) - 8 / at(100)); expect(short.settle!).toBeCloseTo(long.settle!, 6);
});
