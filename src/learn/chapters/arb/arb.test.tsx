import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GT3 } from "../../../library/index.ts";
import { arbRate } from "../../../parts/index.ts";
import { balance, limits, plain, used } from "../../model/car.ts";
import { engine } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF } from "../../model/reference.ts";
import { checkChapter, integral, mixed, reader, render } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { armAt, benchStrokes, BENCH_VIEW, bent, give, PUSH, RULER } from "./bench.ts";
import { At } from "../../kit/Beside.tsx";
import { makeScrub } from "../../kit/scrub.ts";
import { Arm, Balance, Ends, Lever, Roll, Sizes, Springs, Tube } from "./figures.tsx";
import { ACTS, GOAL, motionAt, pose, strokes, viewAt, viewOf } from "./mechanism.ts";
import { barK, barRate, drift, even, EVERY, lean, shareOf, simple, springK, STEPS, STOCK, SWING, term, withBars } from "./model.ts";
import { thick } from "./numbers.ts";
import { start } from "./start.ts";
import { trials } from "./trials.ts";

checkChapter("arb", {
  said: {
    kwF: "164 N/mm", kwR: "90 N/mm", KsF: "237", KsR: "130", springOnly: "0.646", fourth: "46%", sameWall: "37%", upright: "11.3", tubeOnly: "263 N/mm", bladeFlat: "152 N/mm",
    soft: "96 N/mm", hard: "228 N/mm", times: "2.37", solid: "30.7 mm", heavier: "2.1", shear: "37 MPa", e: "0.62 m", half: "0.85 m", endF: "120 N/mm", squared: "0.53",
    atWheel: "64 N/mm", KbF: "93", KbR: "67", lam: "0.626", lamMin: "0.576", lamMax: "0.696", barPart: "30%", B: "+6.2%", lab20: "+14.5%", lab55: "+10.6%", lab130: "+4.0%", lamSoft: "0.63", lamHard: "0.64", stiffer: "31%",
  },
  given: ["GT7", "从 0 到 1", "是 0", "90°", "0°", "D1", "D3", "D4", "D6", "1 弧度"],
  done: { whole: { lam: 0.51 }, arb: { step: 6, bars: SWING } },
});

describe("防倾杆：说法", () => {
  const E = 205e9, S = 79.3e9;
  test("从剪应变和弯曲一层层加起来，得到实验室的杆端刚度", () => {
    for (const axle of ["f", "r"] as const) {
      const s = GT3.arb[axle].value, J = integral((r) => 2 * Math.PI * r ** 3, s.od / 2 - s.wall, s.od / 2);
      const bend = (I: number) => integral((x) => (s.arm - x) ** 2 / (E * I), 0, s.arm), flat = integral((y) => s.width * y ** 2, -s.thick / 2, s.thick / 2), upright = integral((y) => s.thick * y ** 2, -s.width / 2, s.width / 2);
      for (let step = 1; step <= s.steps; step++) {
        const q = ((step - 1) / (s.steps - 1)) * (Math.PI / 2), soft = (s.arm ** 2 * s.length) / (2 * S * J) + Math.cos(q) ** 2 * bend(flat) + Math.sin(q) ** 2 * bend(upright);
        expect(barRate(axle, step) * soft).toBeCloseTo(1, 5); expect(barRate(axle, step)).toBe(arbRate(s, step));
      }
    }
  });
  test("硬 46% 要两个直径一起加一成；壁厚不变只有 37%", () => {
    const s = GT3.arb.f.value, J = (od: number, id: number) => integral((r) => 2 * Math.PI * r ** 3, id / 2, od / 2), id = s.od - 2 * s.wall, more = (od: number, by: number) => J(od, by) / J(s.od, id) - 1;
    expect(more(1.1 * s.od, 1.1 * id)).toBeCloseTo(1.1 ** 4 - 1, 6); expect(thick(1.1 * s.od, 1.1 * id)).toBeCloseTo(1.1 ** 4 - 1, 9);
    expect(more(1.1 * s.od, 1.1 * s.od - 2 * s.wall)).toBeCloseTo(0.369, 3); expect(thick(1.1 * s.od, 1.1 * s.od - 2 * s.wall)).toBeCloseTo(more(1.1 * s.od, 1.1 * s.od - 2 * s.wall), 6);
  });
  test("离轴线远一倍：应力两倍，一圈的力四倍，一圈的扭矩八倍；正文三个次数都写对", async () => {
    const G = 79.3e9, twist = 0.05, stress = (r: number) => (G * r * twist) / 0.9, force = (r: number) => stress(r) * 2 * Math.PI * r, torque = (r: number) => force(r) * r;
    expect([stress, force, torque].map((f) => f(0.016) / f(0.008))).toEqual([2, 4, 8].map((x) => expect.closeTo(x, 9)));
    const page = await render("arb"); expect(page).toContain("所以这一圈出的力跟着"); expect(page).not.toContain("钢出的力越多，跟着"); expect(page).toContain("两个直径都加一成");
  });
  test("算出来的 λ，就是引擎里只有弹簧和防倾杆时载荷真正的分法", () => {
    for (const bars of [STOCK, SWING, { f: STEPS.f, r: 1 }, { f: 1, r: 1 }, STEPS]) expect(engine(withBars(bars), []).share).toBeCloseTo(shareOf(bars), 3);
  });
  test("搬的载荷总数不变，亏的抓地却不是：换一种分法，两头加起来亏的也变，越均匀亏得越少", () => {
    const lost = (b: typeof STOCK) => { const l = shareOf(b); return l ** 2 + (1 - l) ** 2; }, all = EVERY.map(lost); expect(Math.max(...all) / Math.min(...all)).toBeGreaterThan(1.1); expect(lost(SWING)).toBeLessThan(lost(STOCK));
  });
  test("两头一起硬一倍，λ 不变；只靠两根杆，到不了两头同时用满的地方", () => {
    const f = springK("f") + barK("f", STOCK.f), r = springK("r") + barK("r", STOCK.r); expect((2 * f) / (2 * f + 2 * r)).toBeCloseTo(shareOf(STOCK), 12);
    for (const s of EVERY) { expect(shareOf(s)).toBeGreaterThanOrEqual(shareOf(SWING)); expect(simple(s).balance).toBeGreaterThan(0); }
  });
  test("内侧轮都踩着地时，哪头调硬，哪头就用掉得更多，另一头更少；离了地就没有用；分得多的那头不一定先滑", () => {
    const at = (b: typeof STOCK, n: number) => used(grow([term], withBars(b)), n);
    for (const b of EVERY) for (const a of ["f", "r"] as const) if (b[a] < STEPS[a]) { const o = a === "f" ? "r" : "f", up = { ...b, [a]: b[a] + 1 }, was = at(b, 1.2), now = at(up, 1.2); expect(now[a]).toBeGreaterThan(was[a]); expect(now[o]).toBeLessThan(was[o]); }
    expect(at({ f: 6, r: 1 }, 1.44)).toEqual(at({ f: 5, r: 1 }, 1.44));
    // 前轴分得多，也要后轴不够轻才轮得到它先滑：换一辆车头轻的车，前轴照样分六成，先滑的是后轴
    expect(shareOf(STOCK)).toBeGreaterThan(0.6); expect(simple(STOCK, { ...REF, frontWeight: 0.3 }).balance).toBeLessThan(0);
  });
  test("画的是平衡点，不是读者在前面留下的 λ：那个滑块过了检查还能再拖走", async () => {
    const page = await render("arb", reader({ whole: { lam: 0.7 } })); expect(page).toContain("平衡点 0.51"); expect(page).not.toContain("0.70");
    // 平衡点上两根轴同时用满；往两边走，先滑的那一头正好相反
    const B = (lam: number) => balance(limits(plain(REF, lam))); expect(B(even())).toBeCloseTo(0, 6); expect(B(even() + 0.02)).toBeGreaterThan(0); expect(B(even() - 0.02)).toBeLessThan(0);
  });
});

/** 滑块能到的每一档，那句话说了什么，就拿模型核对什么 */
describe("防倾杆：跟着滑块走的那句话", () => {
  const steps = Array.from({ length: STEPS.f }, (_, i) => i + 1), was = give(STOCK.f), says = (step: number) => trials.bench.tell({ ...start, step }), tells = (bars: typeof STOCK) => trials.share.tell({ ...start, bars });
  test("bench：力一样大时，管子在每一档都拧得一样多；变软变硬都来自胳膊", () => {
    for (const step of steps) {
      // “拧得一样多”只在力一样大时成立：端头走得一样远，杆越硬，管子拧得越多
      const turned = (n: number) => { const x = give(n); return x.tube / (x.tube + x.blade); }; if (step !== STOCK.f) { expect(says(step)).toContain("同样推 1 kN"); expect(turned(step) > turned(STOCK.f)).toBe(step > STOCK.f); }
      const { tube, blade } = give(step), s = says(step), harder = barRate("f", step) - barRate("f", STOCK.f);
      expect(tube).toBeCloseTo(was.tube, 9); expect(bent(step).root).toBeCloseTo(bent(STOCK.f).root, 9); expect(1e6 / (tube + blade)).toBeCloseTo(barRate("f", step), 3);
      expect([s.includes("弯得更多"), s.includes("变软")]).toEqual([blade > was.blade, harder < 0]); expect(/弯得少了|几乎不弯/.test(s)).toBe(blade < was.blade);
      // “硬不过它”：离只剩管子已经不远
      const cap = 1e6 / tube; expect(barRate("f", step)).toBeLessThan(cap); expect(s.includes("硬不过它")).toBe(barRate("f", step) > 0.85 * cap);
    }
    expect(steps.filter((x) => says(x).includes("几乎不弯"))).toEqual([STEPS.f]); expect(give(STEPS.f).blade).toBeLessThan(0.15 * was.blade);
    expect(says(STOCK.f)).toContain("差不多大"); expect(was.blade / was.tube).toBeGreaterThan(0.8); expect(was.blade / was.tube).toBeLessThan(1.25);
  });
  test("share：哪根杆动了、往哪边动、哪根轴多搬、搬了多少，四十二种档位都对", () => {
    const K = (a: "f" | "r", b: typeof STOCK) => springK(a) + barK(a, b[a]);
    for (const b of EVERY) {
      const s = tells(b), by = shareOf(b) - shareOf(STOCK), f = b.f - STOCK.f, r = b.r - STOCK.r, springs = (springK("f") + springK("r")) / (K("f", b) + K("r", b));
      // “大头是弹簧”
      expect(springs).toBeGreaterThan(0.55);
      // 哪一头先滑：每一档都在平衡点右边，都是车头；和原始比，早了还是晚了、转向不足重了还是轻了
      const now = simple(b), was = simple(STOCK), turn = now.balance - was.balance; expect(shareOf(b)).toBeGreaterThan(even()); expect(now.f).toBeLessThan(now.r);
      expect(drift(b)).toBe(!f && !r ? "same" : f * r > 0 && Math.abs(by) < 0.02 ? "still" : turn > 0 ? "more" : "less");
      expect([s.endsWith("车头先滑。"), s.includes("平衡几乎不动"), s.endsWith("车头更早滑，转向不足更重。"), s.endsWith("车头晚一点滑，但还是它先滑。")]).toEqual([["same", "still"].includes(drift(b)), drift(b) === "still", drift(b) === "more", drift(b) === "less"]);
      if (drift(b) === "still") expect(Math.abs(turn)).toBeLessThan(0.01); if (drift(b) === "more") { expect(now.f).toBeLessThan(was.f); expect(turn).toBeGreaterThan(0.005); } if (drift(b) === "less") { expect(now.f).toBeGreaterThan(was.f); expect(turn).toBeLessThan(-0.005); }
      expect(s.split("。").length).toBe(3);
      if (!f && !r) { expect(s).toContain("63%"); expect(K("f", b)).toBeGreaterThan(K("r", b)); expect(springK("f")).toBeGreaterThan(barK("f", b.f) * 2); expect(s).toContain("超过了平衡点"); continue; }
      if (f * r > 0) {
        expect(s).toContain(f > 0 ? "一起变硬" : "一起变软"); expect(s).toContain(`${f > 0 ? "少" : "多"}歪 ${Math.round(Math.abs(lean(b) - 1) * 100)}%`); expect(lean(b) < 1).toBe(f > 0); expect(s.includes("几乎没变")).toBe(Math.abs(by) < 0.02);
        if (Math.abs(by) < 0.02) continue;
        expect(K("f", b) / K("f", STOCK) > K("r", b) / K("r", STOCK)).toBe(by > 0); expect(s).toContain(`${by > 0 ? "前" : "后"}轴${f > 0 ? "硬得更多" : ""}`);
      } else {
        expect([s.includes("前杆调硬"), s.includes("前杆调软"), s.includes("后杆调硬"), s.includes("后杆调软")]).toEqual([f > 0, f < 0, r > 0, r < 0]);
        expect(by > 0).toBe(f > 0 || r < 0);
      }
      expect(s).toMatch(by > 0 ? /前轴(就|硬得更多，)多搬/ : /后轴(就|硬得更多，)多搬/); expect(s).toContain(`多搬 ${Math.abs(by * 100).toFixed(1)} 个百分点`); expect(Math.abs(by)).toBeGreaterThan(0.005); expect(Math.abs(by)).toBeLessThan(0.08);
    }
  });
  test("车身少歪多少：同样的力矩除以两根轴加起来的硬度", () => { expect(lean(STOCK)).toBe(1); for (const b of EVERY) expect(lean(b) * (springK("f") + springK("r") + barK("f", b.f) + barK("r", b.r))).toBeCloseTo(springK("f") + springK("r") + barK("f", STOCK.f) + barK("r", STOCK.r), 3); });
  test("设定的名字和它放的档位一致", () => {
    expect(trials.bench.presets.map((p) => p.set.step)).toEqual([STOCK.f, 1, STEPS.f]);
    expect(trials.share.presets.map((p) => [p.name, p.set.bars])).toEqual([["原始", STOCK], ["前杆最硬", { f: STEPS.f, r: STOCK.r }], ["后杆最硬", { f: STOCK.f, r: STEPS.r }], ["都最软", { f: 1, r: 1 }], ["都最硬", STEPS]]);
  });
});

describe("防倾杆：定义图", () => {
  const ALL = { Roll: [<Roll />, 3], Springs: [<Springs />, 3], Tube: [<Tube />, 3], Arm: [<Arm />, 3], Ends: [<Ends />, 3], Sizes: [<Sizes solid="30.7 mm" times="2.1" shear="37 MPa" />, 3], Lever: [<Lever />, 4], Balance: [<Balance />, 1] } as const;
  const draw = (el: React.ReactNode, t: number) => renderToStaticMarkup(<At value={makeScrub(t)}>{el}</At>);
  test("滚到哪里都画得出来；停下来的时候，看得见的字都在画布以内", () => {
    for (const [name, [el, n]] of Object.entries(ALL)) for (let t = -1; t <= n - 1; t += 0.25) {
      const html = draw(el, t); expect([name, t, /NaN|undefined|Infinity/.test(html)]).toEqual([name, t, false]);
      if (t < 0 || t % 1) continue;
      const shown = html.split('<g opacity="').filter((x) => !x.startsWith("0.0")).join("");
      for (const [, x, y] of shown.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"/g)) { expect([name, t, +x! > 8 && +x! < 712]).toEqual([name, t, true]); expect([name, t, +y! > 10 && +y! < 600]).toEqual([name, t, true]); }
    }
  });
  test("换段的时候，两段的字不会同时出现", () => { for (const [name, [el, n]] of Object.entries(ALL)) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("每一段看得见的量，正是那一段在讲的", () => {
    const seen = (el: React.ReactNode, t: number) => new Set([...draw(el, t).matchAll(/<g opacity="([\d.]+)" visibility="visible"><g class="def" data-s="arb\/(\w+)"/g)].filter((x) => +x[1]! > 0.9).map((x) => x[2]!));
    const has = (el: React.ReactNode, t: number, yes: string[], no: string[]) => { const s = seen(el, t); expect(yes.filter((x) => !s.has(x))).toEqual([]); expect(no.filter((x) => s.has(x))).toEqual([]); };
    has(<Roll />, 0, ["ph"], ["K", "D", "lam"]); has(<Roll />, 1, ["K", "D", "T"], ["lam", "Kf"]); has(<Roll />, 2, ["Kf", "Kr", "Df", "Dr", "lam"], ["K", "T"]);
    has(<Tube />, 0, ["psi", "gam", "rho", "Lt"], ["tau", "Gs", "J"]); has(<Tube />, 1, ["tau", "gam", "Gs"], ["psi", "J"]); has(<Tube />, 2, ["M", "J", "rho", "tau", "Dout", "Din"], ["Lt", "Gs"]);
    has(<Arm />, 0, ["E", "I", "wb", "tb"], ["th", "del"]); has(<Arm />, 1, ["del", "c", "Fb"], ["I", "th"]); has(<Arm />, 2, ["th", "Ia", "Ib", "Fb"], ["del", "c"]);
    has(<Ends />, 0, ["M", "psi", "c"], ["del", "kb"]); has(<Ends />, 1, ["psi", "del"], ["kb", "M"]); has(<Ends />, 2, ["kb"], ["del"]);
    has(<Lever />, 0, ["e", "T"], ["kb", "Kb", "Kbf"]); has(<Lever />, 1, ["kb", "Kb", "e"], ["Kbf"]); has(<Lever />, 3, ["Ksf", "Kbf", "Ksr", "Kbr", "lam"], ["kb", "e"]);
  });
  test("三维画面停下来的那一刻，就是那一段说的动作；中间是过渡，往回滚还是同样的样子", () => {
    ACTS.forEach(({ id }, i) => { expect(motionAt(i)).toEqual(GOAL[id]); expect(viewAt(i)).toEqual(viewOf(id)); });
    expect(motionAt(-1)).toEqual(GOAL.rest); expect(motionAt(0.5).heave).toBeCloseTo(0.5, 9); expect(motionAt(9)).toEqual(GOAL.blade);
  });
  test("实验室同意先滑的是车头：两根杆的四十二种搭配，三种弯；推多少却跟着弯变，弯越快推得越轻，小模型夹在中间", async () => {
    const page = await render("arb"); expect(page).toContain("实验室的完整计算同意，弯中也是车头先滑"); expect(page).toContain("不管哪种弯，弯中都是车头先滑");
    const B = [20, 55, 130].map((radius) => EVERY.map((b) => engine({ ...withBars(b), radius }).balance)); for (const row of B) expect(Math.min(...row)).toBeGreaterThan(0.01);
    const [slow, mid, fast] = [20, 55, 130].map((radius) => engine({ ...withBars(STOCK), radius }).balance); expect(slow! - mid!).toBeGreaterThan(0.03); expect(mid! - fast!).toBeGreaterThan(0.05);
    expect(simple(STOCK).balance).toBeLessThan(mid!); expect(simple(STOCK).balance).toBeGreaterThan(fast!);
  });
});

describe("防倾杆：画面", () => {
  test("条上面写的结论，和那句话是同一个意思", async () => {
    const all = ["转向不足更重 →", "← 转向不足变轻", "平衡几乎不动</text>"], shown = async (bars: typeof STOCK) => { const page = await render("arb", reader({ arb: { bars } })); return all.map((x) => page.includes(x)); };
    expect(await shown(STOCK)).toEqual([false, false, false]); expect(await shown({ ...STOCK, f: STEPS.f })).toEqual([true, false, false]); expect(await shown({ ...STOCK, r: STEPS.r })).toEqual([false, true, false]);
    for (const bars of [{ f: 1, r: 1 }, STEPS]) expect(await shown(bars)).toEqual([false, false, true]);
  });
  test("两轮一起抬，杆只跟着转；一高一低，抬起的一边往下压，落下的一边往上拉", () => {
    const up = pose(GOAL.heave), roll = pose(GOAL.roll); expect(up.bend).toEqual([0, 0]); expect(up.root[0]).toBe(up.root[1]!); for (const x of up.push) expect(x).toBeCloseTo(0, 12);
    expect(Math.abs(roll.bend[1])).toBeGreaterThan(0.05); roll.go.forEach((z, i) => expect(Math.sign(roll.push[i]!)).toBe(-Math.sign(z)));
  });
  test("线条图里，零件和力的箭头都在画面以内", () => {
    const inside = (view: typeof BENCH_VIEW, all: ReturnType<typeof strokes>) => { const see = project(view), wide = view.half[0] / view.half[1]; for (const { at } of all) for (const p of at) { const [x, y] = see(p); expect(Math.abs(y)).toBeLessThan(0.95); expect(Math.abs(x)).toBeLessThan(0.98 * wide); } };
    // 转胳膊那一步只看一头，箭头要完整
    for (const { id } of ACTS) inside(viewOf(id), strokes(id).filter((s) => (id === "blade" ? s.as === "force" && s.at[0]![0] > 0 : s.as)));
    for (let step = 1; step <= STEPS.f; step++) {
      inside(BENCH_VIEW, benchStrokes(step).filter((s) => s.as));
      // 三维画面里箭头还要长一点，尺子在尖端外面
      const { root, bend } = bent(step), [x, y, z] = armAt(1, root, bend).at(-1)!; inside(BENCH_VIEW, [{ at: [[x, y - PUSH - 0.063, z], [x, y, RULER - 0.02]] }]);
    }
  });
});
