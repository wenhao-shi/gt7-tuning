import { line, type P2 } from "../../kit/draw.tsx";
import { REDLINE } from "../power/index.ts";

/* 画布里的坐标图。横轴多半是车速 0 到 300 km/h，左右两头的位置处处一样，翻到下一屏还对得上 */
export const LEFT = 84, RIGHT = 696;
export interface Map2 { X: (x: number) => number; Y: (y: number) => number; draw: (f: (x: number) => number, from: number, to: number, n?: number) => string; at: (p: readonly (readonly [number, number])[]) => string; x: P2; y: P2 }
/** x 从 LEFT 到 RIGHT 是哪一段，y 从 bottom 到 top 是哪一段 */
export function map([a, b]: P2, [c, d]: P2, bottom: number, top: number, left = LEFT, right = RIGHT): Map2 {
  const X = (x: number) => left + ((x - a) / (b - a)) * (right - left), Y = (y: number) => bottom - ((y - c) / (d - c)) * (bottom - top);
  return { X, Y, draw: (f, from, to, n = 80) => line(...Array.from({ length: n + 1 }, (_, i): P2 => { const v = from + ((to - from) * i) / n; return [X(v), Y(f(v))]; })), at: (p) => line(...p.map(([x, y]): P2 => [X(x), Y(y)])), x: [left, right], y: [bottom, top] };
}
export function Axes({ g, xs = [], ys = [], name, side, show = String, sayY = String }: { g: Map2; xs?: number[]; ys?: number[]; name?: string; side?: string; show?: (x: number) => string; sayY?: (y: number) => string }) {
  const [x0, x1] = g.x, [y0, y1] = g.y;
  return (
    <g className="axis">
      {ys.map((y) => <g key={y}><path d={line([x0, g.Y(y)], [x1, g.Y(y)])} /><text x={x0 - 9} y={g.Y(y) + 6} textAnchor="end">{sayY(y)}</text></g>)}
      {xs.map((x) => <g key={x}><path className="base" d={line([g.X(x), y0], [g.X(x), y0 + 6])} /><text x={g.X(x)} y={y0 + 28} textAnchor="middle">{show(x)}</text></g>)}
      <path className="base" d={line([x0, y0], [x1, y0])} />{side && <text x={x0 - 40} y={y1 - 18}>{side}</text>}{name && <text x={x1} y={y0 + 58} textAnchor="end">{name}</text>}
    </g>
  );
}
export const SPEEDS = [0, 50, 100, 150, 200, 250, 300], FEW = [0, 100, 200, 300], ROAD = "车速（km/h）";

/** 一个齿轮的外形：梯形的齿，圆心 (x, y)，转过 turn。齿高和齿根厚按真的比例 */
export function cog(x: number, y: number, r: number, teeth: number, turn: number) {
  const p: P2[] = [], tall = (2.25 * 2 * r) / teeth;
  for (let i = 0; i < teeth; i++) for (const [k, d] of [[-0.3, -0.55], [-0.13, 0.45], [0.13, 0.45], [0.3, -0.55]] as const) { const a = turn + ((i + k) / teeth) * Math.PI * 2, q = r + d * tall; p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); }
  return `${line(...p)}Z`;
}

/** 转速表：从左下转到右下，0 到 8000 转。needle 是指针，红线那一段是琥珀色 */
export function Tacho({ x, y, r, rpm, marks = [], gear }: { x: number; y: number; r: number; rpm: number; marks?: { rpm: number; say: string }[]; gear?: string }) {
  const a = (n: number) => ((210 - (240 * n) / 8000) * Math.PI) / 180, at = (n: number, q: number): P2 => [x + q * Math.cos(a(n)), y - q * Math.sin(a(n))], arc = (from: number, to: number, q: number) => line(...Array.from({ length: 31 }, (_, i) => at(from + ((to - from) * i) / 30, q)));
  return (
    <g>
      <path className="dial" d={arc(0, 8000, r)} /><path className="over" d={arc(REDLINE, 8000, r)} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} className="tick" d={line(at(i * 1000, r), at(i * 1000, r * 0.88))} />)}
      {marks.map((m) => <g key={m.say}><path className="span" d={line(at(m.rpm, r * 0.94), at(m.rpm, r * 1.1))} />{m.say && <text x={at(m.rpm, r * 1.18)[0]} y={at(m.rpm, r * 1.18)[1]} textAnchor={m.rpm > 4600 ? "start" : "end"}>{m.say}</text>}</g>)}
      <path className="needle" d={line([x, y], at(rpm, r * 0.86))} /><circle className="dot" cx={x} cy={y} r={r * 0.06} />{gear && <text x={x} y={y + r * 0.46} textAnchor="middle">{gear}</text>}
    </g>
  );
}
