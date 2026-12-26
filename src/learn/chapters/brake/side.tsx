import { A, Art, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { share } from "../../kit/format.ts";
import { during, path, since } from "../../kit/scrub.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { idealShare, STOCK } from "./model.ts";
import { loadAt } from "./straight.ts";
import { START, needs } from "./need.ts";
import { Go, LF, LR, Mark, of, SideCar } from "./car.tsx";

type Num = (t: number) => number;
const only = (i: number, to = i): Num => (t) => during(t, i, to), beta = STOCK / 100, weight = REF.mass * G;
const K = 122, X0 = 372, Y = 288, xf = X0 - LF * K, xr = X0 + LR * K, UP = 0.0118, ALONG = 0.0165, cg = Y - REF.cgHeight * K;

/** side：同一辆车从左边看，减速 1 g。第一屏分制动力，第二屏搬重量，第三屏让两个比例一样 */
export function Side() {
  const N = loadAt(1), rest = loadAt(0), L = 60, R = 660, W = R - L, ideal = idealShare(1), split: Num = (t) => path(t, [beta, beta, ideal]);
  return (
    <Art label={`从左边看，车往左开，减速 1 g。前轴的制动力 X_f 占 ${share(beta)}，后轴占 ${share(1 - beta)}；前轴压着的从 ${share(idealShare(0))} 变成 ${share(ideal)}；两根轴一样吃力时，制动力要按压着的重量分`}>
      <SideCar x={X0} y={Y} k={K} f="roll" r="roll" /><text x={20} y={40} className="dim">← 车往这边开</text>
      <Mark s="d" before="减速 " after=" 个 g" anchor="end" at={[700, 40]}><Vec from={[560, 66]} to={[690, 66]} /></Mark>
      {/* 制动力：一直在 */}
      <Mark s="Xf" anchor="end" at={(t) => [xf + weight * split(t) * ALONG - 6, Y + 44]} on={(t) => during(t, 0) + during(t, 2)}><Vec from={[xf, Y + 14]} to={(t) => [xf + weight * split(t) * ALONG, Y + 14]} /></Mark>
      <Mark s="Xr" at={[xr + 8, Y + 44]} on={(t) => during(t, 0) + during(t, 2)}><Vec from={[xr, Y + 14]} to={(t) => [xr + weight * (1 - split(t)) * ALONG, Y + 14]} /></Mark>
      {/* 第一屏：β 的定义 */}
      <Show on={only(0)}><rect className="front" x={L} y={450} width={W * beta - 2} height={34} /><rect className="rear" x={L + W * beta} y={450} width={W * (1 - beta)} height={34} /><text className="in" x={L + 12} y={473}>前轴 {share(beta)}</text><text className="on" x={R - 10} y={473} textAnchor="end">后轴 {share(1 - beta)}</text></Show>
      <Mark s="X" on={only(0)} anchor="middle" before="合计 " at={[360, 548]}><Span from={[L, 508]} to={[R, 508]} /></Mark>
      <Mark s="be" on={only(0)} anchor="middle" at={[L + (W * beta) / 2, 416]} say="前轴这一份，占合计的几成"><Span from={[L, 434]} to={[L + W * beta - 2, 434]} /></Mark>
      {/* 第二屏：绕重心算 */}
      <Show on={only(1, 2)}><circle className="dot" cx={X0} cy={cg} r={7} /></Show>
      <Mark s="h" on={only(1)} at={[X0 + 12, cg + 34]}><Span from={[X0, cg]} to={[X0, Y]} /></Mark>
      <Mark s="lf" on={only(1)} anchor="middle" at={[(xf + X0) / 2, 104]}><Span from={[xf, 118]} to={[X0, 118]} /></Mark><Mark s="lr" on={only(1)} anchor="middle" at={[(xr + X0) / 2, 104]}><Span from={[X0, 118]} to={[xr, 118]} /></Mark>
      <Show on={only(1)}><path className="span dash" d={line([xf, 124], [xf, Y - 90]) + line([xr, 124], [xr, Y - 90]) + line([X0, 124], [X0, cg - 10])} /></Show>
      <Mark s="X" on={only(1)} before="制动力 " anchor="middle" at={[X0 + 20, Y + 44]}><Vec from={[X0 - 90, Y + 14]} to={[X0 + 90, Y + 14]} /></Mark>
      <Show on={only(1)}>{([[xf, rest.f], [xr, rest.r]] as const).map(([x, n]) => <Vec key={x} className="a" from={[x - 9, Y + 62 + n * UP]} to={[x - 9, Y + 62]} />)}</Show>
      <Mark s="Nf" on={only(1)} at={[xf + 26, Y + 128]}><Vec from={[xf + 9, Y + 62 + N.f * UP]} to={[xf + 9, Y + 62]} /></Mark>
      <Mark s="Nr" on={only(1)} at={[xr + 26, Y + 112]}><Vec from={[xr + 9, Y + 62 + N.r * UP]} to={[xr + 9, Y + 62]} /></Mark>
      <Mark s="L" on={only(1)} anchor="middle" at={[X0, 548]} say="前后轮中心相隔"><Span from={[xf, 508]} to={[xr, 508]} /></Mark>
      {/* 第三屏：两条一样分 */}
      <Show on={(t) => since(t, 2)}>
        {[["压着的重量", 410], ["制动力", 502]].map(([name, y]) => <g key={name}><text x={L} y={+y! - 10} className="dim">{name}</text><rect className="front" x={L} y={y} width={W * ideal - 2} height={32} /><rect className="rear" x={L + W * ideal} y={y} width={W * (1 - ideal)} height={32} /></g>)}
        <path className="mark" d={line([L + W * ideal, 404], [L + W * ideal, 546])} /><text className="in" x={L + 12} y={432}>前轴 {share(ideal)}</text><text className="on" x={R - 10} y={432} textAnchor="end">后轴 {share(1 - ideal)}</text>
      </Show>
      <Mark s="bes" on={(t) => since(t, 2)} anchor="middle" at={[L + (W * ideal) / 2, 586]} say="两条在同一处分开"><Span from={[L, 548]} to={[L + W * ideal - 2, 548]} /></Mark>
    </Art>
  );
}

/** cross 的那张图：蓝虚线是轻刹，红的是现在 */
export function CrossArt({ d }: { d: number }) {
  const now = needs(d), was = needs(START), over = { f: now.f > TYRE.mu0, r: now.r > TYRE.mu0 }, N = loadAt(d), N0 = loadAt(START), top = 236, B = top, a = (x: number): P2 => [x, B];
  const G0 = 130, GX = (v: number) => G0 + (v / 1.9) * 540, rows = [["f", "前轴", 432], ["r", "后轴", 496]] as const, force = (x: number, n: number, x0: number, tone: "a" | "b") => { const s = tone === "a" ? -9 : 9, y = tone === "a" ? 9 : 21; return <g key={`${x}${tone}`}><Go tone={tone} from={[x + s, B + 34 + n * 0.0092]} to={[x + s, B + 34]} /><Go tone={tone} from={[x, B + y]} to={[x + x0 * 0.0145, B + y]} /></g>; };
  const X = weight * d, X1 = weight * START;
  return (
    <Art h={560} label={`减速 ${d.toFixed(2)} g：前轴每压 1 牛要出 ${now.f.toFixed(2)} 牛制动力，后轴 ${now.r.toFixed(2)} 牛；轻刹 ${START} g 时是 ${was.f.toFixed(2)} 和 ${was.r.toFixed(2)}`}>
      <g className={over.f || over.r ? "beyond" : undefined}><SideCar x={X0} y={B} k={108} f={over.f ? "lock" : "roll"} r={over.r ? "lock" : "roll"} />
        {force(X0 - LF * 108, N0.f, beta * X1, "a")}{force(X0 + LR * 108, N0.r, (1 - beta) * X1, "a")}{d !== START && <>{force(X0 - LF * 108, N.f, beta * X, "b")}{force(X0 + LR * 108, N.r, (1 - beta) * X, "b")}</>}</g>
      <text x={0} y={26} className="dim">← 车往这边开</text>{(over.f || over.r) && <text x={720} y={26} textAnchor="end" className="warned">后轮锁死，刹不到这么狠</text>}
      <g className="def" data-s={of("Nf")}><text x={a(X0 - LF * 108)[0] - 24} y={B + 96} textAnchor="end"><Letter s={of("Nf")} /></text></g><g className="def" data-s={of("Nr")}><text x={a(X0 + LR * 108)[0] + 26} y={B + 72}><Letter s={of("Nr")} /></text></g>
      <g className="def" data-s={of("Xf")}><text x={X0 - 60} y={B + 56} textAnchor="middle"><Letter s={of("Xf")} /></text></g><g className="def" data-s={of("Xr")}><text x={X0 + LR * 108 + 62} y={B + 46}><Letter s={of("Xr")} /></text></g>
      <text x={0} y={402}>每压 1 N，要出几 N 制动力</text>
      {rows.map(([k, name, y]) => { const v = GX(now[k]), w = GX(was[k]); return (
        <g key={k}><text x={0} y={y + 24}>{name}</text><rect className="track" x={G0} y={y} width={540} height={34} /><rect className="front" x={G0} y={y} width={Math.min(v, w) - G0} height={34} />{v > w && <rect className="more" x={w} y={y} width={v - w} height={34} />}
          <path className="line a" d={line([w, y - 4], [w, y + 38])} />{v !== w && <path className="line b" d={line([v, y - 4], [v, y + 38])} />}{now[k] > TYRE.mu0 ? <text x={v + 10} y={y + 24}>{now[k].toFixed(2)}</text> : v - G0 > 84 ? <text className={v - w > 70 ? "on" : "in"} x={v - w > 70 || v < w ? v - 8 : w - 8} y={y + 24} textAnchor="end">{now[k].toFixed(2)}</text> : <text x={v + 14} y={y + 24}>{now[k].toFixed(2)}</text>}</g>); })}
      <path className="cap" d={line([GX(TYRE.mu0), 420], [GX(TYRE.mu0), 538])} /><text x={GX(TYRE.mu0)} y={402} textAnchor="middle">干地最多 {TYRE.mu0}</text>
    </Art>
  );
}
export { A };
