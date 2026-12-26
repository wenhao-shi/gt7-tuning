import { useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Room } from "./room.tsx";

/** 滑块。蓝色刻度是原来的位置，红色是从那里动了多少 */
export function Range({ name, of, value, from, min, max, step, show, onChange, disabled }: {
  name: ReactNode; /** 它拖的是哪个量，比如 "arb/th"：拖的时候图里的这个量亮起来 */ of?: string; value: number; /** 原来在哪里。不写就没有刻度 */ from?: number; min: number; max: number; step: number; show: (x: number) => string; onChange: (x: number) => void; disabled?: boolean;
}) {
  const id = useId(), at = (x: number) => `${((x - min) / (max - min)) * 100}%`;
  return (
    <div className="range" data-of={of} data-from={from !== undefined || undefined} style={{ "--at": at(value), "--from": at(from ?? min), "--f": ((from ?? min) - min) / (max - min) } as CSSProperties}>
      <label htmlFor={id}>{name}</label><output htmlFor={id}>{show(value)}</output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={show(value)} disabled={disabled} onChange={(e) => onChange(e.currentTarget.valueAsNumber)} />
    </div>
  );
}

/** 图里的几个读数 */
export const Reads = ({ children }: { children: ReactNode }) => <dl className="reads">{children}</dl>;
export const Read = ({ name, was, children }: { name: ReactNode; /** 原来是多少 */ was?: ReactNode; children: ReactNode }) => <div><dt>{name}</dt><dd>{children}{was !== undefined && <small>{was}</small>}</dd></div>;

/** 容器有多宽，图就画多宽，字的大小不随图缩放 */
export function useWidth(start = 720) {
  const ref = useRef<HTMLDivElement>(null), room = useContext(Room), [w, setW] = useState(room?.w ?? start);
  // 装上就先量一次：等 ResizeObserver 来说，页面已经按错的高度滚过了，“后退”会停错地方
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const set = (now: number) => { if (now > 0) setW(Math.round(now)); }, o = new ResizeObserver(([e]) => set(e!.contentRect.width));
    set(el.clientWidth); o.observe(el); return () => o.disconnect();
  }, []);
  return [ref, w] as const;
}

/** 在不在屏幕里 */
export function useSeen<E extends Element = HTMLDivElement>(margin = "0px") {
  const ref = useRef<E>(null), [seen, setSeen] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const o = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { rootMargin: margin }); o.observe(el); return () => o.disconnect(); }, [margin]);
  return [ref, seen] as const;
}
