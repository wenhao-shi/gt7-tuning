import { describe, expect, test } from "bun:test";
import { buildPath } from "../../../engine/index.ts";
import { benchOf } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { CAUSES } from "../../model/gap.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import { checkChapter, drawAt, mixed, reader, render } from "../../testing.tsx";
import { backOf, bars, brakeFollows, byHand, effect, extra, full, fullSwing, GROUPS, HEIGHT, labCar, LAM, LUMP, moved, pull, put, small, smallSwing, split, steps, table, withYaw, YAW } from "./lab.ts";
import { Bends, Back, Cost, Ease, Entry, Even, Forces, FourNumbers, Loss, Lumps, Plates, Rest, Slope, Spin, Use } from "./figures.tsx";
import { STEEL, thick, TUNGSTEN } from "./numbers.ts";
import { COSTS } from "./places.tsx";
import { EVEN, start } from "./start.ts";
import { FAINT, LEVEL, STILL, trials } from "./trials.ts";
import { flips } from "./use.tsx";
import { spinAt } from "./yaw.tsx";
import { ARM, evenHeight, laden, loss, turnForce, yawOf } from "./model.ts";

checkChapter("ballast", {
  said: {
    lf: "1.37 m", fwas: "48.0%", fFore: "51.1%", fAft: "45.2%", gap: "0.36", own: "0.20", uneven: "0.16", etaF: "0.89", part: "6.9%", guess: "0.025",
    real: "0.020", t0: "6.26 s", t1: "6.69 s", even: "0.21 m", backSmall: "66%", backFull: "24%", costSlow: "1.5%", costFast: "3.6%", eF: "0.85",
    b: "5.95", eR: "0.50", nMid: "1.34", hand: "+2.0", smallBy: "+1.8", aftHalf: "+1.5", fullSlow: "+1.2", fullMid: "+1.6", fullFast: "+6.9",
    choreSlow: "−2.9", choreMid: "−4.5", choreFast: "−2.9", airSlow: "+0.9", airMid: "+2.9", airFast: "+6.6", lump: "0.97", yaw: "2400 kg·m²",
    two: "2486 kg·m²", yawMore: "6%", carPart: "147", rMid: "3.4%", bSlow: "+12.7", bMid: "+6.5", bFast: "+2.8", ySlow: "+13.5", yMid: "+6.8",
    yFast: "+3.2", yExit: "−8.9", apart: "1.55 m", iSlow: "+0.8", split: "70%", foreIn: "+12.1%", aftIn: "+14.2%", foreMid: "+11.6%",
    aftMid: "+10.1%", foreInB: "+13.9%", aftInB: "+12.4%", inGapB: "1.5", one: "29 mm", midS: "14 cm", midW: "6 cm", shove: "1329 N",
    lim200: "1.323", lim0: "1.388", limBars: "1.413", b0: "+10.6%", b200: "+9.5%", bBars: "+7.6%", fastFore: "1.54", fastAft: "1.60", reach: "1.2 m",
  },
  given: [
    "100 kg", "200 kg", "50 kg", "10 kg", "1440 kg", "100 加到 200 km/h", "0.43 m", "0.1 m", "39 m", "2.4 m", "2.63 m", "GT7", "GT3", "0.94 到 1.24",
    "0 是左右一样，1", "0 是轴距的正中", "车停着是 0", "100 km/h", "第 257A 条", "2024 年版", "250 × 180 mm", "M12", "2026 年 10 月的 1.72 版",
  ],
  done: { ballast: { height: 0.21, position: -50, apart: 1.55 } },
});

const KGS = [50, 100, 150, 200], SPOTS = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50], RADII = CORNERS.map((c) => c.radius), H = REF.cgHeight;
const under = (height: number, kg = 100) => laden(REF, { kg, back: 0, height });
const rising = (xs: number[]) => xs.every((x, i) => !i || x > xs[i - 1]!);

describe("配重：四个数", () => {
  test("总重、前后分配和横摆惯量，和实验室装车时算的一样；重心越挪，前后两份加起来不变", () => {
    for (const kg of KGS) for (const p of SPOTS) {
      const { body } = labCar(kg, p), mine = put(p, kg, H), W = (f: number, m: number) => m * G * f;
      expect(mine.mass).toBe(body.mass); expect(mine.frontWeight).toBeCloseTo(body.frontWeight, 10); expect(mine.cgHeight).toBeCloseTo(H, 12); expect(yawOf(YAW, REF.mass, kg, backOf(p))).toBeCloseTo(body.yawInertia, 6);
      // [ballast/lever]
      expect(W(mine.frontWeight, mine.mass) - W(REF.frontWeight, REF.mass)).toBeCloseTo((kg * G * (ARM.r - backOf(p))) / WHEELBASE, 6);
    }
  });
  test("横摆惯量：两团质量加起来正好是 m·l_f·l_r；平行轴逐块加，和约化质量的写法一样", () => {
    const { mass } = REF, front = (mass * ARM.r) / WHEELBASE, rear = (mass * ARM.f) / WHEELBASE;
    expect(front * ARM.f ** 2 + rear * ARM.r ** 2).toBeCloseTo(mass * ARM.f * ARM.r, 6); expect(LUMP).toBeGreaterThan(0.94); expect(LUMP).toBeLessThan(1.24);
    for (const x of [-1.25, -0.4, 0, 1.1]) { const dx = (100 * x) / (mass + 100); expect(YAW + mass * dx ** 2 + 100 * (x - dx) ** 2).toBeCloseTo(yawOf(YAW, mass, 100, x), 8); }
  });
});

describe("配重：弯中", () => {
  test("扣掉的两份，加起来就是小模型的极限", () => {
    const a = REF.tyre.mu0 * (1 + REF.tyre.s);
    for (const p of SPOTS) for (const h of [0.1, 0.43]) { const car = put(p, 100, h), now = small(car); for (const x of ["f", "r"] as const) { const { own, uneven, moved } = loss(car, x, LAM, now[x]); expect(moved).toBeLessThan(1); expect(a - own - uneven).toBeCloseTo(now[x], 8); } }
  });
  test("只加重量：每个弯都更慢，弯越快亏得越多；直线的时间正比于质量", () => {
    for (const kg of KGS) { expect(rising(RADII.map((r) => 1 - full(put(0, kg, H), r).limit / full(REF, r).limit))).toBe(true); expect(pull(kg) / pull(0)).toBeCloseTo((REF.mass + kg) / REF.mass, 3); }
  });
  test("不管多重、放在哪里、多低，都比不加慢；一样重的时候，越低越快", () => {
    for (const kg of KGS) {
      for (const r of RADII) { for (const p of SPOTS) for (const h of [0, H]) expect(full(put(p, kg, h), r).limit).toBeLessThan(full(REF, r).limit); expect(rising([1, 0.7, 0.43, 0.2, 0].map((h) => full(under(h, kg), r).limit))).toBe(true); }
      expect(small(under(0, kg)).limit).toBeLessThan(small(REF).limit);
      for (const p of SPOTS) expect(effect(kg, p, 55).limit).toBeLessThan(0);
    }
  });
  test("分界高度：代进去两边相等；配重越轻，越接近重心高的一半", () => {
    const part = (h: number) => { const c = under(h); return c.mass * c.cgHeight ** 2; }; expect(part(HEIGHT)).toBeCloseTo(REF.mass * H ** 2, 8);
    expect(part(HEIGHT - 0.05)).toBeLessThan(REF.mass * H ** 2); expect(evenHeight(REF, 0.01)).toBeCloseTo(H / 2, 4);
  });
  test("一根轴压得更重，极限变低；内侧轮离地时为零", () => {
    const b = (REF.tyre.mu0 * REF.tyre.s) / REF.tyre.N0, limit = (W: number, D: number) => -0.5 * b * W - (2 * b * D ** 2) / W;
    for (const eta of [0, 0.5, 0.9, 1]) { const W = 6800, D = (eta * W) / 2; expect((limit(W + 1, D) - limit(W - 1, D)) / 2 / (-0.5 * b)).toBeCloseTo(1 - eta ** 2, 5); }
  });
  test("往前推，一路更推头：小模型、完整计算，三个弯、每种重量、两种高度都是；手算比小模型多不到两成", () => {
    for (const kg of KGS) { expect(rising([...SPOTS].reverse().map((p) => small(put(p, kg)).balance))).toBe(true); for (const h of [H, HEIGHT]) for (const r of RADII) expect(rising([...SPOTS].reverse().map((p) => full(put(p, kg, h), r).balance))).toBe(true); }
    expect(byHand().shift / smallSwing()).toBeGreaterThan(1); expect(byHand().shift / smallSwing()).toBeLessThan(1.2);
    // 100 kg 放在哪里，三个弯先滑的都还是前轴
    for (const p of SPOTS) for (const r of RADII) expect(full(put(p, 100, H), r).balance).toBeGreaterThan(0);
  });
  test("帮忙的让重的一头先滑，弯越快越大；活让轻的一头先滑，三个弯都是；中速弯里它把橡胶那份全抵掉还多", () => {
    const none = fullSwing(55, []); expect(none).toBeCloseTo(smallSwing(), 3);
    const air = RADII.map((r) => fullSwing(r, ["air"]) - none); expect(air[0]).toBeGreaterThan(0); expect(rising(air)).toBe(true);
    const first = GROUPS[0]!.on, both = [...first, ...GROUPS[1]!.on], chore = RADII.map((r) => fullSwing(r, both) - fullSwing(r, first)); expect(Math.max(...chore)).toBeLessThan(-0.02);
    // 这一组的根子是推车：拿掉它，差速器和斜着的车轮几乎不起作用
    for (const r of RADII) expect(Math.abs(fullSwing(r, [...first, "slant", "diff"]) - fullSwing(r, first))).toBeLessThan(0.005);
    expect(GROUPS.flatMap((g) => g.on)).toEqual(CAUSES);
    // 正文里的表：和图一样的次序，活都是负的，帮忙越来越大。慢弯抵掉大部分，中速弯抵过头
    const by = (i: number) => RADII.map((r) => { const { from, to } = steps(r).rows[i]!; return to - from; }); expect(Math.max(...by(1))).toBeLessThan(0); const [slow, middle] = [20, 55].map((r) => { const { rows } = steps(r); return (rows[1]!.from - rows[1]!.to) / rows[0]!.to; }); expect(slow).toBeGreaterThan(0.5); expect(slow).toBeLessThan(1); expect(middle).toBeGreaterThan(1); expect(middle).toBeLessThan(1.6); expect(steps(55).to).toBeGreaterThan(0); expect(rising(by(2))).toBe(true); expect(by(2)[0]).toBeGreaterThan(0);
  });
  test("小模型每个弯都一样，完整计算弯越快作用越大；慢弯和中速弯碰巧差不到一个点", () => {
    const by = RADII.map((r) => fullSwing(r)); expect(rising(by)).toBe(true);
    for (const x of by.slice(0, 2)) expect(Math.abs(x - smallSwing())).toBeLessThan(0.01); expect(by[2]! / smallSwing()).toBeGreaterThan(3);
  });
});

describe("配重：入弯和出弯", () => {
  const mid = labCar(100), fore = labCar(100, -50), aft = labCar(100, 50), t = [mid, fore, aft].map(table);
  test("横摆惯量只在入弯、出弯起作用，入弯推头、出弯甩尾；弯中不变", () => {
    const more = table(withYaw(mid, YAW * 1.1)); more.forEach((row, i) => { expect(row.mid).toBeCloseTo(t[0]![i]!.mid, 5); expect(row.entry).toBeGreaterThan(t[0]![i]!.entry); expect(row.exit).toBeLessThan(t[0]![i]!.exit); });
    const front = table(withYaw(mid, fore.body.yawInertia)).map((row, i) => row.entry - t[0]![i]!.entry); expect(Math.max(...front)).toBe(front[0]!);
  });
  test("推到后面，慢弯和中速弯入弯更推头；快弯不反，拿掉下压力就也反；刹车跟着重量挪，三个弯都不反了", () => {
    for (const kg of KGS) { const [f, a] = [-50, 50].map((p) => table(labCar(kg, p))); for (const i of [0, 1]) expect(a![i]!.entry).toBeGreaterThan(f![i]!.entry); expect(a![2]!.entry).toBeLessThan(f![2]!.entry); }
    const calm = (c: typeof mid) => ({ ...c, aero: { ...c.aero, areas: (f: number, r: number) => ({ ...c.aero.areas(f, r), f: 0, r: 0 }) } }), [f0, a0] = [fore, aft].map((c) => table(calm(c))); for (const i of [0, 1, 2]) expect(a0![i]!.entry).toBeGreaterThan(f0![i]!.entry);
    const [f, a] = [fore, aft].map((c) => table(brakeFollows(c))); for (const i of [0, 1, 2]) expect(f![i]!.entry).toBeGreaterThan(a![i]!.entry);
  });
  test("前轴多出的力，沿入弯一小段一小段平均，就是 κ·l_f/s_t", () => {
    for (const c of CORNERS) {
      const path = buildPath(c), v2 = 1.4 * G * c.radius, rate = path.curvatureRate.filter((_, i) => i * path.step >= path.marks.turnIn && i * path.step < path.marks.mid), mean = (rate.reduce((a, x) => a + x, 0) / rate.length) * v2;
      expect(turnForce(YAW, mean) / (1.4 * G * REF.mass * REF.frontWeight) / ((LUMP * ARM.f) / c.ease)).toBeCloseTo(1, 1);
    }
  });
  test("要多一成横摆惯量，得挂到前轮的前面去", () => { const need = Math.sqrt((0.1 * YAW) / 100); expect(need).toBeGreaterThan(ARM.f); expect(split(need)).toBeCloseTo(YAW * 1.1, 6); expect(Math.abs(split(1.55) / YAW - 1.1)).toBeLessThan(0.001); });
});

describe("配重：用法和画面", () => {
  test("为了减轻推头加 200 kg 推到最后：平衡只动一点，极限掉一大截；只动防倾杆，平衡动得更多，极限还涨", () => {
    const was = full(REF), heavy = full(put(50, 200, H)), { b, ...now } = bars(); expect(was.balance).toBeGreaterThan(0.05); expect(was.balance - heavy.balance).toBeGreaterThan(0); expect(was.balance - heavy.balance).toBeLessThan(0.02); expect(heavy.limit).toBeLessThan(was.limit - 0.05);
    expect(b).toEqual({ f: 1, r: 7 }); expect(was.balance - now.balance).toBeGreaterThan(2 * (was.balance - heavy.balance)); expect(now.limit).toBeGreaterThan(was.limit + 0.02);
  });
  test("必须加的话，放在后面亏得少：快弯差得多，慢弯和中速弯几乎一样", () => {
    for (const kg of KGS) RADII.forEach((r, i) => { const by = full(put(50, kg, H), r).limit - full(put(-50, kg, H), r).limit; expect(by).toBeGreaterThan(0); if (i === 2) expect(by).toBeGreaterThan(0.02); else expect(by).toBeLessThan(0.02); });
  });
  test("照正文给的数代进式子，得到正文写的那几点", () => {
    const rear = ((5.95e-5 * ((100 * 9.81 * 2.4) / 2.63)) / (2 * 1.34)) * (1 - 0.5 ** 2) * 100, front = ((5.95e-5 * ((100 * 9.81 * 2.4) / 2.63)) / (2 * 1.34)) * (1 - 0.85 ** 2) * 100;
    expect(Math.abs(front + rear - byHand().shift * 100)).toBeLessThan(0.05); expect(Math.abs(rear - byHand().rearOnly * 100)).toBeLessThan(0.05);
  });
  test("前轴占几成，和实验室的试验台一样", () => { for (const p of SPOTS) expect(benchOf("ballast", { ...DEFAULT_SETUP, "ballast.mass": 100, "ballast.position": p }, "f").curves[0]!.law(100)).toBeCloseTo(put(p).frontWeight, 10); });
  test("直道亏的比哪个弯都多；钢的那一摞重心落在分界附近，钨的低得多", () => {
    const by = COSTS().map((c) => c.by); expect(rising(by)).toBe(true); expect(by[3]).toBeCloseTo(100 / REF.mass, 3);
    const floor = (DEFAULT_SETUP["ride.f"] + DEFAULT_SETUP["ride.r"]) / 2000; expect(floor).toBe(0.075); expect(Math.abs(floor + thick(100, STEEL) / 2 - HEIGHT)).toBeLessThan(0.01); expect(floor + thick(100, TUNGSTEN) / 2).toBeLessThan(HEIGHT - 0.07); expect(thick(100, TUNGSTEN)).toBeLessThan(thick(100, STEEL) / 2);
  });
});

/** 滑块能到的每一格，那句话说了什么，就拿模型核对什么 */
describe("配重：跟着滑块走的那句话", () => {
  const once = (s: string) => { expect(s.split("。").length).toBeLessThanOrEqual(3); return s; };
  test("low：多扣、少扣、和不加时一样，每个高度都对；从来赚不回来", () => {
    let level = 0; const at = extra(start.height);
    for (let i = 5; i <= 120; i++) {
      const height = i / 100, now = extra(height), s = once(trials.low.tell({ ...start, height }));
      expect(now.own).toBeCloseTo(at.own, 9); expect(now.own).toBeGreaterThan(0); expect(now.all).toBeGreaterThan(0); expect(now.n).toBeLessThan(small(REF).f);
      if (height === start.height) { expect(s).toContain("两份都多扣"); expect(now.uneven).toBeGreaterThan(0); continue; }
      expect([height, s.includes("放得更高")]).toEqual([height, now.n < at.n]); expect(s.includes("赚回来一点")).toBe(now.uneven < -LEVEL); expect(s.includes("正好和不加时一样")).toBe(Math.abs(now.uneven) < LEVEL); expect(s.includes("多扣得少了")).toBe(height < start.height && now.uneven >= LEVEL);
      if (s.includes("赚回来一点")) expect(now.own).toBeGreaterThan(-now.uneven); if (s.includes("正好")) level++;
    }
    expect(extra(HEIGHT).uneven).toBeCloseTo(0, 9); expect(extra(start.height).all).toBeCloseTo((100 / REF.mass) * (REF.tyre.mu0 * (1 + REF.tyre.s) - small(REF).f), 9);
    expect(level).toBeGreaterThan(0); expect(level).toBeLessThan(4); expect(trials.low.tell({ ...start, height: EVEN })).toContain("正好");
  });
  test("move：多压几公斤、谁更早用满、平衡往哪边走；三个弯的完整计算方向也一样", () => {
    const mids = RADII.map((r) => full(put(0), r).balance);
    for (let position = -50; position <= 50; position += 5) {
      const s = once(trials.move.tell({ ...start, position })), now = moved(position), front = position < 0;
      if (!position) { expect(Math.abs(small(put(0)).balance - small(REF).balance)).toBeLessThan(0.0015); expect(Math.abs(put(0).frontWeight - REF.frontWeight)).toBeLessThan(0.002); continue; }
      expect(s).toContain(`${front ? "前" : "后"}轴${s.includes("只多压") ? "只" : ""}多压 ${Math.round(Math.abs(now.kg))} kg`); expect(Math.sign(now.kg)).toBe(front ? 1 : -1); expect(Math.sign(now.f)).toBe(front ? -1 : 1); expect(Math.sign(now.r)).toBe(front ? 1 : -1);
      expect(s.includes("几乎没变")).toBe(Math.abs(now.balance) < STILL); expect(now.balance > 0).toBe(front);
      if (!s.includes("几乎没变")) { expect(s.includes("往转向不足挪")).toBe(front); RADII.forEach((r, i) => expect(full(put(position), r).balance > mids[i]!).toBe(front)); }
      // GT7 的负数在前面，和图里 x_b 的正负同向
      expect(backOf(position) < backOf(0)).toBe(front);
    }
  });
  test("turn 的图：每块钢板画在它真的位置上；离开重心 0 米时两块叠在重心上；1.35 m 的设定离两根轴都不到 10 cm", async () => {
    const mid = async (apart: number) => { const page = await render("ballast", reader({ ballast: { apart } })), fig = page.slice(page.indexOf("从上往下看，两块 50 公斤的钢板各离重心")); return [...fig.slice(0, fig.indexOf("</svg>")).matchAll(/<rect class="more" x="([\d.-]+)"[^>]*width="18"/g)].map((m) => (+m[1]! + 9 - 360) / 130); };
    for (const apart of [0, 0.1, 0.35, 0.7, 1.35, 1.55]) { const at = await mid(apart); expect(at).toHaveLength(2); expect(at[0]).toBeCloseTo(-apart, 6); expect(at[1]).toBeCloseTo(apart, 6); }
    const { name, set } = trials.turn.presets[2]!; expect(name).toContain("靠近"); for (const a of ["f", "r"] as const) { const off = Math.abs(ARM[a] - set.apart!); expect(off).toBeGreaterThan(0.005); expect(off).toBeLessThan(0.1); }
  });
  test("turn：入弯多推头、出弯多甩尾、弯中不变；到了前轴前面时会说；惯量跟着平方走", () => {
    const mid = labCar(100), base = table(withYaw(mid, YAW)); expect(split(1.4) - YAW).toBeCloseTo(4 * (split(0.7) - YAW), 9);
    for (let i = 0; i <= 36; i++) {
      const apart = i / 20, s = once(trials.turn.tell({ ...start, apart })), more = split(apart) / YAW - 1, now = table(withYaw(mid, split(apart)));
      expect(s.includes("前轴前面")).toBe(apart > ARM.f); expect(s.includes("一样难")).toBe(!apart); expect(s.includes("几乎感觉不到")).toBe(apart > 0 && more < FAINT); if (!apart) continue;
      now.forEach((row, k) => { expect(row.mid).toBeCloseTo(base[k]!.mid, 4); if (more < FAINT) { expect(Math.abs(row.entry - base[k]!.entry)).toBeLessThan(0.0015); } else { expect(row.entry).toBeGreaterThan(base[k]!.entry); expect(row.exit).toBeLessThan(base[k]!.exit); } });
      // 两块一前一后，重心不动，直接加平方
      expect(50 * apart ** 2 + 50 * apart ** 2 + YAW).toBeCloseTo(split(apart), 9);
    }
  });
});

describe("配重：定义图", () => {
  const ALL = { FourNumbers: [<FourNumbers />, 3], Loss: [<Loss />, 2], Cost: [<Cost />, 1], Even: [<Even />, 1], Back: [<Back />, 1], Slope: [<Slope />, 2], Rest: [<Rest />, 2], Forces: [<Forces />, 2], Bends: [<Bends />, 1], Lumps: [<Lumps />, 2], Spin: [<Spin />, 1], Ease: [<Ease />, 2], Entry: [<Entry />, 2], Plates: [<Plates />, 2], Use: [<Use />, 2] } as const;
  test("滚到哪里都画得出来；换屏时两屏的字不会同时出现", () => {
    for (const [name, [el, n]] of Object.entries(ALL)) { for (let t = -1; t <= n - 1; t += 0.25) expect([name, t, /NaN|undefined|Infinity/.test(drawAt(el, t))]).toEqual([name, t, false]); expect([name, mixed(el, n)]).toEqual([name, []]); }
  });
  test("每一屏看得见的量，正是那一屏在讲的", () => {
    const seen = (el: React.ReactNode, t: number) => new Set([...drawAt(el, t).matchAll(/<g opacity="([\d.]+)" visibility="visible"><g class="def" data-s="ballast\/(\w+)"/g)].filter((x) => +x[1]! > 0.9).map((x) => x[2]!));
    const has = (el: React.ReactNode, t: number, yes: string[], no: string[]) => { const s = seen(el, t); expect(yes.filter((x) => !s.has(x))).toEqual([]); expect(no.filter((x) => s.has(x))).toEqual([]); };
    has(<FourNumbers />, 0, ["mb", "xb", "hb"], ["dx", "hn", "dWf"]); has(<FourNumbers />, 1, ["dx", "xb", "h", "hn"], ["hb", "dWf"]); has(<FourNumbers />, 2, ["mb", "dWf", "dWr", "lf", "lr"], ["dx", "hn"]);
    has(<Loss />, 0, ["mo", "D", "W", "nl", "a", "b"], []); has(<Slope />, 1, ["dW", "mof", "mor", "dB"], ["W", "nl"]); has(<Forces />, 0, ["Da", "W"], ["X"]); has(<Forces />, 1, ["X", "mu"], ["Da"]);
    has(<Lumps />, 0, ["Iz", "lf", "lr", "kap"], ["Izn", "dx"]); has(<Lumps />, 1, ["Izn", "dx", "xb", "mb"], ["Iz", "lf"]); has(<Ease />, 0, ["st", "lf", "Ff"], []);
  });
  test("画的打方向那一段，走的路和转过的角度跟实验室的路一样", () => {
    const path = buildPath(CORNERS[1]!), { turnIn, mid } = path.marks; expect(mid - turnIn).toBeCloseTo(CORNERS[1]!.ease, 6); expect(path.heading[Math.round(mid / path.step)]!).toBeCloseTo(CORNERS[1]!.ease / 2 / 55, 1);
    // 左转为正：入弯前轴朝弯心多出，出弯反过来，弯中是零
    for (const [s, sign] of [[(turnIn + mid) / 2, 1], [(mid + path.marks.exit) / 2, 0], [(path.marks.exit + path.marks.end) / 2, -1]] as const) expect(Math.sign(Math.round(turnForce(YAW, spinAt(s))))).toBe(sign);
  });
  test("最前和最后：弯中、入弯正好反过来；刹车跟着挪，入弯又和弯中一样", () => { const { mid, entry, follow } = flips(); expect(mid[0]).toBeGreaterThan(mid[1]!); expect(entry[0]).toBeLessThan(entry[1]!); expect(follow[0]).toBeGreaterThan(follow[1]!); });
});
