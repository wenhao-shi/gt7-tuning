import { describe, expect, test } from "bun:test";
import { AIR_DENSITY, assess, balanceTable, straight, straightDrag, tyresOf } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { limits, plain } from "../../model/car.ts";
import { at, CAUSES, carWith, type CauseId } from "../../model/gap.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { axleGrip } from "../../model/tyre.ts";
import { checkChapter, drawAt, integral, mixed } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { shareOf, STOCK } from "../arb/index.ts";
import { laden } from "../ballast/index.ts";
import { hardest, loadAt } from "../brake/index.ts";
import { reach } from "../tyre/index.ts";
import { benchStrokes, benchView } from "./bench.ts";
import { band, biteRpm, CHOKE_SHARE, FULL, OMEGA, PEAK_TORQUE, peakRpm, powerAt, REDLINE, torqueAt } from "./engine.ts";
import { between, labCar, labCost, labEdge, labEven, labLeg, OUT, RES, topKmh } from "./lab.ts";
import { AREA, costOf, dash, EFF, edgeAt, evenLength, gain, gainOnTyres, hookAt, K, KG, kgPerPercent, legTime, LESS, POWER, pushAt, topOf, WAYS, WHEEL } from "./model.ts";
import { hookMu } from "./numbers.ts";
import { COG } from "./car.tsx";
import { flux, pace } from "./cuts.tsx";
import { LINE_TOP, N_MAX, start, tidy, tuneOf, type Hands } from "./start.ts";
import { BITE, chain, CLOSE, cost, EVEN, forces, ON, SAME, TOPPED, trials, V } from "./trials.ts";
import * as F from "./figures.tsx";
import { inGear, ripple } from "./source.tsx";
import { delivered, perKmh, seam } from "./road.tsx";

checkChapter("power", {
  said: {
    torque: "625 N·m", power: "373 kW", atTorque: "4800 转", atPower: "6420 转", torqueLess: "11%", mouth: "7.6 g", perAir: "1.0 MJ", wheel: "336 kW", pushT: "7271 N", pushP: "8632 N",
    area: "1.15 m²", top: "281 km/h", topCut: "250 km/h", topLab: "274 km/h", topLabCut: "249 km/h", root: "89%", half: "13%", eighty: "51%", t1: "1.27 秒", t1Tyre: "1.53 秒", t2: "6.18 秒",
    t3: "5.81 秒", l1: "1.53 秒", l2: "6.26 秒", l3: "5.88 秒", slower: "1.62", naive: "1.43", slowerHigh: "2.76", rollTop: "5 km/h", rollKg: "0.3 km/h", mu: "1.43", first: "16.3 kN",
    first70: "11.4 kN", hook: "13.6 kN", edge0: "89 km/h", edge1: "117 km/h", nMax: "1.05 g", lineTop: "1.1 g", lab1: "102 km/h", labNoAir: "124 km/h", flow: "0.45 kg", flowPower: "466 kW", bite: "4090 转", low0: "169 kW",
    lowO: "118 kW", lowR: "169 kW", o1: "2.02 秒", r1: "1.87 秒", o2: "10.14 秒", r2: "10.01 秒", o3: "249 km/h", r3: "250 km/h", redline: "7800 转", piston: "3200 倍", kg: "144 kg", cutBy: "9%",
    even55: "730 m", even20: "690 m", even130: "850 m", lab55: "940 m", lab20: "730 m", lab130: "1490 m", longP: "0.43 秒", longB: "0.38 秒",
    price300: "11 kg", price600: "14 kg", price1000: "17 kg", price1500: "21 kg",
  },
  given: ["1000 转/分", "6.2 升", "M159", "3 MJ", "1%", "140 km/h", "GT3", "GT7", "8 倍", "分母是 1", "分母小于 1", "50 → 100 km/h", "100 → 200 km/h", "200 → 240 km/h", "从 100 加到 200 km/h", "从 50 加到 100 km/h", "从 100 到 200", "从 200 到 240", "从 50 km/h", "95 km/h", "1 g", "0.58", "2021 年", "34.5 mm", "45 kg", "限制器 70%", "3000 转", "过了 100 km/h", "90°", "300 m", "600 m", "1000 m", "1500 m", "100%", "1.5%", "100 kg", "是 2π", "乘 2π 再除以 60", "是 0", "从 0", "1 km/h", "20、55、130 m", "声速为 1", "5%", "除以 5"],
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
  test("分界的车速随横向加速度、随功率升高，路滑也升高；开局的 95 km/h、1 g 在后轮这一边，方向回正就到了发动机那一边", () => {
    for (let n = 0.1; n < 1.2; n += 0.1) { expect(edgeAt(n)).toBeGreaterThan(edgeAt(n - 0.1)); expect(labEdge(n)).toBeGreaterThanOrEqual(labEdge(n - 0.1)); }
    expect(edgeAt(0.5, WHEEL * 0.8)).toBeLessThan(edgeAt(0.5)); expect(edgeAt(0, WHEEL, { ...REF, tyre: { ...TYRE, mu0: TYRE.mu0 * 0.6 } })).toBeGreaterThan(edgeAt(0) * 1.3);
    for (const edge of [(n: number) => edgeAt(n) * 3.6, (n: number) => labEdge(n)]) { expect(edge(start.n)).toBeGreaterThan(start.v); expect(edge(0)).toBeLessThan(start.v); }
  });
  test("和完整计算比：直着开几乎一样，1 g 时这一页高一成多，主要差在下压力；拿掉它就反过来，因为差速器分得不尽、轮子立不直", () => {
    expect(Math.abs((edgeAt(0) * 3.6) / labEdge(0) - 1)).toBeLessThan(0.05); const mine = edgeAt(1) * 3.6, over = mine / labEdge(1) - 1; expect(over).toBeGreaterThan(0.1); expect(over).toBeLessThan(0.2);
    expect(labEdge(1, ["air"])).toBeGreaterThan(labEdge(1) * 1.15); expect(labEdge(1, ["air"])).toBeGreaterThan(mine);
    const some = (on: CauseId[]) => labEdge(1, [], carWith(at(), on)), bare = some([]); expect(some(["air"])).toBeLessThan(mine);
    // 别的几样单独加上去，都没有下压力拉得多；差速器加上去，离“各尽全力”近一些；轮子立不直，后轮接得更少
    // 推车和斜着是同一个角度的两半，造车时只能一起开
    for (const c of CAUSES) if (c !== "air" && c !== "slant") expect(Math.abs(some(c === "push" ? ["push", "slant"] : [c]) - bare)).toBeLessThan(0.7 * Math.abs(some(["air"]) - bare)); expect(bare).toBeGreaterThan(mine); expect(some(["diff"])).toBeLessThan(bare); expect(some(["diff"])).toBeGreaterThan(mine); expect(some(["camber"])).toBeGreaterThan(bare);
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
  test("正文里的三个算式，用四舍五入的数手算也对得上；一段路的时间切得更细也不变", () => {
    expect((555 * 672 * 0.9) / 38.9 / pushAt(WHEEL, kmh(140))).toBeCloseTo(1, 1); expect((3.6 * Math.cbrt((2 * 336000) / (1.225 * 1.15))) / (topOf(WHEEL) * 3.6)).toBeCloseTo(1, 2); expect((3.6 * 336000 * (1 - (1.43 * 0.43) / 2.63)) / (1.43 * 7346) / (edgeAt(0) * 3.6)).toBeCloseTo(1, 1);
    const leg = { radius: 55, straight: 800 }, racer = { power: WHEEL / LESS, kg: 0 }; expect(legTime(racer, leg).straight).toBeCloseTo(legTime(racer, leg, 3000).straight, 1);
  });
});

test("动力：线条图里，零件和扭矩的箭头都在画面以内", () => {
  for (const wide of [true, false]) { const view = benchView(wide), see = project(view), aspect = view.half[0] / view.half[1]; for (const rpm of [1500, 4800, 7800]) for (const way of ["output", "restrictor"] as const) for (const { at } of benchStrokes(rpm, tuneOf(way), wide).filter((s) => s.as)) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(0.97); expect(Math.abs(x)).toBeLessThan(0.98 * aspect); } }
});

/** 滑块能到的每一处，那句话说了什么，就拿模型核对什么 */
describe("动力：跟着滑块走的那句话", () => {
  const says = (name: keyof typeof trials, set: Partial<Hands>) => { const s = trials[name].tell({ ...start, ...set }); expect(s.split("。").length).toBeLessThanOrEqual(3); return s; };
  const read = (s: string, before: string) => { const x = s.match(new RegExp(`${before}约 ([\\d.]+)%`)); return x ? +x[1]! / 100 : undefined; }, near = (x: number | undefined, y: number) => expect(Math.abs(x! - y)).toBeLessThan(0.0051);
  test("pull：扭矩、齿轮和推力各变多少，往哪边走推得更狠", () => {
    for (let rpm = 2000; rpm <= REDLINE; rpm += 20) {
      const s = says("pull", { rpm }), { torque, gear, push } = chain(rpm); expect(torque * gear).toBeCloseTo(push, 9); expect(push).toBeCloseTo((powerAt(rpm) * EFF) / kmh(V) / pushAt(powerAt(PEAK_TORQUE) * EFF, kmh(V)), 9); expect(s).toContain("车");
      if (rpm === PEAK_TORQUE) { expect(powerAt(rpm + 20)).toBeGreaterThan(powerAt(rpm)); continue; }
      if (s.includes("扭矩小了约")) near(read(s, "扭矩小了"), 1 - torque);
      if (rpm < PEAK_TORQUE) { near(read(s, "也少放大"), 1 - gear); expect(push).toBeLessThan(1); expect(s).toContain("加速更慢"); continue; }
      near(read(s, "却多放大"), gear - 1); const top = powerAt(rpm) > POWER * (1 - TOPPED) * 0.9999, more = powerAt(rpm + 20) > powerAt(rpm);
      expect(s.includes("加速最快")).toBe(top); if (top) { expect(Math.abs(rpm - peakRpm())).toBeLessThan(200); near(read(s, "推力多"), push - 1); continue; }
      expect(s.includes("还能更快")).toBe(more); expect(s.includes("转过了头")).toBe(rpm > peakRpm()); if (s.includes("几乎一样")) expect(Math.abs(push - 1)).toBeLessThan(0.006); else { near(read(s, more ? "推力多" : "推力只多"), push - 1); expect(push).toBeGreaterThan(1); }
    }
  });
  test("top：最高车速少几成，总比功率少的那一份小得多", () => {
    for (let cut = 40; cut < 100; cut += 5) { const s = says("top", { cut }), less = 1 - topOf((WHEEL * cut) / 100) / topOf(WHEEL); expect(s).toContain(`少了 ${100 - cut}%`); near(read(s, "最高车速只少"), less); expect(less).toBeLessThan(0.45 * (1 - cut / 100)); }
  });
  test("edge：谁先到头，再加功率有没有用，减掉的功率亏没亏", () => {
    const push = (cut: number, v: number, n: number) => Math.min(pushAt((WHEEL * cut) / 100, kmh(v)), hookAt(n, kmh(v))); const seen = new Set<string>();
    for (let v = 50; v <= 240; v += 5) for (let i = 0; i <= 21; i++) for (const cut of [40, 55, 70, 85, 95, 100]) {
      const n = i / 20, s = says("edge", { v, n, cut }), { engine, full, tyre } = forces({ v, n, cut }), now = push(cut, v, n), more = push(cut * 1.1, v, n), was = push(100, v, n); expect(tyre).toBeGreaterThan(0);
      if (s.startsWith("正好")) { seen.add("on"); expect(Math.abs(engine - tyre) / tyre).toBeLessThan(ON); continue; }
      if (s.startsWith("后轮")) { seen.add("tyre"); expect(more).toBe(now); expect(was).toBe(now); expect(s.includes("也没有变慢")).toBe(cut < 100); continue; }
      seen.add(cut === 100 ? "engine" : s.includes("有一份") ? "part" : "all"); expect(more).toBeGreaterThan(now); expect(engine).toBeLessThan(tyre);
      if (cut < 100) { expect(was).toBeGreaterThan(now); if (s.includes("有一份")) expect(was).toBeLessThan(full); else expect(was / full).toBeGreaterThan(1 - ON - 1e-9); }
    }
    expect([...seen].sort()).toEqual(["all", "engine", "on", "part", "tyre"]);
  });
  /** 横向 n 个 g、两个后轮一共推 X 时，前轴后轴各用掉几成。后轮的推力怎么分都行，所以后轴只算一个圆 */
  const stand = (n: number, v: number, X: number) => {
    const W = REF.mass * G, N = loadAt(-(X - K * v ** 2) / W), all = (W * n * REF.cgHeight) / REF.track, Df = shareOf(STOCK) * all;
    const most = (N: number, D: number) => axleGrip(TYRE, N, D);
    return { lifted: Df > N.f / 2, ...reach({ side: { f: n * W * REF.frontWeight, r: n * W * (1 - REF.frontWeight) }, front: most(N.f, Math.min(Df, N.f / 2)), circles: [most(N.r, Math.min(all - Df, N.r / 2))], push: () => X }) };
  }, holds = (r: ReturnType<typeof reach>) => Math.max(r.front, r.rear, r.spin) < 1 + 1e-9;
  test("edge：滑块能到的每一处，“最多推得出”的那么多，前轴和后轴都撑得住", () => {
    let front = 0; const bad: string[] = [], rear = new Set<string>();
    for (let v = 50; v <= 240; v++) for (let i = 0; i * 0.05 <= N_MAX + 1e-9; i++) {
      const n = i * 0.05, hook = hookAt(n, kmh(v)), seen = new Set<number>();
      for (let cut = 40; cut <= 100; cut += 5) { const X = Math.min(pushAt((WHEEL * cut) / 100, kmh(v)), hook); if (seen.has(X)) continue; seen.add(X); const r = stand(n, kmh(v), X); front = Math.max(front, r.front); if (!holds(r) || r.lifted) bad.push(`${v}/${n.toFixed(2)}/${cut}`); if (X === hook && Math.max(r.rear, r.spin) > 1 - 1e-6) rear.add("full"); }
    }
    expect(bad).toEqual([]); expect(front).toBeLessThan(0.97); expect([...rear]).toEqual(["full"]);
  });
  test("edge：为什么停在 1.05 g：再高，小模型说前轴先不够用；完整计算只有低速贴着极限才换成前轴，差的是下压力、差速器和轮胎斜着的两件事", () => {
    const top = (n: number, v: number) => Math.min(pushAt(WHEEL, kmh(v)), hookAt(n, kmh(v))); expect(stand(1.1, kmh(50), top(1.1, 50)).front).toBeGreaterThan(1);
    for (const v of [50, 80, 110, 150, 187]) for (const n of [1.25, 1.3]) expect(stand(n, kmh(v), top(n, v)).front).toBeGreaterThan(1);
    const first = (car: ReturnType<typeof labCar>, n: number, v: number) => { const v2 = kmh(v) ** 2, at = (a: number) => tyresOf(car)({ curvature: (n * G) / v2, curvatureRate: 0, v2, ax: a * G }); let lo = 0, hi = 1.5; for (let i = 0; i < 25; i++) { const a = (lo + hi) / 2; if (Math.max(at(a).use("f"), at(a).use("r")) < 1) lo = a; else hi = a; } return at(lo).use("r") > at(lo).use("f") ? "r" : "f"; };
    for (let v = 50; v <= 240; v += 19) for (const n of [1.05, 1.1, 1.2]) expect([v, n, first(labCar(), n, v)]).toEqual([v, n, "r"]);
    for (const v of [80, 110, 150, 187]) expect([v, first(labCar(), 1.3, v)]).toEqual([v, "r"]); expect(first(labCar(), 1.25, 50)).toBe("f");
    // 三样单独补，1.2 g、80 km/h 都还是前轴；一起补上，除了最慢的地方都换成后轴
    const three = carWith(at(), ["push", "slant", "diff", "air"]); for (const v of [80, 110, 150, 187]) expect([v, first(three, 1.2, v)]).toEqual([v, "r"]);
    for (const on of [[], ["push", "slant"], ["diff"], ["air"]] as CauseId[][]) expect([on, first(carWith(at(), on), 1.2, 80)]).toEqual([on, "f"]);
  });
  test("map：白线画到的地方，前轴都还够用", () => { for (let n = 0; n <= LINE_TOP + 1e-9; n += 0.05) { const v = edgeAt(n); expect(holds(stand(n, v, hookAt(n, v)))).toBe(true); } expect(drawAt(<F.Map2 noAir="124 km/h" />, 0)).toContain("workarea"); });
  test("以前存下来的横向太高，拉回滑块的尽头；别的不动", () => { expect(tidy({ ...start, n: 1.3, cut: 70 })).toEqual({ ...start, n: N_MAX, cut: 70 }); expect(tidy({ ...start, n: 0.5 })).toEqual({ ...start, n: 0.5 }); });
  test("bench：哪里几乎没变，哪里压平，哪里两种办法一样", () => {
    for (const way of ["output", "restrictor"] as const) for (let dyno = 1500; dyno <= REDLINE; dyno += 100) {
      const s = says("bench", { way, dyno }), now = powerAt(dyno, tuneOf(way)), less = 1 - now / powerAt(dyno), other = powerAt(dyno, tuneOf("restrictor"));
      if (way === "output") { expect(less).toBeCloseTo(0.3, 9); const gap = (other - now) / powerAt(dyno); expect(gap).toBeGreaterThan(-1e-9); expect(s.includes("几乎一样有劲")).toBe(gap < 0.03); if (s.includes("转得慢时也一样少")) expect(dyno).toBeLessThan(BITE); continue; }
      expect(s.includes("几乎一样")).toBe(less < SAME); if (s.includes("几乎一样")) expect(less).toBeLessThan(0.015); if (less >= SAME) { near(read(s, "比没动过少"), less); expect(powerAt(Math.min(REDLINE, dyno + 100), tuneOf(way))).toBeCloseTo(now, 6); }
    }
  });
  test("trade：在分界的哪一边，哪种办法少慢多少", () => {
    for (let straight = 100; straight <= 1500; straight += 10) {
      const s = says("trade", { straight }), { power, ballast, by } = cost(straight); expect(by).toBeCloseTo(power.all - ballast.all, 12);
      if (s.includes("几乎一样多")) { expect(Math.abs(by)).toBeLessThan(CLOSE); expect(Math.abs(straight - EVEN)).toBeLessThan(120); continue; }
      expect(s.includes("比分界短")).toBe(straight < EVEN); expect(s.includes("减功率的车少慢")).toBe(power.all < ballast.all); expect(Math.abs(+s.match(/约 ([\d.]+) 秒/)![1]! - Math.abs(by))).toBeLessThan(0.0051);
    }
  });
  test("设定里算出来的数，就是模型算的", () => {
    expect(trials.pull.presets.map((p) => p.set.rpm)).toEqual([PEAK_TORQUE, peakRpm(), 7600, 3000]); expect(trials.edge.presets[3]!.set.v).toBe(Math.round(edgeAt(0) * 3.6)); expect(trials.trade.presets[2]!.set.straight).toBe(Math.round(evenLength(55) / 10) * 10);
    // 直着的那个分界、一样亏的那一格，点下去说的就是“正好”
    expect(says("edge", trials.edge.presets[3]!.set)).toContain("正好"); expect(says("trade", trials.trade.presets[2]!.set)).toContain("几乎一样多");
  });
});

describe("动力：定义图", () => {
  const ALL = { Cylinder: [<F.Cylinder />, 2], Curves: [<F.Curves />, 2], Gears: [<F.Gears />, 2], TwoGears: [<F.TwoGears />, 1], Drag: [<F.Drag />, 2], Six: [<F.Six />, 1], Left: [<F.Left />, 1], Time: [<F.Time />, 2], Rear: [<F.Rear />, 2], Meet: [<F.Meet />, 1], Triangle: [<F.Triangle />, 1], Map: [<F.Map2 noAir="124 km/h" />, 2], Ways: [<F.Ways />, 1], Hole: [<F.Hole />, 3], Race: [<F.Race />, 2], Fair: [<F.Fair />, 1], Leg: [<F.Leg />, 1], Even: [<F.Even />, 2], Zones: [<F.Zones />, 3] } as const;
  test("滚到哪里都画得出来；换屏时，两屏的字不会同时出现", () => { for (const [name, [el, n]] of Object.entries(ALL)) { for (let t = -1; t <= n - 1; t += 0.5) expect([name, t, /NaN|undefined|Infinity/.test(drawAt(el, t))]).toEqual([name, t, false]); expect([name, mixed(el, n)]).toEqual([name, []]); } });
  test("力矩一起一伏，平均正好是 M，所以面积是 4πM", () => { expect(integral(ripple, 0, 4 * Math.PI)).toBeCloseTo(4 * Math.PI, 6); });
  test("两个挡：各自的最高点在扭矩最大的转速；140 km/h 时低挡更高；都不超过功率最大时的那条线", () => {
    const hi = inGear(PEAK_TORQUE), low = inGear(peakRpm()), best = (f: (k: number) => number) => Array.from({ length: 1500 }, (_, i) => 60 + i * 0.1).reduce((a, b) => (f(b) > f(a) ? b : a));
    expect(best(hi)).toBeCloseTo(V, 0); expect(best(low)).toBeCloseTo((V * PEAK_TORQUE) / peakRpm(), 0); expect(low(V)).toBeCloseTo(pushAt(WHEEL, kmh(V)), -1); expect(hi(V) / low(V)).toBeCloseTo(7271 / 8632, 3);
    for (let k = 60; k < 170; k++) for (const f of [hi, low]) expect(f(k)).toBeLessThanOrEqual(pushAt(WHEEL, k / 3.6) + 0.5);
  });
  test("时间的面积就是那几秒；六个挡的线从不高过天花板", () => { for (const [a, b] of [[50, 100], [100, 200], [200, 240]] as const) expect(integral(perKmh(WHEEL), a, b)).toBeCloseTo(gain(WHEEL, REF.mass, kmh(a), kmh(b)), 3); for (const cut of [100, 70]) for (const [, w] of delivered(cut)) expect(w).toBeLessThanOrEqual((WHEEL * cut) / 100 + 1); });
  test("分界车速：横向很大时也找得到，而且是最低的那个", () => {
    for (const [n, k] of [[1.26, 165], [1.3, 187]] as const) {
      const v = edgeAt(n); expect(Math.round(v * 3.6)).toBe(k); expect(hookAt(n, v) / pushAt(WHEEL, v)).toBeCloseTo(1, 6);
      for (let slow = 5; slow < v - 0.1; slow += 0.5) expect(hookAt(n, slow)).toBeLessThan(pushAt(WHEEL, slow));
      expect(hookAt(n, v + 1)).toBeGreaterThan(pushAt(WHEEL, v + 1));
    }
    expect(edgeAt(1.4)).toBe(Infinity);
  });
  test("分界线：和 edgeAt 一样；超出图的不画", () => { expect(seam(1.4)).toBeUndefined(); for (const n of [0, 0.5, 1, 1.2, 1.3]) for (const cut of [100, 70, 40]) expect(seam(n, cut)!).toBeCloseTo(edgeAt(n, (WHEEL * cut) / 100) * 3.6, 3); });
  test("小孔的流量：声速处最大，是 0.58", () => { expect(flux(1)).toBeCloseTo(CHOKE_SHARE, 9); for (let x = 0.05; x < 1.8; x += 0.05) expect(flux(x)).toBeLessThanOrEqual(flux(1)); });
  test("加速度的那张图：和直接算的一样；重心到前轴的距离和整车模型一样", () => { const v = kmh(220); expect(pace(WAYS.ballast)(220)).toBeCloseTo((WHEEL / v - K * v ** 2) / (REF.mass + KG), 9); expect(COG).toBeCloseTo(WHEELBASE * (1 - REF.frontWeight), 9); });
});
