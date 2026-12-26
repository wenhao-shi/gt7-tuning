import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { downforce } from "../engine/index.ts";
import { BOOK, makeBook } from "./book.ts";
import { chapter, eq, fig, type Term } from "./chapter.ts";
import * as ALL from "./chapters.ts";
import { Gap, Owner } from "./chapters/again/figures.tsx";
import { withBars, STEPS, STOCK } from "./chapters/arb/index.ts";
import { mark } from "./kit/Experiment.tsx";
import { withRefs } from "./kit/math.tsx";
import { balance, limits } from "./model/car.ts";
import { at, CAUSES, carOf, engine, type At, type CauseId } from "./model/gap.ts";
import { explained, grow } from "./model/grow.ts";
import { G, REF } from "./model/reference.ts";
import { Trail } from "./Reader.tsx";

/* 不属于哪一章的：怎么订成一本、小模型怎么长大、目录。各章自己的检查在各自的文件夹里 */

/** 一章假的 */
const fake = (id: string, section: "原理" | "零件" = "零件", model?: Term) => chapter({
  id, section, short: `零件 ${id}`, title: id, symbols: {}, equations: { one: eq("derive", "第一个", "x"), two: eq("derive", "第二个", "y") }, figures: { look: fig("看", "看"), try: fig("试", "试") },
  numbers: {}, checks: { try: () => "" }, start: {}, model, page: async () => ({ default: () => null }),
});
/** 只用最早的三章来试，以后加了别的章，这里不用改 */
const SAMPLE = [ALL.whole, ALL.arb, ALL.again], sample = makeBook(SAMPLE);

describe("订成一本", () => {
  test("名单里的名字就是章的 id，也是文件夹的名字；一个文件夹都没有漏", () => {
    for (const [name, c] of Object.entries(ALL)) expect(c.id).toBe(name as never);
    expect(BOOK.pages.map((p) => p.id).sort()).toEqual(readdirSync(new URL("./chapters", import.meta.url)).filter((f) => !f.startsWith(".")).sort());
  });
  test("编号跟着先后走", () => {
    expect(["whole/turn", "whole/axle", "arb/answer", "again/worth"].map((k) => sample.eq(k).no)).toEqual(["1.1", "1.8", "2.11", "3.2"]);
    expect([sample.fig("arb/share").no, sample.page("again").ordinal]).toEqual(["2.10", "第三页"]);
  });
  test("在中间插进一章，后面的编号和页码都跟着走，前面的不动", () => {
    const book = makeBook([ALL.whole, ALL.arb, fake("air"), ALL.again]);
    expect([book.eq("arb/answer").no, book.eq("air/two").no, book.eq("again/worth").no, book.fig("again/gap").no]).toEqual(["2.11", "3.2", "4.2", "4.1"]);
    expect([book.page("air").ordinal, book.page("again").ordinal]).toEqual(["第三页", "第四页"]); expect(book.page("air").tries).toEqual(["air/try"]);
    expect(makeBook(Array.from({ length: 21 }, (_, i) => fake(`x${i}`))).pages.map((p) => p.ordinal).filter((_, i) => [9, 10, 19, 20].includes(i))).toEqual(["第十页", "第十一页", "第二十页", "第二十一页"]);
  });
  test("两章可以有同名的式子，文字里的 [名字] 先认自己的章", () => {
    const text = (s: string, home?: string) => renderToStaticMarkup(<>{withRefs(s, home)}</>);
    expect(text("由[share]", "arb")).toContain('data-ref="eq:arb/share"'); expect(text("见[fig:share]和[whole/axle]", "arb")).toMatch(/fig:arb\/share.*eq:whole\/axle/);
    expect(text("数组[0]和[nothing]", "arb")).toBe("数组[0]和[nothing]");
  });
  test("填的数：差得不多就算对，差得多就说大了还是小了", () => {
    const sum = { answer: 100, within: 0.02, unit: "", slips: [{ value: 50, say: "漏了一半" }], hint: "再想想" };
    expect([mark(sum, 101), mark(sum, 50), mark(sum, 120), mark(sum, 80)]).toEqual([{ ok: true, say: "" }, { ok: false, say: "漏了一半" }, { ok: false, say: "大了。再想想" }, { ok: false, say: "小了。再想想" }]);
  });
});

/** 平衡差多少算说得过去，几种不同的车和档位都要满足 */
const CASES: At[] = [withBars(STOCK), withBars({ f: 1, r: STEPS.r }), withBars({ f: STEPS.f, r: 1 }), at({}, { ...REF, mass: 1600, cgHeight: 0.5 })];
/** 一章说自己讲清楚了哪几件事，就只打开那几件（和它离不开的）来比 */
function checkTerm(terms: readonly Term[], i: number) {
  const t = terms[i]!, needs = t.needs ?? [], before = terms.slice(0, i), with_ = before.filter((x) => !x.covers.length || x.covers.some((c) => needs.includes(c)));
  for (const n of needs) expect(before.some((x) => x.covers.includes(n))).toBe(true);
  const on: CauseId[] = [...new Set([...with_.flatMap((x) => x.covers), ...t.covers])];
  for (const where of CASES) expect(Math.abs(balance(limits(grow([...with_, t], where))) - engine(where, on).balance)).toBeLessThanOrEqual(t.within);
}
/** docs/chapter-guide.md 里的例子：空气往下压，轮子压得更重，要出的侧向力不变 */
const air: Term = {
  covers: ["air"], within: 0.003,
  replace: (before, where) => { const car = carOf(where), press = (axle: "f" | "r", n: number) => downforce(car, Math.sqrt(n * G * where.radius))[axle]; return { weight: (axle, n) => before.weight(axle, n) + press(axle, n) }; },
};

describe("小模型一章一章长大", () => {
  test("每一章换上去的那一项，都和完整计算里对应的几件事对得上", () => { BOOK.terms.forEach((_, i) => checkTerm(BOOK.terms, i)); });
  test("各章叠在一起，每加一章都还和完整计算对得上：慢弯、中速弯、快弯，几对防倾杆", () => {
    const far: string[] = [];
    // 束角放宽到 0.35 个点。它把多出来的拖拽左右平分着推，没有再过一遍差速器的离合片；慢弯里前轴用掉几成的曲线快到顶时几乎是平的，
    // 极限差 0.002 g，平衡就差 0.3 个点。七种防倾杆、七个弯一共 49 种情况，最多差 0.31。别的章还是 0.25，谁走样都看得出来
    const most = (id: string) => (id === "toe" ? 0.0035 : 0.0025);
    for (const R of [20, 55, 130]) for (const bars of [{}, { "arb.f": 1 }, { "arb.r": 7 }]) for (const x of explained(BOOK.terms, at(bars, REF, R)).rows) if (Math.abs(x.small - x.real) > most(x.id)) far.push(`${R} ${JSON.stringify(bars)} ${x.id} ${(x.small * 100).toFixed(2)} ${(x.real * 100).toFixed(2)}`);
    expect(far).toEqual([]);
  });
  test("一件事只由一章来讲", () => { const all = BOOK.terms.flatMap((t) => t.covers); expect(new Set(all).size).toBe(all.length); expect(all.filter((c) => !CAUSES.includes(c))).toEqual([]); });
  test("加一章下压力：不改别的章，图里就多出它解释的一格", () => {
    const terms = [...sample.terms, { id: "air", ...air }], where = withBars(STOCK), before = explained(sample.terms, where), { from, rows, left } = explained(terms, where);
    checkTerm(terms, terms.length - 1);
    expect(before.rows).toEqual([]); expect(before.left).toBeCloseTo(engine(where).balance - engine(where, []).balance, 10);
    expect(rows.map((r) => r.id)).toEqual(["air"]); expect(from).toBeCloseTo(before.from, 12);
    // 小模型算出来的那一份和完整计算同一个方向，差不到三个千分点；剩下的正好是还没有讲到的
    expect(rows[0]!.realBy).toBeGreaterThan(0.01); expect(Math.abs(rows[0]!.smallBy - rows[0]!.realBy)).toBeLessThan(0.003); expect(engine(where, []).balance + rows[0]!.realBy + left).toBeCloseTo(engine(where).balance, 10);
    expect(renderToStaticMarkup(<Gap terms={sample.terms} />)).not.toContain("换进小模型以后自己算出来"); expect(renderToStaticMarkup(<Gap terms={terms} />)).toContain("换进小模型以后自己算出来");
  });
  test("还没有哪一章讲到的，写零件的名字；讲到了就是那一章的链接", () => {
    const show = (terms: typeof BOOK.terms) => renderToStaticMarkup(<Owner causes={["air"]} terms={terms}>前唇和尾翼</Owner>);
    expect(show(sample.terms)).toBe("前唇和尾翼"); expect(show([{ ...air, id: "arb" }])).toBe('<a href="#arb">防倾杆</a>');
  });
});

describe("目录", () => {
  const pages = makeBook(Array.from({ length: 15 }, (_, i) => fake(`p${i + 1}`, i % 5 ? "零件" : "原理"))).pages, links = (s: string) => [...s.matchAll(/href="#(\w+)"/g)].map((x) => x[1]);
  test("十五页：眼前只有前后三页，别的都在目录里，按原理和零件分开", () => {
    for (const [here, near] of [["p1", ["p1", "p2", "p3"]], ["p8", ["p7", "p8", "p9"]], ["p15", ["p13", "p14", "p15"]]] as const) {
      const s = renderToStaticMarkup(<Trail pages={pages} at={here} />), [front, all] = s.split('class="contents"') as [string, string];
      expect(links(front)).toEqual([...near]); expect(front).toContain(`第 ${here.slice(1)} 页，共 15 页`); expect(front).toContain('aria-expanded="false"');
      expect(links(all).sort()).toEqual(pages.map((p) => p.id).sort()); expect(links(all).slice(0, 3)).toEqual(["p1", "p6", "p11"]);
    }
  });
  test("只有三页时，不需要目录", () => { expect(renderToStaticMarkup(<Trail pages={pages.slice(0, 3)} at="p2" />)).not.toContain("contents"); });
});

describe("样式", () => {
  test("颜色和实验室是同一套", async () => {
    const read = async (f: string, re: RegExp) => Object.fromEntries([...(await Bun.file(new URL(f, import.meta.url)).text()).matchAll(re)].map((x) => [x[1], x[2]]));
    const lab = await read("../styles.css", /--color-(\w+): (#\w+);/g), here = await read("./learn.css", /--(\w+): (#\w+);/g);
    for (const [name, color] of Object.entries(lab)) expect([name, here[name]]).toEqual([name, color]);
  });
  test("一章自己的样式只管自己那一页", async () => {
    for (const { id } of BOOK.pages) {
      const css = Bun.file(new URL(`./chapters/${id}/style.css`, import.meta.url)); if (!(await css.exists())) continue;
      const text = (await css.text()).replace(/\/\*[\s\S]*?\*\//g, "").trim();
      expect(text.startsWith(`[data-chapter="${id}"] {`)).toBe(true);
      let depth = 0; for (const [i, ch] of [...text].entries()) { if (ch === "{") depth++; if (ch === "}") depth--; if (!depth && i > text.indexOf("{")) { expect(i).toBe(text.length - 1); break; } }
    }
  });
});
