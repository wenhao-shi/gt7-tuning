import type { ReactNode } from "react";
import { useWidth } from "./controls.tsx";

export interface Frame { w: number; h: number; X: (x: number) => number; Y: (y: number) => number; /** 把一个函数画成路径 */ curve: (f: (x: number) => number, from?: number, to?: number, points?: number) => string }
interface Axis { min: number; max: number; ticks: number[]; name: string; show?: (x: number) => string }

/** 一张坐标图：一根横轴、一根纵轴，刻度很淡。children 拿到换算函数后自己画线 */
export function Plot({ label, height = 280, x, y, children }: { label: string; height?: number; x: Axis; y: Axis; children: (f: Frame) => ReactNode }) {
  const [ref, w] = useWidth(), L = 46, R = 14, T = 26, B = 40, h = height;
  const X = (v: number) => L + ((v - x.min) / (x.max - x.min)) * (w - L - R), Y = (v: number) => h - B - ((v - y.min) / (y.max - y.min)) * (h - T - B);
  const curve: Frame["curve"] = (f, from = x.min, to = x.max, points = 80) => Array.from({ length: points + 1 }, (_, i) => { const v = from + ((to - from) * i) / points; return `${i ? "L" : "M"}${X(v).toFixed(1)} ${Y(f(v)).toFixed(1)}`; }).join("");
  return (
    <div ref={ref} className="plot">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
        <g className="axis">
          {y.ticks.map((t) => <g key={t}><path d={`M${L} ${Y(t)}H${w - R}`} /><text x={L - 8} y={Y(t) + 4} textAnchor="end">{(y.show ?? String)(t)}</text></g>)}
          {x.ticks.map((t) => <g key={t}><path d={`M${X(t)} ${h - B}v5`} /><text x={X(t)} y={h - B + 19} textAnchor="middle">{(x.show ?? String)(t)}</text></g>)}
          <path className="base" d={`M${L} ${h - B}H${w - R}`} />
          <text x={L} y={14}>{y.name}</text><text x={w - R} y={h - 5} textAnchor="end">{x.name}</text>
        </g>
        {children({ w, h, X, Y, curve })}
      </svg>
    </div>
  );
}

/** 箭头。尖端在 (x2, y2) */
export function Arrow({ x1, y1, x2, y2, className = "", children }: { x1: number; y1: number; x2: number; y2: number; className?: string; children?: ReactNode }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 3) return null;
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len, s = Math.min(9, len), bx = x2 - ux * s, by = y2 - uy * s;
  return <g className={`arrow ${className}`}><path d={`M${x1} ${y1}L${bx} ${by}`} /><path className="tip" d={`M${x2} ${y2}L${bx - uy * s * 0.45} ${by + ux * s * 0.45}L${bx + uy * s * 0.45} ${by - ux * s * 0.45}Z`} />{children}</g>;
}
