import { create } from "zustand";
import { BOOK, type ChapterId, type Hands } from "./book.ts";

/** 读者手上的东西 */
export interface Learn {
  /** 每一章手上的数。前一个实验的结果就是后一个的起点，后面的章也看得到 */
  hands: Record<string, object>;
}
export const fresh = (): Learn => ({ hands: Object.fromEntries(BOOK.pages.map((p) => [p.id, p.start])) });

const KEY = "tuning-lab.learn.2";
export function saved(): Learn {
  const now = fresh();
  try {
    const old = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Learn>;
    // 存着的可能是旧版本：少了的数用起点补上，已经没有的章和别的东西不要，出了滑块范围的由那一章拉回来
    return { hands: Object.fromEntries(BOOK.pages.map(({ id, start, tidy = (x) => x }) => [id, tidy({ ...start, ...old.hands?.[id] })])) };
  } catch { return now; }
}
export const useLearn = create<Learn>(saved);
let later: ReturnType<typeof setTimeout> | undefined;
/** 还没写的马上写。没有要写的就什么也不做，免得盖掉另一个标签页刚写的 */
export function flush() {
  if (later === undefined) return;
  clearTimeout(later); later = undefined;
  try { localStorage.setItem(KEY, JSON.stringify(useLearn.getState())); } catch { /* 存不了就算了，只是下次要重来 */ }
}
// 拖动时不必每一下都写；翻走、刷新、去实验室的时候，剩下的那一下不能丢
useLearn.subscribe(() => { clearTimeout(later); later = setTimeout(flush, 300); });
if (typeof window !== "undefined") { addEventListener("pagehide", flush); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); }); }

/** 某一章手上的数。自己的章读和改；别的章只读 */
export function hands<C extends ChapterId>(id: C) {
  const of = (s: Learn) => s.hands[id] as Hands<C>;
  return {
    use: <T,>(pick: (h: Hands<C>, s: Learn) => T) => useLearn((s) => pick(of(s), s)),
    put: (x: Partial<Hands<C>>) => useLearn.setState((s) => ({ hands: { ...s.hands, [id]: { ...of(s), ...x } } })),
  };
}
