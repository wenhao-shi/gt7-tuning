import { Art, Letter, line, Show, Span, type P2 } from "../../kit/draw.tsx";
import { once, share } from "../../kit/format.ts";
import { during } from "../../kit/scrub.ts";
import { REF, TYRE } from "../../model/reference.ts";
import { axleGrip } from "../../model/tyre.ts";
import { bestShare, carAt, crossing, hardestLab, idealShare, MAX, MIN, STOCK, TILT, WET } from "./model.ts";
import { ends } from "./need.ts";
import { hardest, loadAt } from "./straight.ts";
import { Axes, Mark, of, plot, SideCar } from "./car.tsx";

type Num = (t: number) => number;
const only = (i: number, to = i): Num => (t) => during(t, i, to), beta = STOCK / 100;

/** lines：理想的比例往上走，装在车上的是横线 */
export function Lines() {
  const X = (d: number) => 80 + (d / 2.2) * 600, Y = (b: number) => 440 - ((b - 0.45) / 0.45) * 350, at = crossing(beta);
  return (
    <Art h={540} label={`理想的比例随减速度上升，固定的 70% 是一条横线，在 ${at.toFixed(2)} g 相交；60% 在 ${crossing(0.6).toFixed(2)} g，80% 在 ${crossing(0.8).toFixed(2)} g`}>
      <Axes x={[80, 680]} y={[440, 90]} xs={[0, 0.5, 1, 1.5, 2].map((d) => [X(d), String(d)])} ys={[0.5, 0.6, 0.7, 0.8, 0.9].map((b) => [Y(b), share(b)])} side="制动力里，前轴出几成" name="减速几个 g" />
      {[0.6, 0.8].map((b) => <g key={b}><path className="line soft" d={line([X(0), Y(b)], [X(2.2), Y(b)])} /><circle className="hollow" cx={X(crossing(b))} cy={Y(b)} r={6} /></g>)}
      <path className="line" d={plot((d) => [X(d), Y(idealShare(d))], 0, 2.2, 2)} /><path className="line a" d={line([X(0), Y(beta)], [X(2.2), Y(beta)])} />
      <Mark s="bes" anchor="end" at={[X(1.98), Y(0.86)]} before="理想的 " /><Mark s="be" at={[X(0.06), Y(beta) - 12]} before="默认 " after=" = 70%" />
      <text x={X(0.7)} y={Y(beta) + 30} textAnchor="middle" className="dim">前轴更吃力</text><text x={X(1.84)} y={Y(beta) + 30} textAnchor="middle" className="dim">后轴更吃力</text>
      <circle className="here" cx={X(at)} cy={Y(beta)} r={7} /><path className="mark" d={line([X(at), Y(beta)], [X(at), 418])} />
      <Mark s="dx" anchor="middle" at={[X(at / 2), 402]} after={` = ${at.toFixed(2)}`}><Span from={[X(0), 418]} to={[X(at), 418]} /></Mark>
    </Art>
  );
}

/** 摩擦系数算上随载荷下降以后，减速 d 个 g 时两根轴一样吃力的比例 */
export const evenShare = (d: number) => { const N = loadAt(d), f = axleGrip(TYRE, N.f, 0), r = axleGrip(TYRE, N.r, 0); return f / (f + r); };
/** 摩擦系数是常数 mu 时，一根轴正好用满的减速度 */
const front = (b: number, mu: number) => (mu * REF.frontWeight) / (b - mu * TILT), rear = (b: number, mu: number) => (mu * (1 - REF.frontWeight)) / (1 - b + mu * TILT);
const same = once(() => { let lo = 1.2, hi = 1.8; for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2; if (evenShare(d) < beta) lo = d; else hi = d; } return lo; });
/** road：能刹到的地方是一块尖的，尖在理想的那条线上。第一屏摩擦系数是常数，第二屏给压得重的前轴打折，凑近看 */
export function Road() {
  const X = (d: number) => 90 + (d / 1.7) * 590, Y = (b: number) => 440 - ((b - 0.48) / 0.4) * 350, wet = TYRE.mu0 * WET, dry = TYRE.mu0, edge = (mu: number, x: (d: number) => number, y: (b: number) => number, from: number, to: number) => { const tip = idealShare(mu); return plot((b) => [x(b < tip ? rear(b, mu) : front(b, mu)), y(b)], from, to, 120); };
  const [a, b] = [ends(beta, wet).d, ends(beta, dry).d];
  const X2 = (d: number) => 90 + ((d - 1.2) / 0.38) * 590, Y2 = (v: number) => 440 - ((v - 0.62) / 0.16) * 350, now = Array.from({ length: 141 }, (_, i): P2 => { const v = 0.635 + i * 0.001; return [X2(hardest(v).d), Y2(v)]; }), best = bestShare(), lim = hardest(beta);
  return (
    <Art h={540} label={`横轴是减速几个 g，竖轴是前轴出几成。每种路面能刹到的地方是一块尖角，尖在理想的线上。70% 在滑的路上先碰到前轮锁死的边，在粘的路上先碰到后轮锁死的边；算上摩擦系数随载荷下降，70% 在 ${lim.d.toFixed(2)} g 先碰到前轮的边`}>
      <Show on={only(0)}>
        <Axes x={[90, 680]} y={[440, 90]} xs={[0, 0.5, 1, 1.5].map((d) => [X(d), String(d)])} ys={[0.5, 0.6, 0.7, 0.8].map((v) => [Y(v), share(v)])} side="制动力里，前轴出几成" name="减速几个 g" />
        <path className="line soft" d={plot((d) => [X(d), Y(idealShare(d))], 0, 1.7, 2)} /><path className="line edge" d={edge(wet, X, Y, 0.5, 0.86)} /><path className="line edge" d={edge(dry, X, Y, 0.5, 0.86)} />
        <path className="line a" d={line([X(0), Y(beta)], [X(b), Y(beta)])} />
        {[[a, "前轮先锁", -14], [b, "后轮先锁", 34]].map(([d, say, dy]) => <g key={say}><circle className="caught" cx={X(+d!)} cy={Y(beta)} r={8} /><text x={X(+d!) - 14} y={Y(beta) + +dy!} textAnchor="end">{say}</text></g>)}
        <text x={X(0.03)} y={Y(beta) - 12}>默认 70%</text><text x={X(0.06)} y={Y(0.505) + 4} className="dim">理想的比例</text>
        <text x={X(0.72)} y={Y(0.53)} textAnchor="end" className="dim">滑的路</text><text x={X(1.05)} y={Y(0.53)} textAnchor="end" className="dim">粘的路</text>
        <circle className="here" cx={X(wet)} cy={Y(idealShare(wet))} r={7} /><circle className="here" cx={X(dry)} cy={Y(idealShare(dry))} r={7} />
      </Show>
      <Mark s="mu" on={only(0)} anchor="middle" at={[X(dry / 2), 402]} before="粘的路：到尖上是 " after={` = ${dry}`}><path className="mark" d={line([X(dry), Y(idealShare(dry))], [X(dry), 422])} /><Span from={[X(0), 418]} to={[X(dry), 418]} /></Mark>
      <Show on={only(1)}>
        <Axes x={[90, 680]} y={[440, 90]} xs={[1.2, 1.3, 1.4, 1.5].map((d) => [X2(d), d.toFixed(1)])} ys={[0.65, 0.7, 0.75].map((v) => [Y2(v), share(v)])} side="凑近看干地那个尖" name="减速几个 g" />
        <path className="line faint" d={plot((d) => [X2(d), Y2(idealShare(d))], 1.2, 1.56, 2)} /><path className="line faint" d={edge(dry, X2, Y2, 0.645, 0.77)} />
        <path className="line soft" d={plot((d) => [X2(d), Y2(evenShare(d))], 1.2, 1.56, 30)} /><path className="line edge" d={line(...now)} />
        <path className="line a" d={line([X2(1.2), Y2(beta)], [X2(lim.d), Y2(beta)])} /><path className="span dash" d={line([X2(lim.d), Y2(beta)], [X2(same()), Y2(beta)])} />
        <circle className="hollow" cx={X2(same())} cy={Y2(beta)} r={7} /><circle className="caught" cx={X2(lim.d)} cy={Y2(beta)} r={8} /><circle className="here" cx={X2(best.d)} cy={Y2(best.beta)} r={7} />
        <text x={X2(lim.d) - 12} y={Y2(beta) - 14} textAnchor="end">{lim.d.toFixed(2)} g，前轮先锁</text><text x={X2(same()) + 12} y={Y2(beta) - 8}>交点 {same().toFixed(2)}</text>
        <text x={X2(1.21)} y={Y2(beta) + 30}>默认 70%</text><text x={X2(best.d) - 12} y={Y2(best.beta) + 40} textAnchor="end">尖：{share(best.beta, 1)}</text><text x={X2(1.215)} y={424} className="dim">虚点线：打折以前</text>
      </Show>
    </Art>
  );
}
export const bentAt = same;

const peaks = once(() => [1, WET].map((wet) => Array.from({ length: MAX - MIN + 1 }, (_, i) => hardest((MIN + i) / 100, wet).d)));
/** rain：干地和雨天，各刹到有一头正要锁死 */
export function RainArt({ share: b }: { share: number }) {
  const rows = [["干地", 1], ["雨天", WET]] as const, L = 300, W = 330;
  return (
    <Art h={430} label={rows.map(([name, wet]) => { const h = hardest(b / 100, wet); return `${name}最多减速 ${h.d.toFixed(2)} g，前轴用掉 ${share(h.use.f)}，后轴用掉 ${share(h.use.r)}`; }).join("；")}>
      {rows.map(([name, wet], i) => { const now = hardest(b / 100, wet), was = hardest(beta, wet), y = i * 222, both = Math.min(now.use.f, now.use.r) > 0.985, lock = (a: "f" | "r") => (now.first === a || both ? "lock" as const : "roll" as const); return (
        <g key={name}><text x={0} y={y + 24}>{name}<tspan className="dim">{"\u2002"}{both ? "两头几乎一起锁" : `${now.first === "f" ? "前" : "后"}轮正要锁死`}</tspan></text><text x={720} y={y + 24} textAnchor="end">最多 {now.d.toFixed(2)} g</text>
          <SideCar x={136} y={y + 150} k={50} f={lock("f")} r={lock("r")} small />
          {(["f", "r"] as const).map((a, k) => { const top = y + 56 + k * 62, v = now.use[a], w = was.use[a], left = 1 - v; return (
            <g key={a}><text x={L - 10} y={top + 26} textAnchor="end">{a === "f" ? "前" : "后"}</text><rect className="track" x={L} y={top} width={W} height={36} /><rect className="front" x={L} y={top} width={W * Math.min(v, w)} height={36} />{v > w + 0.002 && <rect className="more" x={L + W * w} y={top} width={W * (v - w)} height={36} />}<path className="line a" d={line([L + W * w, top - 5], [L + W * w, top + 41])} />{Math.abs(v - w) > 0.002 && <path className="line b" d={line([L + W * v, top - 5], [L + W * v, top + 41])} />}
              <path className="cap" d={line([L + W, top - 5], [L + W, top + 41])} /><text x={720} y={top + 26} textAnchor="end">{left < 0.015 ? "用满" : `剩 ${share(left)}`}</text></g>); })}
        </g>); })}
    </Art>
  );
}
export const peaksNow = peaks;

/** 完整计算里，这个车速（km/h）刹得最狠的比例，% */
export const labBest = (kmh: number) => { let best = [0, 0]; for (let f = 64; f <= 76; f += 0.5) { const { d } = hardestLab(carAt(f), kmh / 3.6); if (d > best[1]!) best = [f, d]; } return best[0]!; };
const speeds = once(() => ({ slow: labBest(50), fast: labBest(250), wet: bestShare(WET).beta * 100, lab: hardestLab(carAt(STOCK), 5).d }));
/** lab：和完整计算比；最好的比例跟着什么走 */
export function Lab() {
  const s = speeds(), X = (p: number) => 60 + ((p - 58) / 16) * 600, small = hardest(beta).d, B = (d: number) => 190 + (d / 1.6) * 440;
  return (
    <Art h={560} label={`70% 低速直着刹车，小模型最多 ${small.toFixed(2)} g，完整计算 ${s.lab.toFixed(2)} g。最好的比例：50 公里每小时 ${s.slow.toFixed(0)}%，250 公里每小时 ${s.fast.toFixed(0)}%，雨天 ${s.wet.toFixed(0)}%`}>
      <text x={0} y={40} className="dim">默认 70%，低速直着刹，最多减速几个 g</text>
      {[["这一页", small, 64], ["完整计算", s.lab, 124]].map(([name, d, y]) => <g key={name}><text x={0} y={+y! + 27}>{name}</text><rect className="front" x={190} y={y} width={B(+d!) - 190} height={38} /><text x={B(+d!) + 12} y={+y! + 27}>{(+d!).toFixed(2)}</text></g>)}
      <text x={0} y={262} className="dim">刹得最狠的比例，前轴几成</text>
      <g className="axis"><path className="base" d={line([X(58), 430], [X(74), 430])} />{[60, 65, 70].map((p) => <g key={p}><path className="base" d={line([X(p), 430], [X(p), 437])} /><text x={X(p)} y={462} textAnchor="middle">{p}%</text></g>)}</g>
      <circle className="here" cx={X(s.slow)} cy={396} r={9} /><circle className="here" cx={X(s.fast)} cy={396} r={9} /><circle className="here" cx={X(s.wet)} cy={396} r={9} />
      <text x={X(s.slow) - 8} y={376} textAnchor="end">50 km/h</text><text x={X(s.fast) + 8} y={376}>250 km/h</text><text x={X(s.wet)} y={376} textAnchor="middle">雨天</text>
      <Show><path className="span" d={line([X(s.wet), 500], [X(s.slow), 500])} /><path className="line b" d={line([X(s.slow), 500], [X(s.fast), 500])} /><text x={X((s.wet + s.slow) / 2)} y={536} textAnchor="middle">干湿差这么多</text><text x={X(s.fast) + 8} y={536} textAnchor="middle">车速差这么多</text></Show>
    </Art>
  );
}

/** law：0.15 到 0.8 g 之间，后轴不许比前轴更吃力 */
export function Law() {
  const X = (d: number) => 90 + (d / 1.6) * 590, Y = (b: number) => 440 - ((b - 0.45) / 0.35) * 350, lo = 0.15, hi = 0.8;
  return (
    <Art h={540} label={`减速 0.15 到 0.8 g 之间，装在车上的比例必须高过理想的比例。70% 的交点在 ${crossing(0.7).toFixed(2)} g，合格；60% 的交点在 ${crossing(0.6).toFixed(2)} g，落在里面，不合格`}>
      <Axes x={[90, 680]} y={[440, 90]} xs={[0, 0.4, 0.8, 1.2, 1.6].map((d) => [X(d), String(d)])} ys={[0.5, 0.6, 0.7, 0.8].map((v) => [Y(v), share(v)])} side="制动力里，前轴出几成" name="减速几个 g" />
      <path className="band" d={`${line([X(lo), 440], [X(lo), Y(idealShare(lo))], [X(hi), Y(idealShare(hi))], [X(hi), 440])}Z`} /><path className="mark" d={line([X(lo), 440], [X(lo), 90]) + line([X(hi), 440], [X(hi), 90])} />
      <path className="line" d={plot((d) => [X(d), Y(idealShare(d))], 0, 1.6, 2)} /><path className="line a" d={line([X(0), Y(0.7)], [X(1.6), Y(0.7)])} /><path className="line soft" d={line([X(0), Y(0.6)], [X(1.6), Y(0.6)])} />
      <path className="warnline" d={line([X(crossing(0.6)), Y(0.6)], [X(hi), Y(0.6)])} />
      <circle className="here" cx={X(crossing(0.7))} cy={Y(0.7)} r={7} /><circle className="caught" cx={X(crossing(0.6))} cy={Y(0.6)} r={8} />
      <text x={X(0.47)} y={420} textAnchor="middle">不许落在这里</text><text x={X((lo + hi) / 2)} y={118} textAnchor="middle" className="dim">管这一段</text>
      <text x={X(0.86)} y={Y(0.7) - 12}>70%：合格</text><text x={X(0.86)} y={Y(0.6) + 30}>60%：不合格</text><text x={X(1.56)} y={Y(idealShare(1.56)) - 26} textAnchor="end" className="dim">理想的比例</text>
    </Art>
  );
}
export { Letter, of };
