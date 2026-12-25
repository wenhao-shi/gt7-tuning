import { create } from "zustand";
import type { FigId } from "./equations.ts";
import { START, type Learn } from "./reader.ts";

const KEY = "tuning-lab.learn.1";
function saved(): Learn {
  try { return { ...START, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Learn>) }; } catch { return START; }
}
export const useLearn = create<Learn>(saved);
let later: ReturnType<typeof setTimeout> | undefined;
// 拖动时不必每一下都写
useLearn.subscribe((s) => { clearTimeout(later); later = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 存不了就算了，只是下次要重来 */ } }, 300); });

export const put = (x: Partial<Learn>) => useLearn.setState(x);
export const pass = (id: FigId) => useLearn.setState((s) => (s.passed[id] ? s : { passed: { ...s.passed, [id]: true } }));
