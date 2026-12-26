/*
 * 读到哪里，图就做到哪里。
 * 滚动时每一帧都在变的数不经过 React：画图的元素自己来登记，有了新的数就直接写进 DOM。
 * 先把所有位置量完再一起写，免得一边写一边逼浏览器重排。
 */
/** 一张图的进度。-1 是还没开始，0 是第一段，1 是第二段……中间是过渡 */
export interface Scrub { readonly t: number; set: (t: number) => void; on: (draw: (t: number) => void) => () => void }
export function makeScrub(t = 0): Scrub {
  const draws = new Set<(t: number) => void>();
  return { get t() { return t; }, set: (to) => { if (to === t) return; t = to; draws.forEach((f) => f(t)); }, on: (f) => { draws.add(f); return () => void draws.delete(f); } };
}

/** 在 a 到 b 之间从 0 平滑地走到 1，两头停住 */
export const ramp = (t: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
/** 每一段前后都停一会儿，读的时候图不动；走过一半的那一截才变 */
export const hold = (raw: number) => { const i = Math.floor(raw); return i + ramp(raw - i, 0.28, 0.72); };
/** 依次经过几个值：path(t, [a, b, c]) 在第 0、1、2 段是 a、b、c；before 是还没开始时的值 */
export const path = (t: number, stops: readonly number[], before = stops[0]!) => { const at = (i: number) => (i < 0 ? before : stops[Math.min(i, stops.length - 1)]!), i = Math.floor(t), u = t - i; return at(i) + (at(i + 1) - at(i)) * u; };
/** 从第 i 段起看得见；到第 i 段为止看得见。旧的在半路之前就没了，新的过了半路才出来，两段的字不会同时出现 */
export const since = (t: number, i: number) => ramp(t, i - 0.45, i - 0.1), until = (t: number, i: number) => 1 - ramp(t, i + 0.1, i + 0.45);
/** 第 from 段到第 to 段看得见 */
export const during = (t: number, from: number, to = from) => since(t, from) * until(t, to);

/** 各段的中线在哪里，正在读的那条线在哪里：读到第几段。第一段还差 before 才到的时候是 -1 */
export function progress(mids: readonly number[], line: number, before: number): number {
  const n = mids.length;
  if (line <= mids[0]!) return Math.max(-1, (line - mids[0]!) / before);
  for (let i = 1; i < n; i++) if (line < mids[i]!) return i - 1 + (line - mids[i - 1]!) / (mids[i]! - mids[i - 1]!);
  return n - 1;
}

interface Watch<T = any> { read: () => T; write: (x: T) => void }
const all = new Set<Watch>();
let frame = 0;
const run = () => { frame = 0; const got = [...all].map((w) => [w, w.read()] as const); for (const [w, x] of got) w.write(x); };
export const refresh = () => { frame ||= requestAnimationFrame(run); };
/** 页面滚动或者变了大小，就量一次、写一次 */
export function onScroll<T>(w: Watch<T>) {
  if (!all.size) { addEventListener("scroll", refresh, { passive: true }); addEventListener("resize", refresh); }
  all.add(w); refresh();
  return () => { all.delete(w); if (!all.size) { removeEventListener("scroll", refresh); removeEventListener("resize", refresh); } };
}
