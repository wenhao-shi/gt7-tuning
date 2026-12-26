import { describe, expect, test } from "bun:test";
import { buildCar } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { pct, radian } from "../../kit/format.ts";
import { balance, limits, loads, plain, used } from "../../model/car.ts";
import { at, engine } from "../../model/gap.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { axleGrip, grip, slipUse } from "../../model/tyre.ts";
import { checkChapter, drawAt, integral, mixed, reader, render } from "../../testing.tsx";
import { need } from "./bend.ts";
import { Bodies, Circle, Limits, Missing, Question, Rubber, Shift, Tread } from "./figures.tsx";
import { full, SHOWN } from "./scenes.tsx";
import { byTan, slipGap } from "./numbers.ts";
import { neutralShare, shareNow, start, target } from "./start.ts";
import { best, first, lost, trials } from "./trials.ts";

checkChapter("whole", {
  said: {
    n100: "1.43", v100: "100 km/h", radius: "55 m", ninety: "4.3°", trackOverR: "3%", slipGap: "0.12°", byAngle: "1735 N", byTan: "1725 N", tanGap: "0.3%", muDrop: "18%", mu0: "1.5", s: "0.14", a: "1.71", bk: "0.059",
    peak: "14379 N", heavy: "6671 N", muLight: "1.65", muHeavy: "1.35", Wf: "6781 N", evenF: "10228 N", delta5: "2074 N", sum1: "3573 N",
    sum1kg: "364 kg", star: "0.51", starLimit: "1.40", flat: "−1.1%",
  },
  given: ["从前端的 0 到后端的 1", "0 是全粘住，1", "1/N", "压着 0 时是 0", "压着 0。", "0 是一起用满", "1.4 个 g", "1000 N", "6000 N", "从 0 到 1", "0 是全归后轴，1 是全归前轴", "直走时是 0", "停着是 0", "一样时是 0", "8°", "4°", "停在 1", "1°", "10°", "3500 N", "90%", "5%", "1 g"],
  done: { whole: { alpha: 4.3, delta: 2070, lam: 0.51, n: 1.39 } },
});

const a = TYRE.mu0 * (1 + TYRE.s), b = (TYRE.mu0 * TYRE.s) / TYRE.N0, tyre = buildCar(DEFAULT_SETUP).tyre, Wf = REF.mass * G * REF.frontWeight, Wr = REF.mass * G - Wf;
const range = (from: number, to: number, step: number) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(6));
describe("整体：说法", () => {
  test("把刷毛一根根加起来，等于 1 − (1 − t)³", () => {
    for (const t of [0.05, 0.3, 0.536, 0.9, 1]) expect(integral((u) => Math.min(6 * t * u, 6 * u * (1 - u)), 0, 1)).toBeCloseTo(1 - (1 - t) ** 3, 6);
  });
  test("侧偏角和载荷的关系，就是实验室的轮胎", () => {
    for (const deg of [0, 0.5, 2, 4.3, 7.9, 8, 12]) expect(slipUse(TYRE, (deg * Math.PI) / 180)).toBeCloseTo(tyre.grab((deg * Math.PI) / 180), 10);
    for (const N of [500, 3531.6, 6671]) { expect(grip(TYRE, N)).toBeCloseTo(tyre.gripX(N, 0), 6); expect(grip(TYRE, N)).toBeCloseTo(a * N - b * N ** 2, 8); }
  });
  test("同一根轴两边的侧偏角：差的是角度自己的 T/R，直走时不差", () => {
    // 从两个轮子各自的速度算：车绕着弯心转，侧着走的速度一样，往前走的速度随离弯心多远变
    const side = (alpha: number, x: number) => Math.atan((Math.tan(alpha) * RADIUS) / (RADIUS + x)), T = REF.track;
    expect(slipGap(0)).toBe(0);
    for (const deg of range(0.5, 8, 0.5)) { const al = radian(deg), gap = side(al, -T / 2) - side(al, T / 2); expect(slipGap(al)).toBeCloseTo(gap, 12); expect(gap / al / (T / RADIUS)).toBeGreaterThan(0.97); expect(gap / al / (T / RADIUS)).toBeLessThan(1.01); }
  });
  test("用角度代替 tan：8° 以内差不到最大力的千分之三，8° 到 10° 两种都停在 1", () => {
    for (const deg of range(0, 8, 0.1)) expect(Math.abs(slipUse(TYRE, radian(deg)) - byTan(radian(deg)))).toBeLessThan(0.003);
    for (const deg of range(8, 10, 0.1)) { expect(slipUse(TYRE, radian(deg))).toBeCloseTo(1, 12); expect(byTan(radian(deg))).toBeCloseTo(1, 12); }
    // 两种算法的读数确实不同，所以要在旁边说明
    expect(Math.round(slipUse(TYRE, radian(1)) * grip(TYRE, 3500)) - Math.round(byTan(radian(1)) * grip(TYRE, 3500))).toBe(10);
  });
  test("话说全了：分母、近似、哪些数是假设的；不向读者提问", async () => {
    const page = (await render("whole")).replace(/<[^>]+>/g, "");
    expect(page).toContain("差角度自己的 3%"); expect(page).toContain("读数直接用角度算"); expect(page).toContain("停在 1");
    for (const old of ["只有一个数是编的", "自己在哪一边？", "自己给的是多少？", "在决定它？"]) expect(page).not.toContain(old);
  });
  test("左右差 ±Δ，正好亏 2bΔ²，和压得多重无关", () => {
    for (const W of [5000, 6781, 9000]) for (const D of [0, 700, 2074]) expect(axleGrip(TYRE, W, 0) - axleGrip(TYRE, W, D)).toBeCloseTo(2 * b * D ** 2, 6);
    expect(lost(2074)).toBeCloseTo(0.05, 4);
  });
  test("两根轴的二次方程的解，就是代码对半找出来的极限", () => {
    const one = plain(REF, 0).moved(1), root = (W: number, share: number) => { const A = (2 * b * (share * one) ** 2) / W, C = a - (b * W) / 2; return (-1 + Math.sqrt(1 + 4 * A * C)) / (2 * A); };
    // 内侧轮还没离地的范围
    for (const share of [0.4, 0.51, 0.6, 0.64]) { const at = limits(plain(REF, share)); expect(at.f).toBeCloseTo(root(Wf, share), 8); expect(at.r).toBeCloseTo(root(Wr, 1 - share), 8); }
  });
  test("推到极端：不随载荷下降、没有重心高、前后一样，平衡都是 0", () => {
    const flat = { ...REF, tyre: { ...TYRE, s: 0 } }, low = { ...REF, cgHeight: 1e-6 };
    for (const share of [0.3, 0.5, 0.65]) expect(balance(limits(plain(flat, share)))).toBeCloseTo(0, 8);
    expect(balance(limits(plain({ ...REF, frontWeight: 0.5 }, 0.5)))).toBeCloseTo(0, 10);
    expect(balance(limits(plain(low, 0.3)))).toBeCloseTo(balance(limits(plain(low, 0.7))), 8);
  });
  test("内侧轮离地以后，这根轴分不到更多", () => { expect(used(plain(REF, 0.95), 1.2).f).toBeCloseTo((Wf * 1.2) / grip(TYRE, Wf), 10); });
  test("后面的章拿到的是算出来的平衡点；滑块从这辆车自己的 λ 附近出发；旧版本存的空也读得了", () => {
    expect(target()).toBe(neutralShare()); expect(target()).toBeCloseTo(0.51, 2);
    expect(Math.abs(engine(at(), []).share - start.lam)).toBeLessThan(0.005); expect(shareNow({ ...start, lam: null as never })).toBe(start.lam);
  });
});

/** 滑块能到的每一处，那句话说了什么，就拿模型核对什么 */
describe("整体：跟着滑块走的那句话", () => {
  const short = (s: string) => expect(s.split("。").length).toBeLessThan(5), percent = (s: string) => [...s.matchAll(/([\d.]+)%/g)].map((x) => +x[1]!);
  test("turning：快了几成、力多了几成；超过极限才说会滑", () => {
    const top = best(); for (const lam of range(0.3, 0.8, 0.02)) { const l = limits(plain(REF, lam)); expect(Math.min(l.f, l.r)).toBeLessThanOrEqual(top + 1e-9); }
    for (const speed of range(40, 110, 1)) {
      const s = trials.turning.tell({ ...start, speed }), n = (speed / 3.6) ** 2 / RADIUS / G; short(s); expect(need(speed)).toBeCloseTo(n, 12);
      if (speed === start.speed) expect(percent(s)).toEqual([Math.round(n * 100)]);
      else { const by = (speed / 60) ** 2, twice = by >= 2; expect(percent(s)).toEqual([Math.round(Math.abs(speed / 60 - 1) * 100), ...(twice ? [] : [Math.round(Math.abs(by - 1) * 100)])]); if (twice) expect(s).toContain(`侧向力变成 ${by.toFixed(1)} 倍`); expect([s.includes("车速快"), /侧向力(多|变成)/.test(s)]).toEqual([speed > 60, speed > 60]); }
      expect(s.includes("滑出去")).toBe(n > top); expect(s.includes("快到顶")).toBe(n > 1.2 && n <= top); if (/拐得过去|稳稳/.test(s)) expect(n).toBeLessThan(1.3);
    }
  });
  test("slip：用掉几成、压重了力多多少；说几乎不多拐的地方，再多打一度也多不了一成", () => {
    for (const alpha of range(0, 10, 0.1)) for (const load of [500, 2000, 3400, 3500, 3600, 5000, 7000, 7500]) {
      const s = trials.slip.tell({ ...start, alpha, load }), u = slipUse(TYRE, radian(alpha)), w = load / 3500 - 1, g = grip(TYRE, load) / grip(TYRE, 3500) - 1, more = slipUse(TYRE, radian(alpha + 1)) - u; short(s);
      if (w) { expect(percent(s).slice(0, 2)).toEqual([Math.round(Math.abs(w) * 100), Math.round(Math.abs(g) * 100)]); expect(Math.abs(g)).toBeLessThan(Math.abs(w)); expect([s.includes("压重"), s.includes("只多")]).toEqual([w > 0, w > 0]); } else expect(s).not.toContain("最多能出的力只");
      expect(s.includes("车不拐弯")).toBe(u === 0); expect(s.includes("整块都在滑")).toBe(alpha >= 8);
      if (s.includes("力还会涨")) expect(more).toBeGreaterThan(0.05); if (s.includes("几乎不多拐")) expect(more).toBeLessThan(0.1); if (s.includes("车也不多拐")) expect(more).toBe(0);
      if (u > 0 && alpha < 8) expect(percent(s).at(-1)).toBe(Math.round(u * 100));
    }
  });
  test("load：差几倍、亏几倍、亏几成，车头早了还是晚了", () => {
    const demand = (d: number) => 1 / axleGrip(TYRE, Wf, d);
    for (const delta of range(0, 3390, 10)) {
      const s = trials.load.tell({ ...start, delta }), x = 1 - axleGrip(TYRE, Wf, delta) / axleGrip(TYRE, Wf, 0); short(s);
      if (!delta) { expect(s).toContain("一点不亏"); expect(x).toBe(0); continue; }
      expect(percent(s)).toEqual([+(x * 100).toFixed(x < 0.0995 ? 1 : 0)]);
      if (delta === start.delta) continue;
      // 最多两位有效数字，过了十倍用汉字说
      const four = x / lost(1000), said = [...s.matchAll(/(不到|约)? ?([\d.]+) 倍|(十一|十)倍多/g)].map((m) => (m[3] ? [m[3] === "十" ? 10 : 11, 1] : m[1] === "不到" ? [0, +m[2]!] : [+m[2]! - (m[1] ? 0.0501 : 1e-9), m[1] ? 0.1002 : 2e-9]) as [number, number]);
      if (s.includes("几乎一样")) expect(Math.abs(delta / 1000 - 1)).toBeLessThan(0.05); else { expect(said.length).toBe(2); for (const [n, real] of [delta / 1000, four].entries()) { expect(real).toBeGreaterThanOrEqual(said[n]![0]); expect(real).toBeLessThan(said[n]![0] + said[n]![1]); } }
      expect(s.includes("比原来早")).toBe(demand(delta) > demand(1000)); expect(s.includes("比原来晚")).toBe(demand(delta) < demand(1000));
    }
  });
  test("ends：先用满的是哪一头、在几个 g、剩多少；在平衡点的哪一边；有没有超过", () => {
    for (const lam of range(0.3, 0.8, 0.005)) {
      const L = limits(plain(REF, lam)), low = Math.min(L.f, L.r), B = L.r / L.f - 1; expect(first(lam).g).toBe(low);
      for (const n of [0, 1.3, 1.35, 1.39, 1.395, 1.4, 1.45, 1.6]) {
        const s = trials.ends.tell({ ...start, lam, n }); short(s); expect(s).toContain(`${low.toFixed(2)} g`); expect(s.includes("已经超过")).toBe(n > low + 0.001);
        if (s.includes("最好的地方")) { expect(Math.abs(lam - neutralShare())).toBeLessThan(0.001); expect(pct(B)).toBe("0.0%"); expect(low).toBeGreaterThan(best() - 0.001); continue; }
        expect(/^前轴分得(太多|多了一点)/.test(s)).toBe(lam > neutralShare()); expect(s.includes("太多")).toBe(Math.abs(B) >= 0.01);
        // 句子里的百分数就是读数里的 B：高是后轴比前轴高，低也是后轴比前轴低
        const wide = Math.abs(B) >= 0.0995; expect(pct(B, wide ? 0 : 1)).toBe(`${s.includes("后轴的极限高") ? "+" : s.includes("比前轴的极限低") ? "−" : "?"}${percent(s)[0]!.toFixed(wide ? 0 : 1)}%`); expect(s.includes("后轴的极限高")).toBe(L.r > L.f); expect(s.includes("车头往外推")).toBe(L.f < L.r); expect(s.includes("车尾往外甩")).toBe(L.r < L.f); expect(percent(s).length).toBe(1);
      }
    }
  });
  test("设定的名字和它放的数一致", () => {
    const set = (id: keyof typeof trials, name: string) => ({ ...start, ...trials[id].presets.find((p) => p.name === name)!.set });
    expect(slipUse(TYRE, radian(set("slip", "用掉九成").alpha))).toBeCloseTo(0.9, 2); expect(set("slip", "压重一倍").load).toBe(2 * start.load); expect(set("slip", "整块在滑").alpha).toBeGreaterThan(8);
    expect(set("turning", "快一成 66").speed).toBeCloseTo(start.speed * 1.1, 9); expect(set("load", "差两倍").delta).toBe(2 * start.delta); expect(Wf / 2 - set("load", "快离地").delta).toBeLessThan(5);
    const at = set("ends", "平衡点，开到顶"), u = used(plain(REF, at.lam), at.n); expect(Math.min(u.f, u.r)).toBeGreaterThan(0.995); expect(Math.max(u.f, u.r)).toBeLessThan(1.0005);
    expect(trials.ends.tell(set("ends", "前轴更多"))).toContain("车头往外推"); expect(trials.ends.tell(set("ends", "后轴更多"))).toContain("车尾往外甩");
  });
});

describe("整体：定义图", () => {
  const ALL = { Question: [<Question />, 1], Circle: [<Circle />, 2], Tread: [<Tread />, 7], Rubber: [<Rubber />, 3], Shift: [<Shift />, 3], Bodies: [<Bodies />, 4], Limits: [<Limits />, 4], Missing: [<Missing />, 1] } as const;
  /** 看得见的那些组 */
  const seen = (html: string) => { const out: string[] = [], open: boolean[] = [], text: [number, number][] = []; for (const [tag, close, name, attrs = ""] of html.matchAll(/<(\/?)(g|text)((?:\s[^>]*)?)>/g)) { if (close) { open.pop(); continue; } if (tag.endsWith("/>")) continue; open.push((open.at(-1) ?? true) && !attrs.includes('visibility="hidden"')); if (!open.at(-1)) continue; const s = attrs.match(/data-s="whole\/(\w+)"/)?.[1]; if (s) out.push(s); if (name === "text") text.push([+attrs.match(/ x="([\d.-]+)"/)![1]!, +attrs.match(/ y="([\d.-]+)"/)![1]!]); } return { symbols: new Set(out), text }; };
  test("滚到哪里都画得出来；停下来的时候，字都在画布以内", () => {
    for (const [name, [el, n]] of Object.entries(ALL)) for (let t = -1; t <= n - 1; t += 0.25) {
      const html = drawAt(el, t); expect([name, t, /NaN|undefined|Infinity/.test(html)]).toEqual([name, t, false]); if (t < 0 || t % 1) continue;
      for (const [x, y] of seen(html).text) expect([name, t, x, y, x > 8 && x < 712 && y > 10 && y < 600]).toEqual([name, t, x, y, true]);
    }
  });
  test("换段的时候，两段的字不会同时出现", () => { for (const [name, [el, n]] of Object.entries(ALL)) expect([name, mixed(el, n)]).toEqual([name, []]); });
  test("每一段看得见的量，正是那一段在讲的", () => {
    const has = (el: React.ReactNode, t: number, yes: string[], no: string[]) => { const s = seen(drawAt(el, t)).symbols; expect([t, yes.filter((x) => !s.has(x)), no.filter((x) => s.has(x))]).toEqual([t, [], []]); };
    has(<Circle />, 0, ["v", "R", "F", "ay", "m"], ["n"]); has(<Circle />, 1, ["F", "g", "n"], ["R", "v"]);
    has(<Tread />, 0, ["al", "F"], ["q", "u"]); has(<Tread />, 2, ["q", "k", "ell", "u"], ["al", "p", "t"]); has(<Tread />, 3, ["p", "N", "u"], ["q", "mu"]); has(<Tread />, 4, ["mu", "q", "t"], ["p", "F"]); has(<Tread />, 5, ["F", "t"], ["q", "as"]); has(<Tread />, 6, ["as", "mu"], ["t"]);
    has(<Rubber />, 0, ["as"], ["mu"]); has(<Rubber />, 1, ["mu", "muz", "Nz", "s", "a", "b"], ["Fax", "as"]); has(<Rubber />, 2, ["Fax", "a", "b", "N"], ["s", "mu"]);
    has(<Shift />, 0, ["W", "D"], []); has(<Bodies />, 0, ["h", "F"], ["T", "Df"]); has(<Bodies />, 1, ["h", "F", "Df", "Dr", "T"], ["lf"]); has(<Bodies />, 2, ["Ff", "Fr", "lf", "lr"], ["h", "Wf"]); has(<Bodies />, 3, ["Wf", "Wr", "lf", "lr", "L"], ["Ff"]);
    has(<Limits />, 0, ["lam", "Do", "Df", "Dr"], ["nf"]); has(<Limits />, 1, ["nf"], ["nr", "B", "lam"]); has(<Limits />, 2, ["nf", "nr", "B"], []); has(<Limits />, 3, [], ["nf", "nr", "B"]);
  });
  test("图里的交点就是模型的极限；例子的 λ 下内侧轮还没有离地", () => {
    const at = limits(plain(REF, SHOWN)), low = limits(plain({ ...REF, cgHeight: 1e-9 }, SHOWN)); expect(full("f", 1)).toBeCloseTo(at.f, 6); expect(full("r", 1)).toBeCloseTo(at.r, 6); expect(full("f", 0)).toBeCloseTo(low.f, 6); expect(full("r", 0)).toBeCloseTo(low.r, 6);
    expect(loads(plain(REF, SHOWN), at.r).fi).toBeGreaterThan(0);
  });
  test("左转：地面把轮子往左推，毛尖在毛根左边；车从后面看外侧在右", () => {
    const html = drawAt(<Tread />, 2), roots = [...html.matchAll(/class="root" cx="([\d.]+)" cy="([\d.]+)"/g)].slice(0, 11), tips = [...html.matchAll(/<circle class="tip0"[^>]*>/g)].map(([x]) => +x.match(/cx="([\d.]+)"/)![1]!).slice(0, 11);
    expect(roots.length).toBe(11); roots.forEach((r, i) => { if (i) expect(tips[i]!).toBeLessThan(+r[1]! - 1); }); expect(tips[10]!).toBeLessThan(tips[5]!);
    const load = drawAt(<Shift />, 0); expect(+load.match(/ x="([\d.]+)"[^>]*>内侧轮/)![1]!).toBeLessThan(360); expect(+load.match(/ x="([\d.]+)"[^>]*>外侧轮/)![1]!).toBeGreaterThan(360);
  });
});

test("整体：超过极限的那根轴才是琥珀色", async () => {
  const over = async (lam: number, n: number) => ((await render("whole", reader({ whole: { lam, n } }))).match(/class="bar over"/g) ?? []).length;
  expect(await over(0.625, 1.3)).toBe(0); expect(await over(0.7, 1.35)).toBe(1); expect(await over(0.51, 1.5)).toBe(2);
});
test("整体：没到极限的车走在线上，只标哪一头会先用满；超过了才画它滑出去", async () => {
  const see = async (lam: number, n: number) => { const s = await render("whole", reader({ whole: { lam, n } })), at = s.indexOf('class="ends-car"'), car = s.slice(at, s.indexOf("</svg>", at)); return { car, soon: car.match(/patch soon/g)?.length ?? 0, turn: +car.match(/rotate\((-?[\d.]+)\)/)![1]! }; };
  for (const [lam, says, slid] of [[0.625, "前轴会先用满", "车头往外推"], [0.35, "后轴会先用满", "车尾往外甩"], [0.51, "两头一起用满", "整辆车往外滑"]] as const) {
    const calm = await see(lam, 1.3), gone = await see(lam, 1.5); expect(calm.soon).toBe(lam === 0.51 ? 4 : 2); expect(gone.soon).toBe(0);
    expect(calm.car).toContain(says); expect(calm.car).toContain("现在还没有滑"); expect(calm.car).not.toContain('class="arrow'); expect(calm.turn).toBeCloseTo(-28.65, 1);
    expect(gone.car).toContain(slid); expect(gone.car).not.toContain("还没有滑"); expect(gone.car).toContain("patch over"); if (lam !== 0.51) expect(gone.turn < calm.turn).toBe(lam < 0.51);
  }
});
