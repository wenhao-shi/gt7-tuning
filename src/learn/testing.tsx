import type { ComponentType, ReactNode } from "react";
import { beforeAll, describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BOOK, symbolsIn, type ChapterId, type Hands } from "./book.ts";
import { At, EveryNote } from "./kit/Beside.tsx";
import { isAt } from "./kit/Explore.tsx";
import { makeScrub } from "./kit/scrub.ts";
import { clashes, SCREENS, shots } from "./labels.tsx";
import { loadPage } from "./Reader.tsx";
import { fresh, useLearn, type Learn } from "./state.ts";
import { Reader } from "./view.ts";

/*
 * 各章测试共用的部分。一章的测试写在自己的文件夹里，先调用 checkChapter，再写自己那些说法的测试。
 */

/** 去掉这些标签，连同里面的内容 */
const strip = (s: string, ...tags: string[]) => tags.reduce((t, tag) => { let out = "", rest = t; for (;;) { const i = rest.search(new RegExp(`<${tag}[\\s>]`)); if (i < 0) return out + rest; const name = tag.split(" ")[0]; let depth = 0, at = i; const re = new RegExp(`<(/?)${name}\\b[^>]*>`, "g"); re.lastIndex = i; for (let m; (m = re.exec(rest)); ) { depth += m[1] ? -1 : 1; at = re.lastIndex; if (!depth) break; } out += rest.slice(0, i); rest = rest.slice(at); } }, s);
/** 中点法积分：把正文里的积分一小段一小段加起来，和写出来的结果比 */
export const integral = (f: (x: number) => number, from: number, to: number, n = 4000) => { const h = (to - from) / n; let sum = 0; for (let i = 0; i < n; i++) sum += f(from + (i + 0.5) * h); return sum * h; };

/** 一张 Beside 的图停在 t 这一刻的样子 */
export const drawAt = (el: ReactNode, t: number) => renderToStaticMarkup(<At value={makeScrub(t)}>{el}</At>);
/** n 屏共用的一张图：从一屏走到下一屏时，有没有哪一刻两屏各自的字同时看得见。返回撞上的地方，应当是空的 */
export function mixed(el: ReactNode, n: number): string[] {
  const words = (t: number) => { const out = new Set<string>(), open: boolean[] = []; let k = 0; for (const [tag, close, name, attrs = ""] of drawAt(el, t).matchAll(/<(\/?)(\w+)((?:\s[^>]*)?)>/g)) { if (name === "g" || name === "text") { if (close) open.pop(); else if (!tag.endsWith("/>")) { open.push((open.at(-1) ?? true) && !/visibility="hidden"/.test(attrs) && !/\sopacity="0(\.0\d*)?"/.test(attrs)); if (name === "text") { k++; if (open.at(-1)) out.add(`第 ${k} 个字`); } } } } return out; };
  const bad: string[] = [];
  for (let i = 0; i + 1 < n; i++) { const a = words(i), b = words(i + 1); for (let u = 0.05; u < 1; u += 0.05) { const now = [...words(i + u)], old = now.filter((x) => a.has(x) && !b.has(x)), fresh = now.filter((x) => b.has(x) && !a.has(x)); if (old.length && fresh.length) bad.push(`${(i + u).toFixed(2)}：${old[0]} 和 ${fresh[0]}`); } }
  return bad;
}

type SomeHands = { [C in ChapterId]?: Partial<Hands<C>> };
/** 一个走到这一步的读者。hands 只写和开头不同的数 */
export const reader = (hands: SomeHands = {}): Learn => { const s = fresh(); return { hands: Object.fromEntries(Object.entries(s.hands).map(([id, h]) => [id, { ...h, ...hands[id as ChapterId] }])) }; };
/** 这位读者看到的一页。钉住的图下面一次只有一句话；every 把每一屏的都写出来 */
export async function render(id: ChapterId, state = reader(), every = false) {
  await loadPage(id);
  return holding(state, () => renderToStaticMarkup(<EveryNote value={every}><Reader start={id} /></EveryNote>));
}
/** 手上是这些数的时候做一件事。在服务器上渲染时读的是初始状态，所以直接改它，用完放回去 */
function holding<T>(state: Learn, f: () => T): T {
  const now = useLearn.getInitialState(), before = { ...now };
  Object.assign(now, state);
  try { return f(); } finally { Object.assign(now, before); }
}
/**
 * 每张钉住的图的每一屏、每个实验的每个设定，有没有字相碰或者出画面。看完一种屏幕，返回哪里不对；
 * rest 等每种屏幕都看过再问（没看过的它自己补看）：每张图都得查到，例外要写清楚理由，用不上了就删掉
 */
export function labelsOf(id: ChapterId, Body: ComponentType) {
  const { trials, figures } = BOOK.page(id), found = new Map<string, string[]>(), reasons = new Set<string>(), used = new Set<string>(), seen = new Set<string>();
  const on = (screen: string): string[] => {
    const had = found.get(screen); if (had) return had;
    const bad = new Set<string>(), { size } = SCREENS.find((s) => s.name === screen)!;
    const look = (state: Learn, only: string | undefined, preset: string) => { for (const { fig, step, html } of holding(state, () => shots(Body, { ...size, only }))) {
      seen.add(fig); for (const [, why] of html.matchAll(/data-overlap="([^"]*)"/g)) reasons.add(why!);
      for (const x of clashes(html, used)) bad.add(`${screen} ${fig} ${preset || `第 ${step} 屏`}：${x}`);
    } };
    look(reader(), undefined, "");
    for (const [fig, { presets }] of Object.entries(trials)) for (const { name, set } of presets) look(reader({ [id]: set } as SomeHands), fig, name);
    found.set(screen, [...bad]); return [...bad];
  };
  const rest = (): string[] => {
    for (const { name } of SCREENS) on(name);
    return [...Object.keys(figures).filter((f) => !seen.has(f)).map((f) => `${f} 没有查到`), ...[...reasons].flatMap((why) => [...(why.length < 6 ? [`例外“${why}”没有写清楚理由`] : []), ...(used.has(why) ? [] : [`例外“${why}”用不上了`])])];
  };
  return { on, rest };
}

/** 每一章都要过的检查。它们是给写的人用的：哪里不对就指到哪里 */
export function checkChapter(id: ChapterId, { said, given, done }: {
  /** 正文里写出来的每一个算出来的数。改了车、零件或算法，这里会失败：先去重读用到它的那一段，再改这里 */
  said: Record<string, string>;
  /** 正文里给定的数、名字里带的数。别的数字一律从 numbers.ts 取，不能手写 */
  given: string[];
  /** 动过滑块以后，读者手上的数：这时的正文也要查一遍。前面几章的也可以写 */
  done: SomeHands;
}) {
  const c = BOOK.page(id);
  let first = "", last = "", noted = "", sources = "";
  // 每个钩子各有 5 秒。整章的数和三次渲染放在一起，慢的机器上会超时，所以一个数、一次渲染各算一个；算过的都记住，总时间不变
  for (const n of Object.keys(c.numbers)) beforeAll(() => { BOOK.quote(`${id}/${n}`); });
  beforeAll(async () => { first = await render(id); });
  beforeAll(async () => { last = await render(id, reader(done)); });
  beforeAll(async () => { noted = await render(id, reader(), true); });
  beforeAll(async () => {
    const dir = new URL(`./chapters/${id}/`, import.meta.url).pathname;
    for await (const f of new Bun.Glob("*.{ts,tsx}").scan(dir)) if (!f.includes(".test.")) sources += await Bun.file(dir + f).text();
  });

  describe(`${c.short}：数`, () => {
    test("每个数都和写文字时一样", () => { expect(Object.fromEntries(Object.keys(c.numbers).map((n) => [n, BOOK.quote(`${id}/${n}`)]))).toEqual(said); });
    test("登记过的数都用上了", () => { expect(Object.keys(c.numbers).filter((n) => !(first + last).includes(`<data value="${id}/${n}"`) && !new RegExp(`(\\b(q|quote)\\(|id=)"${n}"`).test(sources))).toEqual([]); });
    test("正文里没有手写的数字", () => {
      const used = new Set<string>(), bad = new Set<string>();
      for (const s of [first, last, noted]) {
        let text = strip(s, "svg", "pre", "span class=\"m\"", "span class=\"part\"", "span class=\"no\"", "data", "button", "output", "dl", "nav", "p class=\"key\"", "table class=\"cars\"").replace(/<[^>]*>/g, "\u0001").replaceAll("\u00a0", " ");
        for (const g of [...given].sort((x, y) => y.length - x.length)) { if (text.includes(g)) used.add(g); text = text.replaceAll(g, ""); }
        // 图注和标题里的编号
        text = text.replace(/图 \d+\.\d+/g, "");
        for (const [hit] of text.matchAll(/.{0,12}\d[\d.]*.{0,8}/g)) bad.add(hit.replaceAll("\u0001", "|"));
      }
      expect([...bad]).toEqual([]); expect(given.filter((g) => !used.has(g))).toEqual([]);
    });
  });

  describe(`${c.short}：式子、图和引用`, () => {
    test("每个式子、每张图都在这一页出现一次，次序就是登记的次序", () => {
      const ids = (kind: string) => [...first.matchAll(new RegExp(`id="${id}/${kind}-(\\w+)"`, "g"))].map((x) => x[1]);
      expect(ids("eq")).toEqual(Object.keys(c.equations)); expect(ids("fig")).toEqual(Object.keys(c.figures));
    });
    test("只引用已经讲过的", () => {
      const seen: string[] = [], bad: string[] = [];
      for (const [, own, ref] of strip(last, "pre").matchAll(/id="(\w+\/(?:eq|fig)-\w+)"|data-ref="([\w:/]+)"/g)) {
        if (own) { seen.push(own.replace(/^(\w+)\/(eq|fig)-/, "$2:$1/")); continue; }
        const from = BOOK.page(ref!.split(":")[1]!.split("/")[0]!);
        if (from.id === id ? !seen.includes(ref!) : from.no > c.no) bad.push(ref!);
      }
      expect(bad).toEqual([]);
    });
    test("编号和页码都不手写，插进一章也不会错", () => {
      const typed = /第[一二三四五六七八九十]+页|[前后上下][一两三几]?页|[两三四五]页|[图式] ?\d+\.\d+/, words = sources.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "") + [...last.matchAll(/<pre[\s\S]*?<\/pre>/g)].map(([x]) => strip(x, "button")).join("");
      expect(words.match(new RegExp(`.{0,12}(${typed.source}).{0,12}`, "g")) ?? []).toEqual([]);
    });
    test("代码注释里的 [名字] 都找得到", () => {
      expect([...last.matchAll(/<pre[\s\S]*?<\/pre>/g)].flatMap(([x]) => strip(x, "button").match(/\[(fig:)?\w+\/\w+\]/g) ?? [])).toEqual([]);
    });
    test("公式里的每个字母都有说明，登记过的字母都用上了", () => {
      const used = new Set([...(Object.values(c.equations).map((e) => e.tex).join() + sources).matchAll(/\\v([A-Za-z]+)/g)].map((x) => x[1]!).filter((x) => !["ec", "arphi", "arepsilon", "artheta", "dots", "ert"].includes(x)));
      // 从前面的章整套借来的字母，不必都用上
      const lent = new Set(BOOK.pages.slice(0, c.no - 1).flatMap((p) => Object.values(p.symbols)));
      expect([...used].filter((s) => !(s in c.symbols))).toEqual([]); expect(Object.keys(c.symbols).filter((s) => !used.has(s) && !lent.has(c.symbols[s]!))).toEqual([]);
      for (const s of Object.values(c.symbols)) expect(s.name.length).toBeGreaterThan(1);
    });
    test("每个有实物的量都画了定义，滑块拖的量也在里面", async () => {
      const { drawn } = c, mine = [...first.matchAll(new RegExp(`data-s="${id}/(\\w+)"`, "g"))].map((x) => x[1]!), used = new Set([...mine, ...Object.values(c.equations).flatMap((e) => symbolsIn(e.tex, c).map((k) => k.split("/")[1]!))]);
      expect([...used].filter((s) => !(s in drawn))).toEqual([]); expect(Object.keys(drawn).filter((s) => !used.has(s))).toEqual([]);
      const pages = new Map([[id as string, first]]), missing: string[] = [];
      for (const [s, to] of Object.entries(drawn)) {
        if (typeof to !== "string") { expect(to.bare.length).toBeGreaterThan(4); continue; }
        const { chapter, id: own } = BOOK.drawn(`${id}/${s}`)!; if (!pages.has(chapter.id)) pages.set(chapter.id, await render(chapter.id as ChapterId));
        const [, part = ""] = pages.get(chapter.id)!.split(`id="${chapter.id}/fig-${own}"`), here = part.split(/id="\w+\/fig-/)[0]!;
        if (![id, chapter.id].some((home) => here.includes(`class="def" data-s="${home}/${s}"`))) missing.push(`${s} 没有画在 ${chapter.id}/${own}`);
      }
      expect(missing).toEqual([]);
      const knobs = first.match(/<div class="range"[^>]*>/g) ?? []; expect(knobs.filter((k) => !(k.match(/data-of="\w+\/(\w+)"/)?.[1]! in drawn))).toEqual([]);
    });
    let labels!: ReturnType<typeof labelsOf>;
    beforeAll(async () => { labels = labelsOf(id, (await c.page()).default as ComponentType); });
    test.each(SCREENS.map((x) => x.name))("图里的字不相碰，也不出画面：%s，每一屏，每个设定", (screen) => { expect(labels.on(screen)).toEqual([]); });
    test("每张图都查过字，允许相碰的例外都有理由，也都用得上", () => { expect(labels.rest()).toEqual([]); });
    test("不说“显然”“可以证明”，也不考读者", () => { expect(sources).not.toMatch(/显然|易得|可以证明|不难看出|众所周知/); expect(sources).not.toMatch(/先猜|猜一猜|猜对|猜错|答对|答错|填对|想一想|试试能不能/); });
  });

  describe(`${c.short}：实验`, () => {
    const own = Object.entries(c.trials), at = (set: object) => render(id, reader({ [id]: set } as SomeHands)), text = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    test("每个实验都有自己的图", () => {
      expect(own.map(([name]) => name).filter((name) => !(name in c.figures))).toEqual([]); expect(first.split('class="fig explore"').length - 1).toBe(own.length);
    });
    // 每点一个设定都要把整页画一遍，所以一个实验一个测试
    for (const [name, { presets, tell }] of own) test(`${name}：一进来就能动；设定点下去就停在那里，第一个是一进来的样子`, async () => {
      expect([name, isAt(c.start, presets[0]!.set)]).toEqual([name, true]); expect(new Set(presets.map((p) => p.name)).size).toBe(presets.length);
      const keys = Object.keys(presets[0]!.set).sort();
      for (const [i, { name: label, set }] of presets.entries()) {
        expect([label, Object.keys(set).sort()]).toEqual([label, keys]); for (const k of keys) expect(k in c.start).toBe(true);
        const page = await at(set), mine = page.slice(page.indexOf(`id="${id}/fig-${name}"`)), hands = { ...c.start, ...set };
        expect([...mine.slice(0, mine.indexOf('class="tell"')).matchAll(/aria-pressed="(\w+)"/g)].map((x) => x[1])).toEqual(presets.map((_, k) => String(k === i))); expect(mine).toContain(`<output class="tell">${text(tell(hands))}</output>`);
      }
    });
  });
}
