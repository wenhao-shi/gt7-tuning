import type { ReactNode } from "react";
import { Plot, type Frame } from "../../kit/plot.tsx";
import { hz, type Root } from "./eigen.ts";

/** 图上的一块：左边画到每秒 −10，上下从 2.5 到 5.5 赫兹。车身慢晃的特征值从 5% 到 150% 都在里面，车轮的都在外面 */
export const REGION = { left: 10, low: 2.5, high: 5.5 };
export const inside = (s: Root) => s.re >= -REGION.left && hz(s) >= REGION.low && hz(s) <= REGION.high && s.im > 0;

/** 把车身慢晃的特征值画成一个点。往左，消失得越快；往上，来回得越快。共轭的一对只画上面一个 */
export function Plane({ label, now, was, trail, height, children }: {
  label: string;
  /** 红点：现在的 */
  now: readonly Root[];
  /** 蓝圈：原始的 */
  was: readonly Root[];
  /** 阻尼从小调到大时走过的路 */
  trail: readonly (readonly Root[])[];
  height?: number;
  children?: (f: Frame) => ReactNode;
}) {
  return (
    <Plot label={label} height={height} x={{ min: -REGION.left, max: 0.4, ticks: [-10, -5, 0], name: "消失得多快（1/s）", show: (x) => String(x).replace("-", "−") }} y={{ min: REGION.low, max: REGION.high, ticks: [3, 4, 5], name: "车身每秒来回几次（Hz）" }}>
      {(f) => {
        const at = (s: Root) => `${f.X(s.re).toFixed(1)} ${f.Y(hz(s)).toFixed(1)}`, dot = (cls: string, r: number) => (s: Root) => <circle key={cls} className={cls} cx={f.X(s.re)} cy={f.Y(hz(s))} r={r} />;
        return <>
          <path className="line soft" d={trail.flatMap((all) => all.filter(inside)).map((s, i) => `${i ? "L" : "M"}${at(s)}`).join("")} />
          {children?.(f)}
          {was.filter(inside).map(dot("was", 6))}{now.filter(inside).map(dot("now", 5))}
        </>;
      }}
    </Plot>
  );
}
