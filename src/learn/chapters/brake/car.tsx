import type { ReactNode } from "react";
import { A, arc, line, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { REF, WHEELBASE } from "../../model/reference.ts";

/* 这一章反复用的几样：从左边看的车、从上面看的车、轮子的三种样子。
 * 轮子：还在滚的画一道往前转的箭头；锁死的是琥珀色，不转，后面拖着一道印子。 */
export const { Mark, of } = kit("brake");
/** 重心到前轴、到后轴，半个轮距，轮子的半径，单位 m */
export const LF = WHEELBASE * (1 - REF.frontWeight), LR = WHEELBASE * REF.frontWeight, HT = REF.track / 2, RW = 0.33;
export type State = "roll" | "lock" | "plain";
const rad = (deg: number) => (deg * Math.PI) / 180;

/** 从左边看的一个轮子，车往左开，所以逆时针转 */
export function Wheel({ x, y, r, state = "plain", small = false, trail = 2.9 }: { x: number; y: number; /** y 是地面 */ r: number; state?: State; small?: boolean; /** 印子拖几个半径长 */ trail?: number }) {
  const cy = y - r, a = r * 0.62;
  return (
    <g>
      {state === "lock" && <path className="smear" d={line([x + r * 0.35, y + 1], [x + r * trail, y + 1])} />}
      <circle className={state === "lock" ? "wheel locked" : "wheel"} cx={x} cy={cy} r={r} />
      {!small && <circle className="rim" cx={x} cy={cy} r={r * 0.2} />}
      {state === "lock" ? <path className="stop" d={line([x - a * 0.6, cy - a * 0.6], [x + a * 0.6, cy + a * 0.6]) + line([x - a * 0.6, cy + a * 0.6], [x + a * 0.6, cy - a * 0.6])} /> : state === "roll" && <Roll at={[x, cy]} r={a} />}
    </g>
  );
}
/** 往前转的箭头 */
const Roll = ({ at: [x, y], r }: { at: P2; r: number }) => { const end = rad(150), p: P2 = [x + r * Math.cos(end), y - r * Math.sin(end)], s = Math.max(5, r * 0.34); return <g className="rolls"><path d={arc([x, y], r, rad(20), end)} /><path className="tip" d={`M${p[0] - s * 0.55} ${p[1] + s * 0.95}L${p[0] - s * 0.75} ${p[1] - s * 0.45}L${p[0] + s * 0.75} ${p[1] + s * 0.3}Z`} /></g>; };

/** 从左边看的车，车头朝左。x 是重心，y 是地面，k 是一米几格 */
export function SideCar({ x, y, k, f = "plain", r = "plain", small = false, children }: { x: number; y: number; k: number; f?: State; r?: State; small?: boolean; children?: ReactNode }) {
  return (
    <g>
      <path className="ground" d={line([x - 2.75 * k, y], [x + 2.7 * k, y])} />
      <path className="body solid" d={`M${x - 2.35 * k} ${y - 0.2 * k}Q${x - 2.35 * k} ${y - 0.62 * k} ${x - 1.7 * k} ${y - 0.72 * k}L${x - 0.75 * k} ${y - 0.85 * k}Q${x - 0.2 * k} ${y - 1.25 * k} ${x + 0.35 * k} ${y - 1.24 * k}Q${x + 1 * k} ${y - 1.2 * k} ${x + 1.55 * k} ${y - 0.9 * k}L${x + 2.15 * k} ${y - 0.86 * k}V${y - 0.2 * k}Z`} />
      <Wheel x={x - LF * k} y={y} r={RW * k} state={f} small={small} /><Wheel x={x + LR * k} y={y} r={RW * k} state={r} small={small} />
      {children}
    </g>
  );
}

/** 从上面看的车，车头朝上。locked 是锁死的那根轴 */
export function TopCar({ k, locked, steer = 0, warn }: { k: number; locked?: "f" | "r"; steer?: number; /** 正在滑的那根轴 */ warn?: "f" | "r" }) {
  const w = 0.93;
  return (
    <g>
      <path className="body solid" d={`M${-w * k} ${(-LF - 0.45) * k}Q${-w * k} ${(-LF - 0.95) * k} 0 ${(-LF - 1) * k}Q${w * k} ${(-LF - 0.95) * k} ${w * k} ${(-LF - 0.45) * k}V${(LR + 0.55) * k}Q${w * k} ${(LR + 0.8) * k} ${(w - 0.25) * k} ${(LR + 0.8) * k}H${(0.25 - w) * k}Q${-w * k} ${(LR + 0.8) * k} ${-w * k} ${(LR + 0.55) * k}Z`} />
      <path className="glass" d={`M${-0.62 * k} ${-0.5 * k}Q0 ${-0.85 * k} ${0.62 * k} ${-0.5 * k}L${0.52 * k} ${-0.05 * k}H${-0.52 * k}Z`} />
      {([["f", -LF], ["r", LR]] as const).flatMap(([a, y]) => [-HT, HT].map((x) => <TopWheel key={a + x} x={x * k} y={y * k} k={k} locked={locked === a || warn === a} turn={a === "f" ? -steer : 0} />))}
    </g>
  );
}
/** 从上面看的一个轮子，朝上。还在滚的有几道胎纹 */
export const TopWheel = ({ x, y, k, locked = false, turn = 0, marks = true }: { x: number; y: number; k: number; locked?: boolean; turn?: number; marks?: boolean }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})`}><rect className={locked ? "wheel locked" : "wheel"} x={-0.15 * k} y={-0.34 * k} width={0.3 * k} height={0.68 * k} rx={0.05 * k} />{marks && !locked && [-0.18, 0, 0.18].map((v) => <path key={v} className="tread" d={line([-0.1 * k, v * k], [0.1 * k, v * k])} />)}</g>
);

/** 画布里的坐标轴 */
export function Axes({ x: [x0, x1], y: [y0, y1], xs, ys, name, side }: { x: P2; y: P2; xs: [number, string][]; ys: [number, string][]; name: string; side: string }) {
  return (
    <g className="axis">
      {ys.map(([y, t]) => <g key={t}><path d={line([x0, y], [x1, y])} /><text x={x0 - 8} y={y + 6} textAnchor="end">{t}</text></g>)}
      {xs.map(([x, t]) => <g key={t}><path className="base" d={line([x, y0], [x, y0 + 6])} /><text x={x} y={y0 + 28} textAnchor="middle">{t}</text></g>)}
      <path className="base" d={line([x0, y1], [x0, y0], [x1, y0])} /><text x={0} y={y1 - 20}>{side}</text><text x={x1} y={y0 + 60} textAnchor="end">{name}</text>
    </g>
  );
}
export const plot = (f: (x: number) => P2, from: number, to: number, points = 60) => line(...Array.from({ length: points + 1 }, (_, i) => f(from + ((to - from) * i) / points)));
/** 短得只剩一个尖的箭头不画 */
export const Go = ({ from, to, tone = "" }: { from: P2; to: P2; tone?: string }) => (Math.hypot(to[0] - from[0], to[1] - from[1]) < 9 ? null : <Vec className={tone} from={from} to={to} />);
export { A };
