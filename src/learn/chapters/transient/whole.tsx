import { buildCar } from "../../../assembly/index.ts";
import { assess, tyresOf } from "../../../engine/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { Art, line, type P2 } from "../../kit/draw.tsx";
import { once } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { G, RADIUS } from "../../model/reference.ts";
import { chart, Grid } from "./car.tsx";
import { EASY, edgeWith, growth } from "./lab.ts";
import { grips, need, smallEdge, topOf } from "./model.ts";
import { alike, pushed } from "./numbers.ts";

const { quote } = kit("transient");

/* ---------- 三个弯 ---------- */
const BENDS = [["慢弯 20 m", 20], ["中速弯 55 m", RADIUS], ["快弯 130 m", 130]] as const, FAST = 130;
const scale = chart([40, 690], [560, 0], [1.2, 1.65], [0, 1]), gAxis = (y: number) => <g className="axis">{[1.2, 1.3, 1.4, 1.5, 1.6].map((n) => <g key={n}><path d={line([scale.X(n), 70], [scale.X(n), y])} /><text x={scale.X(n)} y={y + 24} textAnchor="middle">{n.toFixed(1)}</text></g>)}<text x={690} y={y + 50} textAnchor="end">横向加速度（g）</text></g>;
/** 一条路：实线是碰歪了自己回来的一段，空心的是不再自己回来的一段，竖线是极限 */
function Track({ y, edge, limit, tone = "" }: { y: number; edge: number | null; limit: number; tone?: "" | "a" | "b" }) {
  const X = scale.X, from = edge ?? limit;
  return <g className={`track3 ${tone}`}><path className={tone ? `line ${tone}` : "line"} d={line([X(1.2), y], [X(from), y])} />{edge !== null && <rect x={X(edge)} y={y - 7} width={X(limit) - X(edge)} height={14} />}<path className={tone ? `line ${tone} end` : "line end"} d={line([X(limit), y - 14], [X(limit), y + 14])} /></g>;
}
/** three：参考车默认设定，三个弯都回得来；弯越快，回得越慢 */
export function Three() {
  const say = [[quote("BS"), quote("topS"), quote("edgeS"), quote("backS")], [quote("BM"), quote("topM"), quote("edgeM"), quote("backM")], [quote("BF"), quote("topF"), quote("edgeF"), quote("backF")]], car = buildCar(DEFAULT_SETUP), T = (s: number) => (s / 0.9) * 420;
  return (
    <Art label={`三个弯各一条：实线一直画到极限，都是碰歪了会自己回来的。下面的横条是开到极限的九成八，碰歪的一点消掉一半要多久：${say.map((s) => s[3]).join("、")}，弯越快越久`}>
      {gAxis(326)}<text x={40} y={34}>从左往右，越开越快</text>
      {BENDS.map(([name, radius], i) => { const e = edgeWith({}, radius), y = 128 + i * 88, z = 452 + i * 48; return <g key={name}><text x={40} y={z + 7}>{name}</text><rect className="front" x={214} y={z - 9} width={T(Math.LN2 / -growth(car, radius, 0.98))} height={18} /><text x={226 + T(Math.LN2 / -growth(car, radius, 0.98))} y={z + 7}>{say[i]![3]}</text><text x={40} y={y - 40}>{name}<tspan className="dim" dx="1em">平衡 {say[i]![0]}　极限 {say[i]![1]}</tspan></text><Track y={y} edge={e.edge} limit={e.limit} /><text x={690} y={y - 40} textAnchor="end">{say[i]![2]}</text></g>; })}
      <text x={40} y={418} className="dim">开到极限的 98%，碰歪的一点消掉一半，要</text>
    </Art>
  );
}
/** swap：前弹簧放到最软 */
export function Swap() {
  const say = [
    [quote("BS"), quote("easyBS"), quote("easyEdgeS"), quote("topS"), quote("easyTopS")], [quote("BM"), quote("easyBM"), quote("easyEdgeM"), quote("topM"), quote("easyTopM")], [quote("BF"), quote("easyBF"), quote("easyEdgeF"), quote("topF"), quote("easyTopF")],
  ];
  return (
    <Art label="前弹簧放软前后，三个弯各两条。极限都高了一点。空心的是不再自己回来的一段：慢弯和中速弯没有，快弯里原来没有，放软以后出现了">
      {gAxis(520)}
      {BENDS.map(([name, radius], i) => { const was = edgeWith({}, radius), now = edgeWith(EASY, radius), y = 146 + i * 152, s = say[i]!; return <g key={name}>
        <text x={40} y={y - 66}>{name}<tspan className="dim" dx="1em">平衡 {s[0]} → {s[1]}</tspan></text><text x={40} y={y - 34}>{now.edge === null ? s[2] : `从 ${s[2]} 起回不来`}<tspan className="dim" dx="1em">极限 {s[3]!.replace(" g", "")} → {s[4]}</tspan></text>
        <Track y={y} edge={was.edge} limit={was.limit} tone="a" /><Track y={y + 34} edge={now.edge} limit={now.limit} tone="b" />
      </g>; })}
    </Art>
  );
}

/* ---------- 后轴怎么变软 ---------- */
/** 后轴有多硬，是前轴的几倍。x 是开到极限的几成。一辆是前弹簧最软的整车，在快弯里；一辆是平衡调成一样的小模型 */
export const ratio = once(() => {
  const car = buildCar({ ...DEFAULT_SETUP, ...EASY }), { limit } = assess(car, 1, FAST), tyres = tyresOf(car), lam = alike(), top = topOf(lam);
  const slope = (n: number) => { const v2 = n * G * FAST, s = (x: number) => tyres({ curvature: (x * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip; return grips(s, n, 2e-3); };
  return Array.from({ length: 50 }, (_, i) => { const x = 0.8 + i * 0.004, a = slope(x * limit), b = grips((n) => need(lam, n), x * top); return { x, whole: a.r / a.f, small: b.r / b.f }; });
});
/** 平衡和整车一样时，小模型在极限前几成就回不来 */
export const smallLost = () => 1 - smallEdge(alike(), FAST)! / topOf(alike());
export function Longer() {
  const c = chart([78, 690], [390, 80], [0.8, 1], [0, 1.2]), all = ratio(), path = (k: "whole" | "small") => line(...all.map((p): P2 => [c.X(p.x), c.Y(p[k])])), at = (k: "whole" | "small", x: number) => all.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a))[k];
  const small = 1 - smallLost(), whole = 1 - edgeWith(EASY, FAST).lost;
  const rows = [["小模型", small, quote("lostSmall")], ["＋轮子斜着", 1 - pushed().lost, quote("lostPush")], ["整车", whole, quote("lostEasy")]] as const;
  return (
    <Art label="越接近极限，后轴比前轴软得越多。小模型的后轴早早就软了，整车的后轴软得晚、最后掉得快，所以不再自己回来的那一段短一些">
      <Grid c={c} xs={[]} ys={[[0.5, "一半"], [1, "一样"]]} side="后轴有多硬，和前轴比" />
      <path className="line soft" d={path("small")} /><path className="line" d={path("whole")} />
      <text x={c.X(0.945)} y={c.Y(at("whole", 0.945)) - 16}>整车</text><text x={c.X(0.93)} y={c.Y(at("small", 0.93)) + 34} textAnchor="end" className="dim">小模型</text>
      {rows.map(([name, x, say], i) => { const y = 436 + i * 44; return <g key={name}><path className="line soft" d={line([c.x0, y], [c.X(x), y])} /><rect className="hollow" x={c.X(x)} y={y - 7} width={c.x1 - c.X(x)} height={14} /><text x={c.x0} y={y - 10} className={i === 1 ? "dim" : ""}>{name}</text><text x={c.X(x) + 8} y={y - 11}>{say}</text></g>; })}
      <path className="line" d={line([c.x1, 424], [c.x1, 536])} /><path className="span dash" d={line([c.X(whole), c.Y(at("whole", whole))], [c.X(whole), 517]) + line([c.X(small), c.Y(at("small", small))], [c.X(small), 429])} />
      <circle className="here" cx={c.X(whole)} cy={c.Y(at("whole", whole))} r={6} /><circle className="here" cx={c.X(small)} cy={c.Y(at("small", small))} r={6} />
      <text x={c.x1} y={568} textAnchor="end">极限</text><text x={c.x0} y={568} className="dim">开到极限的 80%</text>
    </Art>
  );
}

/* ---------- 42 对弹簧 ---------- */
/** 前后弹簧各从最软到最硬，N/mm */
export const PAIRS = [160, 200, 240, 280, 310, 345, 380].flatMap((f) => [160, 180, 200, 220, 250, 280].map((r) => ({ f, r })));
export const cloud = once(() => PAIRS.flatMap((b) => BENDS.map(([, radius]) => ({ b, radius, ...edgeWith({ "spring.f": b.f, "spring.r": b.r }, radius) }))));
/** 数出来的规律：平衡负多少，从极限往回退多少。都是百分点 */
export const back = (balance: number) => 4 - 1.9 * balance;
export function Cloud() {
  const c = chart([84, 690], [480, 70], [-8, 20], [0, 18]), was = [RADIUS, FAST].map((r) => edgeWith({}, r)), now = [RADIUS, FAST].map((r) => edgeWith(EASY, r)), spot = (e: { balance: number; lost: number }): P2 => [c.X(e.balance * 100), c.Y(e.lost * 100)];
  return (
    <Art label="横着是平衡，竖着是从极限往回退多少就不再自己回来。每个点是一对弹簧在一个弯里。平衡是正的，几乎都一直回得来；到零附近就要退三四个百分点，再往负走，每一个百分点大约多退两个">
      <Grid c={c} xs={[[-5, "−5%"], [0, "0"], [5, "+5%"], [10, "+10%"], [15, "+15%"]]} ys={[[5, "5%"], [10, "10%"], [15, "15%"]]} side="极限前面，不再自己回来的那一段有多长" name="弯中的平衡：负的，后轴先用满" />
      <path className="span dash" d={line([c.X(0), c.Y(back(0))], [c.X(-6.4), c.Y(back(-6.4))])} /><text x={c.X(-3.4)} y={c.Y(13.6)}>每负 1 个百分点，多退两个左右</text>
      {cloud().map((e) => <circle key={`${e.b.f}/${e.b.r}/${e.radius}`} className="grain" cx={spot(e)[0]} cy={spot(e)[1]} r={3.4} />)}
      {was.map((e, i) => <g key={i}><path className="faint" d={line(spot(e), spot(now[i]!))} /><circle className="was" cx={spot(e)[0]} cy={spot(e)[1]} r={7} /><circle className="now" cx={spot(now[i]!)[0]} cy={spot(now[i]!)[1]} r={6} /></g>)}
      <text x={spot(now[1]!)[0] + 14} y={spot(now[1]!)[1] + 4}>快弯，前弹簧放软</text><text x={c.X(9)} y={c.Y(1.4)} textAnchor="middle">查到的都回得来</text>
    </Art>
  );
}

/* ---------- 每样东西管什么 ---------- */
const ms = (s: string) => Number(s.replace(/[^\d.]/g, "")) || 1.6;
export function Knobs() {
  const q = { was: [quote("tStock"), quote("easyEdgeF")] as const, rows: [
    ["防倾杆，后硬 → 前硬", quote("tSoft"), quote("tStiff"), quote("eSoft"), quote("eStiff")], ["前轮，内束 → 外束", quote("tFi"), quote("tFo"), quote("eFi"), quote("eFo")], ["后轮，外束 → 内束", quote("tRo"), quote("tRi"), quote("eRo"), quote("eRi")],
    ["横摆惯量，多 → 少", quote("tYb"), quote("tYa"), "", ""], ["减振器，前硬 → 后硬", quote("tDa"), quote("tDb"), "", ""],
  ] as const };
  const t = chart([74, 330], [560, 0], [200, 325], [0, 1]), g = chart([446, 640], [560, 0], [1.36, 1.6], [0, 1]), top = 132;
  /** 从一头到另一头，箭头指着后一个 */
  const Move = ({ c, y, a, b, bare }: { c: typeof t; y: number; a: string; b: string; bare: (s: string) => string }) => { const [x, z] = [c.X(ms(a)), c.X(ms(b))], d = Math.sign(z - x) || 1, tip = Math.min(9, Math.abs(z - x)); return <g><path className="line b" d={line([x, y], [z - d * tip, y])} /><path className="tipb" d={`M${z} ${y}L${z - d * tip} ${y - 6}V${y + 6}Z`} /><circle className="open" cx={x} cy={y} r={4.5} /><text x={x - d * 10} y={y + 6} textAnchor={d > 0 ? "end" : "start"}>{bare(a)}</text><text x={z + d * 8} y={y + 6} textAnchor={d > 0 ? "start" : "end"}>{bare(b)}</text></g>; };
  return (
    <Art h={624} label="五样东西各从一头推到另一头。左边一栏是车头转到九成要几毫秒，右边一栏是前弹簧最软的车在快弯里，从几个 g 起不再自己回来。前轮束角和惯量主要挪左边，防倾杆主要挪右边，后轮束角两边都挪，减振器两边都几乎不动">
      <text x={t.x0 - 30} y={30}>车头转到九成</text><text x={g.x0 - 40} y={30}>从几个 g 起回不来 *</text><text x={700} y={614} textAnchor="end" className="dim">* 前弹簧最软的车，快弯</text>
      {q.rows.flatMap((_, i) => [t.X(ms(q.was[0])), g.X(ms(q.was[1]))].map((x) => <path key={`${i}${x}`} className="line a" d={line([x, top + i * 100 + 8], [x, top + i * 100 + 46])} />))}
      <text x={t.X(ms(q.was[0]))} y={62} textAnchor="middle">{q.was[0]}</text><text x={g.X(ms(q.was[1]))} y={62} textAnchor="middle">{q.was[1]}</text>
      {q.rows.map(([name, a, b, e, f], i) => { const y = top + 26 + i * 100; return <g key={name}><path className="thin" d={line([20, y - 58], [700, y - 58])} opacity={i ? 1 : 0} /><text x={20} y={y - 26} className="dim">{name}</text><Move c={t} y={y} a={a} b={b} bare={(s) => s.replace(" ms", "")} />{e ? <Move c={g} y={y} a={e} b={f} bare={(s) => s.replace(" g", "").replace("一直回得来", "一直")} /> : <><circle className="was" cx={g.X(ms(q.was[1]))} cy={y} r={6} /><text x={g.X(ms(q.was[1])) + 14} y={y + 6}>不变</text></>}</g>; })}
    </Art>
  );
}
