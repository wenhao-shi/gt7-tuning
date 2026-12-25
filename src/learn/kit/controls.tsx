import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** 滑块。蓝色刻度是原来的位置，红色是从那里动了多少 */
export function Range({ name, value, from, min, max, step, show, onChange, disabled }: {
  name: ReactNode; value: number; /** 原来在哪里。不写就没有刻度 */ from?: number; min: number; max: number; step: number; show: (x: number) => string; onChange: (x: number) => void; disabled?: boolean;
}) {
  const id = useId(), at = (x: number) => `${((x - min) / (max - min)) * 100}%`;
  return (
    <div className="range" data-from={from !== undefined || undefined} style={{ "--at": at(value), "--from": at(from ?? min), "--f": ((from ?? min) - min) / (max - min) } as CSSProperties}>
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
  const ref = useRef<HTMLDivElement>(null), [w, setW] = useState(start);
  useEffect(() => { const el = ref.current; if (!el) return; const o = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width))); o.observe(el); return () => o.disconnect(); }, []);
  return [ref, w] as const;
}

/** 在不在屏幕里 */
export function useSeen(margin = "0px") {
  const ref = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const o = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { rootMargin: margin }); o.observe(el); return () => o.disconnect(); }, [margin]);
  return [ref, seen] as const;
}
