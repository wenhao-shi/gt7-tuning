import { describe, expect, test } from "bun:test";
import { solve } from "../../../assembly/index.ts";
import { G as g, stanceOf, type CarModel } from "../../../engine/index.ts";
import { DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { brake } from "../../../parts/index.ts";
import { brakeShape } from "../../../parts/shape.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import { checkChapter } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { benchStrokes, benchView } from "./bench.ts";
import { turnBalance } from "./corner.ts";
import { checks } from "./checks.ts";
import { atTyres, bestShare, carAt, crossing, DISC_SIZE, entry, entryOf, hardestLab, hardware, idealShare, MAX, MIN, moment, safeShare, STOCK, TILT, WET } from "./model.ts";
import { start } from "./start.ts";
import { skid } from "./spin.ts";
import { brakeUse, hardest, loadAt } from "./straight.ts";

checkChapter("brake", {
  said: {
    apart: "14.5", bent: "1.50 g", c60: "0.73 g", c70: "1.35 g", c80: "1.96 g", dFast: "1.11 g", dMid: "0.84 g", dSlow: "0.72 g", disc: "8 kg",
    drag: "2857 N", dryBest: "69.3%", dryD: "1.46 g", dryRough: "72.5%", dryWithWet: "1.26 g", energy: "1.9 MJ", fast70: "−4.3%",
    half: "48.0%", hard: "82%", hardSoft: "40%", hardWet: "62%", inertia: "2400 kg·m²", labD: "1.38 g", labFast: "71%",
    labSlow: "69%", mid70: "+4.6%", move: "2310 N", mu: "1.5", neither: "−4.0", noAir: "7.7",
    noSpin: "7.1", overDry: "3.2", overWet: "1.8", power: "1.4 MW", powerTimes: "4", safe: "72%", safeSlow: "+11.4%", slow70: "+10.2%",
    smallD: "1.44 g", stockRear: "96%", t10: "0.4 秒", t45: "0.8 秒", t90: "1.1 秒", tilt: "16.3", times: "21",
    warm: "160", wetBest: "60.9%", wetGain: "18%", wetMu: "0.9", wetRear: "61%", wetRough: "62.7%",
  },
  given: ["GT7", "13-H", "附件 5", "0.15", "0.8 g", "70%", "60%", "80%", "30%", "−2%", "1 g", "1 N", "50 km/h", "250 km/h", "120 km/h", "1°", "10°", "45°", "8°", "200 km/h", "200", "80 km/h", "1 度", "500 J"],
  done: { brake: { d: 1.35, rain: 61, turn: 72 } } });

const ALL = Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i), DEG = Math.PI / 180;
describe("制动平衡：直着刹车", () => {
  test("前后载荷满足力矩平衡；和引擎搬的一样多", () => {
    for (const d of [0, 0.5, 1, 1.5]) {
      const N = loadAt(d), lf = WHEELBASE * (1 - REF.frontWeight), lr = WHEELBASE * REF.frontWeight;
      expect(N.f + N.r).toBeCloseTo(REF.mass * G, 6); expect(N.f * lf - N.r * lr).toBeCloseTo(REF.mass * G * d * REF.cgHeight, 6);
      const { load } = moment(STOCK, 1, bare(carAt(STOCK))).frame.wheels.reduce((s, w, i) => ({ load: [s.load[0]! + (i < 2 ? w.load : 0), s.load[1]! + (i < 2 ? 0 : w.load)] }), { load: [0, 0] });
      const real = moment(STOCK, 1, bare(carAt(STOCK))).d; expect(load[0]! / loadAt(real).f).toBeCloseTo(1, 3);
    }
  });
  test("零件的规律就是固定比例", () => { for (const f of ALL) { const [a, b] = brake().bench("f", f).curves; for (const x of [1e3, 2e4]) { expect(a!.law(x) / x).toBeCloseTo(f / 100, 9); expect(b!.law(x) / x).toBeCloseTo(1 - f / 100, 9); } } });
  test("摩擦系数不变时，路比交点滑前轮先锁，粘就后轮先锁，每一档都是", () => {
    for (const f of ALL) for (const mu of [0.2, 0.5, 0.9, 1.3, 1.5, 2]) {
      const b = f / 100, most = (a: "f" | "r") => { let lo = 0, hi = 5; for (let i = 0; i < 50; i++) { const d = (lo + hi) / 2, N = REF.mass * G * (a === "f" ? idealShare(d) : 1 - idealShare(d)); if ((a === "f" ? b : 1 - b) * REF.mass * G * d < mu * Math.max(N, 0)) lo = d; else hi = d; } return lo; };
      if (Math.abs(mu - crossing(b)) > 0.01) expect(most("f") < most("r")).toBe(mu < crossing(b));
      expect(Math.min(most("f"), most("r"))).toBeLessThanOrEqual(mu + 1e-6);
    }
  });
  test("算上负荷敏感度，最好的比例靠后；干地和雨天都是两轴同时用满", () => {
    for (const wet of [1, WET]) { const { beta } = bestShare(wet), { use } = hardest(beta, wet); expect(beta).toBeLessThan(idealShare(TYRE.mu0 * wet)); expect(Math.min(use.f, use.r)).toBeGreaterThan(0.99); }
    expect(hardest(0.7).first).toBe("f"); expect(hardest(0.6).first).toBe("r"); expect(hardest(0.7, WET).first).toBe("f");
  });
  test("带走的规则偏前一两个点以上，已经够得上入弯要的那一档", () => {
    for (const wet of [1, WET]) { const over = idealShare(TYRE.mu0 * wet) - bestShare(wet).beta; expect(over).toBeGreaterThan(0.01); expect(over).toBeLessThan(0.035); }
    expect(idealShare(TYRE.mu0) * 100).toBeGreaterThanOrEqual(safeShare());
  });
  test("70% 在干地：交点移到了刹不到的地方，所以前轮先锁，后轴只差一点", () => {
    const { d, first, use } = hardest(0.7), u = brakeUse(0.7, 1.49), v = brakeUse(0.7, 1.51);
    expect(crossing(0.7)).toBeLessThan(d); expect(d).toBeLessThan(1.49); expect(u.f).toBeGreaterThan(u.r); expect(v.f).toBeLessThan(v.r); expect(first).toBe("f"); expect(use.r).toBeGreaterThan(0.95);
  });
  test("和完整计算比：每一档最多差百分之五，先锁的是同一头；车轮立直以后不到百分之一", () => {
    const straight = (c: CarModel): CarModel => ({ ...c, tyre: { ...c.tyre, gripX: (n) => (n > 0 ? grip(TYRE, n) : 0) } });
    for (const f of [50, 55, 60, 65, 70, 75, 80, 85]) {
      const mine = hardest(f / 100), lab = hardestLab(carAt(f), 5), up = hardestLab(straight(carAt(f)), 5);
      expect(Math.abs(lab.d / mine.d - 1)).toBeLessThan(0.05); expect(Math.abs(up.d / mine.d - 1)).toBeLessThan(0.01); expect(lab.use.f > lab.use.r).toBe(mine.first === "f");
    }
  });
  test("车速变大，搬走的那一份几乎不变；车头沉下去，前面被空气压得更多", () => {
    const part = (kmh: number) => { const v = kmh / 3.6, c = carAt(STOCK), { d } = hardestLab(c, v), s = stanceOf(c)(v * v, -d * G, 0), all = s.load.reduce((a, b) => a + b); return { moved: (TILT * d * REF.mass * G) / all, front: s.downF / (s.downF + s.downR) }; };
    expect(Math.abs(part(250).moved / part(50).moved - 1)).toBeLessThan(0.06); expect(part(250).front).toBeGreaterThan(part(50).front + 0.1);
  });
  test("法规的 0.8 g：60% 过不了，70% 过得了", () => { expect(crossing(0.6)).toBeLessThan(0.8); expect(crossing(0.7)).toBeGreaterThan(0.8); });
});

/** 只留下小模型也有的东西 */
const bare = (c: CarModel): CarModel => {
  const K = 1e4, axle = (a: CarModel["axle"]["f"]) => ({ ...a, rollCenter: 0, toe: 0, spring: (x: number) => K * a.spring(x), bar: (x: number) => K * a.bar(x), bumpStop: () => 0 }), up = (n: number) => (n > 0 ? grip(TYRE, n) : 0);
  return { ...c, body: { ...c.body, yawInertia: 1e-6 }, axle: { f: axle(c.axle.f), r: axle(c.axle.r) }, aero: { ...c.aero, areas: () => ({ f: 0, r: 0, drag: 0 }) }, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } }, tyre: { ...c.tyre, verticalRate: 1e13, gripX: up, gripY: up, slip: () => 0, grab: () => 1 } };
};
describe("制动平衡：锁死以后", () => {
  test("锁死的轮子每歪一点少出二十来倍的侧向力", () => { const small = 1e-5; expect(slipUse(TYRE, small) / Math.sin(small)).toBeCloseTo(3 / TYRE.full, 1); });
  test("每一档：后轮先锁就掉头，前轮先锁就摆正", () => {
    for (const f of ALL) for (const tilt of [0.3, 1, 3]) for (const kmh of [80, 120, 200]) {
      const { first, path } = skid(f / 100, tilt * DEG, kmh / 3.6, 1.2), end = Math.abs(path.at(-1)!.psi);
      if (first === "r") expect(end).toBeGreaterThan(5 * tilt * DEG); else expect(end).toBeLessThan(tilt * DEG);
      expect(first).toBe(hardest(f / 100).first);
    }
  });
  test("步长减半，结果不变", () => { const at = (dt: number) => skid(0.6, DEG, 120 / 3.6, 1, dt).path.at(-1)!.psi; expect(at(0.001) / at(0.002)).toBeCloseTo(1, 1); });
  test("还在滚的轴的刚度，比锁死的摩擦力大十来倍", () => {
    for (const [f, roll, lock] of [[60, "f", "r"], [80, "r", "f"]] as const) {
      const { d, use } = hardest(f / 100), N = loadAt(d), most = (a: "f" | "r") => 2 * grip(TYRE, N[a] / 2), C = (3 * most(roll) * Math.sqrt(1 - use[roll] ** 2)) / TYRE.full, times = C / most(lock);
      expect(times).toBeGreaterThan(7); expect(times).toBeLessThan(30);
      // 整块滑动的角度换成 5° 到 12°，扳回来和推出去的胜负不变
      for (const full of [5, 8, 12]) expect(times * (8 / full)).toBeGreaterThan(1.5);
    }
  });
});

describe("制动平衡：带着刹车入弯", () => {
  test("把小模型没有的都关掉，引擎和小模型只差不到 0.2 个点", () => {
    for (const f of [50, 60, 70, 80, 85]) { const c = bare(carAt(f)), lab = entryOf(c); for (const i of [0, 1, 2]) { const { d, n } = moment(f, i, c); expect(Math.abs(turnBalance(f / 100, d, n) - lab[i]!)).toBeLessThan(0.002); } }
  });
  test("每一档都往转向不足走；高速弯总是最低；弯中和出弯不动", () => {
    for (const f of ALL) {
      const now = entry(f); expect(now[2]!).toBeLessThan(Math.min(now[0]!, now[1]!));
      if (f > MIN) now.forEach((x, i) => expect(x).toBeGreaterThan(entry(f - 1)[i]!));
    }
    const still = (f: number) => solve({ ...DEFAULT_SETUP, "brake.front": f }).table.flatMap((r) => [r.cells.mid.balance, r.cells.exit.balance]);
    still(50).forEach((x, i) => expect(x).toBeCloseTo(still(85)[i]!, 6));
  });
  test("不管滑块从雨天的比例还是默认的 70% 开始，都还没到，都要往前挪；到了以后高速弯刚好守住", () => {
    const safe = safeShare(), wet = Math.round(bestShare(WET).beta * 100); expect(safe).toBeGreaterThan(STOCK); expect(STOCK).toBeGreaterThan(wet);
    for (const rain of [STOCK, wet]) { expect(checks.corner({ ...start, rain })).not.toBe(""); expect(checks.corner({ ...start, rain, turn: safe })).toBe(""); }
    expect(entry(safe)[2]).toBeGreaterThanOrEqual(-0.0205); expect(entry(safe - 1)[2]).toBeLessThan(-0.0205);
  });
  test("高速弯入弯的减速度比低速弯大一半，搬走的重量也是", () => { const [slow, , fast] = [0, 1, 2].map((i) => moment(STOCK, i).d); expect(fast! / slow!).toBeGreaterThan(1.4); expect(fast! / slow!).toBeLessThan(1.6); });
  test("小模型在中速弯多估大约一半，三个弯几乎一样", () => {
    const mine = (f: number, i: number) => { const { d, n } = moment(f, i); return turnBalance(f / 100, d, n); };
    const ratio = (mine(85, 1) - mine(50, 1)) / (entry(85)[1]! - entry(50)[1]!); expect(ratio).toBeGreaterThan(1.4); expect(ratio).toBeLessThan(1.8);
    expect(Math.abs(mine(70, 0) - mine(70, 2))).toBeLessThan(0.02);
  });
  test("没有差速器，三个弯都更偏转向过度", () => { for (const f of [55, 60, 70]) entryOf({ ...carAt(f), drive: { ...carAt(f).drive, diff: { preload: 0, power: 0, coast: 0 } } }).forEach((x, i) => expect(x).toBeLessThan(entry(f)[i]!)); });
});

describe("制动平衡：零件和发动机制动", () => {
  test("盘的尺寸和三维零件画的一样", () => { const geo = brakeShape.disc(); geo.computeBoundingBox(); const { min, max } = geo.boundingBox!; expect(max.y).toBeCloseTo(DISC_SIZE.outer, 3); expect(min.y).toBeCloseTo(-DISC_SIZE.outer, 3); });
  test("刹得越轻，轮胎处后轮占得越多", () => { const h = hardware(0.7, 1.4); expect(atTyres(h, 1.4)).toBeCloseTo(0.7, 9); let last = 1; for (const d of [1.4, 1, 0.7, 0.4]) { expect(atTyres(h, d)).toBeLessThan(last); last = atTyres(h, d); } });
  test("短而高的车，理想比例更靠前", () => { const van = loadAt(1, { ...REF, cgHeight: 0.6 }, 2.4); expect(van.f).toBeGreaterThan(loadAt(1).f); expect(TILT).toBeCloseTo(REF.cgHeight / WHEELBASE, 12); expect(g).toBe(G); expect(GT3.body.value.mass).toBe(REF.mass); expect(brakeUse(0.7, 1).f).toBeLessThan(1); });
  test("线条图里的零件和箭头都在画面以内", () => {
    for (const wide of [true, false]) for (const f of [MIN, STOCK, MAX]) { const view = benchView(wide), see = project(view), aspect = view.half[0] / view.half[1]; for (const { at } of benchStrokes(f, wide)) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(0.99); expect(Math.abs(x)).toBeLessThan(0.99 * aspect); } }
  });
});
