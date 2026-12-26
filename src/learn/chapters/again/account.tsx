import { Art, Letter, line, Show, Span, Vec } from "../../kit/draw.tsx";
import { during } from "../../kit/scrub.ts";
import { ends } from "./model.ts";
import { STOCK, simple } from "../arb/index.ts";
import { Bar, dash, LF, LR, Mark, Top, type Num } from "./car.tsx";

/* account：平衡是两个极限的比；一根轴的极限为什么变，变几成；两根轴并排相减 */

/** 图里的例子，几成 */
export const EXAMPLE = { f: { c: 0.12, d: 0.04, e: 0.24 }, r: { c: 0.05, d: 0.07, e: 0.08 } };
const gain = ({ c, d, e }: { c: number; d: number; e: number }) => (c - d) / (1 + e);
export function Account() {
  const on = (i: number): Num => (t) => during(t, i), now = ends(simple(STOCK)), CX = 118, CY = 270, K = 92, fy = CY - LF * K, ry = CY + LR * K;
  // 第一屏：两根轴的极限，各从零量起
  const X0 = 250, X = (n: number) => X0 + n * 214, rows = [{ s: "nf" as const, n: now.f, y: fy, name: "前轴用满" }, { s: "nr" as const, n: now.r, y: ry, name: "后轴用满" }];
  // 第二屏：能出的和要出的，两根一样高的柱子
  const base = 520, H = 330, S = 1100, { c, d, e } = EXAMPLE.f, bars = [{ x: 280, s: "df" as const, v: d, name: "要出的" }, { x: 460, s: "cf" as const, v: c, name: "能出的" }];
  // 第三屏：横竖同一把尺子
  const k = 4300, px = 190, py = 470, x = gain(EXAMPLE.f), U = (u: number) => px + u * k, V = (v: number) => py - v * k;
  // 第四屏
  const Z = 400, W = (v: number) => Z + v * 1500, xf = gain(EXAMPLE.f), xr = gain(EXAMPLE.r), pair = [{ a: "f" as const, y: 78, name: "前轴", ex: EXAMPLE.f, x: xf }, { a: "r" as const, y: 300, name: "后轴", ex: EXAMPLE.r, x: xr }];
  return (
    <Art label="平衡是前后两根轴的极限之比。两根轴一起涨一成，平衡不动。一根轴能出的多了 c，要出的多了 d，余下的靠开快一点花掉；两根轴各变几成，相减就是平衡动了多少">
      <Show on={(t) => Math.max(during(t, 0), during(t, 3))}><Top x={CX} y={CY} k={K} /></Show>
      <Show on={on(0)}>
        <path className="thin" d={line([X0, 60], [X0, 440])} />{dash([X(now.f), fy + 36], [X(now.f), ry + 76])}
        {rows.map(({ s, n, y }) => <g key={s}><Bar a={X(n)} b={X(n * 1.1)} y={y - 16} h={32} c="more" /><Bar a={X0} b={X(n)} y={y - 16} h={32} c={s === "nf" ? "front" : "rear"} /><text x={X(n * 1.1) + 12} y={y + 8}>涨一成</text></g>)}
        <text x={360} y={560} textAnchor="middle">两根轴都涨一成，比值没有变，平衡不动</text>
      </Show>
      {rows.map(({ s, y, name }) => <Mark key={s} s={s} on={on(0)} at={[X0 + 6, y - 30]} before={`${name} `} say="横向几个 g" />)}
      <Mark s="B" on={on(0)} anchor="end" at={[X(now.f) - 12, ry + 74]} before="多出来的 " say="占前轴的几成"><Span from={[X(now.f), ry + 66]} to={[X(now.r), ry + 66]} /></Mark>

      <Show on={(t) => Math.max(during(t, 1), during(t, 2))}><Top x={70} y={104} k={34} lit="f" /></Show>
      <Show on={on(1)}>
        <path className="even" d={line([230, base], [620, base])} />
        {bars.map(({ x, v, name }) => <g key={name}><rect className="front" x={x} y={base - H} width={100} height={H} /><rect className="more" x={x} y={base - H - v * S} width={100} height={v * S} /><text x={x + 50} y={base + 34} textAnchor="middle">{name}</text></g>)}
        <path className="line a" d={line([230, base - H], [620, base - H])} /><text x={222} y={base - H + 8} textAnchor="end">原来的极限</text>
        {dash([280, base - H - d * S], [610, base - H - d * S])}
      </Show>
      <Mark s="F" on={on(1)} anchor="middle" at={[330, base - 130]} inside /><Mark s="Cx" on={on(1)} anchor="middle" at={[510, base - 130]} inside />
      <Mark s="df" on={on(1)} anchor="end" at={[256, base - H - (d * S) / 2 + 2]}><Span from={[268, base - H]} to={[268, base - H - d * S]} /></Mark>
      <Mark s="cf" on={on(1)} anchor="middle" at={[510, base - H - c * S - 14]}><Span from={[572, base - H]} to={[572, base - H - c * S]} /></Mark>
      <Show on={on(1)}><Span from={[600, base - H - d * S]} to={[600, base - H - c * S]} /><text x={612} y={base - H - ((c + d) / 2) * S + 8}>余下</text></Show>

      <Show on={on(2)}>
        <path className="base thin" d={line([px, 90], [px, py], [U(x) + 120, py])} />
        <path className="line" d={line([U(0), V(0)], [U(x), V(x)])} /><path className="line b" d={line([U(0), V(c - d)], [U(x), V(x)])} />
        {dash([U(x), V(0)], [U(x), V(c - d)], [U(0), V(c - d)])}<circle className="now" cx={U(x)} cy={V(x)} r={8} />
        <text x={U(x * 0.42) + 16} y={V(x * 0.42) + 26}>要出的，涨</text><text x={U(x * 0.4)} y={V(c - d - e * x * 0.4) + 34} textAnchor="middle">能出的，掉</text>
        <text x={U(x) + 18} y={V(x / 2) + 8}>多要这么多</text>
      </Show>
      <Mark s="dn" on={on(2)} anchor="middle" at={[U(x / 2), py + 42]} before="再快几成 "><Span from={[U(0), py + 12]} to={[U(x), py + 12]} /></Mark>
      <Show on={on(2)}><Span from={[px - 14, V(0)]} to={[px - 14, V(c - d)]} /><Span from={[U(x) + 8, V(0)]} to={[U(x) + 8, V(x)]} /><Span from={[U(x) + 8, V(x)]} to={[U(x) + 8, V(c - d)]} /><text x={px - 26} y={V((c - d) / 2)} textAnchor="end">余下</text></Show>
      <Mark s="cf" on={on(2)} anchor="end" at={[px - 26, V((c - d) / 2) + 34]} after={<>−<Letter s="again/df" /></>} />
      <Mark s="ef" on={on(2)} at={[U(x) + 20, V(x + (c - d - x) / 2) + 8]} before="少给 " after={<>·<Letter s="again/dn" /></>} />

      <Show on={on(3)}>
        <path className="even" d={line([Z, 40], [Z, 520])} />
        {pair.map(({ a, y, name, ex, x }) => <g key={a}><text x={250} y={y - 20}>{name}</text>
          <Bar a={W(0)} b={W(ex.c)} y={y - 14} h={28} c={a === "f" ? "front" : "rear"} /><Bar a={W(ex.c)} b={W(ex.c - ex.d)} y={y + 34} h={28} c="hollow" /><Bar a={W(0)} b={W(x)} y={y + 82} h={28} c="more" />{dash([W(ex.c), y + 14], [W(ex.c), y + 34])}{dash([W(ex.c - ex.d), y + 62], [W(ex.c - ex.d), y + 82])}</g>)}
        {dash([W(xf), 188], [W(xf), 500])}{dash([W(xr), 410], [W(xr), 500])}<Vec className="b" from={[W(xf), 500]} to={[W(xr), 500]} />
        <text x={W(xf) + 14} y={508}>负的，往甩尾</text>
      </Show>
      {pair.map(({ a, y, ex, x }) => { const f = a === "f", edge = f ? 0 : W(xf), side = Math.max(W(ex.c), W(ex.c - ex.d), edge); return <g key={a}>
        <Mark s={f ? "cf" : "cr"} on={on(3)} at={[Math.max(W(ex.c), edge) + 12, y + 8]} say="能出的多了" /><Mark s={f ? "df" : "dr"} on={on(3)} at={[side + 12, y + 56]} before="减 " say="要出的多了" />
        <Mark s={f ? "ef" : "er"} on={on(3)} at={[Math.max(W(x), Z, edge) + 12, y + 104]} before="除以 1+" after={<tspan className="say-more">，极限变几成</tspan>} /></g>; })}
      <Mark s="dB" on={on(3)} anchor="middle" at={[(W(xf) + W(xr)) / 2, 546]} after=" = 后轴的 − 前轴的" />
    </Art>
  );
}
