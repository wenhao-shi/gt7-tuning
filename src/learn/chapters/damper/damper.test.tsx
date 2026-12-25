import { describe, expect, test } from "bun:test";
import { assess, bump, type BumpCase, type CarModel } from "../../../engine/index.ts";
import { GT3 } from "../../../library/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { checkChapter, integral, render, reader } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { checks } from "./checks.ts";
import { eigen, hz, swings, zeta } from "./eigen.ts";
import { ACTS, forceOf, strokes, viewOf } from "./inside.ts";
import { bothSides, calm, carWith, caseOf, CASES, ceiling, critical, crossHz, eaten, endHz, FRONT, heightOf, lab, lockHz, MEAN, modesOf, overshoot, ratios, REAR, release, rollDamping, stateOf, STOCK, unbent, VALVE, wheelDamping, type Corner, type Valve } from "./model.ts";
import { AT_KNEE, FACE, HOLE, holeOnly, KNEE, OIL, PIPE, twoLines, withValve } from "./oil.ts";
import { alone, answer, ride } from "./ride.ts";

checkChapter("damper", {
  said: {
    mu: "45 kg", kt: "340 N/mm", bump: "45%", rebound: "90%", stock: "45/90", flip: "90/45", more: "30/105", slowRoad: "100 km/h", tap: "35 下",
    ms: "301 kg", kw: "164 N/mm", own: "3.72 Hz", stuck: "3.1 mm", face: "13.2 cm²", knee: "40 mm/s", kneeForce: "478 N", hole: "1.5 mm", pipe: "6 cm", times: "21 倍", fitWorst: "10%",
    i: "1.375", square: "1.89", cc: "14038 N·s/m", ccR: "10888 N·s/m", mean: "67.5%", found: "69%", best: "188 ms", atHundred: "203 ms",
    slow: "3.03 Hz", fast: "17.0 Hz", slowR: "2.33 Hz", fastR: "15.6 Hz", slowNear: "3.05 Hz", fastNear: "16.8 Hz", give: "0.67", wheelC: "9524 N·s/m", wheelAt: "68%",
    promise: "0.68", body: "0.33", bodyR: "0.50", top: "0.34", twice: "0.22", once: "0.33", topR: "0.58", lock: "4.99 Hz",
    cross: "3.8 Hz", long: "7.4 m", end: "13.8 Hz", endLong: "2 m", swayLow: "0.9 倍", swayHigh: "2.5 倍", humpLab: "18.0%", humpOwn: "18.0%", roughLab: "17.7%", roughOwn: "18.5%", kerbLab: "31.0%", kerbOwn: "35.7%", kerbBoth: "35.1%", teethLab: "38.0%", teethOwn: "37.8%",
    kerbFlip: "38.2%", roughFlip: "17.7%", joltKerb: "28.9", joltFlip: "31.7", joltTeeth: "14.2", joltTeethFlip: "16.9", joltRough: "5.2", joltRoughFlip: "5.5", joltHump: "15.2", joltHumpFlip: "18.4", kerbMore: "28.4%", roughMore: "17.7%", airStock: "16 ms", airMore: "21 ms", eatRough: "72 J", eatRoughFlip: "73 J", eatHump: "85 J", eatHumpFlip: "68 J", sink: "0.8 mm",
    kerbSpeed: "1.2 m/s", kerbLeft: "52%", kerbStraight: "35.3%", rollF: "13.7", rollR: "10.6",
  },
  // 45/90、30/105 只在选项题里手写，下面有一条测试看着
  given: ["GT7", "GT3", "500 N", "1 m/s", "±5%", "5%", "100%", "1 毫米", "300 mm/s", "走 1，", "下沉 1，", "45/90 改成 30/105", "29%", "0.3 个百分点", "10%", "20%", "起伏 5 次", "35%", "140%", "1% 上下"],
  done: { damper: { percent: 69, valve: { bump: 30, rebound: 105 } } },
});

const near = (a: number, b: number, part: number) => expect(Math.abs(a / b - 1)).toBeLessThan(part);
const sides = [["f", FRONT], ["r", REAR]] as const, MORE: Valve = { bump: 30, rebound: 105 }, FLIP: Valve = { bump: 90, rebound: 45 }, EVEN: Valve = { bump: MEAN, rebound: MEAN };
/** 四支减振器的力乘上同一个倍数 */
const scaled = (k: number): CarModel => { const one = (a: "f" | "r") => { const law = STOCK.axle[a].damper; return { ...STOCK.axle[a], damper: (v: number) => k * law(v) }; }; return { ...STOCK, axle: { f: one("f"), r: one("r") } }; };

describe("减振器：能量和油", () => {
  const w = 11, X = 0.01, T = (2 * Math.PI) / w, z = (t: number) => X * Math.cos(w * t), v = (t: number) => -X * w * Math.sin(w * t);
  test("只看位置的力，形状再怪，来回一趟也不收能量；和速度成正比的，收走的份额和晃得多大无关", () => {
    expect(Math.abs(integral((t) => (5000 * z(t) + 3e9 * z(t) ** 3 + 2e5 * z(t) ** 2) * v(t), 0, T))).toBeLessThan(1e-9);
    expect(integral((t) => 700 * v(t) ** 2, 0, T)).toBeCloseTo(Math.PI * 700 * w * X ** 2, 8);
    expect(integral((t) => 500 * Math.abs(v(t)), 0, T)).toBeCloseTo(4 * 500 * X, 4);
  });
  test("细长的孔：一层拖一层加起来，等于正文的式子；这根管真的给出同样的力", () => {
    const r = Math.sqrt(HOLE / Math.PI), dp = AT_KNEE / FACE.bump, flow = integral((x) => (dp * (r * r - x * x)) / (4 * OIL.thick * PIPE) * 2 * Math.PI * x, 0, r);
    near(flow, FACE.bump * KNEE, 1e-5); near((8 * Math.PI * OIL.thick * PIPE * flow) / HOLE ** 2, dp, 1e-5);
  });
  test("短的孔、阀片、实验室的两段直线，在阀门打开处是同一个力，而且就是引擎里那支减振器", () => {
    for (const f of [holeOnly, withValve, twoLines]) near(f(KNEE), AT_KNEE, 1e-9);
    for (const x of [0.01, 0.04, 0.1, 0.5, 1.2]) near(twoLines(x), STOCK.axle.f.damper(x), 1e-9);
    // 阀片：缝和压差成正比、流速和压差的平方根成正比
    const dp = (x: number) => withValve(x) / FACE.bump, open = (x: number) => (FACE.bump * x) / Math.sqrt((2 * dp(x)) / OIL.density); near(open(0.2) / open(0.08), dp(0.2) / dp(0.08), 1e-9);
    // 快到三倍，力只到两倍
    for (const down of [true, false]) near(forceOf("fast", down) / forceOf("oil", down), 2, 1e-9);
  });
  test("阀片比只有孔时软得多；车轮处的阻尼是减振器处的 1/i²", () => {
    expect(holeOnly(1) / withValve(1)).toBeGreaterThan(50);
    for (const [a, x] of sides) { const slope = (STOCK.axle[a].damper(1e-3) - STOCK.axle[a].damper(-1e-3)) / 2e-3; near(slope / x.i ** 2, wheelDamping(x, MEAN), 1e-6); }
  });
});

describe("减振器：特征值", () => {
  test("二阶、四阶，有没有来回，特征值都满足原来的方程", () => {
    const [a, b] = eigen([[-2, -5], [5, -2]]); expect([a!.re, a!.im, b!.re, b!.im].map((x) => +x.toFixed(9))).toEqual([-2, -5, -2, 5]);
    expect(eigen([[0, 1], [-6, -5]]).map((s) => +s.re.toFixed(9))).toEqual([-2, -3]);
    for (const [, x] of sides) for (const at of [0, 5, 40, 67.5, 100, 150, 400]) {
      const c = wheelDamping(x, at), all = eigen(stateOf(x, c)); expect(all).toHaveLength(4);
      // 四个根的和是矩阵的迹，积是行列式
      near(all.reduce((s, r) => s + r.re, 0) - 1, -c / x.ms - c / x.mu - 1, 1e-6); near(all.reduce((s, r) => s * Math.hypot(r.re, r.im), 1), (x.kw * x.kt) / (x.ms * x.mu), 1e-6);
    }
  });
  test("一个质量：第一次冲过头和松手以后一步步算出来的一样；停得最快的就是正好冲过 5% 的", () => {
    const w = 23; for (const r of [0.2, 0.5, 0.69]) near(-Math.min(...Array.from({ length: 6000 }, (_, i) => release(r, w, i * 1e-4))), overshoot(r), 1e-3);
    const answer = checks.settle.answer / 100, at = calm(answer - 1e-4 + 2e-4, w); for (let r = 0.3; r < 1.5; r += 0.01) expect(calm(r, w)).toBeGreaterThan(at - 3e-3);
    expect(overshoot(answer)).toBeCloseTo(0.05, 10);
  });
  test("两种晃法：近似的式子差不到 1.5%；慢的主要是车身，快的主要是车轮", () => {
    for (const [, x] of sides) {
      const { slow, fast } = modesOf(x), f = (k: number, m: number) => Math.sqrt(k / m) / (2 * Math.PI);
      near(f((x.kw * x.kt) / (x.kw + x.kt), x.ms), slow.hz, 0.015); near(f(x.kw + x.kt, x.mu), fast.hz, 0.015); expect(slow.y).toBeGreaterThan(0); expect(slow.y).toBeLessThan(0.4); expect(fast.y).toBeLessThan(-15);
    }
  });
  test("阻尼再大，也总剩一对会来回的，慢慢走向锁死；车身的阻尼比有上限，弹簧越硬上限越低", () => {
    for (const [, x] of sides) {
      for (let at = 5; at <= 150; at += 5) expect(swings(eigen(stateOf(x, wheelDamping(x, at)))).length).toBeGreaterThan(0);
      const far = swings(eigen(stateOf(x, wheelDamping(x, 5000))))[0]!; near(hz(far), lockHz(x), 0.01); expect(zeta(far)).toBeLessThan(0.02);
      const top = ceiling(x); expect(ratios(x, 150).body).toBeLessThan(top.body); const stiff = (k: number): Corner => ({ ...x, kw: x.kw * k });
      expect(ceiling(stiff(0.7)).body).toBeGreaterThan(top.body); expect(ceiling(stiff(1.4)).body).toBeLessThan(top.body); expect(ratios(stiff(1.4), MEAN).body).toBeLessThan(ratios(x, MEAN).body);
    }
    expect(ratios(FRONT, 138).body).toBeLessThan(ratios(FRONT, 69).body); expect(ratios(FRONT, MEAN).wheel).toBe(1);
  });
  test("车轮更重：快的那种晃更慢，同样的阻尼也更难停下它", () => { const heavy = { ...FRONT, mu: 65 }; expect(modesOf(heavy).fast.hz).toBeLessThan(modesOf(FRONT).fast.hz); expect(ratios(heavy, 40).wheel).toBeLessThan(ratios(FRONT, 40).wheel); });
});

describe("减振器：接地力", () => {
  test("接地力的变化，等于两个质量各自的质量乘加速度", () => {
    // 稳态响应：|kt(r−y)| 和 |ms z̈ + mu ÿ| 一样大，这里从另一条方程算一遍
    for (const f of [1, 3, 5, 9, 17]) {
      const w = 2 * Math.PI * f, dt = 1 / 20000, c = wheelDamping(FRONT, MEAN); let z = 0, y = 0, vz = 0, vy = 0, force = 0, mass = 0;
      for (let n = 0; n < 3 / dt; n++) { const r = Math.sin(w * n * dt), push = FRONT.kw * (y - z) + c * (vy - vz), az = push / FRONT.ms, ay = (FRONT.kt * (r - y) - push) / FRONT.mu; if (n * dt > 2) { force = Math.max(force, Math.abs(FRONT.kt * (r - y))); mass = Math.max(mass, Math.abs(FRONT.ms * az + FRONT.mu * ay)); } vz += az * dt; vy += ay * dt; z += vz * dt; y += vy * dt; }
      near(force, mass, 1e-6); near(force, answer(FRONT, MEAN / 100, f).force, 0.01);
    }
  });
  test("加阻尼对车身：比分界慢，更稳；从分界到车轮抵掉轮胎的那一点，更颠；再快就几乎没有作用，也不再总是更颠", () => {
    for (const [, x] of sides) for (const [low, high] of [[0.35, 0.675], [0.675, 1.4], [0.35, 1.4]] as const) {
      const from = crossHz(x), to = endHz(x), more = (f: number) => answer(x, high, f).body - answer(x, low, f).body, past: number[] = [];
      for (let f = 0.3; f < 80; f += 0.05) {
        // 分界的式子不计车轮的惯性，差 2%
        if (Math.abs(f / from - 1) < 0.03 || Math.abs(f - to) < 0.03) continue;
        if (f < from) expect(more(f)).toBeLessThan(0); else if (f < to) expect(more(f)).toBeGreaterThan(0); else past.push(more(f));
      }
      expect(Math.max(...past.map(Math.abs))).toBeLessThan(0.0105); expect(Math.min(...past)).toBeLessThan(0); expect(Math.max(...past)).toBeGreaterThan(0);
      expect(more((from + 5) / 2)).toBeGreaterThan(20 * Math.max(...past.map(Math.abs)));
      // 那一点上传给车身的力就是 kt·r，阻尼多大都一样
      const w = 2 * Math.PI * to; for (const z of [0, 0.1, 1, 10]) near(answer(x, z, to).body, x.kt / (x.ms * w * w), 1e-9);
    }
  });
  test("实验室的整车上也是这样：每 10 米一个起伏，加阻尼更稳；每 5 米一个，更颠", () => {
    const sway = (pitch: number, k: number) => {
      const one: BumpCase = { road: { kind: "teeth", side: "both", start: 0, height: 0.004, pitch, count: 30 }, speed: 100 / 3.6, length: 100 }, all = bump(scaled(k), one).frames.filter((f) => f.s > 50).map((f) => f.ride.f), mid = all.reduce((s, h) => s + h, 0) / all.length;
      return Math.sqrt(all.reduce((s, h) => s + (h - mid) ** 2, 0) / all.length);
    };
    expect(sway(10, 1.5)).toBeLessThan(sway(10, 0.5)); expect(sway(5, 1.5)).toBeGreaterThan(sway(5, 0.5));
  });
  test("中间那一段，阻尼越大，接地力变得越多；两头相反", () => { const more = (f: number) => answer(FRONT, 1.5, f).force > answer(FRONT, 0.3, f).force; expect([3, 5, 8, 11, 17].map(more)).toEqual([false, true, true, true, false]); });
  const at = (id: (typeof CASES)[number], i: 1 | 3) => [0.15, 0.5, 1, 3].map((k) => bump(scaled(k), caseOf(id)).variation[i]);
  test("阻尼太小，四种路面都更差；太大，三种更差，锯齿路肩不听话", () => {
    for (const id of CASES) for (const i of [1, 3] as const) {
      const [low, half, one, high] = at(id, i) as [number, number, number, number]; expect(low).toBeGreaterThan(Math.min(half, one) + 0.01);
      if (id === "teeth") expect(high).toBeLessThan(one + 0.005); else expect(high).toBeGreaterThan(one + 0.01);
    }
  });
  test("一个角的小模型：左右一起过颠簸差不到半个百分点，粗糙路面不到 3 个；只抬一侧时偏高，方向一致", () => {
    for (const [a, x] of sides) { const i = a === "f" ? 1 : 3, gap = (id: (typeof CASES)[number]) => alone(x, a, id, 1) - lab(VALVE, id).variation[i]; expect(Math.abs(gap("hump"))).toBeLessThan(0.005); expect(gap("rough")).toBeGreaterThan(0); expect(gap("rough")).toBeLessThan(0.03); expect(gap("kerb")).toBeGreaterThan(0.03); expect(gap("kerb")).toBeLessThan(0.06); }
  });
});

describe("减振器：小模型和整车的差距从哪里来", () => {
  test("压上路肩：左右两侧一起压上去，车身没法歪过去让开，差距从 4 个多百分点缩到 1 个以内", () => {
    const run = bothSides(); for (const [a, x] of sides) { const i = a === "f" ? 1 : 3, own = alone(x, a, "kerb", 1); expect(own - lab(VALVE, "kerb").variation[i]).toBeGreaterThan(0.04); expect(Math.abs(own - run.variation[i])).toBeLessThan(0.01); }
  });
  test("单个颠簸：点头的惯量减半，前轮就差出一个多百分点；再加上去也会差一点", () => {
    const hump = (k: number) => bump({ ...STOCK, body: { ...STOCK.body, pitchInertia: STOCK.body.pitchInertia * k } }, caseOf("hump")).variation[1] - alone(FRONT, "f", "hump", 1);
    expect(Math.abs(hump(1))).toBeLessThan(0.002); expect(hump(0.5)).toBeGreaterThan(0.01); expect(hump(0.5)).toBeLessThan(0.02);
  });
  test("孔加阀片和两段直线只在慢的时候接近，再快实验室的力偏大", () => { expect(twoLines(1.2) / withValve(1.2)).toBeGreaterThan(1.3); });
  test("平均七成、回弹是压缩的两倍：换几十种角，两种路肩和单个颠簸离最好的都不到一成；粗糙路面上，重而软的车要更小", () => {
    const share = [0.35, 0.5, 0.7, 1, 1.4], miss = (x: Corner, id: (typeof CASES)[number]) => {
      const at = share.map((p) => ride(x, (v) => { const c = critical(x) * x.i ** 2 * p * (v > 0 ? 2 / 3 : 4 / 3), a = Math.abs(v); return Math.sign(v) * c * (Math.min(a, KNEE) + 0.5 * Math.max(a - KNEE, 0)); }, caseOf(id)));
      return { by: at[2]! / Math.min(...at) - 1, less: at.indexOf(Math.min(...at)) < 2 };
    };
    for (const ms of [200, 300, 420]) for (const f of [2, 2.8, 3.7]) for (const kt of [250e3, 340e3]) for (const mu of [35, 55]) {
      const x = { ms, mu, kw: ms * (2 * Math.PI * f) ** 2, kt, i: 1.375 }; for (const id of ["kerb", "teeth", "hump"] as const) expect(miss(x, id).by).toBeLessThan(0.1);
      if (ms === 420 && f === 2) expect(miss(x, "rough")).toMatchObject({ less: true }); expect(miss(x, "rough").by).toBeLessThan(0.25);
    }
  });
});

describe("减振器：压缩和回弹", () => {
  test("能量：两个方向走得一样快，只看平均；上去快、回来慢，平均不变也差出四分之一", () => {
    // 走 10 mm 再回来，两边都没有快到让阀门打开；再试一次快到阀门打开的
    const take = (v: Valve, up: number, down: number) => { const law = carWith(v).axle.f.damper; return (law(up) - law(-down)) * 0.01; }, slow = (v: Valve) => take(v, 0.02, 0.01);
    for (const speed of [0.02, 0.3]) for (const v of [FLIP, EVEN, MORE]) near(take(v, speed, speed), take(VALVE, speed, speed), 1e-9);
    near(slow(FLIP) / slow(VALVE), 1.25, 1e-6);
    // 正弦那样晃，两个方向一样快
    const wave = (v: Valve) => { const law = carWith(v).axle.f.damper; return integral((t) => { const u = 0.2 * Math.sin(t); return law(u) * u; }, 0, 2 * Math.PI); }; near(wave(FLIP), wave(VALVE), 1e-6);
    // 实验室：坑和坎一样多的路，看平均就够；只有坎的路不够
    near(eaten(FLIP, "rough"), eaten(VALVE, "rough"), 0.03); expect(eaten(FLIP, "hump")).toBeLessThan(0.85 * eaten(VALVE, "hump"));
  });
  test("粗糙路面上接地力的波动几乎只认平均：平均不变，怎么分都差不到半个百分点", () => {
    for (const mean of [40, MEAN, 90]) for (const i of [1, 3] as const) { const all = [0.45, 0.7, 1, 1.3, 1.55].map((k) => lab({ bump: mean * k, rebound: mean * (2 - k) }, "rough").variation[i]); expect(Math.max(...all) - Math.min(...all)).toBeLessThan(0.006); }
  });
  test("同样的平均，回弹更硬时车身的冲击更小，四种路面都是；压上路肩时接地力也更稳", () => {
    for (const id of CASES) expect(lab(VALVE, id).jolt).toBeLessThan(lab(FLIP, id).jolt);
    const kerb = [MORE, VALVE, EVEN, FLIP].map((v) => lab(v, "kerb").variation[1]); expect([...kerb].sort()).toEqual(kerb);
  });
  test("车身被拉低多少：正文的式子和引擎差不到两成", () => {
    const law = STOCK.axle.f.damper, even = carWith(EVEN).axle.f.damper;
    // 两套减振器出的力，各自对这一段路取平均，差的那一份由弹簧补上
    const mean = (v: Valve, f: (x: number) => number) => { const all = lab(v, "rough").frames.map((x) => (f(x.wheels[1].piston) + f(x.wheels[0].piston)) / 2); return all.reduce((s, x) => s + x, 0) / all.length; };
    const pull = -(mean(VALVE, law) - mean(EVEN, even)) / FRONT.i, down = heightOf(lab(EVEN, "rough")) - heightOf(lab(VALVE, "rough")); near(down, pull / FRONT.kw, 0.2);
    // 直线的减振器：平均的力就是 ½(cr − cb)·|v| 的平均
    const cc = critical(FRONT) / 100, wave = (t: number) => 0.03 * Math.sin(t) + 0.02 * Math.sin(3 * t + 1), net = integral((t) => { const x = wave(t); return (x > 0 ? 45 : 90) * cc * x; }, 0, 2 * Math.PI), size = integral((t) => Math.abs(wave(t)), 0, 2 * Math.PI); near(-net, 0.5 * (90 - 45) * cc * size, 1e-3);
  });
  test("实验的目标达得到，不止一种办法；只加总量达不到；压缩减得太多，后轮在路肩上离地", () => {
    expect(lab({ bump: 10, rebound: 125 }, "kerb").airborne[3]).toBeGreaterThan(0); expect(lab(MORE, "kerb").jolt).toBeGreaterThan(lab(VALVE, "kerb").jolt - 0.1);
    expect(checks.split({ percent: 69, both: null, road: "kerb", valve: MORE })).toBe("");
    for (const v of [{ bump: 90, rebound: 90 }, { bump: 90, rebound: 45 }, { bump: 45, rebound: 150 }, { bump: 10, rebound: 45 }]) expect(checks.split({ percent: 69, both: null, road: "kerb", valve: v })).not.toBe("");
    expect([VALVE.bump, VALVE.rebound]).toEqual([45, 90]);
  });
  test("阀片的用处：不让它打开，压上路肩更不稳也更冲", () => { const bent = lab(VALVE, "kerb"), straight = unbent("kerb"); expect(straight.variation[1]).toBeGreaterThan(bent.variation[1] + 0.03); expect(straight.jolt).toBeGreaterThan(bent.jolt); });
});

describe("减振器：留给后面的", () => {
  test("稳稳地过弯，和减振器无关", () => { const other = carWith({ bump: 150, rebound: 20 }); for (const [g, v] of [[0, 55], [1, 40], [1.6, 55]] as const) expect(assess(other, g, v).load).toEqual(assess(STOCK, g, v).load); });
  test("抵抗侧倾：左右一高一低地转，减振器的力矩除以转得多快", () => {
    const track = GT3.body.value.track; for (const [a, x] of sides) { const rate = 1e-3, v = (rate * track) / 2, one = (s: number) => STOCK.axle[a].damper((s * v) / x.i) / x.i; near(((one(1) - one(-1)) * track) / 2 / rate, rollDamping(a), 1e-6); }
    
  });
  test("做完一个实验，下一个从它的结果出发；手算四舍五入以后也能过", async () => {
    expect(mark(checks.settle, 69).ok && mark(checks.lock, 5).ok).toBe(true); expect(checks.settle.then!(69.01)).toMatchObject({ percent: 69, both: null });
    expect(await render("damper", reader({ damper: { percent: 69 } }))).toContain("阻尼 69% 时四个特征值");
  });
  test("线条图都在画面以内", () => { for (const { id } of ACTS) { const view = viewOf(id), see = project(view), wide = view.half[0] / view.half[1]; for (const { at, as } of strokes(id)) if (as) for (const p of at) { const [x, y] = see(p); if (id !== "oil") expect(Math.abs(y)).toBeLessThan(0.98); expect(Math.abs(x)).toBeLessThan(wide); } } });
});
