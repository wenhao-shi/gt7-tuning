import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { At } from "./Beside.tsx";
import { makeScrub, onScroll, type Scrub } from "./scrub.ts";

/*
 * 会放的画面。
 * 滚动只决定看哪一段，不推着时间走；读到那一屏才放，离开就停。
 * 时间放在 React 之外：每一帧直接写进 DOM，或者叫醒三维画面，不重新渲染。
 */

/** 这一段画面自己的钟。t 是动作真正过了几秒，放慢几倍不影响它 */
export type Clock = Scrub;
const Time = createContext<Clock>(makeScrub());
export const useClock = () => useContext(Time);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 往前走 dt 秒（真实的时间）。放到头停 hold 秒再从头来；hold 是 0 就直接接上，给一直重复的动作用。wait 是还要停多久 */
export function advance({ t, wait }: { t: number; wait: number }, dt: number, length: number, slow: number, hold: number) {
  if (wait > 0) return wait > dt ? { t, wait: wait - dt } : { t: 0, wait: 0 };
  const to = t + dt / slow;
  return to < length ? { t: to, wait: 0 } : hold > 0 ? { t: length, wait: hold } : { t: to % length, wait: 0 };
}

/** 每一屏不一样的数写成 (第几屏) => 值 */
type ByStep = number | ((step: number) => number);
const pick = (x: ByStep, step: number) => (typeof x === "function" ? x(step) : x);

/**
 * 一段会放的画面，下面带播放键和可以拖的时间。放在 Beside 的 picture 里、放在 Explore 里都一样。
 * 里面的图用 InTime 包住要动的部分；三维画面用 useClock() 拿到钟，在 useFrame 里读 clock.t，用 clock.on(invalidate) 叫醒它。
 * 原来的和改后的都读同一个钟，所以随时停下来都能比。
 */
export function Play({ name, length, rest, slow = 1, hold = 0.9, steps, children }: {
  /** 时间从哪里算起，比如“松手以后” */
  name: string;
  /** 动作一共几秒 */
  length: ByStep;
  /** 不放的时候停在第几秒：选最能说明问题的那一刻 */
  rest: ByStep;
  /** 放慢几倍 */
  slow?: ByStep;
  /** 放到头停几秒再从头来。一直重复的动作写 0 */
  hold?: number;
  /** Beside 里只有这几屏会放，别的屏上收起播放键。不写就是都放 */
  steps?: readonly number[];
  children: ReactNode;
}) {
  const at = useContext(At), step = () => Math.max(0, Math.round(at.t)), box = useRef<HTMLDivElement>(null), slider = useRef<HTMLInputElement>(null), out = useRef<HTMLOutputElement>(null);
  const [clock] = useState(() => makeScrub(pick(rest, step()))), [on, setOn] = useState(false), [shown, setShown] = useState(step);
  const plays = (i: number) => !steps || steps.includes(i), now = useRef({ on, here: false, wait: 0, frame: 0, last: 0, step: shown, length, slow, hold });
  Object.assign(now.current, { length, slow, hold });
  /** 该放就放，不该放就停 */
  const run = () => {
    const s = now.current, go = s.on && s.here && plays(s.step);
    if (!go) { cancelAnimationFrame(s.frame); s.frame = 0; return; }
    if (s.frame) return;
    s.last = performance.now();
    // 标签页切走时浏览器自己不再叫，回来时那一大步不算
    const tick = (time: number) => { const next = advance({ t: clock.t, wait: s.wait }, Math.min(Math.max(0, time - s.last) / 1000, 0.05), pick(s.length, s.step), pick(s.slow, s.step), s.hold); s.last = time; s.wait = next.wait; clock.set(next.t); s.frame = requestAnimationFrame(tick); };
    s.frame = requestAnimationFrame(tick);
  };
  const want = (x: boolean) => { now.current.on = x; setOn(x); run(); };
  useLayoutEffect(() => {
    const show = (t: number) => { slider.current!.value = String(t); const say = `${t.toFixed(2)} 秒`; out.current!.textContent = say; if (!now.current.frame) slider.current!.setAttribute("aria-valuetext", say); };
    if (!calm()) clock.set(0);
    show(clock.t); return clock.on(show);
  }, [clock]);
  useEffect(() => {
    if (!calm()) want(true);
    const home = box.current!.closest<HTMLElement>(".beside") ?? box.current!.closest<HTMLElement>("[data-block]") ?? box.current!;
    // 换到另一屏，那里的动作从头放；不放的话停到那一屏最能说明问题的一刻
    const turn = () => { const s = now.current, i = step(); if (i === s.step) return; s.step = i; setShown(i); s.wait = 0; if (plays(i)) clock.set(s.on ? 0 : pick(rest, i)); run(); };
    const unturn = at.on(turn), off = onScroll({
      read: () => { const r = home.getBoundingClientRect(), line = innerHeight / 2; return { here: r.top <= line && r.bottom > line }; },
      write: ({ here }) => {
        now.current.here = here; turn(); run();
      },
    });
    return () => { unturn(); off(); now.current.here = false; run(); };
  }, [clock, at]);
  const long = pick(length, shown), late = pick(slow, shown);
  return (
    <Time value={clock}>
      <div className="playing" ref={box}>
        {children}
        <div className="player" role="group" aria-label={`播放：${name}`} data-off={!plays(shown) || undefined}>
          <button type="button" onClick={() => want(!on)} aria-label={on ? "暂停" : "播放"} title={on ? "暂停" : "播放"}><svg viewBox="0 0 12 12" aria-hidden="true">{on ? <path d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" /> : <path d="M2.5 1l8 5l-8 5z" />}</svg></button>
          <span>{name}</span>
          {/* 拖到哪一刻就停在哪一刻，方便比；接着放再按一下播放 */}
          <input ref={slider} type="range" min={0} max={long} step={long / 200} defaultValue={clock.t} aria-label={`${name}的时间`} onInput={(e) => { now.current.wait = 0; if (now.current.on) want(false); clock.set(e.currentTarget.valueAsNumber); }} />
          <output ref={out}>{clock.t.toFixed(2)} 秒</output><small>{late === 1 ? "和真的一样快" : <>放慢 <data value={late}>{late}</data> 倍</>}</small>
        </div>
      </div>
    </Time>
  );
}

/**
 * 包在里面的图，(t) => 值 里的 t 换成时间（秒）。kit/draw.tsx 的 A、Vec、Span、Mark……都照常用。
 * 还要看读到第几屏的，在外面先拿 const at = useContext(At)，函数里读 at.t；滚动时它们也会重画。
 */
export function InTime({ children }: { children: ReactNode }) {
  const clock = useClock(), at = useContext(At);
  const [both] = useState((): Scrub => ({ get t() { return clock.t; }, set: clock.set, on: (f) => { const g = () => f(clock.t), a = clock.on(g), b = at.on(g); return () => { a(); b(); }; } }));
  return <At value={both}>{children}</At>;
}

/** 每走一步做一件事，直接改 DOM。先立刻做一次 */
export function useTick(draw: (t: number) => void) {
  const clock = useClock(), last = useRef(draw); last.current = draw;
  useLayoutEffect(() => clock.on((t) => last.current(t)), [clock]);
  useLayoutEffect(() => { draw(clock.t); });
}
/** 跟着时间变的几个字，放在图里（tspan）或者网页里 */
export function Says({ as: Tag = "tspan", children }: { as?: "tspan" | "span" | "output"; children: (t: number) => string }) {
  const el = useRef<HTMLElement & SVGTSpanElement>(null), clock = useClock();
  useTick((t) => { el.current!.textContent = children(t); });
  return <Tag ref={el as never}>{children(clock.t)}</Tag>;
}
