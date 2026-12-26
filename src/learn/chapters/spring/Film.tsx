import { useEffect, useRef, useState, type ReactNode } from "react";
import { makeScrub, type Scrub } from "../../kit/scrub.ts";

const CALM = "(prefers-reduced-motion: reduce)";
/** 放到头以后停多久再从头来，秒 */
const PAUSE = 0.7;
/**
 * 会放的画面。画面只看 clock 这一刻是几秒，滚动不推它：
 * 读到这一屏、画面也看得见的时候才走，离开就停在原处；可以暂停，可以拖到哪一刻。
 * 系统设成“减少动态效果”时不自己放，停在 still。slow 是放慢几倍。
 */
export function Film({ length, still, slow, children }: { length: number; still: number; slow: number; children: (clock: Scrub) => ReactNode }) {
  const [clock] = useState(() => makeScrub(still)), [want, setWant] = useState(true), [here, setHere] = useState(false), box = useRef<HTMLDivElement>(null), bar = useRef<HTMLInputElement>(null), said = useRef<HTMLOutputElement>(null);
  useEffect(() => { const q = matchMedia(CALM), rest = () => { if (q.matches) { setWant(false); clock.set(still); } }; rest(); q.addEventListener("change", rest); return () => q.removeEventListener("change", rest); }, [clock, still]);
  // 正在读：屏幕正中的那条线落在这一屏里，画面本身也露出一半
  useEffect(() => {
    const el = box.current!, now = [false, false], watch = (i: number, target: Element, options: IntersectionObserverInit) => { const o = new IntersectionObserver((all) => { now[i] = all.at(-1)!.isIntersecting; setHere(now[0]! && now[1]!); }, options); o.observe(target); return o; };
    const all = [watch(0, el.closest(".block, .beside") ?? el, { rootMargin: "-50% 0px -50% 0px" }), watch(1, el, { threshold: 0.5 })];
    return () => all.forEach((o) => o.disconnect());
  }, []);
  useEffect(() => { const show = (t: number) => { bar.current!.value = String(t); said.current!.textContent = `${t.toFixed(2)} s`; }; show(clock.t); return clock.on(show); }, [clock]);
  useEffect(() => {
    if (!here || !want) return;
    let id = 0, last = performance.now(), held = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000; last = now;
      if (clock.t < length) clock.set(Math.min(length, clock.t + dt / slow)); else if ((held += dt) > PAUSE) { held = 0; clock.set(0); }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [here, want, clock, length, slow]);
  return (
    <div className="film" ref={box}>
      {children(clock)}
      <div className="reel">
        <button type="button" onClick={() => setWant(!want)}>{want ? "暂停" : "播放"}</button>
        <input ref={bar} type="range" min={0} max={length} step={0.005} defaultValue={still} aria-label="拖到哪一刻" onInput={(e) => { setWant(false); clock.set(e.currentTarget.valueAsNumber); }} />
        <output ref={said}>{still.toFixed(2)} s</output><small>放慢 {slow} 倍</small>
      </div>
    </div>
  );
}
