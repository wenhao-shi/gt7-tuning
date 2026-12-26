import { line, type P2 } from "../../kit/draw.tsx";

/* 画布里的一张坐标图。样子和 kit/plot.tsx 一样，字号跟着画布走 */
export interface Box { /** 左、右 */ x: P2; /** 下、上 */ y: P2; /** 横轴、纵轴从多少到多少 */ xs: P2; ys: P2 }
export function frame({ x, y, xs, ys }: Box) {
  const X = (v: number) => x[0] + ((v - xs[0]) / (xs[1] - xs[0])) * (x[1] - x[0]), Y = (v: number) => y[0] + ((v - ys[0]) / (ys[1] - ys[0])) * (y[1] - y[0]);
  /** 一个函数画成线。超过上沿的那一段不画 */
  const curve = (f: (v: number) => number, from = xs[0], to = xs[1], points = 90) => { const p = Array.from({ length: points + 1 }, (_, i): P2 => { const v = from + ((to - from) * i) / points; return [v, f(v)]; }).filter(([, u]) => u <= ys[1] * 1.0001); return line(...p.map(([v, u]): P2 => [X(v), Y(u)])); };
  /** 线下面的一块 */
  const area = (f: (v: number) => number, from: number, to: number) => { const p = Array.from({ length: 61 }, (_, i): P2 => { const v = from + ((to - from) * i) / 60; return [X(v), Y(Math.min(ys[1], f(v)))]; }); return `${line([X(from), Y(ys[0])], ...p, [X(to), Y(ys[0])])}Z`; };
  return { X, Y, curve, area, box: { x, y, xs, ys } };
}
export type Frame = ReturnType<typeof frame>;
/** side 是纵轴的名字，写在轴的上头；right 是右边的第二根轴 */
export function Axes({ of: { X, Y, box: { x, y } }, xt, yt, name, side, show = String, right }: { of: Frame; xt: readonly number[]; yt: readonly number[]; name: string; side: string; show?: (v: number) => string }  & { right?: { name: string; at: (v: number) => number; ticks: readonly number[] } }) {
  return (
    <g className="axis">
      {yt.map((v) => <g key={v}><path d={line([x[0], Y(v)], [x[1], Y(v)])} /><text x={x[0] - 9} y={Y(v) + 5} textAnchor="end">{show(v)}</text></g>)}
      {xt.map((v) => <g key={v}><path className="base" d={line([X(v), y[0]], [X(v), y[0] + 6])} /><text x={X(v)} y={y[0] + 26} textAnchor="middle">{v}</text></g>)}
      <path className="base" d={line([x[0], y[0]], [x[1], y[0]])} /><text x={x[0] - 40} y={y[1] - 18}>{side}</text><text x={x[1]} y={y[0] + 54} textAnchor="end">{name}</text>
      {right && <><path className="base" d={line([x[1], y[0]], [x[1], y[1]])} />{right.ticks.map((v) => <text key={v} x={x[1] + 9} y={right.at(v) + 5}>{v}</text>)}<text x={x[1] + 40} y={y[1] - 18} textAnchor="end">{right.name}</text></>}
    </g>
  );
}
