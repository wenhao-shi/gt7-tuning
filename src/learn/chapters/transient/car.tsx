import type { ReactNode } from "react";
import { A, line, type Live, type P2, Show, Turn, Vec } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { REF } from "../../model/reference.ts";
import { ARM } from "../ballast/index.ts";

/*
 * 这一章反复用的几样：从上面看的车和坐标图。
 * 车头朝上，左转，弯心在左；角度从正上方量起，往左（逆时针）为正，和 model.ts 的正方向一样。角度的单位在这里都是度。
 */
export const { Mark, of } = kit("transient");
export type F = (t: number) => number;
export const val = <T,>(x: Live<T>, t: number): T => (typeof x === "function" ? (x as (t: number) => T)(t) : x);
export const rad = (deg: number) => (deg * Math.PI) / 180;
/** 从 p 朝 deg 的方向走 d */
export const go = ([x, y]: P2, deg: number, d: number): P2 => [x - Math.sin(rad(deg)) * d, y - Math.cos(rad(deg)) * d];
/** 从正上方量起的角度，换成 kit/draw.tsx 里从右边量起的 */
export const up = (deg: number) => rad(90 + deg);

/** 车绕哪一点转：重心，还是后轴 */
type Pin = "g" | "r";
/** 前轴、后轴、重心各在哪里 */
export const ends = (at: P2, head: number, k: number, pin: Pin = "g") => { const g = pin === "g" ? at : go(at, head, ARM.r * k); return { f: go(g, head, ARM.f * k), r: go(g, head, -ARM.r * k), g }; };

/** 一辆车：很淡的车身，前后各一个轮子，中间一根杆，两头各一团质量。k 是一米几格 */
export function Car({ at, k, head = 0, steer = 0, pin = "g", tone = "", masses = true, shell = true, four }: { at: Live<P2>; k: Live<number>; head?: Live<number>; steer?: Live<number>; pin?: Pin; /** a 是原始，b 是现在，ghost 是稳稳过弯时的样子 */ tone?: "" | "a" | "b" | "ghost"; masses?: boolean; shell?: boolean; /** 真车的四个轮子有多看得见 */ four?: F }) {
  const y0 = pin === "g" ? 0 : -ARM.r, f = y0 - ARM.f, r = y0 + ARM.r, w = 0.92, half = REF.track / 2;
  const tyre = (x: number, y: number) => <rect className="wheel" x={x - 0.13} y={y - 0.33} width={0.26} height={0.66} rx={0.06} />;
  return (
    <A as="g" className={`car ${tone}`} transform={(t: number) => `translate(${val(at, t).map((x) => x.toFixed(1)).join(" ")}) rotate(${(-val(head, t)).toFixed(2)}) scale(${val(k, t).toFixed(2)})`}>
      {shell && <path className="shell" d={`M${-w} ${f - 0.45}Q${-w} ${f - 0.95} 0 ${f - 1}Q${w} ${f - 0.95} ${w} ${f - 0.45}V${r + 0.55}Q${w} ${r + 0.8} ${w - 0.25} ${r + 0.8}H${0.25 - w}Q${-w} ${r + 0.8} ${-w} ${r + 0.55}Z`} />}
      {four && <Show on={four}>{[f, r].map((y) => [-half, half].map((x) => <g key={`${x}${y}`} className="four">{tyre(x, y)}</g>))}</Show>}
      <path className="rodline" d={`M0 ${f}V${r}`} />
      <A as="g" transform={(t: number) => `translate(0 ${f}) rotate(${(-val(steer, t)).toFixed(2)})`}>{tyre(0, 0)}</A>{tyre(0, r)}
      {masses && tone !== "ghost" && <><circle className="lump" cx={0} cy={f} r={0.12} /><circle className="lump" cx={0} cy={r} r={0.12} /></>}
    </A>
  );
}
/** 一个方向：从 p 起一条虚线 */
export const Ray = ({ from, deg, long, className = "span dash" }: { from: Live<P2>; deg: Live<number>; long: number; className?: string }) => <A className={className} d={(t: number) => { const p = val(from, t); return line(p, go(p, val(deg, t), long)); }} />;
/** 正在走的方向和快慢 */
export const Way = ({ from, deg, long, className }: { from: Live<P2>; deg: Live<number>; long: number; className?: string }) => <Vec className={className} from={from} to={(t) => { const p = val(from, t); return go(p, val(deg, t), long); }} />;
/** 从一个方向量到另一个方向的角，箭头是正方向 */
export const Bend = ({ at, r, from, to, className }: { at: Live<P2>; r: number; from: Live<number>; to: Live<number>; className?: string }) => <Turn at={at} r={r} from={(t) => up(val(from, t))} to={(t) => up(val(to, t))} className={className} />;
/** 一直都在的一句：往哪边转 */
export const Inside = ({ x = 18, y = 30, on }: { x?: number; y?: number; on?: F }) => <Show on={on}><text x={x} y={y} className="dim">← 弯心<tspan className="say-more">在这边（左转）</tspan></text></Show>;

/** 画布里的一张坐标图：x、y 是格子里的位置，xs、ys 是刻度 */
export function chart([x0, x1]: P2, [y0, y1]: P2, [a0, a1]: P2, [b0, b1]: P2) {
  const X = (v: number) => x0 + ((v - a0) / (a1 - a0)) * (x1 - x0), Y = (v: number) => y0 - ((v - b0) / (b1 - b0)) * (y0 - y1);
  return { X, Y, x0, x1, y0, y1, curve: (f: F, from = a0, to = a1, n = 90) => line(...Array.from({ length: n + 1 }, (_, i): P2 => { const v = from + ((to - from) * i) / n; return [X(v), Y(f(v))]; })) };
}
type Chart = ReturnType<typeof chart>;
export function Grid({ c, xs, ys, name, side, zero }: { c: Chart; xs: [number, string][]; ys: [number, string][]; name?: ReactNode; side?: ReactNode; /** 横轴画在哪个值上，不写就在底下 */ zero?: number }) {
  const base = zero === undefined ? c.y0 : c.Y(zero);
  return (
    <g className="axis">
      {ys.map(([v, t]) => <g key={v}><path d={line([c.x0, c.Y(v)], [c.x1, c.Y(v)])} /><text x={c.x0 - 8} y={c.Y(v) + 5} textAnchor="end">{t}</text></g>)}
      {xs.map(([v, t]) => <g key={v}><path className="base" d={line([c.X(v), c.y0], [c.X(v), c.y0 + 6])} /><text x={c.X(v)} y={c.y0 + 26} textAnchor="middle">{t}</text></g>)}
      <path className="base" d={line([c.x0, c.y1], [c.x0, c.y0]) + line([c.x0, base], [c.x1, base])} />
      {side && <text x={c.x0} y={c.y1 - 14}>{side}</text>}{name && <text x={c.x1} y={c.y0 + 52} textAnchor="end">{name}</text>}
    </g>
  );
}
