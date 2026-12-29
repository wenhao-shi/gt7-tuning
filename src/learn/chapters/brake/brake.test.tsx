import { describe, expect, test } from "bun:test";
import { solve } from "../../../assembly/index.ts";
import { G as g, stanceOf, type CarModel } from "../../../engine/index.ts";
import { DEFAULT_SETUP, GT3, ITEMS } from "../../../library/index.ts";
import { brake } from "../../../parts/index.ts";
import { brakeShape } from "../../../parts/shape.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import { checkChapter, drawAt, mixed, reader, render } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { benchStrokes, benchView } from "./bench.ts";
import { turnBalance } from "./corner.ts";
import { atTyres, bestShare, carAt, crossing, DISC_SIZE, entry, entryOf, hardestLab, hardware, idealShare, MAX, MIN, moment, safeShare, STOCK, TILT, WET } from "./model.ts";
import { start, turnNow, type Hands } from "./start.ts";
import { atCross, safe as SAFE, standing, trials, wetBest, wetRough } from "./trials.ts";
import { light, still } from "./entry.ts";
import { ends, needs, START } from "./need.ts";
import { evenShare } from "./map.tsx";
import { Dial, Disc, Engine, Gap, Heat, Lab, Law, Lines, Lock, Pedal, Road, Side, Turning, Yaw } from "./figures.tsx";
import { pull } from "../tyre/index.ts";
import { braked, feather, reach, skid, stiffness } from "./spin.ts";
import { brakeUse, hardest, loadAt } from "./straight.ts";

checkChapter("brake", {
  said: {
    apart: "19.0", bent: "1.50 g", c60: "0.73 g", c70: "1.35 g", c80: "1.96 g", cEnd: "1.43 g", dFast: "0.97 g", dMid: "0.74 g", dSlow: "0.62 g", disc: "8 kg",
    drag: "2857 N", dryBest: "69.3%", dryD: "1.46 g", dryRough: "72.5%", dryWithWet: "1.26 g", energy: "1.9 MJ", fast70: "+3.2%",
    half: "48.0%", hard: "82%", hardSoft: "40%", hardWet: "62%", inertia: "2400 kg·m²", labD: "1.38 g", labFast: "71%",
    labSlow: "69%", mid70: "+13.0%", move: "2310 N", mu: "1.5", neither: "4.6", noAir: "15.2",
    noSpin: "8.5", overDry: "3.2", overWet: "1.8", power: "1.4 MW", powerTimes: "4", safe: "64%", safeSlow: "+18.2%", slow70: "+22.2%",
    smallD: "1.44 g", stockRear: "96%", t10: "0.4 秒", t45: "0.8 秒", t90: "1.1 秒", late: "0.4 秒", rear70: "95.5%", left70: "30%", keep60: "79%", keep70: "54%", keepFull: "38%", keepLocked: "5%", f60: "29 倍", f80: "9.4 倍", f70: "5.2 倍", tight: "4.2 倍", tightRear: "99.5%", tipped: "0.9 秒", both: "51°", tilt: "16.3", times: "21",
    warm: "160", wetBest: "60.9%", wetGain: "18%", wetMu: "0.9", wetRear: "61%", wetRough: "62.7%",
  },
  given: ["GT7", "13-H", "1 弧度", "左头 50%", "右头 85%", "附件 5", "0.15", "0.8 g", "70%", "60%", "80%", "69.4%", "3°", "30%", "1 m", "1 g", "1 N", "50 km/h", "250 km/h", "120 km/h", "1°", "10°", "45°", "8°", "200 km/h", "200", "80 km/h", "1 度", "500 J"],
  done: { brake: { bench: 60, d: 1.35, rain: 61, turn: 64 } } });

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
  test("带走的规则偏前一两个点以上；退到两根轴同时用满的那一点，入弯也还守得住", () => {
    for (const wet of [1, WET]) { const over = idealShare(TYRE.mu0 * wet) - bestShare(wet).beta; expect(over).toBeGreaterThan(0.01); expect(over).toBeLessThan(0.035); }
    expect(idealShare(TYRE.mu0) * 100).toBeGreaterThan(safeShare() + 5); expect(bestShare().beta * 100).toBeGreaterThan(safeShare() + 3); expect(hardest(safeShare() / 100).first).toBe("r");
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
  return { ...c, body: { ...c.body, yawInertia: 1e-6, unsprung: 0 }, axle: { f: axle(c.axle.f), r: axle(c.axle.r) }, aero: { ...c.aero, areas: () => ({ f: 0, r: 0, drag: 0 }) }, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } }, tyre: { ...c.tyre, verticalRate: 1e13, gripX: up, gripY: up, slip: () => 0, grab: () => 1 } };
};
describe("制动平衡：锁死以后", () => {
  test("车头歪一点点：还在滚的轮子推回来的力，和一根根刷毛算的一样；不刹车是锁死的二十来倍，刹得越狠越少", () => {
    const full = Math.tan(TYRE.full), small = 1e-6;
    // 不用反过来的式子：直接试多走几米刚好刹出 u 成，再看侧面多出多少
    for (const u of [0.05, 0.4, 0.6, 0.9, 0.955, 0.995]) { let lo = 0, hi = full; for (let i = 0; i < 60; i++) { const s = (lo + hi) / 2; if (pull(s, (1 + s) * small).x < u) lo = s; else hi = s; } expect(pull(hi, (1 + hi) * small).y / small / stiffness(u)).toBeCloseTo(1, 3); }
    expect(stiffness(0)).toBeCloseTo(3 / full, 9); expect(stiffness(1e-6) / stiffness(0)).toBeCloseTo(1, 4); expect(pull(0, Math.tan(small)).y / small).toBeCloseTo(stiffness(0), 2);
    const all = Array.from({ length: 101 }, (_, i) => stiffness(i / 100)); expect([...all].sort((a, b) => b - a)).toEqual(all); expect(all.at(-1)!).toBeGreaterThan(8);
    // skid 里还在滚的那根轴，第一步出的侧向力就是 C·ψ；锁死的那根是 F锁·ψ
    for (const f of [0.6, 0.694, 0.7, 0.8]) { const { first, times } = feather(f), { f: a, r: b } = skid(f, 1e-5, 30, 0).path[0]!, [roll, lock] = first === "f" ? [b, a] : [a, b]; expect(roll[1] / lock[1] / times).toBeCloseTo(1, 3); }
  });
  test("角度大的时候：刹得出就正好刹出那么多，力从不出圆；给不出就停转，力正对着来路，前后接得上", () => {
    for (const u of [0.2, 0.77, 0.955]) for (let deg = 0.5; deg < 90; deg += 0.5) {
      const p = braked(deg * DEG, u); expect(Math.hypot(p.x, p.y)).toBeLessThan(1 + 1e-9);
      if (p.s === Infinity) { expect(p.x).toBeLessThanOrEqual(u); expect(p.y / p.x).toBeCloseTo(Math.tan(deg * DEG), 6); } else expect(p.x).toBeCloseTo(u, 5);
    }
    const edge = Math.acos(0.77); expect(braked(edge - 1e-5, 0.77).y).toBeCloseTo(braked(edge + 1e-5, 0.77).y, 3);
    // 图里左边那辆：前轮停住以前胎面一直在送，停住以后不再送
    const { path } = skid(0.6, DEG, 120 / 3.6, 1.2), k = path.findIndex((p) => p.stopped); expect(k).toBeGreaterThan(0); expect(path.slice(k).every((p) => p.stopped)).toBe(true); expect(path.at(-1)!.roll - path[k]!.roll).toBeLessThan(0.05); expect(path[k]!.roll).toBeGreaterThan(15);
    expect(skid(0.8, DEG, 120 / 3.6, 1.2).path.some((p) => p.stopped)).toBe(false);
  });
  test("每一档：后轮先锁就掉头，前轮先锁就摆正", () => {
    for (const f of ALL) for (const tilt of [0.3, 1, 3]) for (const kmh of [80, 120, 200]) {
      const { first, path } = skid(f / 100, tilt * DEG, kmh / 3.6, 1.2), end = Math.abs(path.at(-1)!.psi);
      if (first === "r") expect(end).toBeGreaterThan(5 * tilt * DEG); else expect(end).toBeLessThan(tilt * DEG);
      expect(first).toBe(hardest(f / 100).first);
    }
  });
  test("晚松脚的代价：歪了 10° 以后再过这么久就是 45°，前轮锁死的那辆还没歪过一开始的 1°；不拿人的反应下结论", async () => {
    const at = (f: number) => skid(f, DEG, 120 / 3.6, 1.2).path, time = (deg: number) => reach(at(0.6), deg); expect(time(45) - time(10)).toBeLessThan(0.45); expect(Math.max(...at(0.8).map((p) => Math.abs(p.psi)))).toBeLessThan(1.001 * DEG);
    expect(await render("brake")).not.toMatch(/半秒多|很难救|来不及/);
  });
  test("印出来的时间和步长无关：步长大一倍、小到四分之一，都差不到千分之一秒", () => {
    const at = (dt: number) => { const { path } = skid(0.6, DEG, 120 / 3.6, 1.2, dt); return [10, 45, 90].map((deg) => reach(path, deg)); }, now = at(0.002);
    for (const dt of [0.004, 0.0005]) at(dt).forEach((t, i) => expect(Math.abs(t - now[i]!)).toBeLessThan(0.001));
    // 离四舍五入的边界都比这个差得远
    for (const t of [...now, now[1]! - now[0]!]) expect(Math.abs(((t * 10) % 1) - 0.5) / 10).toBeGreaterThan(0.0015);
  });
  test("羽毛：刚开始歪的时候，往哪边转只看锁的是哪一头，两头几乎同时用满也一样", () => {
    const start = (beta: number) => Math.sign(skid(beta, 1e-5, 25, 0.02).path.at(-1)!.psi - 1e-5);
    for (const wet of [1, WET]) for (let beta = 0.5; beta < 0.8505; beta += 0.0002) {
      const now = feather(beta, wet); expect(now.bracket).toBeGreaterThan(1);
      if (wet === 1) expect(start(beta)).toBe(now.first === "r" ? 1 : -1);
    }
    expect(feather(0.694)).toMatchObject({ first: "f" }); expect(feather(0.694).use).toBeGreaterThan(0.99);
    // 后轮刹得越狠，羽毛越短，可是没锁就还有好几倍
    const at = [0.8, 0.75, 0.72, 0.7, 0.695, 0.694].map((b) => feather(b).times); expect([...at].sort((a, b) => b - a)).toEqual(at); expect(at.at(-1)!).toBeGreaterThan(4);
    // 整块滑动的角度换成 5° 到 12°，每一档扳回来和推出去的胜负不变：times 至少按 1/tan 变
    for (const beta of [0.6, 0.694, 0.7, 0.8]) for (const full of [5, 12]) expect(feather(beta).times * (Math.tan(8 * DEG) / Math.tan(full * DEG))).toBeGreaterThan(1.5);
  });
  test("歪得大了另算：69.4% 时歪 1° 摆得正，一上来就歪 3° 越转越歪，后轮也锁；页上说的就是这个", async () => {
    const at = (tilt: number) => skid(0.694, tilt * DEG, 120 / 3.6, 1.8).path; expect(Math.abs(at(1).at(-1)!.psi)).toBeLessThan(0.1 * DEG); expect(at(1).some((p) => p.stopped)).toBe(false);
    const big = at(3), k = big.findIndex((p) => p.stopped); expect(big.at(-1)!.psi).toBeGreaterThan(15 * DEG); expect(big[k]!.t).toBeGreaterThan(0.86); expect(big[k]!.t).toBeLessThan(0.94); expect(big[k]!.psi).toBeGreaterThan(3 * DEG);
    const page = await render("brake", reader({ brake: {} })); expect(page).not.toMatch(/照样往外歪|扳不回来|羽毛也就用光/); expect(page).toContain("只看锁的是哪一头");
  });
});

describe("制动平衡：带着刹车入弯", () => {
  test("实验室的说明和圆一致：刹车用掉六成，转弯还剩八成；用掉九成，剩四成多", () => {
    const rest = (x: number) => Math.sqrt(1 - x ** 2); expect(rest(0.6)).toBeCloseTo(0.8, 9); expect(rest(0.9)).toBeGreaterThan(0.4); expect(rest(0.9)).toBeLessThan(0.45);
    expect(ITEMS.brake.text.why).toContain("刹车用掉六成，转弯还剩八成；用掉九成，只剩四成多"); expect(ITEMS.brake.text.why).not.toMatch(/用掉多少.*少多少/);
  });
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
  test("默认的 70% 守得住三个弯，还有几格可以往后退；雨天的比例退过了头，要往前挪回来；退到底时高速弯刚好守住，低速弯还在推头", () => {
    const safe = safeShare(), wet = Math.round(bestShare(WET).beta * 100); expect(safe).toBeLessThan(STOCK - 3); expect(safe).toBeGreaterThan(wet); expect(entry(safe)[0]).toBeGreaterThan(0.1);
    const held = (h: Hands) => standing(turnNow(h)).tail.every(Boolean), all = (h: Hands) => standing(turnNow(h)).front && held(h);
    expect(held({ ...start, rain: STOCK })).toBe(true); expect(Math.min(...entry(STOCK))).toBeGreaterThan(0.0205); expect(held({ ...start, rain: wet })).toBe(false); expect(standing(wet).tail).toEqual([true, true, false]);
    for (const rain of [STOCK, wet]) { expect(all({ ...start, rain })).toBe(false); expect(all({ ...start, rain, turn: safe })).toBe(true); }
    expect(entry(safe)[2]).toBeGreaterThanOrEqual(-0.0205); expect(entry(safe - 1)[2]).toBeLessThan(-0.0205);
  });
  test("高速弯入弯的减速度比低速弯大一半多，后轴被搬走的重量多四成：两个后轮压着的，比车重和下压力该给的少多少", () => {
    const [slow, , fast] = [0, 1, 2].map((i) => { const { d, frame: f } = moment(STOCK, i), { mass, frontWeight } = carAt(STOCK).body; return { d, moved: mass * g * (1 - frontWeight) + f.downforce.r - f.floor.r - f.wheels[2].load - f.wheels[3].load }; });
    expect(fast!.d / slow!.d).toBeGreaterThan(1.5); expect(fast!.d / slow!.d).toBeLessThan(1.6); expect(fast!.moved / slow!.moved).toBeGreaterThan(1.35); expect(fast!.moved / slow!.moved).toBeLessThan(1.45);
  });
  test("小模型在中速弯多估六成左右，三个弯几乎一样", () => {
    const mine = (f: number, i: number) => { const { d, n } = moment(f, i); return turnBalance(f / 100, d, n); };
    const ratio = (mine(85, 1) - mine(50, 1)) / (entry(85)[1]! - entry(50)[1]!); expect(ratio).toBeGreaterThan(1.5); expect(ratio).toBeLessThan(1.7);
    expect(Math.abs(mine(70, 0) - mine(70, 2))).toBeLessThan(0.02);
  });
  const open = (c: CarModel): CarModel => ({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } });
  test("没有差速器，三个弯都更偏转向过度，低速弯差得最多", () => { for (const f of [55, 60, 70]) entryOf(open(carAt(f))).forEach((x, i) => expect(x).toBeLessThan(entry(f)[i]!)); const by = entryOf(open(carAt(STOCK))).map((x, i) => entry(STOCK)[i]! - x); expect(by[0]!).toBeGreaterThan(Math.max(by[1]!, by[2]!)); });
  test("低速弯和高速弯的差距：转动惯量那一份比空气大，低速弯最多、高速弯小得多；两样都拿掉，剩下的主要是差速器", () => {
    const c = carAt(STOCK), apart = (e: number[]) => e[0]! - e[2]!, all = apart(entry(STOCK)), noAir = apart(entryOf(still(c))), noSpin = apart(entryOf(light(c))), rest = apart(entryOf(light(still(c)))); expect(noAir).toBeLessThan(all); expect(noSpin).toBeLessThan(noAir); expect(rest).toBeLessThan(noSpin);
    const by = entryOf(light(c)).map((x, i) => entry(STOCK)[i]! - x); expect(by[0]!).toBeGreaterThan(by[1]!); expect(by[1]!).toBeGreaterThan(by[2]!); expect(by[2]!).toBeLessThan(by[0]! / 3); expect(by[2]!).toBeGreaterThan(0);
    expect(Math.abs(apart(entryOf(open(light(still(c))))))).toBeLessThan(rest / 2);
  });
});

describe("制动平衡：零件和发动机制动", () => {
  test("盘的尺寸和三维零件画的一样", () => { const geo = brakeShape.disc(); geo.computeBoundingBox(); const { min, max } = geo.boundingBox!; expect(max.y).toBeCloseTo(DISC_SIZE.outer, 3); expect(min.y).toBeCloseTo(-DISC_SIZE.outer, 3); });
  test("刹得越轻，轮胎处后轮占得越多", () => { const h = hardware(0.7, 1.4); expect(atTyres(h, 1.4)).toBeCloseTo(0.7, 9); let last = 1; for (const d of [1.4, 1, 0.7, 0.4]) { expect(atTyres(h, d)).toBeLessThan(last); last = atTyres(h, d); } });
  test("短而高的车，理想比例更靠前", () => { const van = loadAt(1, { ...REF, cgHeight: 0.6 }, 2.4); expect(van.f).toBeGreaterThan(loadAt(1).f); expect(TILT).toBeCloseTo(REF.cgHeight / WHEELBASE, 12); expect(g).toBe(G); expect(GT3.body.value.mass).toBe(REF.mass); expect(brakeUse(0.7, 1).f).toBeLessThan(1); });
  test("线条图里的零件和箭头都在画面以内", () => {
    for (const wide of [true, false]) for (const f of [MIN, STOCK, MAX]) { const view = benchView(wide), see = project(view), aspect = view.half[0] / view.half[1]; for (const { at } of benchStrokes(f, wide)) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(0.99); expect(Math.abs(x)).toBeLessThan(0.99 * aspect); } }
  });
});

describe("制动平衡：那句话和模型一致，整条滑块上都是", () => {
  const steps = (lo: number, hi: number, by: number) => Array.from({ length: Math.round((hi - lo) / by) + 1 }, (_, i) => Math.round((lo + i * by) * 1e4) / 1e4);
  const END = { f: "前轮先锁，车直着往前滑", r: "后轮先锁，车会掉头" }, short = (s: string) => expect([s, s.split("。").length <= 3]).toEqual([s, true]);
  test("bench：往哪边挪、哪一头多分、哪一头先锁", () => {
    for (const f of ALL) { const s = trials.bench.tell({ ...start, bench: f }); short(s); expect(s).toContain(END[hardest(f / 100).first]); if (f !== STOCK) expect(s).toContain(f > STOCK ? "往前挪，前轮多分" : "往后挪，后轮多分"); else expect(s).toContain("前轮分到七成"); }
  });
  test("cross：哪根轴更吃力、差几倍、锁了会怎样；吃力等于制动力除以压着的重量", () => {
    for (const d of steps(0.1, 1.55, 0.01)) {
      const s = trials.cross.tell({ ...start, d }), N = loadAt(d), W = REF.mass * G * d, f = (0.7 * W) / N.f, r = (0.3 * W) / N.r, n = needs(d); short(s);
      expect(n.f).toBeCloseTo(f, 9); expect(n.r).toBeCloseTo(r, 9);
      if (s.includes("一样吃力")) expect(Math.abs(f / r - 1)).toBeLessThan(0.021); else if (s.includes("比干地能给的还多")) expect(r).toBeGreaterThan(TYRE.mu0); else expect([d, s.includes("前轴更吃力")]).toEqual([d, f > r]);
      const said = s.match(/的 ([\d.]+) 倍/)?.[1]; if (said) expect(Math.abs(+said - f / r)).toBeLessThan(0.051);
      expect(f).toBeLessThan(TYRE.mu0); if (r <= TYRE.mu0) expect(s).not.toContain("还多");
      if (!s.includes("一样吃力")) expect(s.includes("掉头")).toBe(r > f);
      // 路变滑到 mu 时，先用满的就是说的那一根
      if (Math.abs(f / r - 1) > 0.021) expect(ends(0.7, Math.max(f, r)).first).toBe(f > r ? "f" : "r");
    }
    expect(trials.cross.tell({ ...start, d: atCross })).toContain("正好"); expect(atCross).toBe(1.35); expect(needs(ends(0.7).d).r).toBeCloseTo(TYRE.mu0, 6);
  });
  test("rain：雨天哪头先锁、另一头剩几成、雨停了会怎样；最好的那一档真的最好", () => {
    for (const f of ALL) {
      const s = trials.rain.tell({ ...start, rain: f }), wet = hardest(f / 100, WET), rest = 1 - Math.min(wet.use.f, wet.use.r); short(s); expect(s).toContain(`雨停了还用它，${END[hardest(f / 100).first]}`);
      if (s.includes("几乎一起用满")) { expect(rest).toBeLessThan(0.016); expect(wet.d).toBeGreaterThan(0.99 * bestShare(WET).d); } else { expect(s).toContain(`雨天${wet.first === "f" ? "前" : "后"}轮先锁`); expect(Math.abs(+s.match(/还剩 ([\d.]+)%/)![1]! / 100 - rest)).toBeLessThan(0.0051); }
    }
    for (const f of ALL) expect(hardest(f / 100, WET).d).toBeLessThanOrEqual(hardest(wetBest / 100, WET).d + 1e-9);
    expect(wetRough).toBe(63); expect(trials.rain.tell({ ...start, rain: wetBest })).toContain("几乎一起用满");
  });
  test("corner：点名的弯真的守不住，没点名的都守住；说推头的真的推头", () => {
    const names = ["低速弯", "中速弯", "高速弯"];
    for (const f of ALL) {
      const s = trials.corner.tell({ ...start, turn: f }), e = entry(f), lost = names.filter((_, i) => e[i]! < -0.0205); short(s);
      if (s.includes("三个弯的车尾都守不住")) expect(lost.length).toBe(3); else if (s.includes("守不住")) { expect(lost.length).toBeGreaterThan(0); for (const n of names) expect([f, n, s.split("守不住")[0]!.includes(n)]).toEqual([f, n, lost.includes(n)]); } else expect(lost).toEqual([]);
      expect(s.includes("推头")).toBe(lost.length < 3); expect(s.includes("早用满约")).toBe(!lost.length);
      if (s.includes("早用满约")) { expect(e[0]).toBeGreaterThan(0.1); expect(e[0]).toBe(Math.max(...e)); expect(Math.abs(+s.match(/早用满约 (\d+)%/)![1]! / 100 - e[0]!)).toBeLessThan(0.0051); }
      if (s.includes("再往后，高速弯先甩")) expect(entry(f - 2)[2]).toBeLessThan(-0.0205);
      expect(s.includes("刹车距离也更长")).toBe(f > STOCK); if (f > STOCK) expect(hardest(f / 100).d).toBeLessThan(hardest(STOCK / 100).d);
      if (s.includes("还能往后挪")) { expect(f).toBeGreaterThan(SAFE + 1); expect(s).toContain(`最多到 ${SAFE}%`); }
    }
  });
  test("雨天留下的比例带到入弯；设定了自己的就用自己的，回到雨天一动又接上", () => {
    expect(turnNow({ ...start, rain: 58 })).toBe(58); expect(turnNow({ ...start, rain: 58, turn: 72 })).toBe(72);
    for (const p of trials.rain.presets) expect(turnNow({ ...start, turn: 80, ...p.set })).toBe(p.set.rain!);
    expect(turnNow({ ...start, rain: 58, turn: 80, ...trials.corner.presets[0]!.set })).toBe(58);
  });
  test("图说清楚入弯的比例从哪里来", async () => { const at = (h: Partial<Hands>) => render("brake", reader({ brake: h }) ); expect(await at({ rain: 61 })).toContain("61%，雨天那里留下的"); expect(await at({ rain: 61, turn: 72 })).not.toContain("雨天那里留下的"); });
});

describe("制动平衡：画出来的和算的一样", () => {
  const PINNED = { pedal: [<Pedal />, 1], disc: [<Disc />, 3], side: [<Side />, 3], lines: [<Lines />, 1], road: [<Road />, 2], lab: [<Lab />, 1], lock: [<Lock />, 3], yaw: [<Yaw />, 2], law: [<Law />, 1], turn: [<Turning />, 2], gap: [<Gap />, 2], heat: [<Heat />, 3], dial: [<Dial />, 2], engine: [<Engine />, 1] } as const;
  test("换屏时两屏的字不会同时出现，滚到哪里都画得出来", () => { for (const [name, [el, n]] of Object.entries(PINNED)) { expect([name, mixed(el, n)]).toEqual([name, []]); for (let t = -1; t <= n; t += 0.25) expect([name, t, /NaN|Infinity/.test(drawAt(el, t))]).toEqual([name, t, false]); } });
  /** 一个量的箭头或尺寸线，从哪到哪 */
  const drawn = (html: string, s: string) => [...html.matchAll(new RegExp(`<g class="def" data-s="brake/${s}">(.*?)</text>`, "g"))].map((m) => m[1]!.match(/d="M([\d.-]+) ([\d.-]+)L([\d.-]+) ([\d.-]+)/)!.slice(1).map(Number) as [number, number, number, number]);
  test("平衡杆：力臂和力成反比，两边力矩相等", () => {
    const html = drawAt(<Pedal />, 0), len = (s: string) => { const [a, b, c, d] = drawn(html, s)[0]!; return Math.hypot(c - a, d - b); };
    expect(len("xr") / (len("xf") + len("xr"))).toBeCloseTo(0.7, 2);
  });
  test("侧视图：h、l_f、l_r、L 是同一个比例尺；制动力七比三，朝后", () => {
    const at = (t: number, s: string) => drawn(drawAt(<Side />, t), s), len = ([a, b, c, d]: number[]) => Math.hypot(c! - a!, d! - b!), lf = WHEELBASE * (1 - REF.frontWeight);
    const k = len(at(1, "L")[0]!) / WHEELBASE; expect(len(at(1, "h")[0]!) / k).toBeCloseTo(REF.cgHeight, 2); expect(len(at(1, "lf")[0]!) / k).toBeCloseTo(lf, 2); expect(len(at(1, "lr")[0]!) / k).toBeCloseTo(WHEELBASE - lf, 2);
    // 车头在左，所以朝后是往右；箭身比箭头短一截，两根短得一样多
    for (const s of ["Xf", "Xr"]) { const [x0, , x1] = at(0, s)[0]!; expect(x1).toBeGreaterThan(x0); }
  });
  test("打完折的交点：两根轴在那里真的一样吃力", () => { for (const d of [0.4, 0.9, 1.3, 1.5]) { const u = brakeUse(evenShare(d), d); expect(u.f / u.r).toBeCloseTo(1, 3); } expect(START).toBe(0.4); });
  test("入弯的两个后轮：内侧用掉的更多，两个都还没用满", () => {
    const { frame } = moment(STOCK, 1), [, , a, b] = frame.wheels, X = -(a!.fx + b!.fx) / 2, use = [a!, b!].map((w) => X / grip(TYRE, w.load)).sort((x, y) => y - x); expect(use[0]).toBeLessThan(1); expect(use[0]).toBeGreaterThan(2 * use[1]!); expect(-frame.wheels[2]!.fx).not.toBeCloseTo(X, 0);
  });
});
