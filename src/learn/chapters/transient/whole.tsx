import { buildCar } from "../../../assembly/index.ts";
import { assess, tyresOf } from "../../../engine/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { Art, line, type P2 } from "../../kit/draw.tsx";
import { once } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { G, RADIUS } from "../../model/reference.ts";
import { EVERY } from "../arb/index.ts";
import { chart, Grid } from "./car.tsx";
import { edgeWith } from "./lab.ts";
import { grips, need, smallEdge, topOf } from "./model.ts";
import { alike, pushed, STIFF } from "./numbers.ts";

const { quote } = kit("transient");

/* ---------- 三个弯 ---------- */
const BENDS = [["慢弯 20 m", 20], ["中速弯 55 m", RADIUS], ["快弯 130 m", 130]] as const, NOW = { "arb.f": STIFF.f, "arb.r": STIFF.r };
const scale = chart([40, 690], [560, 0], [1.2, 1.65], [0, 1]), gAxis = (y: number) => <g className="axis">{[1.2, 1.3, 1.4, 1.5, 1.6].map((n) => <g key={n}><path d={line([scale.X(n), 70], [scale.X(n), y])} /><text x={scale.X(n)} y={y + 24} textAnchor="middle">{n.toFixed(1)}</text></g>)}<text x={690} y={y + 50} textAnchor="end">横向加速度（g）</text></g>;
/** 一条路：实线是碰歪了自己回来的一段，空心的是不再自己回来的一段，竖线是极限 */
function Track({ y, edge, limit, tone = "" }: { y: number; edge: number | null; limit: number; tone?: "" | "a" | "b" }) {
  const X = scale.X, from = edge ?? limit;
  return <g className={`track3 ${tone}`}><path className={tone ? `line ${tone}` : "line"} d={line([X(1.2), y], [X(from), y])} />{edge !== null && <rect x={X(edge)} y={y - 7} width={X(limit) - X(edge)} height={14} />}<path className={tone ? `line ${tone} end` : "line end"} d={line([X(limit), y - 14], [X(limit), y + 14])} /></g>;
}
/** three：参考车默认设定，三个弯各从几个 g 起不再自己回来 */
export function Three() {
  const say = [[quote("BS"), quote("topS"), quote("edgeS")], [quote("BM"), quote("topM"), quote("edgeM")], [quote("BF"), quote("topF"), quote("edgeF")]];
  return (
    <Art label="三个弯各一条：实线是碰歪了会自己回来的一段，空心的是不再自己回来的一段，竖线是极限。弯越快，空心的一段越长">
      {gAxis(500)}<text x={40} y={34}>从左往右，越开越快</text>
      {BENDS.map(([name, radius], i) => { const e = edgeWith({}, radius), y = 170 + i * 142; return <g key={name}><text x={40} y={y - 40}>{name}<tspan className="dim" dx="1em">平衡 {say[i]![0]}</tspan></text><Track y={y} edge={e.edge} limit={e.limit} /><text x={e.edge === null ? scale.X(1.27) : scale.X(e.edge)} y={y + 36} textAnchor="middle">{say[i]![2]}{e.edge === null ? "" : " 起"}</text><text x={scale.X(e.limit)} y={y - 22} textAnchor="middle">{i ? "" : "极限 "}{say[i]![1]}</text></g>; })}
    </Art>
  );
}
/** swap：换上最硬的前杆、最软的后杆 */
export function Swap() {
  const say = [
    [quote("BS"), quote("stiffBS"), quote("edgeS"), quote("stiffEdgeS"), quote("topS"), quote("stiffTopS")], [quote("BM"), quote("stiffBM"), quote("edgeM"), quote("stiffEdgeM"), quote("topM"), quote("stiffTopM")], [quote("BF"), quote("stiffBF"), quote("edgeF"), quote("stiffEdgeF"), quote("topF"), quote("stiffTopF")],
  ];
  return (
    <Art label="换防倾杆前后，三个弯各两条。空心的是不再自己回来的一段：中速弯和快弯里都缩短了，极限几乎没有动">
      {gAxis(520)}
      {BENDS.map(([name, radius], i) => { const was = edgeWith({}, radius), now = edgeWith(NOW, radius), y = 146 + i * 152, s = say[i]!; return <g key={name}>
        <text x={40} y={y - 66}>{name}<tspan className="dim" dx="1em">平衡 {s[0]} → {s[1]}</tspan></text><text x={40} y={y - 34}>{was.edge === null ? s[3] : `不回来 ${s[2]!.replace(" g", "")} → ${s[3]}`}<tspan className="dim" dx="1em">极限 {s[4]!.replace(" g", "")} → {s[5]}</tspan></text>
        <Track y={y} edge={was.edge} limit={was.limit} tone="a" /><Track y={y + 34} edge={now.edge} limit={now.limit} tone="b" />
      </g>; })}
    </Art>
  );
}

/* ---------- 后轴怎么变软 ---------- */
/** 后轴有多硬，是前轴的几倍。x 是开到极限的几成。一辆是整车，一辆是平衡调成一样的小模型 */
export const ratio = once(() => {
  const car = buildCar(DEFAULT_SETUP), { limit } = assess(car, 1, RADIUS), tyres = tyresOf(car), lam = alike(), top = topOf(lam);
  const slope = (n: number) => { const v2 = n * G * RADIUS, s = (x: number) => tyres({ curvature: (x * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip; return grips(s, n, 2e-3); };
  return Array.from({ length: 53 }, (_, i) => { const x = 0.89 + i * 0.002, a = slope(x * limit), b = grips((n) => need(lam, n), x * top); return { x, whole: a.r / a.f, small: b.r / b.f }; });
});
/** 平衡和整车一样时，小模型在极限前几成就回不来 */
export const smallLost = () => 1 - smallEdge(alike(), RADIUS)! / topOf(alike());
export function Longer() {
  const c = chart([78, 690], [390, 80], [0.89, 1], [0, 1.2]), all = ratio(), path = (k: "whole" | "small") => line(...all.map((p): P2 => [c.X(p.x), c.Y(p[k])])), at = (k: "whole" | "small", x: number) => all.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a))[k];
  const small = 1 - smallLost(), whole = 1 - edgeWith().lost;
  const rows = [["小模型", small, quote("lostSmall")], ["＋后轮推车", 1 - pushed().lost, quote("lostPush")], ["整车", whole, quote("lostM")]] as const;
  return (
    <Art label="越接近极限，后轴比前轴软得越多。小模型的后轴早早就软了，整车的后轴到最后才突然变软，所以不再自己回来的那一段更短">
      <Grid c={c} xs={[]} ys={[[0.5, "一半"], [1, "一样"]]} side="后轴有多硬，和前轴比" />
      <path className="line soft" d={path("small")} /><path className="line" d={path("whole")} />
      <text x={c.X(0.93)} y={c.Y(at("whole", 0.93)) - 16}>整车</text><text x={c.X(0.905)} y={c.Y(at("small", 0.905)) + 32} className="dim">小模型</text>
      {rows.map(([name, x, say], i) => { const y = 436 + i * 44; return <g key={name}><path className="line soft" d={line([c.x0, y], [c.X(x), y])} /><rect className="hollow" x={c.X(x)} y={y - 7} width={c.x1 - c.X(x)} height={14} /><text x={c.x0} y={y - 10} className={i === 1 ? "dim" : ""}>{name}</text><text x={c.X(x) - 10} y={y - 10} textAnchor="end">{say}</text></g>; })}
      <path className="line" d={line([c.x1, 424], [c.x1, 536])} /><path className="span dash" d={line([c.X(whole), c.Y(at("whole", whole))], [c.X(whole), 517]) + line([c.X(small), c.Y(at("small", small))], [c.X(small), 429])} />
      <circle className="here" cx={c.X(whole)} cy={c.Y(at("whole", whole))} r={6} /><circle className="here" cx={c.X(small)} cy={c.Y(at("small", small))} r={6} />
      <text x={c.x1} y={568} textAnchor="end">极限</text><text x={c.x0} y={568} className="dim">开到极限的 89%</text>
    </Art>
  );
}

/* ---------- 42 种防倾杆 ---------- */
export const cloud = once(() => EVERY.flatMap((b) => BENDS.map(([, radius]) => ({ b, radius, ...edgeWith({ "arb.f": b.f, "arb.r": b.r }, radius) }))));
export function Cloud() {
  const c = chart([84, 690], [480, 70], [-10, 6], [0, 18]), was = [RADIUS, 130].map((r) => edgeWith({}, r)), now = [RADIUS, 130].map((r) => edgeWith(NOW, r)), spot = (e: { balance: number; lost: number }): P2 => [c.X(e.balance * 100), c.Y(e.lost * 100)];
  return (
    <Art label="横着是平衡，竖着是从极限往回退多少就不再自己回来。每个点是一种防倾杆在一个弯里。平衡越负，退得越多，大约是平衡的一倍半到两倍">
      <Grid c={c} xs={[[-8, "−8%"], [-4, "−4%"], [0, "0"], [4, "+4%"]]} ys={[[5, "5%"], [10, "10%"], [15, "15%"]]} side="极限前面，不再自己回来的那一段有多长" name="弯中的平衡：负的，后轴先用满" />
      {[1.5, 2].map((k) => <g key={k}><path className="span dash" d={line([c.X(0), c.Y(0)], [c.X(k === 2 ? -8.6 : -9.6), c.Y(k * (k === 2 ? 8.6 : 9.6))])} /></g>)}
      <text x={c.X(-7.6)} y={c.Y(16.2)}>两倍</text><text x={c.X(-9.5)} y={c.Y(11.2)}>一倍半</text>
      {cloud().map((e) => <circle key={`${e.b.f}${e.b.r}${e.radius}`} className="grain" cx={spot(e)[0]} cy={spot(e)[1]} r={3.4} />)}
      {was.map((e, i) => <g key={i}><path className="faint" d={line(spot(e), spot(now[i]!))} /><circle className="was" cx={spot(e)[0]} cy={spot(e)[1]} r={7} /><circle className="now" cx={spot(now[i]!)[0]} cy={spot(now[i]!)[1]} r={6} /></g>)}
      <text x={spot(was[1]!)[0] + 14} y={spot(was[1]!)[1] - 6}>快弯</text><text x={spot(was[0]!)[0] + 14} y={spot(was[0]!)[1] - 6}>中速弯</text><text x={c.X(3.4)} y={c.Y(1)} textAnchor="middle">一直回得来</text>
    </Art>
  );
}

/* ---------- 每样东西管什么 ---------- */
const ms = (s: string) => Number(s.replace(/[^\d.]/g, ""));
export function Knobs() {
  const q = { was: [quote("tStock"), quote("edgeM")] as const, rows: [
    ["防倾杆，后硬 → 前硬", quote("tSoft"), quote("tStiff"), quote("eSoft"), quote("eStiff")], ["前轮，内束 → 外束", quote("tFi"), quote("tFo"), quote("eFi"), quote("eFo")], ["后轮，外束 → 内束", quote("tRo"), quote("tRi"), quote("eRo"), quote("eRi")],
    ["横摆惯量，多 → 少", quote("tYb"), quote("tYa"), "", ""], ["减振器，前硬 → 后硬", quote("tDa"), quote("tDb"), "", ""],
  ] as const };
  const t = chart([74, 330], [560, 0], [200, 325], [0, 1]), g = chart([446, 660], [560, 0], [1.34, 1.47], [0, 1]), top = 132;
  /** 从一头到另一头，箭头指着后一个 */
  const Move = ({ c, y, a, b, bare }: { c: typeof t; y: number; a: string; b: string; bare: (s: string) => string }) => { const [x, z] = [c.X(ms(a)), c.X(ms(b))], d = Math.sign(z - x) || 1, tip = Math.min(9, Math.abs(z - x)); return <g><path className="line b" d={line([x, y], [z - d * tip, y])} /><path className="tipb" d={`M${z} ${y}L${z - d * tip} ${y - 6}V${y + 6}Z`} /><circle className="open" cx={x} cy={y} r={4.5} /><text x={x - d * 10} y={y + 6} textAnchor={d > 0 ? "end" : "start"}>{bare(a)}</text><text x={z + d * 8} y={y + 6} textAnchor={d > 0 ? "start" : "end"}>{bare(b)}</text></g>; };
  return (
    <Art label="五样东西各从一头推到另一头。左边一栏是车头转到九成要几毫秒，右边一栏是从几个 g 起不再自己回来。束角和惯量主要挪左边，防倾杆主要挪右边，减振器两边都几乎不动">
      <text x={t.x0 - 30} y={30}>车头转到九成</text><text x={g.x0 - 40} y={30}>从几个 g 起回不来</text>
      <path className="line a" d={line([t.X(ms(q.was[0])), 76], [t.X(ms(q.was[0])), 582])} /><path className="line a" d={line([g.X(ms(q.was[1])), 76], [g.X(ms(q.was[1])), 582])} />
      <text x={t.X(ms(q.was[0]))} y={62} textAnchor="middle">{q.was[0]}</text><text x={g.X(ms(q.was[1]))} y={62} textAnchor="middle">{q.was[1]}</text>
      {q.rows.map(([name, a, b, e, f], i) => { const y = top + 26 + i * 100; return <g key={name}><path className="thin" d={line([20, y - 58], [700, y - 58])} opacity={i ? 1 : 0} /><text x={20} y={y - 26} className="dim">{name}</text><Move c={t} y={y} a={a} b={b} bare={(s) => s.replace(" ms", "")} />{e ? <Move c={g} y={y} a={e} b={f} bare={(s) => s.replace(" g", "")} /> : <><circle className="now" cx={g.X(ms(q.was[1]))} cy={y} r={6} /><text x={g.X(ms(q.was[1])) + 14} y={y + 6}>不变</text></>}</g>; })}
    </Art>
  );
}
