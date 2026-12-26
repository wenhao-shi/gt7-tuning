import type { ReactNode } from "react";
import { A, line, Show, type P2 } from "../../kit/draw.tsx";

/*
 * 车的一个角：车身、弹簧和减振器、车轮、轮胎。整章都用这一个样子。
 * 位置都从地面往上量，向上为正；z、y、r 是离开停稳时的位置多少，(t) => 格子数。
 */
export type F = (t: number) => number;
/** 画在哪里：中线 x，地面 y，放大几倍 */
export interface Spot { x: number; y: number; k: number }
const zero: F = () => 0;
/** 停稳时各处有多高：车轮的下沿、上沿，车身的下沿、上沿 */
export const REST = { wheel: 58, top: 104, body: 234, roof: 316 } as const;
/** 弹簧在左，减振器在右，各离中线多远 */
export const SIDE = 34;
export const mid = { wheel: (REST.wheel + REST.top) / 2, body: (REST.body + REST.roof) / 2 };
export const to = ({ x, y, k }: Spot, X: number, up: number): P2 => [x + k * X, y - k * up];
export const coil = (a: P2, b: P2, r: number, n = 9) => { const d = b[1] - a[1], e = Math.min(8, Math.abs(d) * 0.08) * Math.sign(d); return line(a, [a[0], a[1] + e], ...Array.from({ length: n }, (_, i): P2 => [a[0] + (i % 2 ? r : -r), a[1] + e + ((d - 2 * e) * (i + 0.5)) / n]), [b[0], b[1] - e], b); };

/** 减振器：筒固定在下面的 low，活塞杆固定在上面的 high */
export function Strut({ spot, x = SIDE, low, high, className = "strut" }: { spot: Spot; x?: number; low: F; high: F; className?: string }) {
  const LONG = REST.body - REST.top, tube = LONG * 0.56, rod = LONG * 0.7;
  return <g className={className}>
    <A className="tube2" d={(t: number) => { const b = low(t); return line(to(spot, x - 11, b + 8 + tube), to(spot, x - 11, b + 8), to(spot, x + 11, b + 8), to(spot, x + 11, b + 8 + tube)) + line(to(spot, x, b), to(spot, x, b + 8)); }} />
    <A className="rod2" d={(t: number) => { const h = high(t); return line(to(spot, x, h), to(spot, x, h - rod)) + line(to(spot, x - 9, h - rod), to(spot, x + 9, h - rod)); }} />
  </g>;
}

export function Corner({ spot, z = zero, y = zero, r = zero, fixed, damper = true, tone, bare, names, children }: {
  spot: Spot; z?: F; y?: F; r?: F;
  /** 车轮当作不动，只看车身 */
  fixed?: boolean;
  /** 装不装减振器；函数是什么时候看得见 */
  damper?: boolean | F;
  /** a 原始，蓝虚线；b 现在，红线 */
  tone?: "a" | "b";
  /** 只画两个质量的轮廓，叠在别的上面 */
  bare?: boolean;
  /** 写在车身和车轮上的字 */
  names?: [ReactNode, ReactNode];
  children?: ReactNode;
}) {
  const { x, k } = spot, W = 104, w = 58, line2 = (cls: string) => (tone ? `mass ${tone}` : cls);
  return (
    <g className="corner">
      {!bare && <>
        {!fixed && <><A className="ground" d={(t: number) => line(to(spot, -W - 24, r(t)), to(spot, W + 24, r(t)))} /><A className="coil" d={(t: number) => coil(to(spot, 0, r(t)), to(spot, 0, REST.wheel + y(t)), 13 * k, 5)} /></>}
        <A className="coil" d={(t: number) => coil(to(spot, damper ? -SIDE : 0, REST.top + y(t)), to(spot, damper ? -SIDE : 0, REST.body + z(t)), 15 * k)} />
        {damper && <Show on={damper === true ? undefined : damper}><Strut spot={spot} low={(t) => REST.top + y(t)} high={(t) => REST.body + z(t)} /></Show>}
        {children}
      </>}
      <A as="rect" className={fixed ? "mass still" : line2("mass")} x={x - w * k} width={2 * w * k} height={(REST.top - REST.wheel) * k} y={(t: number) => to(spot, 0, REST.top + y(t))[1]} />
      <A as="rect" className={line2("mass")} x={x - W * k} width={2 * W * k} height={(REST.roof - REST.body) * k} y={(t: number) => to(spot, 0, REST.roof + z(t))[1]} />
      {names && <><A as="text" className="on" textAnchor="middle" x={x} y={(t: number) => to(spot, 0, mid.body + z(t))[1] + 6}>{names[0]}</A><A as="text" className="on" textAnchor="middle" x={x} y={(t: number) => to(spot, 0, mid.wheel + y(t))[1] + 6}>{names[1]}</A></>}
    </g>
  );
}
/** 停稳时的高度，一条虚线 */
export const Level = ({ spot, up, from = -150, to: end = 150 }: { spot: Spot; up: number; from?: number; to?: number }) => <path className="span dash" d={line(to(spot, from, up), to(spot, end, up))} />;

/** 随时间画的一条线，和跟着走的一个点。x0、x1 是图里的两头，横着一共 span 秒，竖着 1 是 high 格 */
export const wave = (f: F, x0: number, x1: number, span: number, y: number, high: number, n = 240, from = 0) => line(...Array.from({ length: n + 1 }, (_, i): P2 => { const u = i / n; return [x0 + (x1 - x0) * u, y - high * f(from + (span - from) * u)]; }));
