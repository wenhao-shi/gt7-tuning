import { describe, expect, test } from "bun:test";
import { AIR_DENSITY, assess, balanceTable, straight, straightDrag } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { mark } from "../../kit/Experiment.tsx";
import { limits, plain } from "../../model/car.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { checkChapter, integral } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { shareOf, STOCK } from "../arb/index.ts";
import { laden } from "../ballast/index.ts";
import { hardest, loadAt } from "../brake/index.ts";
import { benchStrokes, benchView } from "./bench.ts";
import { checks } from "./checks.ts";
import { band, biteRpm, CHOKE_SHARE, FULL, OMEGA, PEAK_TORQUE, peakRpm, powerAt, REDLINE, torqueAt } from "./engine.ts";
import { between, labCar, labCost, labEdge, labEven, labLeg, OUT, RES, topKmh } from "./lab.ts";
import { AREA, costOf, dash, EFF, edgeAt, evenLength, gain, gainOnTyres, hookAt, K, KG, kgPerPercent, legTime, LESS, POWER, pushAt, topOf, WAYS, WHEEL } from "./model.ts";
import { hookMu } from "./numbers.ts";
import { tuneOf } from "./start.ts";

checkChapter("power", {
  said: {
    torque: "625 N·m", power: "373 kW", atTorque: "4800 转", atPower: "6420 转", torqueLess: "11%", mouth: "7.6 g", perAir: "1.0 MJ", wheel: "336 kW", pushT: "7271 N", pushP: "8632 N",
    area: "1.15 m²", top: "281 km/h", topCut: "250 km/h", topLab: "274 km/h", topLabCut: "249 km/h", root: "89%", half: "13%", eighty: "51%", t1: "1.27 秒", t1Tyre: "1.53 秒", t2: "6.18 秒",
    t3: "5.81 秒", l1: "1.53 秒", l2: "6.26 秒", l3: "5.88 秒", slower: "1.62", naive: "1.43", slowerHigh: "2.76", rollTop: "5 km/h", rollKg: "0.3 km/h", mu: "1.43", first: "16.3 kN",
    first70: "11.4 kN", hook: "13.6 kN", edge0: "89 km/h", edge1: "117 km/h", lab1: "113 km/h", labNoAir: "146 km/h", flow: "0.45 kg", flowPower: "466 kW", bite: "4090 转", low0: "169 kW",
    lowO: "118 kW", lowR: "169 kW", o1: "2.02 秒", r1: "1.87 秒", o2: "10.14 秒", r2: "10.01 秒", o3: "249 km/h", r3: "250 km/h", redline: "7800 转", piston: "3200 倍", kg: "144 kg", cutBy: "9%",
    even55: "730 m", even20: "690 m", even130: "850 m", lab55: "880 m", lab20: "750 m", lab130: "1350 m", longP: "0.43 秒", longB: "0.38 秒",
    price300: "11 kg", price600: "14 kg", price1000: "17 kg", price1500: "21 kg",
  },
  given: ["6.2 升", "M159", "3 MJ", "1%", "车速 140 km/h", "GT3", "GT7", "8 倍", "分母是 1", "分母小于 1", "50 → 100 km/h", "100 → 200 km/h", "200 → 240 km/h", "从 100 加到 200 km/h", "从 200 到 240", "从 50 km/h", "110 km/h", "110 还在", "1 g", "50 kW", "0.58", "2021 年", "34.5 mm", "45 kg", "输出调整 70%", "限制器 70%", "拖到 70%", "3000 转", "过了 100 km/h", "90°", "300 m", "600 m", "1000 m", "1500 m", "100%", "1.5%", "100 kg", "1.225 kg/m³"],
  done: { power: { rpm: 6420, cut: 70, straight: 730 } },
});

const kmh = (v: number) => v / 3.6, CUTS = [100, 90, 80, 70, 60, 50];

describe("动力：发动机", () => {
  test("把一圈里的力矩加起来是功，功乘每秒几圈是功率", () => {
    for (const n of [2000, 4800, 7000]) expect(integral(() => torqueAt(n), 0, 2 * Math.PI) * (n / 60)).toBeCloseTo(powerAt(n), 3);
    expect(powerAt(peakRpm())).toBeCloseTo(POWER, -2); expect(torqueAt(PEAK_TORQUE)).toBeCloseTo(GT3.engine.value.torque, 6);
  });
  test("功率最高处，转速多 1%，扭矩少 1%；换别的曲线，它也总在扭矩最高点后面", () => {
    const n = peakRpm(), d = 5; expect(((torqueAt(n + d) - torqueAt(n - d)) / (2 * d)) * (n / torqueAt(n))).toBeCloseTo(-1, 1);
    const shapes = [(x: number) => torqueAt(x), (x: number) => 600 - 0.02 * Math.abs(x - 4000), (x: number) => 500 * Math.exp(-(((x - 5000) / 2500) ** 2)), (x: number) => 400 + 200 * Math.sin((x / 9000) * Math.PI)];
    for (const T of shapes) { const top = (f: (x: number) => number) => Array.from({ length: 900 }, (_, i) => 500 + i * 10).reduce((a, b) => (f(b) > f(a) ? b : a)); expect(top((x) => T(x) * x)).toBeGreaterThan(top(T)); }
  });
  test("输出调整每个转速都按比例少；限制器在低转速不碍事，碍事以后功率是平的，扭矩按反比往下掉", () => {
    for (let n = 1500; n <= REDLINE; n += 100) expect(powerAt(n, tuneOf("output")) / powerAt(n)).toBeCloseTo(0.7, 9);
    const bite = biteRpm(70), r = tuneOf("restrictor");
    for (let n = 1500; n < bite; n += 100) expect(powerAt(n, r)).toBeCloseTo(powerAt(n), -3);
    for (let n = bite; n <= REDLINE; n += 100) { expect(powerAt(n, r)).toBeCloseTo(0.7 * POWER, 6); expect(torqueAt(n, r) * n * OMEGA).toBeCloseTo(0.7 * POWER, 6); }
    expect(band(0.95, r)[1] - band(0.95, r)[0]).toBeGreaterThan(2 * (band(0.95)[1] - band(0.95)[0])); expect(band(0.95, FULL)[0]).toBeLessThan(peakRpm());
  });
  test("小孔：从伯努利一小步一小步算过去，每平方米的流量在声速处最大，是 0.58 倍", () => {
    let u = 0, rho = 1, best = 0, at = 0; const du = 1e-4, c = (r: number) => r ** 0.2; // 绝热时声速正比于密度的 0.2 次方；外面的密度、声速都是 1
    while (u < 1.6) { const next = rho - (rho * (u + du / 2) * du) / c(rho) ** 2; u += du; rho = next; if (rho * u > best) { best = rho * u; at = u / c(rho); } }
    expect(at).toBeCloseTo(1, 2); expect(best).toBeCloseTo(CHOKE_SHARE, 3); expect(CHOKE_SHARE).toBeCloseTo(0.58, 2);
  });
});

describe("动力：推力和空气", () => {
  test("实验室里不管挂哪个挡，地面推力都等于那个转速的功率乘传动效率除以车速，从来不超过功率最高时的", () => {
    for (const cut of CUTS) { const c = OUT(cut); for (let v = 12; v < straight(c).topSpeed; v += 0.7) { const { rpm } = c.drive.gearAt(v); expect(c.drive.push(v) * v).toBeCloseTo(powerAt(rpm, { output: cut, restrictor: 100 }) * EFF, 3); expect(c.drive.push(v)).toBeLessThanOrEqual(pushAt((WHEEL * cut) / 100, v) + 1e-3); } }
  });
  test("一个挡里，推力最大在扭矩最高处；140 km/h 时，推得最狠在功率最高处", () => {
    const c = OUT(100), first = Array.from({ length: 200 }, (_, i) => 10 + i * 0.05).filter((v) => c.drive.gearAt(v).gear === 1), v = first.reduce((a, b) => (c.drive.push(b) > c.drive.push(a) ? b : a));
    expect(Math.abs(c.drive.gearAt(v).rpm - PEAK_TORQUE)).toBeLessThan(30); expect(pushAt(powerAt(PEAK_TORQUE) * EFF, kmh(140))).toBeLessThan(pushAt(WHEEL, kmh(140)));
  });
  test("阻力和引擎里的一样，剩下的几牛是束角", () => { for (const k of [60, 150, 270]) { const more = straightDrag(OUT(100), kmh(k) ** 2) - K * kmh(k) ** 2; expect(more).toBeGreaterThan(0); expect(more).toBeLessThan(6); } expect(K).toBe(0.5 * AIR_DENSITY * AREA); });
  test("最高车速：三次方根；实验室低一点，从不更高；和重量无关", () => {
    expect(topOf(8 * WHEEL)).toBeCloseTo(2 * topOf(WHEEL), 9);
    for (const cut of CUTS) for (const c of [OUT(cut), RES(cut)]) { const top = topOf((WHEEL * cut) / 100) * 3.6; expect(topKmh(c)).toBeLessThan(top); expect(topKmh(c)).toBeGreaterThan(top * 0.97); }
    for (const kg of [100, 200]) expect(topKmh(labCar({ "ballast.mass": kg }))).toBeCloseTo(topKmh(OUT(100)), 1);
    expect(OUT(100).drive.gearAt(straight(OUT(100)).topSpeed).rpm).toBeGreaterThan(peakRpm() + 500); expect(Math.abs(OUT(70).drive.gearAt(straight(OUT(70)).topSpeed).rpm - peakRpm())).toBeLessThan(500);
  });
  test("加速时间：没有空气就是动能除以功率；正比于质量；功率少了比反比还慢", () => {
    const [a, b] = [kmh(100), kmh(200)], t = gain(WHEEL, REF.mass, a, b);
    expect(gain(WHEEL, REF.mass, 0.1, 2)).toBeCloseTo((REF.mass * (4 - 0.01)) / 2 / WHEEL, 5); expect(gain(WHEEL, REF.mass * 1.1, a, b) / t).toBeCloseTo(1.1, 9); expect(gain(WHEEL, REF.mass, a, topOf(WHEEL))).toBe(Infinity);
    for (const cut of [90, 80, 70]) expect(gain((WHEEL * cut) / 100, REF.mass, a, b) / t).toBeGreaterThan(100 / cut);
    // 越快越疼
    const pain = (from: number, to: number) => gain(WHEEL * 0.7, REF.mass, kmh(from), kmh(to)) / gain(WHEEL, REF.mass, kmh(from), kmh(to)); expect(pain(50, 100)).toBeLessThan(pain(100, 200)); expect(pain(100, 200)).toBeLessThan(pain(200, 240));
    expect(1 / (1 - 0.8 ** 3)).toBeGreaterThan(2); // 八成以上，少一成功率比多一成重量疼一倍还多
  });
  test("和实验室比：100 km/h 以上差不到 2%；50 到 100 要算上后轮才对得上", () => {
    for (const cut of CUTS.slice(0, 4)) for (const [f, t] of [[100, 200], [200, 240]] as const) { const lab = between(OUT(cut), f, t) / gain((WHEEL * cut) / 100, REF.mass, kmh(f), kmh(t)); expect(lab).toBeGreaterThan(1); expect(lab).toBeLessThan(1.025); }
    const lab = between(OUT(100), 50, 100); expect(gain(WHEEL, REF.mass, kmh(50), kmh(100)) / lab).toBeLessThan(0.85); expect(gainOnTyres(WHEEL, REF.mass, kmh(50), kmh(100)) / lab).toBeCloseTo(1, 1);
  });
});

describe("动力：后轮", () => {
  test("减速换成负的，loadAt 就是加速：全车重量不变，后轴多 h/L", () => { for (const a of [0.2, 0.5, 0.9]) { const N = loadAt(-a), W = REF.mass * G; expect(N.f + N.r).toBeCloseTo(W, 6); expect(N.r).toBeCloseTo(W * (1 - REF.frontWeight) + (REF.cgHeight / WHEELBASE) * W * a, 6); expect(N.f).toBeGreaterThan(0); } });
  test("后轮最多推多少，和手算的式子一致；一挡给得比它多，减到七成就不会了", () => {
    const mu = hookMu(), Wr = REF.mass * G * (1 - REF.frontWeight); expect(hookAt(0, 0) / ((mu * Wr) / (1 - (mu * REF.cgHeight) / WHEELBASE))).toBeCloseTo(1, 3);
    const most = (cut: number) => Math.max(...Array.from({ length: 100 }, (_, i) => OUT(cut).drive.push(5 + i * 0.25))); expect(most(100)).toBeGreaterThan(hookAt(0, 20) * 1.15); expect(most(70)).toBeLessThan(hookAt(0, 20)); expect(labEdge(0, [], OUT(70))).toBe(0);
  });
  test("分界的车速随横向加速度、随功率升高，路滑也升高；110 km/h、1 g 在后轮这一边", () => {
    for (let n = 0.1; n < 1.2; n += 0.1) { expect(edgeAt(n)).toBeGreaterThan(edgeAt(n - 0.1)); expect(labEdge(n)).toBeGreaterThanOrEqual(labEdge(n - 0.1)); }
    expect(edgeAt(0.5, WHEEL * 0.8)).toBeLessThan(edgeAt(0.5)); expect(edgeAt(0, WHEEL, { ...REF, tyre: { ...TYRE, mu0: TYRE.mu0 * 0.6 } })).toBeGreaterThan(edgeAt(0) * 1.3);
    expect(edgeAt(1) * 3.6).toBeGreaterThan(110); expect(labEdge(1)).toBeGreaterThan(110);
  });
  test("和完整计算在 1 g 处对得准是几份误差抵消：下压力往低拉，差速器往高推", () => {
    expect(Math.abs((edgeAt(0) * 3.6) / labEdge(0) - 1)).toBeLessThan(0.05); expect(Math.abs((edgeAt(1) * 3.6) / labEdge(1) - 1)).toBeLessThan(0.05);
    expect(labEdge(1, ["air"])).toBeGreaterThan(labEdge(1) * 1.2); expect(labEdge(1, ["diff"])).toBeGreaterThan(labEdge(1)); expect(labEdge(1, ["air", "diff"])).toBeGreaterThan(labEdge(1, ["air"]));
  });
  test("弯中的极限和平衡不随功率变，出弯那一格也只动两三个点", () => {
    const was = balanceTable(OUT(100), CORNERS); for (const c of [OUT(70), RES(70)]) { balanceTable(c, CORNERS).forEach((r, i) => { expect(r.cells.mid.balance).toBeCloseTo(was[i]!.cells.mid.balance, 6); expect(Math.abs(r.cells.exit.balance - was[i]!.cells.exit.balance)).toBeLessThan(0.03); }); for (const { radius } of CORNERS) expect(assess(c, 1, radius).limit).toBeCloseTo(assess(OUT(100), 1, radius).limit, 6); }
  });
});

describe("动力：减功率还是加配重", () => {
  test("两种做法的功率重量比一样；发动机说了算时，加配重的车每个车速都加速得更快，越快差得越多", () => {
    expect(WAYS.power.power / REF.mass).toBeCloseTo(WAYS.ballast.power / (REF.mass + KG), 9);
    const a = ({ power, kg }: { power: number; kg: number }, v: number) => (pushAt(power, v) - K * v ** 2) / (REF.mass + kg); let last = 0;
    for (let k = 100; k <= 260; k += 10) { const more = a(WAYS.ballast, kmh(k)) - a(WAYS.power, kmh(k)); expect(more).toBeGreaterThan(last); last = more; }
  });
  test("短直道减功率亏得少，长直道加配重亏得少，每种弯都只反一次；弯里减功率一点不亏", () => {
    for (const { radius } of CORNERS) { const signs = Array.from({ length: 30 }, (_, i) => { const leg = { radius, straight: 50 + i * 50 }; expect(costOf(WAYS.power, leg).corner).toBe(0); expect(costOf(WAYS.ballast, leg).corner).toBeGreaterThan(0); return costOf(WAYS.power, leg).all < costOf(WAYS.ballast, leg).all; }); expect(signs[0]).toBe(true); expect(signs.at(-1)).toBe(false); expect(signs.filter((s, i) => i && s !== signs[i - 1]).length).toBe(1); }
  });
  test("实验室里方向一样，分界都更远；1% 功率值的公斤数随直道变长，实验室少一两公斤", () => {
    for (const { radius } of CORNERS) { expect(labEven(radius)).toBeGreaterThan(evenLength(radius)); expect(labCost(WAYS.power, { radius, straight: 200 })).toBeLessThan(labCost(WAYS.ballast, { radius, straight: 200 })); expect(labCost(WAYS.power, { radius, straight: 1600 })).toBeGreaterThan(labCost(WAYS.ballast, { radius, straight: 1600 })); }
    let last = 0;
    for (const s of [300, 600, 1000, 1500]) { const leg = { radius: 55, straight: s }, kg = kgPerPercent(leg), was = labLeg(labCar(), leg), lost = labLeg(OUT(95), leg) - was, heavy = (x: number) => labLeg(labCar({ "ballast.mass": 5 * x }), leg) - was; expect(kg).toBeGreaterThan(last); last = kg; expect(heavy(kg - 2.2)).toBeLessThan(lost); expect(heavy(kg - 0.7)).toBeGreaterThan(lost); }
  });
  test("路滑、阻力和功率变了，分界怎么挪", () => {
    const even = (wet: number, k: number) => {
      const time = (power: number, kg: number, S: number) => { const c = laden({ ...REF, tyre: { ...TYRE, mu0: TYRE.mu0 * wet } }, { kg, back: 0, height: REF.cgHeight }), l = limits(plain(c, shareOf(STOCK))), v0 = Math.sqrt(Math.min(l.f, l.r) * G * 55), hook = hookAt(0, 0, c), d = hardest(DEFAULT_SETUP["brake.front"] / 100, wet).d; return ((Math.PI / 2) * 55) / v0 + dash(v0, S, 300, (v) => (Math.min(pushAt(power, v), hook) - k * v ** 2) / c.mass, (v) => d * G + (k * v ** 2) / c.mass); };
      return evenLength(55, (w, { straight }) => time(w.power, w.kg, straight));
    };
    expect(even(1, K)).toBeCloseTo(evenLength(55), -1); expect(even(0.6, K)).toBeGreaterThan(evenLength(55) * 1.4);
    for (const by of [0.8, 1.2]) { const moved = Math.abs(even(1, K * by) - evenLength(55)); expect(moved).toBeGreaterThan(50); expect(moved).toBeLessThan(150); }
  });
  test("手算、四舍五入以后也能过；一段路的时间切得更细也不变", () => {
    expect(mark(checks.pull, (555 * 672 * 0.9) / 38.9).ok).toBe(true); expect(mark(checks.top, 3.6 * Math.cbrt((2 * 336000) / (1.225 * 1.15))).ok).toBe(true); expect(mark(checks.edge, (3.6 * 336000 * (1 - (1.43 * 0.43) / 2.63)) / (1.43 * 7346)).ok).toBe(true);
    const leg = { radius: 55, straight: 800 }, racer = { power: WHEEL / LESS, kg: 0 }; expect(legTime(racer, leg).straight).toBeCloseTo(legTime(racer, leg, 3000).straight, 1);
  });
});

test("动力：线条图里，零件和扭矩的箭头都在画面以内", () => {
  for (const wide of [true, false]) { const view = benchView(wide), see = project(view), aspect = view.half[0] / view.half[1]; for (const rpm of [1500, 4800, 7800]) for (const way of ["output", "restrictor"] as const) for (const { at } of benchStrokes(rpm, tuneOf(way), wide).filter((s) => s.as)) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(0.97); expect(Math.abs(x)).toBeLessThan(0.98 * aspect); } }
});
