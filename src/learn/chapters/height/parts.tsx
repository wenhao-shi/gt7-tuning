import { A, Art, It, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { since, during, until } from "../../kit/scrub.ts";
import { REF } from "../../model/reference.ts";
import { heightsOf } from "../links/index.ts";
import { RATIO } from "../spring/index.ts";
import { Axes, curve, Mark, of, one, quote, two, Why } from "./floor.tsx";
import { atLimit, BOTH, carAt, change, CORNERS, dive, FAST, HALF_FLOOR, KEPT, lab, NOSE, own, part, RANGE, rated, setupOf, shareMoved, SLOW, STEP, STOCK, TAIL, better, type Ride } from "./model.ts";
import type { Way } from "./swap.ts";

/* 座圈、重心、摆臂，和合起来以后的几张图 */
const coil = (x: number, y0: number, y1: number, r: number, n = 13) => line([x, y0], ...Array.from({ length: n }, (_, i): P2 => [x + (i % 2 ? r : -r), y0 + ((y1 - y0) * (i + 1)) / (n + 1)]), [x, y1]);

/** turn：车轮踩着地不动，座圈往下拧 x_c，弹簧一样长，车身低 i·x_c。杠杆按真的 i 画，降的画大了 */
export function Turn() {
  const ground = 560, d = 56, u = 1 / RATIO.f, ball: P2 = [170, 470], pivot = 430, long = 170, X = 500 - u * 330, state = (drop: number) => { const py = pivot + drop, foot = py + u * (ball[1] - py), top = 160 + drop; return { py, foot, top, seat: top + long, floor: 460 + drop }; }, a = state(0), b = state(d), mark = b.foot - (a.foot - a.seat);
  return (
    <Art label="车轮踩着地不动。座圈沿着减振器往下拧 x_c，弹簧还是一样长，车身低了 i 乘 x_c，底板离地从高变低">
      <path className="base" d={line([24, ground], [700, ground])} /><rect className="face" x={64} y={330} width={84} height={ground - 330} rx={12} /><path className="frame" d={line([148, 470], ball)} />
      <path className="body solid" d={`${line([196, b.top], [196, b.top - 44], [610, b.top - 44], [650, b.top + 60], [650, b.floor], [470, b.floor], [470, b.py - 60], [420, b.top])}Z`} />
      <path className="line soft" d={line(ball, [500, b.py])} /><path className="tube" strokeWidth={26} d={line([X, b.foot - 8], [X, mark - 26])} /><path className="stem" d={line([X, mark - 26], [X, b.top])} />
      <path className="coil" d={coil(X, b.top, b.seat, 34)} /><path className="line b seat" d={line([X - 42, b.seat], [X + 42, b.seat])} /><path className="line a" d={line([X - 42, mark], [X + 42, mark])} />
      <path className="line a" d={line([196, a.top], [440, a.top]) + line([470, a.floor], [690, a.floor]) + line(ball, [500, a.py])} /><path className="line b" d={line([470, b.floor], [650, b.floor])} />
      {[ball, [500, b.py] as P2, [X, b.foot] as P2].map(([x, y]) => <circle key={x} className="here" cx={x} cy={y} r={5} />)}
      <Mark s="xc" at={[X + 66, (mark + b.seat) / 2 + 8]} say="往下为正"><Span from={[X + 54, mark]} to={[X + 54, b.seat]} /></Mark>
      <text x={530} y={b.top + 4} textAnchor="middle" className="dim">车身</text>
      <text x={X - 50} y={b.top + 84} textAnchor="end" className="dim">一样长</text><Span from={[X - 42, b.top]} to={[X - 42, b.seat - 6]} />
      <Mark s="H" anchor="end" at={[544, ground - 14]}><Span from={[556, ground]} to={[556, b.floor]} /></Mark>
      <Mark s="i" at={[614, a.floor - 14]} after={<> <Letter s={of("xc")} /></>}><Vec className="b" from={[600, a.floor]} to={[600, b.floor]} /></Mark>
      <text x={106} y={ground + 32} textAnchor="middle" className="dim">车轮不动</text>
    </Art>
  );
}

/** weight：重心低了，扣掉的少了，n 就大一点；再把两个百分数放在一起 */
export function Weight() {
  const L = 40, W = 600, xi = 0.24, low = 0.15, total = 1 + xi, x = (v: number) => L + (v / total) * W, n1 = total / (1 + low), CX = 360, base = 250, h0 = 150, h1 = 118;
  const rows = [["重心低了", STEP / 1000 / REF.cgHeight, quote("dh")], ["慢弯", part(BOTH, ["mass"], SLOW).limit, quote("massSlow")], ["中速弯", part(BOTH, ["mass"], 55).limit, quote("massMid")], ["快弯", part(BOTH, ["mass"], FAST).limit, quote("massFast")]] as const;
  return (
    <Art label={`从车后面看，重心降低，侧向力掀车的力臂短了，载荷转移 Δ 变小，被扣掉的抓地变少，极限 n 高一点。重心低 ${quote("dh")}，极限只高千分之五左右`}>
      <Show on={one}><path className="base" d={line([80, base], [640, base])} />{[-1, 1].map((s) => <rect key={s} className="patch" x={CX + s * 170 - 22} y={base - 92} width={44} height={92} rx={7} />)}
        <path className="body clear" d={`${line([CX - 140, base - 30], [CX - 130, base - 84], [CX - 70, base - 190], [CX + 70, base - 190], [CX + 130, base - 84], [CX + 140, base - 30])}Z`} />
        <circle className="was" cx={CX} cy={base - h0} r={7} /><circle className="now" cx={CX} cy={base - h1} r={7} /><text x={CX + 14} y={base - h0 - 6}>重心</text>
        <Vec from={[CX - 170, base - 150]} to={[CX - 170, base - 100]} className="soft" /><Vec from={[CX + 170, base - 150]} to={[CX + 170, base - 100]} />
      </Show>
      <Mark s="h" on={one} at={[CX + 12, base - 40]}><Span from={[CX, base]} to={[CX, base - h1 + 8]} /></Mark>
      <Mark s="D" on={one} at={[CX + 186, base - 122]} before="多压 ">{null}</Mark>
      <Show on={one}><text x={L} y={318} className="dim">这根轴最多能有这么长，和车高无关</text><rect className="front" x={L} y={334} width={x(1) - L} height={52} /><rect className="lost" x={x(1)} y={334} width={x(total) - x(1)} height={52} />
        <rect className="front" x={L} y={474} width={x(n1) - L} height={52} /><rect className="lost" x={x(n1)} y={474} width={x(total) - x(n1)} height={52} /><rect className="more" x={x(1)} y={474} width={x(n1) - x(1)} height={52} /><path className="line a" d={line([x(1), 326], [x(1), 534])} />
        <text x={L} y={460} className="dim">重心低了：扣得少，极限就长一截</text><text x={L} y={576} className="dim">扣掉的那一截画大了</text></Show>
      <Mark s="n" on={one} inside at={[L + 14, 368]} say="能到几个 g">{null}</Mark><Mark s="n" on={one} inside at={[L + 14, 508]}>{null}</Mark>
      <Mark s="xi" on={one} anchor="middle" before={<Letter s={of("n")} />} at={[(x(1) + x(total)) / 2, 368]}>{null}</Mark>
      <Show on={two}>{rows.map(([name, v, say], i) => { const y = 120 + i * 110 + (i ? 30 : 0), len = v * 14000; return <g key={name}><text x={40} y={y - 14} className={i ? "" : "dim"}>{i ? `${name}的极限` : name}</text><rect className={i ? "more" : "front"} x={40} y={y} width={len} height={34} /><text x={40 + len + 14} y={y + 25}>{say}</text></g>; })}<text x={40} y={582} className="dim">四条用同一把尺子</text></Show>
    </Art>
  );
}

/** arms：前后都降 15 mm，重心和侧倾中心各低多少；再看前轴分走几成 */
export function Arms() {
  const mean = (h: Ride) => { const { f, r } = heightsOf(setupOf(h)); return f * REF.frontWeight + r * (1 - REF.frontWeight); }, was = { h: carAt(STOCK).body.cgHeight, hc: mean(STOCK) }, now = { h: carAt(BOTH).body.cgHeight, hc: mean(BOTH) }, base = 480, Y = (m: number) => base - m * 900, big = (a: number, b: number) => a + (b - a) * 3;
  const cols = [{ x: 230, h: was.h, hc: was.hc, name: "原始", c: "a" }, { x: 440, h: big(was.h, now.h), hc: big(was.hc, now.hc), name: "都降 15 mm", c: "b" }] as const;
  const X = (l: number) => 60 + ((l - 0.541) / 0.028) * 600, rows = [["都降 15 mm", "lamBoth", ""], ["只降前面", "lamNose", `平衡 ${quote("armsNose")}，往甩尾`], ["只降后面", "lamTail", `平衡 ${quote("armsTail")}，往推头`]] as const, old = +quote("lam0");
  return (
    <Art label={`前后都降 15 毫米，重心低 15 毫米，侧倾中心低 ${quote("hc")}，中间的力臂几乎没变。前轴分走的：原始 ${quote("lam0")}，都降 ${quote("lamBoth")}，只降前 ${quote("lamNose")}，只降后 ${quote("lamTail")}`}>
      <Show on={one}><path className="base" d={line([50, base], [680, base])} /><path className="span dash" d={line([230, Y(was.h)], [580, Y(was.h)]) + line([230, Y(was.hc)], [580, Y(was.hc)])} />
        {cols.map(({ x, h, hc, name, c }) => <g key={c}><path className={`line ${c} bold`} d={line([x, Y(h)], [x, Y(hc)])} /><circle className="here" cx={x} cy={Y(h)} r={8} /><circle className={c === "a" ? "was" : "now"} cx={x} cy={Y(hc)} r={8} /><text x={x} y={base + 34} textAnchor="middle">{name}</text><text x={x - 14} y={(Y(h) + Y(hc)) / 2} textAnchor="end">力臂</text></g>)}
        <text x={212} y={Y(was.h) + 4} textAnchor="end">重心</text><text x={212} y={Y(was.hc) - 4} textAnchor="end">侧倾中心</text>
        <Vec from={[560, Y(was.h)]} to={[560, Y(cols[1].h)]} /><text x={574} y={Y(was.h) + 32}>低 15 mm</text><Vec from={[560, Y(was.hc)]} to={[560, Y(cols[1].hc)]} /><text x={574} y={Y(was.hc) + 40}>低 {quote("hc")}</text><text x={50} y={572} className="dim">降的那一点画成三倍</text></Show>
      <Mark s="h" on={one} at={[72, base - 150]}><Span from={[60, base]} to={[60, Y(was.h)]} /><path className="span dash" d={line([60, Y(was.h)], [150, Y(was.h)])} /></Mark>
      <Mark s="hc" on={one} anchor="middle" at={[330, base - 12]}><Span from={[300, base]} to={[300, Y(was.hc)]} /></Mark>
      <Mark s="lam" on={two} at={[40, 50]} say="前轴分走几成，只画最要紧的一段">{null}</Mark>
      <Show on={two}><g className="axis">{[0.55, 0.56, 0.57].map((v) => <g key={v}><path d={line([X(v), 90], [X(v), 490])} /><text x={X(v)} y={518} textAnchor="middle">{v}</text></g>)}</g>
        <path className="line a" d={line([X(old), 80], [X(old), 490])} /><text x={X(old) + 8} y={98}>原始 {quote("lam0")}</text>
        {rows.map(([name, id, say], i) => { const y = 180 + i * 116, v = +quote(id); return <g key={id}><text x={40} y={y - 26} className="dim">{name}</text><Vec className="b" from={[X(old), y]} to={[X(v), y]} /><text x={v < old ? X(v) - 12 : X(v) + 12} y={y + 6} textAnchor={v < old ? "end" : "start"}>{quote(id)}</text><text x={680} y={y - 26} textAnchor="end">{say}</text></g>; })}
        <text x={40} y={568} className="dim">← 前轴少分</text><text x={680} y={568} textAnchor="end" className="dim">前轴多分 →</text></Show>
    </Art>
  );
}

const Y3 = (v: number) => 230 - v * 100 * 44, minus = (x: number) => String(x).replace("-", "−");
/** flat：快弯的极限随前车高变。只换总量，和只换分配 */
export function Flat() {
  const X = (f: number) => 80 + (f - 40) * 15, all = (f: number) => part({ f, r: STOCK.r }, ["amount"], FAST).limit, split = (f: number) => part({ f, r: STOCK.r }, ["split"], FAST).limit;
  return (
    <Art label="快弯的极限随前车高变。只看总量，几乎是平的；只看分配，前面往下降，极限先往上走，降到前后一起滑以后又慢慢掉">
      <Axes x={[80, 680]} y={[520, Y3(0.03)]} xs={[40, 50, 60, 70, 80].map((f) => [X(f), String(f)])} ys={[-6, -5, -4, -3, -2, -1, 0, 1, 2, 3].map((v) => [Y3(v / 100), minus(v)])} name="前车高，停着时（mm）" side="快弯的极限变了（%）" />
      <path className="line soft" d={curve((f) => [X(f), Y3(all(f))], 40, 80, 20)} /><path className="line" d={curve((f) => [X(f), Y3(split(f))], 40, 80, 20)} />
      <text x={X(41)} y={Y3(all(43)) + 32} className="dim">只有总量变</text><text x={X(66) + 16} y={Y3(split(66))}>只有分配变</text>
      <circle className="here" cx={X(STOCK.f)} cy={Y3(0)} r={7} /><text x={X(STOCK.f)} y={Y3(0) - 18}>原始</text>
      <Vec from={[X(59), 500]} to={[X(46), 500]} /><text x={X(60)} y={507}>车头降低</text>
    </Art>
  );
}

/** tip：两根轴各压着多少。下压力往前搬一份，前轴多几成，后轴少几成 */
export function Tip() {
  const { Z } = atLimit(FAST), d = shareMoved(-STEP, -STEP) * (Z.f + Z.r), k = 540 / (own.r + Z.r), L = 40, rows = [{ a: "f", s: "Wf", z: "Zf", name: "前轴", W: own.f, Z: Z.f, by: d }, { a: "r", s: "Wr", z: "Zr", name: "后轴", W: own.r, Z: Z.r, by: -d }] as const;
  return (
    <Art label={`快弯开到极限时，前轴压着自己的重量加 ${Z.f.toFixed(0)} 牛，后轴加 ${Z.r.toFixed(0)} 牛。前后都降 15 毫米，有 ${d.toFixed(0)} 牛从后轴搬到前轴`}>
      <text x={L} y={52} className="dim">快弯开到极限，每根轴压着多少</text><Mark s="Z" anchor="end" at={[680, 52]} say="一根轴的">{null}</Mark>
      {rows.map(({ a, s, z, name, W, Z, by }, i) => { const y = 124 + i * 200, w = L + W * k, end = w + Z * k, to = end + by * k; return <g key={a}><text x={L} y={y - 16}>{name}</text>
        <rect className="rear" x={L} y={y} width={W * k} height={74} /><rect className="front" x={w} y={y} width={(by < 0 ? to : end) - w} height={74} />{by > 0 ? <rect className="more" x={end} y={y} width={to - end} height={74} /> : <rect className="lost" x={to} y={y} width={end - to} height={74} />}<path className="line a" d={line([end, y - 10], [end, y + 84])} />
        <Mark s={s} inside at={[L + 14, y + 46]} say="自己的重量">{null}</Mark><Mark s={z} inside at={[w + 14, y + 46]} say="空气多压的">{null}</Mark>
        <text x={L} y={y + 114}>{by > 0 ? "多" : "少"} {Math.abs((by / (W + Z)) * 100).toFixed(1)}%：{by > 0 ? "车头更有劲" : "车尾更容易滑"}</text></g>; })}
      <Vec className="b" from={[560, 306]} to={[480, 214]} /><Mark s="z" at={[L, 536]} before="两根轴各自的 " after={<> = <Letter s={of("Z")} />/<Letter s={of("W")} /></>} say="空气多压的，是自己重量的几成">{null}</Mark><text x={L} y={570} className="dim">蓝：原始　红：前后都降 15 mm 以后</text>
    </Art>
  );
}

const ways = (): [string, Way[] | null, string[]][] => [["重心", ["mass"], [quote("massSlow"), quote("massMid"), quote("massFast")]], ["摆臂", ["arms"], [quote("armsSlow"), quote("armsMid"), quote("armsFast")]], ["下压力总量", ["amount"], [quote("amountSlow"), quote("amountMid"), quote("amountFast")]], ["下压力分配", ["split"], [quote("splitSlow"), quote("splitMid"), quote("splitFast")]], ["全部一起", null, [quote("lowSlow"), quote("lowMid"), quote("lowFast")]]];
const NAME = ["慢弯 20 m", "中速弯 55 m", "快弯 130 m"] as const;
/** ledger：每次只让一样跟着车高变，三个弯的极限各变多少 */
export function Ledger() {
  const WAY = ways();
  return (
    <Art label={WAY.map(([name, , ids]) => `${name}：${ids.map((id, i) => `${NAME[i]} ${id}`).join("，")}`).join("；")}>
      {[0, 1, 2].map((c) => { const x = 160 + c * 185; return <g key={c}><text x={x} y={40} textAnchor="middle">{NAME[c]!.split(" ")[0]}</text><path className="mark" d={line([x, 60], [x, 560])} /></g>; })}
      {WAY.map(([name, on, ids], i) => { const y = 84 + i * 96 + (on ? 0 : 14); return <g key={name}><text x={24} y={y} className={on ? "dim" : ""}>{name}</text>{!on && <path className="thin" d={line([24, y - 32], [700, y - 32])} />}
        {CORNERS.map((R, c) => { const v = on ? part(BOTH, on, R).limit : change(BOTH, R).limit, x = 160 + c * 185, len = v * 2900; return <g key={R}><rect className={i === 3 ? "more" : "front"} x={Math.min(x, x + len)} y={y + 14} width={Math.max(2, Math.abs(len))} height={24} /><text x={len < 0 ? x + 10 : x + len + 8} y={y + 33}>{ids[c]}</text></g>; })}</g>; })}
    </Art>
  );
}

const GRID = Array.from({ length: 26 }, (_, i) => RANGE.f[0] + 2 * i).flatMap((f) => Array.from({ length: 31 }, (_, i) => ({ f, r: RANGE.r[0] + 2 * i })));
let good: Ride[] | undefined;
/** map：前后车高的全部组合里，哪些能让三个弯都快 */
export function Where() {
  const X = (f: number) => 80 + (f - 40) * 12, Y = (r: number) => 500 - (r - 60) * 7, spots = [["只降前", NOSE, 14, 8, "start"], ["只降后", TAIL, 14, 8, "start"], ["都降", BOTH, 14, 26, "start"], ["后面降三倍", KEPT, 56, 8, "start"]] as const; good ??= GRID.filter(better);
  return (
    <Art label="横轴是前车高，纵轴是后车高。三个弯都比原始快的地方在原始的左边，前面都比原始低">
      <Axes x={[80, 690]} y={[500, Y(120)]} xs={[40, 50, 60, 70, 80, 90].map((f) => [X(f), String(f)])} ys={[60, 75, 90, 105, 120].map((r) => [Y(r), String(r)])} name="前车高（mm）" side="后车高（mm）" />
      {good.map(({ f, r }) => <rect key={`${f} ${r}`} className="good" x={Math.max(X(f) - 12, 80)} y={Math.max(Y(r) - 7, Y(120))} width={f > 40 ? 24 : 12} height={r > 60 && r < 120 ? 14 : 7} />)}
      <path className="line soft" d={line([X(50.25), Y(60)], [X(69.75), Y(120)])} /><text x={X(71)} y={Y(116)}>分配不变</text><path className="mark" d={line([X(40), Y(70)], [X(90), Y(120)])} /><text x={X(90)} y={Y(106)} textAnchor="end" className="dim">前后降得一样多</text>
      {spots.map(([name, h, dx, dy, anchor]) => <g key={name}><circle className="now" cx={X(h.f)} cy={Y(h.r)} r={8} /><text x={X(h.f) + dx} y={Y(h.r) + dy} textAnchor={anchor}>{name}</text></g>)}
      <circle className="was" cx={X(STOCK.f)} cy={Y(STOCK.r)} r={8} /><text x={X(STOCK.f) + 14} y={Y(STOCK.r) + 24}>原始</text>
    </Art>
  );
}

const cells = (h: Ride) => lab(h).table[2]!.cells;
/** phases：快弯的入弯、弯中、出弯，四种车高各偏多少 */
export function Phases() {
  const X = (b: number) => 425 + b * 1600, rows = [["原始", STOCK, [quote("e0"), quote("m0"), quote("x0")]], ["都降 15", BOTH, [quote("eBoth"), quote("mBoth"), quote("xBoth")]], ["只降前", NOSE, [quote("eNose"), quote("mNose"), quote("xNose")]], ["只降后", TAIL, [quote("eTail"), quote("mTail"), quote("xTail")]]] as const, name = { entry: "入弯", mid: "弯中", exit: "出弯" };
  return (
    <Art label={rows.map(([n, , ids]) => `${n}：入弯 ${ids[0]}，弯中 ${ids[1]}，出弯 ${ids[2]}`).join("；")}>
      <path className="line soft" d={line([X(0), 40], [X(0), 570])} /><text x={X(0) - 12} y={30} textAnchor="end">← 车尾先滑</text><text x={X(0) + 12} y={30}>车头先滑 →</text>
      {(["entry", "mid", "exit"] as const).map((p, i) => { const y = 82 + i * 178, was = cells(STOCK)[p].balance; return <g key={p}><text x={24} y={y - 14}>{name[p]}</text><path className="line a" d={line([X(was), y - 22], [X(was), y + 126])} />
        {rows.map(([n, h, ids], j) => { const v = cells(h)[p].balance, Y = y + j * 38; return <g key={n}>{j > 0 && <Vec className="b" from={[X(was), Y]} to={[X(v), Y]} />}{!j && <circle className="was" cx={X(v)} cy={Y} r={7} />}<text x={p === "exit" ? X(Math.min(v, was)) - 12 : X(Math.max(v, was)) + 12} y={Y + 6} textAnchor={p === "exit" ? "end" : "start"}>{n} {ids[i]!}</text></g>; })}</g>; })}
    </Art>
  );
}

/** sure：分配随车高变多快，换成别的倍数，结论还在不在 */
export function Sure() {
  const X = (k: number) => 90 + k * 380, Y = (v: number) => 340 - v * 100 * 52, lines = [["前后都降", BOTH, [quote("both0"), quote("both1"), quote("bothMore")]], ["只降后面", TAIL, [quote("tail0"), quote("tail1"), quote("tailMore")]]] as const;
  return (
    <Art label={lines.map(([n, , ids]) => `${n} 15 毫米，快弯的极限：分配不随车高变 ${ids[0]}，现在用的 ${ids[1]}，再快一半 ${ids[2]}`).join("；")}>
      <Axes x={[90, 690]} y={[538, Y(0.05)]} xs={[[X(0) + 6, "不变"], [X(1), "现在用的"], [X(1.5) - 6, "再快一半"]]} ys={[-3, -2, -1, 0, 1, 2, 3, 4, 5].map((v) => [Y(v / 100), minus(v)])} name="前后分配随车高变得多快" side="快弯的极限变了（%）" />
      <path className="line soft" d={line([90, Y(0)], [690, Y(0)])} />
      {lines.map(([name, h, ids], j) => { const ks = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5]; return <g key={name}><path className={j ? "line" : "line b"} d={line(...ks.map((k): P2 => [X(k), Y(rated(h, k, FAST).limit)]))} />
        {[0, 1, 1.5].map((k, i) => { const v = rated(h, k, FAST).limit; return <g key={k}><circle className={j ? "here" : "now"} cx={X(k)} cy={Y(v)} r={7} /><text x={X(k) + (k === 0 ? 12 : k > 1 ? 0 : 0)} y={Y(v) + (j ? (k ? 38 : 58) : k ? -20 : -50)} textAnchor={k === 0 ? "start" : k > 1 ? "end" : "middle"}>{ids[i]!}</text></g>; })}
        <text x={j ? X(0.5) : X(0.5) - 18} y={Y(rated(h, 0.5, FAST).limit) + (j ? 40 : -20)} textAnchor={j ? "middle" : "end"}>{name}</text></g>; })}
    </Art>
  );
}

const brake = (h: Ride) => lab(h).run(2).frames.filter((f) => f.t <= 2.4).map((f): P2 => [90 + f.t * 240, 470 - f.ride.f * 1000 * 8]);
const lowest = (h: Ride) => brake(h).reduce((a, b) => (b[1] > a[1] ? b : a));
/** low：重刹车、车身歪、路肩；原始设定为什么是这两个数 */
export function Low() {
  const a = lowest(STOCK), b = lowest(BOTH), mid = (t: number) => during(t, 1), q = 6 * (Math.PI / 180), K = 250, CX = 360, G = 260, half = HALF_FLOOR * K, fy = 190, drop = half * Math.tan(q), g = (h: Ride) => lab(h).bump(0).jolt / 9.81;
  return (
    <Art label={`快弯前重刹车，底板前面最低只剩 ${quote("dive")}，前后都降 15 毫米时只剩 ${quote("diveLow")}。车身歪 1 度，底板的边比中线低 ${quote("edge")}。压上路肩，车身挨的一下从 ${quote("kerb")} 变成 ${quote("kerbLow")}`}>
      <Show on={one}><Axes x={[90, 680]} y={[470, 118]} xs={[0, 1, 2].map((t) => [90 + t * 240, String(t)])} ys={[0, 10, 20, 30, 40].map((v) => [470 - v * 8, String(v)])} name="过了几秒，从踩刹车以前开始" side="底板前面离地（mm），0 是地面" />
        <path className="line b" d={line(...brake(BOTH))} /><path className="line a" d={line(...brake(STOCK))} /><circle className="was" cx={a[0]} cy={a[1]} r={7} /><circle className="now" cx={b[0]} cy={b[1]} r={7} />
        <text x={a[0] - 34} y={a[1] + 8} textAnchor="end">原始最低 {quote("dive")}</text><text x={b[0] + 24} y={b[1] + 24}>都降 15 mm，最低 {quote("diveLow")}</text></Show>
      <Show on={mid}><path className="base" d={line([60, G], [660, G])} /><path className="span dash" d={line([CX, fy], [CX + half + 30, fy])} />{[-1, 1].map((s) => <rect key={s} className="patch" x={CX + s * 268 - 18} y={G - 104} width={36} height={104} rx={6} />)}
        <path className="body clear" d={`${line([CX - half * 0.98, fy - drop], [CX - 150, fy - 110], [CX + 40, fy - 118], [CX + half, fy - 30], [CX + half, fy + drop])}Z`} /><path className="line b" d={line([CX - half, fy - drop], [CX + half, fy + drop])} /><path className="mark" d={line([CX, 60], [CX, G])} />
        <Vec from={[CX + half - 14, fy]} to={[CX + half - 14, fy + drop]} /><text x={CX + half - 26} y={G + 34} textAnchor="end">歪 1°，边上低 {quote("edge")}</text><text x={24} y={40} className="dim">从后面看，歪得画大了</text>
        <text x={40} y={372} className="dim">压上路肩，车身挨的那一下</text>{([["原始", STOCK, "kerb"], ["都降 15 mm", BOTH, "kerbLow"]] as const).map(([name, h, id], i) => { const y = 414 + i * 90; return <g key={id}><text x={40} y={y}>{name}</text><rect className={i ? "more" : "front"} x={40} y={y + 12} width={g(h) * 150} height={30} /><text x={54 + g(h) * 150} y={y + 35}>{quote(id)}</text></g>; })}</Show>
      <Why on={(t) => since(t, 2)} />
    </Art>
  );
}

/** use：快弯和慢弯里，只动前面、只动后面各得到什么 */
export function Use() {
  const X = (d: number) => 90 + (d + 20) * 15, Y = (v: number) => 210 - v * 100 * 38, run = (R: number, f: 0 | 1) => (d: number): P2 => [X(d), Y(change({ f: STOCK.f + (f ? d : 0), r: STOCK.r + (f ? 0 : d) }, R).limit)], from = -20;
  const Lines = ({ R, on }: { R: number; on: (t: number) => number }) => <Show on={on}><path className="line soft" d={curve(run(R, 0), from, 20, 20)} /><path className="line" d={curve(run(R, 1), from, 20, 20)} /></Show>;
  return (
    <Art label="只动前车高，或者只动后车高，极限变多少。快弯里，降前面或者升后面都更快，前面降到九毫米左右就到头；慢弯里，降前面更快，动后面几乎不变">
      <Axes x={[90, 690]} y={[510, Y(0.03)]} xs={[-20, -10, 0, 10, 20].map((d) => [X(d), minus(d)])} ys={[-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3].map((v) => [Y(v / 100), minus(v)])} name="比原始高多少（mm），负数是降" side="极限变了（%）" /><path className="mark" d={line([X(0), Y(0.03)], [X(0), 510])} />
      <Lines R={FAST} on={one} /><Lines R={SLOW} on={two} /><circle className="here" cx={X(0)} cy={Y(0)} r={7} />
      <Show on={one}><text x={X(20)} y={Y(0.0245)} textAnchor="end" className="dim">快弯：动后面</text><text x={X(14) - 14} y={Y(-0.056)} textAnchor="end">快弯：动前面</text><text x={X(-11)} y={Y(0.004)} textAnchor="middle">再低就换车尾先滑</text></Show>
      <Show on={two}><text x={X(-13)} y={Y(0.0135)}>慢弯：动前面</text><text x={X(-19)} y={Y(-0.0085)} className="dim">慢弯：动后面</text></Show>
    </Art>
  );
}
