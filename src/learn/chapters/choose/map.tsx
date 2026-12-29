import type { ReactNode } from "react";
import { line, usePx, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import "./style.css";
import { AWAY, cornerOf, road, TRACK, type Piece } from "./lap.ts";

/* 这一章反复用的赛道：总是同一条，画在同一个地方，正在讲的那一段亮着。 */
export const { Mark, of } = kit("choose");
export const only = (i: number, to = i) => (t: number) => Math.min(1, Math.max(0, (t - i + 0.45) / 0.35)) * Math.min(1, Math.max(0, (to + 0.45 - t) / 0.35));

const SHORT = { slow: "低速", medium: "中速", fast: "高速" } as const;
/** 一段路：一个弯连同后面那条直道，从第 from 米到第 to 米。同一种弯不止一个时，按行进的先后编号 */
export function sections(track: readonly Piece[]) {
  let s = 0; const seen = { slow: 0, medium: 0, fast: 0 };
  return track.map(({ corner, after }) => {
    const c = cornerOf(corner), long = Math.round((c.angle * Math.PI * c.radius) / 180 + c.ease), from = s, no = ++seen[corner]; s += long + Math.round(after);
    return { corner, name: track.filter((p) => p.corner === corner).length > 1 ? `${SHORT[corner]} ${no}` : SHORT[corner], from, long, to: s };
  });
}

export interface Place { /** 第 i 米在图上的哪里；off 是往行进方向的左边挪几格 */ P: (i: number, off?: number) => P2; parts: ReturnType<typeof sections>; n: number; k: number; track: readonly Piece[] }
const shapes = new Map<readonly Piece[], ReturnType<typeof road>["at"]>();
/** 赛道放在图上：左上角在 (x, y)，一米是 k 格 */
export function place(track: readonly Piece[], x: number, y: number, k: number): Place {
  let at = shapes.get(track); if (!at) shapes.set(track, (at = road(track).at));
  const n = at.length, left = Math.min(...at.map((p) => p.x)), top = Math.max(...at.map((p) => p.y));
  const P = (i: number, off = 0): P2 => {
    const j = Math.round(i), p = at[((j % n) + n) % n]!; if (!off) return [x + (p.x - left) * k, y + (top - p.y) * k];
    const a = at[(((j - 2) % n) + n) % n]!, b = at[(((j + 2) % n) + n) % n]!, l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return [x + (p.x - left) * k - ((b.y - a.y) / l) * off, y + (top - p.y) * k - ((b.x - a.x) / l) * off];
  };
  return { P, parts: sections(track), n, k, track };
}
/** 大多数图里，赛道就放在这里 */
export const HOME = place(TRACK, 80, 118, 0.62), OUT = place(AWAY, 150, 118, 0.66);

/** 沿着赛道从第 from 米到第 to 米的一条线 */
export const along = ({ P, k }: Place, from: number, to: number, off = 0) => { const n = Math.max(1, Math.ceil(((to - from) * k) / 3)); return line(...Array.from({ length: n + 1 }, (_, i) => P(from + ((to - from) * i) / n, off))); };
/** 一条带子：比路宽，宽多少由 width 说 */
export const Band = ({ at, from, to, width, className = "" }: { at: Place; from: number; to: number; width: number; className?: string }) => <path className={`band ${className}`} d={along(at, from, to)} strokeWidth={width} />;

/** 路本身：起点、行进方向 */
export function Road({ at, plain }: { at: Place; /** 不画起点 */ plain?: boolean }) {
  const { P, n, parts } = at, last = parts.at(-1)!, mid = (last.from + last.long + last.to) / 2, arrow: [P2, P2] = [P(mid - 22 / at.k, 15), P(mid + 22 / at.k, 15)];
  return <g><path className="road" d={`${along(at, 0, n - 1)}Z`} />{!plain && <><path className="begin" d={line(P(0, 10), P(0, -10))} /><Vec className="soft" from={arrow[0]} to={arrow[1]} /></>}</g>;
}
/** 名字写在弯的外侧。两行：名字，一个数 */
const SPOT: Record<string, { at: P2; anchor: "start" | "middle" | "end"; up?: boolean }[]> = {
  home: [{ at: [10, 24], anchor: "end" }, { at: [6, -20], anchor: "middle", up: true }, { at: [-18, 34], anchor: "end" }, { at: [8, -26], anchor: "start", up: true }, { at: [-30, -26], anchor: "start", up: true }, { at: [-20, 36], anchor: "start" }],
  away: [{ at: [6, 34], anchor: "start" }, { at: [6, -14], anchor: "start", up: true }, { at: [-14, -12], anchor: "end", up: true }, { at: [-16, 34], anchor: "end" }],
};
export function Tags({ at, say, lit, small }: { at: Place; /** 名字下面写什么 */ say?: (i: number) => string; /** 只有这几个亮着 */ lit?: readonly number[]; /** 名字只写亮着的 */ small?: boolean }) {
  const px = usePx(), row = Math.max(22, 17 * px), off = small ? Math.max(0, px - 1) * 12 : 0;
  return <g>{at.parts.map((p, i) => { if (small && lit && !lit.includes(i)) return null; const { at: [dx, dy], anchor, up } = SPOT[at.track === TRACK ? "home" : "away"]![i]!, [x, y] = at.P(p.from + p.long / 2), dim = lit && !lit.includes(i); return <g key={i}><text className={say || dim ? "dim" : ""} x={x + dx - off} y={y + dy - off - (up && say ? row : 0)} textAnchor={anchor}>{p.name}</text>{say && <text className={dim ? "dim" : ""} x={x + dx} y={y + dy + (up ? 0 : row)} textAnchor={anchor}>{say(i)}</text>}</g>; })}</g>;
}

/** 从上面看的一辆小车，车头朝上，长 4.4 米画成 long 格。warn 是先用满的那根轴 */
export function Mini({ x, y, long = 56, warn, turn = 0, children }: { x: number; y: number; long?: number; warn?: "f" | "r"; turn?: number; children?: ReactNode }) {
  const k = long / 4.4, wheel = (ax: "f" | "r", s: number) => <rect key={ax + s} className={warn === ax ? "tyre hot" : "tyre"} x={(s * 0.86 - 0.17) * k} y={((ax === "f" ? -1.3 : 1.35) - 0.37) * k} width={0.34 * k} height={0.74 * k} rx={0.06 * k} />;
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})`}><path className="shell" d={`M${-0.8 * k} ${-1.7 * k}Q${-0.7 * k} ${-2.2 * k} 0 ${-2.25 * k}Q${0.7 * k} ${-2.2 * k} ${0.8 * k} ${-1.7 * k}V${1.95 * k}Q0 ${2.25 * k} ${-0.8 * k} ${1.95 * k}Z`} />{(["f", "r"] as const).flatMap((a) => [-1, 1].map((s) => wheel(a, s)))}{children}</g>;
}
/** 平衡离零这么近（点），就当两根轴一起用满 */
export const EVEN = 0.5;
export const first = (b: number) => (b > EVEN ? "f" : b < -EVEN ? "r" : undefined);
/** 车头推出去是略微转不够，车尾甩出去是转过了 */
export const lean = (b: number) => (b > EVEN ? 9 : b < -EVEN ? -24 : -4);

/** 一对坐标轴 */
export function Axes({ x: [x0, x1], y: [y0, y1], xs, ys, name, side }: { x: P2; y: P2; xs: [number, string][]; ys: [number, string][]; name?: string; side: string }) {
  return (
    <g className="axis">
      {ys.map(([y, t]) => <g key={t}><path d={line([x0, y], [x1, y])} /><text x={x0 - 8} y={y + 5} textAnchor="end">{t}</text></g>)}
      {xs.map(([x, t]) => <g key={t}><path className="base" d={line([x, y0], [x, y0 + 6])} /><text x={x} y={y0 + 28} textAnchor="middle">{t}</text></g>)}
      <path className="base" d={line([x0, y1], [x0, y0], [x1, y0])} /><text x={x0 - 40} y={y1 - 20}>{side}</text>{name && <text x={x1} y={y0 + 60} textAnchor="end">{name}</text>}
    </g>
  );
}
