import { useEffect, useState } from "react";

/*
 * 要算好一阵子的东西：页面打开以后，趁空闲一样一样地算，读到那里时已经算好。
 * 算过的由 model.ts 自己记住，这里只管次序，不存结果。
 */
type Job = () => void;
const jobs: Job[] = [];
let going = false;
const idle = (f: (left: () => number) => void) => (typeof requestIdleCallback === "function" ? requestIdleCallback((d) => f(() => d.timeRemaining()), { timeout: 40 }) : setTimeout(() => f(() => 0), 16));
function run(left: () => number) {
  do jobs.shift()?.(); while (jobs.length && left() > 12);
  if (jobs.length) idle(run); else going = false;
}
/** 排队；first 是读者正等着的，插到最前面。返回的函数让还没有轮到的不算了 */
export function soon(all: readonly Job[], first = false) {
  if (first) jobs.unshift(...all); else jobs.push(...all); if (!going && jobs.length) { going = true; idle(run); }
  return () => { for (const j of all) { const i = jobs.indexOf(j); if (i >= 0) jobs.splice(i, 1); } };
}
/** 一样一样地算 count 样。返回已经算好几样 */
export function useSoon(count: number, make: (i: number) => void) {
  const [n, setN] = useState(0);
  useEffect(() => soon(Array.from({ length: count }, (_, i) => () => { make(i); setN(i + 1); })), []);
  return n;
}
