import { create } from "zustand";
import { BOOK, type ChapterId, type Hands, type TryId } from "./book.ts";

/** 读者的进度 */
export interface Learn {
  /** 每个实验猜的是第几个；SKIP 是没猜就打开了 */
  guess: Record<string, number>;
  /** 检查过了没有 */
  passed: Record<string, boolean>;
  /** 每一章手上的数。前一个实验的结果就是后一个的起点，后面的章也看得到 */
  hands: Record<string, object>;
}
export const SKIP = -1;
export const fresh = (): Learn => ({ guess: {}, passed: {}, hands: Object.fromEntries(BOOK.pages.map((p) => [p.id, p.start])) });

const KEY = "tuning-lab.learn.2";
function saved(): Learn {
  const now = fresh();
  try {
    const old = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Learn>;
    // 存着的可能是旧版本：少了的数用起点补上，已经没有的章不要
    return { guess: { ...old.guess }, passed: { ...old.passed }, hands: Object.fromEntries(Object.entries(now.hands).map(([id, start]) => [id, { ...start, ...old.hands?.[id] }])) };
  } catch { return now; }
}
export const useLearn = create<Learn>(saved);
let later: ReturnType<typeof setTimeout> | undefined;
// 拖动时不必每一下都写
useLearn.subscribe((s) => { clearTimeout(later); later = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 存不了就算了，只是下次要重来 */ } }, 300); });

/** 某一章手上的数。自己的章读和改；别的章只读 */
export function hands<C extends ChapterId>(id: C) {
  const of = (s: Learn) => s.hands[id] as Hands<C>;
  return {
    use: <T,>(pick: (h: Hands<C>, s: Learn) => T) => useLearn((s) => pick(of(s), s)),
    put: (x: Partial<Hands<C>>) => useLearn.setState((s) => ({ hands: { ...s.hands, [id]: { ...of(s), ...x } } })),
  };
}
export const usePassed = (id: TryId) => useLearn((s) => !!s.passed[id]);
export const guess = (id: string, i: number) => useLearn.setState((s) => ({ guess: { ...s.guess, [id]: i } }));
export const pass = (id: string) => useLearn.setState((s) => (s.passed[id] ? s : { passed: { ...s.passed, [id]: true } }));
