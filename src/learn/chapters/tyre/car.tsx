import { A, Letter, line, Vec, type Live, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { REF, WHEELBASE } from "../../model/reference.ts";

/* 这一章反复用的几样。整章都是左转：弯心在左，车头朝上 */
export const { Mark, of } = kit("tyre");
/** 重心到前轴、到后轴，半个轮距，单位 m */
export const LF = WHEELBASE * (1 - REF.frontWeight), LR = WHEELBASE * REF.frontWeight, HT = REF.track / 2;

/** 从上面看的车。k 是一米几格，turn 是车头往左多转几度，steer 是前轮再多转几度 */
export function Car({ at, k, turn = 0, steer = 0, dot = true, tone }: { at: P2; k: number; turn?: number; steer?: number; /** 画不画重心 */ dot?: boolean; tone?: { f: string; r: string; /** 内侧后轮，和外侧不一样时才写 */ ri?: string } }) {
  const w = 0.93, wheel = (x: number, y: number, a: number, c = "") => <rect key={`${x}${y}`} className={`patch ${c}`} x={x - 0.14} y={y - 0.33} width={0.28} height={0.66} rx={0.06} transform={`rotate(${-a} ${x} ${y})`} />;
  return (
    <g transform={`translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${-turn}) scale(${k})`}>
      <path className="body solid" d={`M${-w} ${-LF - 0.45}Q${-w} ${-LF - 0.95} 0 ${-LF - 1}Q${w} ${-LF - 0.95} ${w} ${-LF - 0.45}V${LR + 0.55}Q${w} ${LR + 0.8} ${w - 0.25} ${LR + 0.8}H${0.25 - w}Q${-w} ${LR + 0.8} ${-w} ${LR + 0.55}Z`} />
      {[-HT, HT].map((x) => wheel(x, -LF, steer, tone?.f))}{[-HT, HT].map((x) => wheel(x, LR, 0, (x < 0 && tone?.ri) || tone?.r))}
      {dot && <circle className="dot" r={0.065} />}
    </g>
  );
}
/** 接地面里的刷毛：毛根在 (x, y)，毛尖被踩住，留在毛根的前面和弯心那边。bend(u) 是歪多长，way 是歪的方向（朝前、朝弯心） */
export function Hairs({ x, y, w, h, bend, way, slid = 0, cols = [0.35, 0.65, 0.95], rows = 9 }: { x: number; y: number; w: number; h: number; bend: (u: number) => number; way: P2; slid?: number; cols?: number[]; rows?: number }) {
  return <>{Array.from({ length: rows }, (_, i) => (i + 0.5) / rows).map((u) => cols.map((c) => { const X = x + w * c, Y = y + h * u, d = bend(u); return <g key={`${u}${c}`}><path className={u > 1 - slid ? "hair slip" : "hair"} d={line([X, Y], [X - d * way[1], Y - d * way[0]])} /><circle className="root" cx={X} cy={Y} r={3} /><circle className="tip0" cx={X - d * way[1]} cy={Y - d * way[0]} r={2.6} /></g>; }))}</>;
}
/** 画布里的坐标轴 */
export function Axes({ x: [x0, x1], y: [y0, y1], xs, ys, name, side }: { x: P2; y: P2; xs: [number, string][]; ys: [number, string][]; name?: string; side: string }) {
  return (
    <g className="axis">
      {ys.map(([y, t]) => <g key={y}><path d={line([x0, y], [x1, y])} /><text x={x0 - 10} y={y + 6} textAnchor="end">{t}</text></g>)}
      {xs.map(([x, t]) => <g key={x}><path className="base" d={line([x, y0], [x, y0 + 6])} /><text x={x} y={y0 + 28} textAnchor="middle">{t}</text></g>)}
      <path className="base" d={line([x0, y1], [x0, y0], [x1, y0])} />
      <text x={x0} y={y1 - 20}>{side}</text>{name && <text x={x1} y={y0 + 60} textAnchor="end">{name}</text>}
    </g>
  );
}
export const plot = (f: (x: number) => P2, from: number, to: number, points = 60) => line(...Array.from({ length: points + 1 }, (_, i) => f(from + ((to - from) * i) / points)));
export const Way = ({ x = 20, y = 30 }: { x?: number; y?: number }) => <text x={x} y={y} className="dim">← 弯心<tspan className="say-more">在这边（左转）</tspan></text>;
/** 横着的一段，从 a 到 b，高 h */
export const Piece = ({ x, y, w, h, tone = "" }: { x: Live<number>; y: number; w: Live<number>; h: number; tone?: string }) => <A as="rect" className={`piece ${tone}`} x={x} y={y} width={w} height={h} />;
/** 几行，每行一根轴的极限从哪里移到哪里。from、to 是坐标轴两头的 g */
export function Limits({ rows, top, from, to, marks }: { rows: { id: "nf" | "nr"; name: string; was?: number; now: number }[]; top: number; from: number; to: number; marks: number[] }) {
  const X = (n: number) => 110 + ((n - from) / (to - from)) * 560, base = top + rows.length * 110 + 34;
  return (
    <>
      <g className="axis">{marks.map((n) => <g key={n}><path d={line([X(n), top], [X(n), base])} /><text x={X(n)} y={base + 30} textAnchor="middle">{n.toFixed(2)}</text></g>)}<path className="base" d={line([X(from), base], [X(to), base])} /><text x={X(to)} y={base + 66} textAnchor="end">用满时是几个 g</text></g>
      {rows.map(({ id, name, was, now }, i) => { const y = top + 62 + i * 110, moved = was !== undefined && Math.abs(was - now) > 1e-6; return (
        <g key={id} className="def" data-s={of(id)}>
          <text x={0} y={y + 6}>{name}</text><path className="thin" d={line([X(from), y], [X(now), y])} />
          {moved && <><path className="line a" d={line([X(was), y - 22], [X(was), y + 22])} /><Go from={[X(was), y]} to={[X(now), y]} /></>}
          <path className={moved ? "line b" : "line"} d={line([X(now), y - 22], [X(now), y + 22])} /><text x={X(now) + (moved && now < was ? -8 : 8)} y={y - 30} textAnchor={moved && now < was ? "end" : "start"}><Letter s={of(id)} /> {now.toFixed(3)}</text>
          {moved && <text x={X(was) + (now < was ? 8 : -8)} y={y + 46} textAnchor={now < was ? "start" : "end"} className="dim">原来 {was.toFixed(3)}</text>}
        </g>); })}
    </>
  );
}
const Go = ({ from, to }: { from: P2; to: P2 }) => (Math.hypot(to[0] - from[0], to[1] - from[1]) < 12 ? null : <Vec className="b" from={from} to={to} />);
