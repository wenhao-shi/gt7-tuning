import type { ReactNode } from "react";
import { A, line, Show, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { It, Sub, type Live } from "../../kit/draw.tsx";
import { REF, WHEELBASE } from "../../model/reference.ts";

/* 这一章反复用的几样：从上面看、从后面看的车，坐标轴。整章都是左转，所以弯心在左，外侧在右 */
export const { Mark } = kit("whole");
export type Num = (t: number) => number;
/** 重心到前轴、到后轴，半个轮距，单位 m */
export const LF = WHEELBASE * (1 - REF.frontWeight), LR = WHEELBASE * REF.frontWeight, HT = REF.track / 2;

/** ℓ 和 F_max 的写法，kit 里的 Letter 还不认识。别的都和 Mark 一样 */
const SPECIAL = { ell: <tspan className="it">ℓ</tspan>, Fax: <><It>F</It><Sub>max</Sub></> };
export function Tag({ s, at, anchor, on, before, after, say, children }: { s: keyof typeof SPECIAL; at: Live<P2>; anchor?: "start" | "middle" | "end"; on?: Num; before?: ReactNode; after?: ReactNode; say?: string; children?: ReactNode }) {
  const spot = (t: number) => (typeof at === "function" ? at(t) : at);
  return <Show on={on}><g className="def" data-s={`whole/${s}`}>{children}<A as="text" x={(t: number) => spot(t)[0]} y={(t: number) => spot(t)[1]} textAnchor={anchor}>{before}{SPECIAL[s]}{after}{say && <tspan className="say-more">{`\u2002${say}`}</tspan>}</A></g></Show>;
}

/** 从上面看，车头朝上。at 是重心在哪里，k 是一米几格，turn 是车头往左多转几度 */
export function TopCar({ at, k, turn = 0, quiet = false, tyres }: { at: Live<P2>; k: Live<number>; turn?: number; quiet?: boolean; /** 前后轴的轮胎要不要换个颜色 */ tyres?: { f: string; r: string } }) {
  const pos = (t: number) => (typeof at === "function" ? at(t) : at), size = (t: number) => (typeof k === "function" ? k(t) : k);
  const f = -LF, r = LR, w = 0.93;
  return (
    <A as="g" transform={(t: number) => `translate(${pos(t).map((x) => x.toFixed(1)).join(" ")}) rotate(${-turn}) scale(${size(t).toFixed(3)})`}>
      <path className="body solid" d={`M${-w} ${f - 0.45}Q${-w} ${f - 0.95} 0 ${f - 1}Q${w} ${f - 0.95} ${w} ${f - 0.45}V${r + 0.55}Q${w} ${r + 0.8} ${w - 0.25} ${r + 0.8}H${0.25 - w}Q${-w} ${r + 0.8} ${-w} ${r + 0.55}Z`} />
      {!quiet && <path className="body" d={`M-0.66 -0.35Q0 -0.75 0.66 -0.35L0.56 0.05H-0.56ZM-0.56 1.05H0.56L0.64 1.4H-0.64Z`} />}
      {[f, r].map((y) => [-HT, HT].map((x) => <rect key={`${x}${y}`} className={`patch ${tyres?.[y === f ? "f" : "r"] ?? ""}`} x={x - 0.14} y={y - 0.33} width={0.28} height={0.66} rx={0.06} />))}
      <circle className="dot" r={0.065} />
    </A>
  );
}
/** 和防倾杆那一页同一辆车的后视轮廓。这里还没有悬挂，车身是硬的 */
const SHELL: P2[] = [[-150, 0], [-150, 34], [-140, 58], [-96, 66], [-70, 118], [-52, 128], [52, 128], [70, 118], [96, 66], [140, 58], [150, 34], [150, 0]];
export const HALF = 210;
/** 从后面看：地面在 y，中线在 x，k 是大小。lift 是内侧轮抬起多少 */
export function RearCar({ x, y, k = 1, lift = 0 }: { x: number; y: number; k?: number; lift?: Live<number> }) {
  return (
    <>
      <path className="thin" d={line([x - (HALF + 46) * k, y], [x + (HALF + 46) * k, y])} />
      <A as="g" transform={(t: number) => `rotate(${typeof lift === "function" ? lift(t) : lift} ${x + HALF * k} ${y})`}>
        {[-1, 1].map((s) => <rect key={s} className="patch" x={x + s * HALF * k - 22 * k} y={y - 104 * k} width={44 * k} height={104 * k} rx={6 * k} />)}
        <path className="frame" d={line([x - HALF * k, y - 52 * k], [x + HALF * k, y - 52 * k])} />
        <path className="body solid" d={`${line(...SHELL.map(([X, up]): P2 => [x + X * 1.12 * k, y - (34 + up) * k]))}Z`} />
      </A>
    </>
  );
}
/** 画布里的坐标轴 */
export function Axes({ x: [x0, x1], y: [y0, y1], xs, ys, name, side }: { x: P2; y: P2; xs: [number, string][]; ys: [number, string][]; name: string; side: string }) {
  return (
    <g className="axis">
      {ys.map(([y, t]) => <g key={y}><path d={line([x0, y], [x1, y])} /><text x={x0 - 10} y={y + 5} textAnchor="end">{t}</text></g>)}
      {xs.map(([x, t]) => <g key={x}><path className="base" d={line([x, y0], [x, y0 + 6])} /><text x={x} y={y0 + 26} textAnchor="middle">{t}</text></g>)}
      <path className="base" d={line([x0, y1], [x0, y0], [x1, y0])} />
      <text x={x0} y={y1 - 16}>{side}</text><text x={x1} y={y0 + 52} textAnchor="end">{name}</text>
    </g>
  );
}
export const plot = (f: (x: number) => P2, from: number, to: number, points = 60) => line(...Array.from({ length: points + 1 }, (_, i) => f(from + ((to - from) * i) / points)));
/** 一直都在的一句：往哪边转 */
export const Way = ({ x = 30, y = 34 }: { x?: number; y?: number }) => <text x={x} y={y} className="dim">← 弯心<tspan className="say-more">在这边（左转）</tspan></text>;
