import type { ReactNode } from "react";
import { Plot, type Frame } from "../../kit/plot.tsx";
import { hz, type Root } from "./eigen.ts";

/**
 * 把特征值画在一张图上。往左，消失得越快；往上，来回得越快；贴着底边的不来回。
 * 共轭的一对只画上面一个。超出左边的画成边上的一个箭头，蓝的和红的都超出时并排放。
 */
export function Plane({ label, now, was = [], trail = [], left = 130, top = 20, height, children }: {
  label: string;
  /** 红点：现在的 */
  now: readonly Root[];
  /** 蓝圈：原始的 */
  was?: readonly Root[];
  /** 从小调到大时，特征值走过的路 */
  trail?: readonly (readonly Root[])[];
  /** 左边画到每秒多少，上边画到几赫兹 */
  left?: number; top?: number; height?: number;
  children?: (f: Frame) => ReactNode;
}) {
  const shown = (all: readonly Root[]) => all.filter((s) => s.im >= 0), step = left > 100 ? 40 : left > 40 ? 20 : 5;
  const ticks = Array.from({ length: Math.floor(left / step) + 1 }, (_, i) => -i * step), high = Array.from({ length: Math.floor(top / 5) + 1 }, (_, i) => i * 5);
  return (
    <Plot label={label} height={height} x={{ min: -left, max: left * 0.03, ticks, name: "消失得多快（1/s）", show: (x) => String(x).replace("-", "−") }} y={{ min: 0, max: top, ticks: high, name: "每秒来回几次（Hz）" }}>
      {(f) => {
        const { X, Y } = f, far = (all: readonly Root[]) => shown(all).filter((s) => s.re < -left), dot = (cls: string, r: number) => (s: Root, i: number) => s.re >= -left ? <circle key={`${cls}${i}`} className={cls} cx={X(s.re)} cy={Y(hz(s))} r={r} /> : <path key={`${cls}${i}`} className={cls === "now" ? "off now" : "off"} d={`M${X(-left) + 9 + (cls === "now" && far(was).some((o) => Math.abs(Y(hz(o)) - Y(hz(s))) < 12) ? 11 : 0)} ${Y(hz(s)) - 5}l-9 5l9 5`} />;
        return <>
          {trail.flatMap((all, i) => shown(all).filter((s) => s.re >= -left).map((s, j) => <circle key={`${i}/${j}`} className="path" cx={X(s.re)} cy={Y(hz(s))} r={1.6} />))}
          {children?.(f)}
          {shown(was).map(dot("was", 5.5))}{shown(now).map(dot("now", 5))}
        </>;
      }}
    </Plot>
  );
}
