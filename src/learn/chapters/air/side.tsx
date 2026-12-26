import { AXLE_Z } from "../../../assembly/index.ts";
import { line, type P2 } from "../../kit/draw.tsx";

/* 从左边看这辆车，车往左开，空气从左边来。位置和三维里的一样，单位 m：z 朝后，h 从地面往上 */
const SHELL: P2[] = [[-2.3, 0.12], [-2.33, 0.4], [-2.15, 0.52], [-1.37, 0.78], [-0.62, 0.9], [0.05, 1.2], [0.7, 1.21], [1.5, 0.98], [2.2, 0.86], [2.27, 0.42], [2.2, 0.16]];
export const TYRE_R = 0.35, WHEEL: Record<"f" | "r", number> = AXLE_Z;
/** 画布上的一点。x 是车的正中，y 是地面，k 是一米几格 */
export const spot = (x: number, y: number, k: number) => (z: number, h: number): P2 => [x + z * k, y - h * k];
/** lit：前唇和尾翼是正在讲的零件；floor 是底板前后离地多高，画斜的时候可以放大 */
export function SideCar({ x, y, k, lit = false, floor = [0.06, 0.09], ground = 0.5 }: { x: number; y: number; k: number; lit?: boolean; floor?: P2; ground?: number }) {
  const p = spot(x, y, k), flat = (z: number) => floor[0] + ((floor[1] - floor[0]) * (z - WHEEL.f)) / (WHEEL.r - WHEEL.f), part = lit ? "aero lit" : "aero";
  return (
    <g className="sidecar">
      <path className="ground" d={line(p(-2.4 - ground, 0), p(2.4 + ground, 0))} />
      <path className="body solid" d={`${line(...SHELL.map(([z, h]) => p(z, h)), p(1.75, flat(1.75)), p(-1.9, flat(-1.9)))}Z`} />
      {(["f", "r"] as const).map((a) => { const [cx, cy] = p(WHEEL[a], TYRE_R); return <g key={a}><circle className="face" cx={cx} cy={cy} r={TYRE_R * k} /><circle className="rim" cx={cx} cy={cy} r={TYRE_R * k * 0.55} /></g>; })}
      <path className={part} d={line(p(-2.42, flat(-1.9) + 0.01), p(-1.86, flat(-1.9) + 0.01))} />
      <path className="neck" d={line(p(1.8, 0.92), p(1.86, 1.2), p(2.08, 1.27))} /><path className={part} d={line(p(1.99, 1.22), p(2.32, 1.27))} />
    </g>
  );
}
/** 画布里的坐标轴。字号跟着画布走，和 kit/plot.tsx 的样子一样 */
export function Axes({ x: [x0, x1], y: [y0, y1], xs, ys, name, side }: { x: P2; y: P2; xs: [number, string][]; ys: [number, string][]; name: string; side: string }) {
  return (
    <g className="axis">
      {ys.map(([y, t]) => <g key={t}><path d={line([x0, y], [x1, y])} /><text x={x0 - 8} y={y + 5} textAnchor="end">{t}</text></g>)}
      {xs.map(([x, t]) => <g key={t}><path className="base" d={line([x, y0], [x, y0 + 6])} /><text x={x} y={y0 + 27} textAnchor="middle">{t}</text></g>)}
      <path className="base" d={line([x0, y0], [x1, y0])} /><text x={x0} y={y1 - 14}>{side}</text><text x={x1} y={y0 + 56} textAnchor="end">{name}</text>
    </g>
  );
}
export const plot = (f: (x: number) => P2, from: number, to: number, points = 60) => line(...Array.from({ length: points + 1 }, (_, i) => f(from + ((to - from) * i) / points)));
