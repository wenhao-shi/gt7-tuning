import { A, Art, It, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { since, until } from "../../kit/scrub.ts";
import { G, REF, TYRE, WHEELBASE as L } from "../../model/reference.ts";
import { at, Bar, dash, Four, Mark, Point, quote, Side, signed, Steel, type Num, type Spot } from "./car.tsx";
import { byHand, fullSwing, LAM, small, smallSwing, steps } from "./lab.ts";
import { loss } from "./model.ts";

/* 前后挪：哪根轴变差，差多少；别的力怎么掺进来 */

const b = (TYRE.mu0 * TYRE.s) / TYRE.N0;
/** slope：一根轴压得更重，两份一多一少；再看两根轴合起来 */
export function Slope() {
  const one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1);
  // 前轴在极限时的载荷转移，压得更重时它不变
  const W = REF.mass * G * REF.frontWeight, D = (loss(REF, "f", LAM, small(REF).f).moved * W) / 2, x0 = 80, y0 = 470, lift = 2 * D, X = (w: number) => x0 + ((w - 5800) / 3700) * 460, Y = (v: number) => y0 - v * 950, own = (w: number) => (b * w) / 2, uneven = (w: number) => (2 * b * D ** 2) / w;
  const curve = (f: (w: number) => number) => line(...Array.from({ length: 41 }, (_, i): P2 => { const w = lift + ((9500 - lift) * i) / 40; return [X(w), Y(f(w))]; })), sum = (w: number) => own(w) + uneven(w), END = X(9500) + 12;
  const s: Spot = { x: 250, k: 84, side: 138, top: 0 }, r = at(s, L), hand = byHand(), U = 380, B0 = 300, rows = [{ s: "mof" as const, eta: hand.f, name: "前轴压重：扣得更多", y: 214 }, { s: "mor" as const, eta: hand.r, name: "后轴减轻：扣得更少", y: 344 }], net = rows.map((x) => 1 - x.eta ** 2);
  return (
    <Art label="一根轴压得更重，自己太重的那一份变大，左右不匀的那一份变小，合起来还是变大。把重量从后轴挪到前轴，前轴变差、后轴变好，两份加起来是平衡的变化">
      <Show on={one}>
        <path className="base thin" d={line([x0, 90], [x0, y0], [X(9500), y0])} /><text className="dim" x={x0} y={62}>从 <It>a</It> 里扣掉多少</text><text className="dim" x={X(9500)} y={y0 + 34} textAnchor="end">这根轴压得更重 →</text>
        {dash([X(lift), y0], [X(lift), 110])}<text className="dim" x={X(lift) + 6} y={112}>内侧轮离地</text>
        <path className="line soft" d={curve(own)} /><path className="line soft" d={curve(uneven)} /><path className="line" d={curve(sum)} />
        <text x={END} y={Y(sum(9500)) + 2}>合起来</text><text x={END} y={Y(own(9500)) + 14}>自己太重 ↑</text><text x={END} y={Y(uneven(9500)) + 6}>左右不匀 ↓</text>
        {dash([X(W), Y(sum(W))], [X(W), y0])}{[own, uneven, sum].map((f, i) => <circle key={i} className="here" cx={X(W)} cy={Y(f(W))} r={6} />)}
      </Show>
      <Mark s="W" on={one} anchor="middle" at={[X(W), y0 + 34]} />
      <Mark s="nl" on={one} at={[x0, 546]} after={<> = <It>a</It> − 合起来，所以它降低</>} />
      <Show on={two}><Side s={s} /><Steel x={at(s, 0.35)} y={s.side - 22} w={30} h={16} /><rect className="ghost" x={r - 44} y={s.side - 30} width={30} height={16} /></Show>
      <Mark s="dW" on={two} anchor="end" at={[s.x - 100, s.side - 18]} before="挪过来 "><Vec from={[r - 52, s.side - 22]} to={[at(s, 0.35) + 22, s.side - 22]} /></Mark>
      {rows.map(({ s: letter, eta, name, y }, i) => (
        <g key={letter}>
          <Mark s={letter} on={two} at={[40, y + 72]} after={` = ${eta.toFixed(2)}`} say="搬走的"><rect className="front" x={40} y={y} width={190 * (1 - eta)} height={36} /><rect className="hollow" x={40 + 190 * (1 - eta)} y={y} width={190 * eta} height={36} /></Mark>
          <Show on={two}>
            <text className="dim say-more" x={40} y={y - 14}>内侧轮压着的</text><text x={B0} y={y - 14}>{name}</text>
            <rect className="front" x={B0} y={y} width={U * net[i]!} height={36} /><rect className="hollow" x={B0 + U * net[i]!} y={y} width={U * eta ** 2} height={36} />
            <text className="dim" x={B0 + U} y={y + 72} textAnchor="end">空的：匀了，补回 <It>η</It>²</text>
          </Show>
        </g>))}
      <Show on={two}><rect className="front" x={B0} y={480} width={U * net[0]! - 2} height={36} /><rect className="front" x={B0 + U * net[0]!} y={480} width={U * net[1]!} height={36} />
        <text className="in" x={B0 + (U * net[0]!) / 2} y={504} textAnchor="middle">前轴</text><text className="in" x={B0 + U * net[0]! + (U * net[1]!) / 2} y={504} textAnchor="middle">后轴</text></Show>
      <Mark s="dB" on={two} anchor="end" at={[B0 - 22, 504]} before="加起来 "><Span from={[B0, 468]} to={[B0 + U * (net[0]! + net[1]!), 468]} /></Mark>
      <Four on={[[1], [1]]} />
    </Art>
  );
}

export const BENDS = [{ r: 20, name: "慢弯" }, { r: 55, name: "中速弯" }, { r: 130, name: "快弯" }] as const;
/** rest：先比三个弯，再把中速弯拆开 */
export function Rest() {
  const one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1), X = (v: number) => 70 + v * 9200, said = [quote("fullSlow"), quote("fullMid"), quote("fullFast")], s = steps(55), W = (v: number) => 235 + v * 10500;
  const rows = [{ name: "小模型：只有橡胶", from: 0, to: s.from, c: "front" }, ...s.rows.map((r) => ({ ...r, name: r.name, c: "front" })), { name: "完整计算：合起来", from: 0, to: s.to, c: "more" }];
  return (
    <Art label="100 公斤从最后推到最前，平衡变几个百分点。小模型每个弯都一样，完整计算弯越快越大。中速弯里，后轮推车那一组把橡胶的作用全抵掉还多，下压力又把它拉了回来">
      <text className="dim" x={70} y={28}>推到最前，平衡变几个百分点</text><text className="dim" x={690} y={62} textAnchor="end">车头更容易先滑 →</text>
      <Show on={one}>
        {BENDS.map(({ r, name }, i) => { const y = 128 + i * 142, now = fullSwing(r); return <g key={r}><text x={82} y={y - 14}>{name}</text><rect className="front" x={70} y={y} width={X(smallSwing()) - 70} height={30} /><text x={X(smallSwing()) + 12} y={y + 22}>小模型 {quote("smallBy")}</text><rect className="more" x={70} y={y + 38} width={X(now) - 70} height={30} /><text x={now > 0.05 ? X(now) - 12 : X(now) + 12} y={y + 60} textAnchor={now > 0.05 ? "end" : "start"} className={now > 0.05 ? "in" : undefined}>完整计算 {said[i]}</text></g>; })}
        <path className="mark" d={line([70, 84], [70, 510])} />
      </Show>
      <Show on={two}>
        {rows.map((r, i) => { const y = 104 + i * 94, by = r.to - r.from; return <g key={r.name}><text x={i === 3 ? W(0) + 12 : 14} y={y - 10}>{r.name}</text><Point a={W(r.from)} b={W(r.to)} y={y} h={32} c={r.c} />{i < 3 && <path className="span dash" d={line([W(r.to), y + 32], [W(r.to), y + 94])} />}<text x={Math.max(W(r.from), W(r.to)) + 14} y={y + 23}>{signed(by * 100)}</text></g>; })}
        <path className="mark" d={line([W(0), 84], [W(0), 524])} />
      </Show>
      <Four on={[[1], [1]]} />
    </Art>
  );
}

/** forces：同样大的帮忙、同样大的活，分到一轻一重两根轴上 */
export function Forces() {
  const one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1), ends = [{ name: "轻的一头", x: 190, k: 0.7 }, { name: "重的一头", x: 530, k: 1.15 }], D = 80, H = 130, y = 330, PUSH = 66, R = 105, by = 446;
  return (
    <Art label="上半是一轻一重两根轴：下压力一样大，分到每公斤上，轻的多、重的少；要推车的力一样大，占掉的抓地，轻的多、重的少">
      <Show on={one}><text x={360} y={30} textAnchor="middle" className="dim say-more">灰块是这根轴压着的重量</text></Show><Show on={two}><text x={360} y={30} textAnchor="middle" className="dim say-more">圆是这根轴的地面最多能给的力</text></Show>
      {ends.map(({ name, x, k }, i) => { const h = H * k, r = R * k, side = Math.sqrt(r * r - PUSH * PUSH), help = D / h, left = side / r; return (
        <g key={name}>
          <text x={x} y={by - 60} textAnchor="middle">{name}</text>
          <Show on={one}><rect className="rear" x={x - 60} y={y - h} width={120} height={h} /><path className="ground" d={line([x - 110, y], [x + 110, y])} /></Show>
          <g className="bare"><Mark s="W" on={one} anchor="middle" at={[x, y - h / 2 + 8]} /></g>
          <Mark s="Da" on={one} at={[x + 14, y - h - 52]}><Vec from={[x, y - h - 8 - D]} to={[x, y - h - 6]} /></Mark>
          <Show on={two}><circle className="circle" cx={x} cy={y - 110} r={r} /><path className="line b" d={line([x, y - 110 - PUSH], [x - side, y - 110 - PUSH])} />{dash([x, y - 110], [x - side, y - 110 - PUSH])}<circle className="dot" cx={x} cy={y - 110} r={5} /></Show>
          <Mark s="X" on={two} at={[x + 14, y - 110 - PUSH / 2 + 6]}><Vec from={[x, y - 110]} to={[x, y - 110 - PUSH]} /></Mark>
          <Mark s="mu" on={two} anchor="middle" at={[x + 16, y - 110 + r * 0.55]} after={<It>W</It>}><Span from={[x, y - 110]} to={[x + r * 0.55, y - 110 + r * 0.835]} /></Mark>
          <rect className="track" x={x - 130} y={by} width={260} height={34} /><rect className="hollow" x={x - 130} y={by} width={260} height={34} />
          <Show on={one}><rect className="more" x={x - 130} y={by} width={260 * help * 0.8} height={34} /></Show><Show on={two}><rect className="more" x={x - 130} y={by} width={260 * left} height={34} /></Show>
          <Show on={one}><text x={x} y={by + 66} textAnchor="middle">{i ? "每公斤分到的少" : "每公斤分到的多"}</text></Show><Show on={two}><text x={x} y={by + 66} textAnchor="middle">{i ? "剩下的多" : "剩下的少"}</text></Show>
        </g>); })}
      <Show on={one}><text className="dim" x={360} y={by - 14} textAnchor="middle"><Letter s="ballast/Da" /> ÷ <It>W</It></text></Show><Show on={two}><text className="dim" x={360} y={by - 14} textAnchor="middle">还能往侧面拉几成</text></Show>
      <text x={360} y={552} textAnchor="middle"><A as="tspan">一样大的力，压在不一样重的轴上</A></text>
      <Four on={[[1], [1]]} />
    </Art>
  );
}

/** bends：每个弯三份，一份接一份 */
export function Bends() {
  const X = (v: number) => 96 + v * 6400, chore = [quote("choreSlow"), quote("choreMid"), quote("choreFast")], air = [quote("airSlow"), quote("airMid"), quote("airFast")], total = [quote("fullSlow"), quote("fullMid"), quote("fullFast")];
  return (
    <Art label="推到最前，平衡变几个百分点。三个弯里橡胶那一份一样大；后轮推车往回抵消；下压力往前加，快弯加得最多">
      <text className="dim" x={96} y={24}>推到最前，平衡变几点</text><text className="dim" x={690} y={24} textAnchor="end">车头先滑 →</text>
      {BENDS.map(({ r, name }, i) => { const s = steps(r), y = 64 + i * 170, tyre = s.rows[0]!.to, back = s.rows[1]!.to, g = 32; return (
        <g key={r}><text x={X(0) - 12} y={y + 22} textAnchor="end">{name.slice(0, 2)}</text>
          <Point a={X(0)} b={X(tyre)} y={y} h={26} /><text x={X(tyre) + 12} y={y + 20}>橡胶 {signed(tyre * 100)}</text>
          <Point a={X(tyre)} b={X(back)} y={y + g} h={26} c="rear" /><text x={X(tyre) + 12} y={y + g + 20}>推车 {chore[i]}</text>
          <Point a={X(back)} b={X(s.to)} y={y + 2 * g} h={26} /><text x={Math.max(X(s.to), X(tyre)) + 12} y={y + 2 * g + 20}>下压力 {air[i]}</text>
          <Bar a={X(0)} b={X(s.to)} y={y + 3 * g} h={26} c="more" /><text x={Math.max(X(s.to), X(tyre)) + 12} y={y + 3 * g + 20}>合起来 {total[i]}</text>
        </g>); })}
      <path className="mark" d={line([X(0), 44], [X(0), 540])} /><Four on={[[1]]} />
    </Art>
  );
}
