import type { Chapter, Equation, Fig, Sym, Term } from "./chapter.ts";
import * as ALL from "./chapters.ts";
import { chapterNames } from "./kit/code.ts" with { type: "macro" };

/*
 * 把各章订成一本：编号、引用、先后都在这里算出来，哪一章都不用知道别人的编号。
 * 式子、图、数、字母的全名是“章/名字”，比如 arb/share，所以两章各有一个 share 也不会撞。
 */
type All = typeof ALL;
export type ChapterId = keyof All;
type Part = "equations" | "figures" | "numbers" | "checks" | "symbols";
/** 一章自己的名字，不带章名 */
export type Own<C extends ChapterId, P extends Part> = keyof All[C][P] & string;
type Full<P extends Part> = { [C in ChapterId]: `${C}/${Own<C, P>}` }[ChapterId];
export type EqId = Full<"equations">;
export type FigId = Full<"figures">;
export type NumId = Full<"numbers">;
export type TryId = Full<"checks">;
/** 一章里不出题的小实验 */
export type OwnTrial<C extends ChapterId> = All[C] extends { trials: infer T } ? keyof T & string : never;
export type Hands<C extends ChapterId> = All[C]["start"];

const DIGITS = "零一二三四五六七八九";
/** 第二页、第十一页 */
const ordinal = (n: number) => `第${n < 10 ? DIGITS[n] : `${n < 20 ? "" : DIGITS[Math.floor(n / 10)]}十${n % 10 ? DIGITS[n % 10] : ""}`}页`;

export interface Page extends Chapter { no: number; /** 第二页 */ ordinal: string; /** 这一页的实验 */ tries: string[] }
interface Numbered { chapter: Page; /** 不带章名的名字 */ id: string; /** 带章名的 */ key: string; no: string }

export function makeBook(list: readonly Chapter[]) {
  const pages: Page[] = list.map((c, i) => ({ ...c, no: i + 1, ordinal: ordinal(i + 1), tries: Object.keys(c.figures).filter((f) => f in c.checks).map((f) => `${c.id}/${f}`) }));
  const page = (id: string) => pages.find((p) => p.id === id);
  const find = <T,>(key: string, part: (c: Chapter) => Record<string, T>): (Numbered & { is: T }) | undefined => {
    const [home, id] = key.split("/") as [string, string], chapter = page(home), all = chapter && part(chapter), is = all?.[id];
    return is === undefined ? undefined : { chapter: chapter!, id, key, no: `${chapter!.no}.${Object.keys(all!).indexOf(id) + 1}`, is };
  };
  const must = <T,>(x: T | undefined, key: string): T => { if (x === undefined) throw new Error(`没有 ${key}`); return x; };
  const said = new Map<string, string>();
  return {
    pages, page: (id: string) => must(page(id), id), has: (id: string) => !!page(id),
    eq: (key: string) => { const { is, ...at } = must(find<Equation>(key, (c) => c.equations), key); return { ...at, ...is }; },
    fig: (key: string) => { const { is, ...at } = must(find<Fig>(key, (c) => c.figures), key); return { ...at, ...is }; },
    hasEq: (key: string) => !!find(key, (c) => c.equations), hasFig: (key: string) => !!find(key, (c) => c.figures),
    sym: (key: string): Sym => must(find<Sym>(key, (c) => c.symbols), key).is,
    /** 这个字母的定义画在哪张图里；没有画、或者这一章还没有登记，就是空 */
    drawn: (key: string) => { const [home, id] = key.split("/") as [string, string], to = page(home)?.drawn?.[id]; if (typeof to !== "string") return undefined; const at = to.includes("/") ? to : `${home}/${to}`, { is, ...rest } = must(find<Fig>(at, (c) => c.figures), at); return { ...rest, ...is }; },
    check: (key: string) => must(find(key, (c) => c.checks), key).is,
    trial: (key: string) => must(find(key, (c) => c.trials ?? {}), key).is,
    /** 正文里写出来的样子，算过就记住 */
    quote: (key: string) => { let x = said.get(key); if (x === undefined) said.set(key, (x = must(find(key, (c) => c.numbers), key).is())); return x; },
    /** 各章对小模型的改动，按阅读的先后 */
    terms: pages.flatMap((p): (Term & { id: string })[] => (p.model ? [{ id: p.id, ...p.model }] : [])),
  };
}
export const BOOK = makeBook((chapterNames() as ChapterId[]).map((id) => ALL[id]));

/** 一段公式里用到了哪些字母，按出现的先后 */
export function symbolsIn(tex: string, c: Chapter): string[] {
  const out = new Set<string>();
  for (const [, name] of tex.matchAll(/\\v([A-Za-z]+)/g)) if (name! in c.symbols) out.add(`${c.id}/${name}`);
  return [...out];
}
