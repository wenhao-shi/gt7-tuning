import { Range, Read, Reads } from "../../kit/controls.tsx";
import { A, Art, line, type P2 } from "../../kit/draw.tsx";
import { degree, num, once } from "../../kit/format.ts";
import { Holds } from "../../kit/Holds.tsx";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play } from "../../kit/Play.tsx";
import { Plot } from "../../kit/plot.tsx";
import { Cell } from "../../kit/room.tsx";
import { G, RADIUS, WHEELBASE } from "../../model/reference.ts";
import { hands } from "../../state.ts";
import { target } from "../whole/index.ts";
import { Bend, Car, go, of, Ray, Way, type F } from "./car.tsx";
import { after, critical, grips, matrix, need, smallEdge, speedAt, stiff, topOf, type Pair } from "./model.ts";
import { ASK, FLOOR, HELD, REST, start } from "./start.ts";
import { reached, rest } from "./trials.ts";
import "./style.css";

export { Late, Lean, Toe } from "./late.tsx";
export { Bracket, Delay, Fade, Joint, Modes, Nudge, Soft, Tug, Wheel } from "./nudge.tsx";
export { Rod } from "./rod.tsx";
export { Gain, Pace, Relay, Turnin, TurninKnob, TurninReads } from "./turn.tsx";
export { Cloud, Knobs, Longer, Swap, Three } from "./whole.tsx";

const { m } = kit("transient"), { use, put } = hands("transient"), kmh = (v: number) => v * 3.6;

/* ---------- edge ---------- */
const N0 = 0.9, N1 = 1.42, V1 = 200;
/** 一个 λ 的几条曲线，算过就记住：拖横向加速度时不用重算 */
const known = new Map<number, ReturnType<typeof trace>>();
function trace(lam: number) {
  const top = topOf(lam), end = top - 1e-4, c = (n: number) => grips((x) => need(lam, x), Math.min(n, end)), list = Array.from({ length: 181 }, (_, i) => { const n = N0 + ((end - N0) * i) / 180, k = c(n); return { n, ...k, vc: kmh(critical(k)) }; });
  return { top, at: smallEdge(lam, RADIUS), list, c };
}
const curves = (lam: number) => { const key = Math.round(lam * 1000); let x = known.get(key); if (!x) known.set(key, (x = trace(lam))); return x; };
export function EdgeKnobs() {
  const { lam, n } = use((s) => s);
  return (
    <div className="sliders">
      <Range name={<>前轴分走几成 {m`\vlam`}</>} of={of("lam")} value={lam} from={Math.round(target() * 100) / 100} min={0.4} max={0.6} step={0.01} show={(x) => num(x, 2)} onChange={(lam) => put({ lam })} />
      <Range name={<>横向加速度 {m`\vn`}</>} of={of("n")} value={n} from={start.n} min={N0} max={1.38} step={0.01} show={(x) => `${num(x, 2)} g`} onChange={(n) => put({ n })} />
    </div>
  );
}
/** edge：大的一幅，车自己越开越快，临界车速越掉越低，碰上的地方就不再自己回来；小的一幅，前后轴各还有多硬 */
export function Edge() {
  const { lam, n: want } = use((s) => s), now = curves(lam), was = curves(start.lam), n = reached(lam, want), own = (x: number) => kmh(speedAt(x, RADIUS)), here = now.c(n), vc = kmh(critical(here)), same = lam === start.lam;
  const run = (list: typeof now.list, pick: (p: (typeof list)[number]) => number, X: (x: number) => number, Y: (y: number) => number, max: number) => { const seen = list.filter((p) => pick(p) <= max); return seen.length > 1 ? line(...seen.map((p): P2 => [X(p.n), Y(Math.max(0, pick(p)))])) : ""; };
  const x = { min: N0, max: N1, ticks: [1, 1.1, 1.2, 1.3, 1.4], name: "横向加速度（g）" };
  return (
    <>
      <Plot label={`半径 55 米的弯里慢慢加快。${now.at === null ? "临界车速一直比车快，到极限都回得来" : `从 ${num(now.at, 2)} g 起临界车速比车慢，极限在 ${num(now.top, 2)} g`}`} height={390} x={x} y={{ min: 0, max: V1, ticks: [0, 50, 100, 150, 200], name: "车速（km/h），在 55 m 的弯里慢慢加快" }}>
        {({ X, Y, curve }) => <>
          <path className="line" d={curve(own, N0, now.top)} /><text x={X(0.92)} y={Y(own(0.92)) - 14}>车自己</text>
          <path className="line b" d={run(now.list, (p) => p.vc, X, Y, V1)} />
          {now.at !== null && <><rect className="noreturn" x={X(now.at)} width={X(now.top) - X(now.at)} y={Y(16)} height={Y(0) - Y(16)} /><path className="line b" d={line([X(now.at), Y(own(now.at))], [X(now.at), Y(0)])} /><circle className="now" cx={X(now.at)} cy={Y(own(now.at))} r={6} />
            <text x={X(now.at) - 8} y={Y(5)} textAnchor="end">从 {num(now.at, 2)} g 起，不再自己回来</text><text x={X(now.at) - 9} y={Y(own(now.at)) + 26} textAnchor="end" className="dim">碰上了</text></>}
          {(() => { const p = now.list.find((q) => q.vc <= V1 - 14); return p ? <text x={X(p.n) - 10} y={Y(p.vc) + 4} textAnchor="end">临界车速</text> : <text x={X(1.0)} y={Y(172)} className="dim">没有碰得到的临界车速</text>; })()}
          <path className="line b" d={line([X(now.top), Y(150)], [X(now.top), Y(0)])} /><path className="line a" d={line([X(was.top), Y(150)], [X(was.top), Y(0)])} /><text x={X(N1)} y={Y(158)} textAnchor="end">极限{same ? "" : ` ${num(now.top, 2)}`}</text>
          <circle className="here" cx={X(n)} cy={Y(own(n))} r={5} />{vc <= V1 && <><path className="span dash" d={line([X(n), Y(own(n))], [X(n), Y(vc)])} /><circle className="here" cx={X(n)} cy={Y(vc)} r={5} /></>}
        </>}
      </Plot>
      <Plot label={`前后轴各还有多硬：前轴 ${num(here.f, 0)}，后轴 ${num(here.r, 0)}`} height={210} x={{ ...x, name: "" }} y={{ min: 0, max: 160, ticks: [0, 50, 100, 150], name: "每根轴还有多硬" }}>
        {({ X, Y }) => { const end = now.list.at(-1)!, both = Math.abs(end.f - end.r) < 12, first = now.list[0]!; return <>
          {(["r", "f"] as const).map((k) => <g key={k}><path className={`line b ${k}`} d={run(now.list, (p) => p[k], X, Y, 999)} /><path className="line a" d={run(was.list, (p) => p[k], X, Y, 999)} /></g>)}
          {both ? <text x={X(now.top) - 14} y={Y(12)} textAnchor="end">前后轴一起软</text> : <><text x={X(now.top) + 6} y={Y(Math.max(end.f, end.r)) + 4}>{end.f > end.r ? "前" : "后"}</text><text x={X(now.top) + 6} y={Y(0) - 4}>{end.f > end.r ? "后" : "前"}</text></>}
          {[here.f, here.r].map((v, i) => <circle key={i} className="here" cx={X(n)} cy={Y(v)} r={5} />)}<path className="mark" d={line([X(n), Y(Math.max(first.f, first.r))], [X(n), Y(0)])} />
        </>; }}
      </Plot>
      <p className="key"><i className="a" />原始 λ {num(start.lam, 2)}<i className="b" />现在 λ {num(lam, 2)}<i />车自己</p>
    </>
  );
}
export function EdgeReads() {
  const { lam, n: want } = use((s) => s), { c, top } = curves(lam), n = reached(lam, want), { f, r } = c(n), v = kmh(critical({ f, r }));
  return <Reads><Read name={<>前轴还有多硬 {m`\vcf`}</>}>{num(f, 1)}</Read><Read name={<>后轴还有多硬 {m`\vcr`}</>}>{num(r, 1)}</Read><Read name={<>临界车速 {m`\vvc`}</>}>{v < V1 ? `${num(v)} km/h` : Number.isFinite(v) ? "很高，碰不到" : "没有"}</Read><Read name="车自己的速度">{num(kmh(speedAt(n, RADIUS)))} km/h</Read><Read name="极限" was={`原始 ${num(topOf(start.lam), 3)}`}>{num(top, 3)} g</Read></Reads>;
}

/* ---------- poke ---------- */
const T = 3, HIGH = 3.2, BIG = 6, still = (share: number) => { const s = need(share, HELD); return { f: degree(s.f), r: degree(s.r) }; };
/** 一辆车碰歪以后：x(t) 是前后轴比稳态各多斜几度 */
const runs = new Map<string, (t: number) => Pair>();
function off(share: number, radius: number) { const key = `${share.toFixed(3)}/${radius}`; let f = runs.get(key); if (!f) { const M = matrix(stiff(share, HELD), speedAt(HELD, radius)); runs.set(key, (f = (t) => after(M, { f: 1, r: 1 }, t))); } return f; }
const WAS = once(() => off(ASK.lam, RADIUS));
export function PokeKnobs() {
  const { share, radius } = use((s) => s), left = rest(share, radius), top = topOf(share);
  return <><div className="sliders">
    <Range name={<>弯的半径 {m`\vR`}</>} of={of("R")} value={radius} from={RADIUS} min={20} max={130} step={5} show={(x) => `${x} m`} onChange={(radius) => put({ radius })} />
    <Range name={<>前轴分走几成 {m`\vlam`}</>} of={of("lam")} value={share} from={ASK.lam} min={0.4} max={0.6} step={0.005} show={(x) => num(x, 3)} onChange={(share) => put({ share })} />
  </div><Holds label="两件事现在各自成不成立" items={[{ name: `三秒以后，碰歪的剩不到 ${num(REST * 100)}%`, ok: Math.abs(left) <= REST, now: Math.abs(left) > 20 ? "二十倍以上" : `${num(left * 100)}%` }, { name: `极限不低于 ${FLOOR} g`, ok: top >= FLOOR, now: `${num(top, 3)} g` }]} /></>;
}
/** 车尾走的方向固定朝上；淡的是稳稳过弯时的样子，车身比它多转的就是后轴多斜的 */
function Pose({ x, tone, share, radius, name }: { x: number; tone: "a" | "b"; share: number; radius: number; name: string }) {
  const p: P2 = [x, 250], k = 62, s = still(share), v = speedAt(HELD, radius), run = off(share, radius), steer = (degree((WHEELBASE * G * HELD) / v ** 2) + s.f - s.r) * BIG, head: F = (t) => (s.r + Math.min(4.5, run(t).r)) * BIG;
  return (
    <g>
      <Car at={p} k={k} head={s.r * BIG} steer={steer} pin="r" tone="ghost" /><Ray from={p} deg={s.r * BIG} long={218} /><Way from={p} deg={0} long={104} className="soft" />
      <InTime><Car at={p} k={k} head={head} steer={steer} pin="r" tone={tone} masses={false} /><Bend at={p} r={206} from={s.r * BIG} to={head} /></InTime>
      <text x={x + 14} y={p[1] - 92} className="dim">车尾往这边走</text><text x={x + 60} y={p[1] + 24}>{name}</text><text x={go(p, s.r * BIG, 226)[0] + 12} y={go(p, s.r * BIG, 226)[1] + 2} className="dim">稳稳过弯时</text>
    </g>
  );
}
/** poke：碰歪 1 度以后，车自己转回来，还是越转越进去 */
export function Poke() {
  const { share, radius } = use((s) => s), now = off(share, radius), was = WAS(), a = was(T).r, b = now(T).r, same = share === ASK.lam && radius === RADIUS, out = (() => { for (let t = 0; t < T; t += 0.02) if (now(t).r > HIGH) return t; return T; })();
  return (
    <Play name="碰歪 1° 以后" length={T} rest={2.4} slow={2}>
      <div className="poses"><Cell wide={1} tall={280}><Art h={300} label="两辆车各碰歪 1°。左边是原始，右边是现在；淡的是稳稳过弯时的样子"><Pose x={236} tone="a" share={ASK.lam} radius={RADIUS} name="原始" /><Pose x={606} tone="b" share={share} radius={radius} name="现在" /></Art></Cell></div>
      <Plot label={`三秒以后，原始还多斜 ${num(a, 2)}°，现在 ${num(b, 1)}°`} height={310} x={{ min: 0, max: T, ticks: [0, 1, 2, 3], name: "碰歪以后（秒）" }} y={{ min: -0.6, max: HIGH, ticks: [0, 1, 2, 3], name: "后轴比稳态多斜几度", show: (y) => `${y}°` }}>
        {({ X, Y, curve }) => <>
          <path className="mark" d={`M${X(0)} ${Y(0)}H${X(T)}`} /><text x={X(T)} y={Y(0) + 18} textAnchor="end" className="dim">0：回到原来的样子</text>
          <path className="line b" d={curve((t) => now(t).r, 0, out, 160)} /><path className="line a" d={curve((t) => was(t).r, 0, T, 120)} />
          {!same && b > 1.05 && <text x={X(Math.min(out, 2.5)) - 14} y={Y(Math.min(HIGH, now(2.5).r)) + 4} textAnchor="end">越来越大</text>}<text x={X(0) + 8} y={Y(1) - 14}>碰歪 1°</text>
          <InTime><A as="circle" className="now" r={6} cx={(t: number) => X(Math.min(t, out))} cy={(t: number) => Y(Math.min(HIGH, now(t).r))} /><A as="circle" className="was" r={6} cx={(t: number) => X(t)} cy={(t: number) => Y(was(t).r)} /></InTime>
        </>}
      </Plot>
      <p className="key"><i className="a" />原始，{RADIUS} m，λ {num(ASK.lam, 2)}<i className="b" />现在，{radius} m，λ {num(share, 3)}<span>都稳在 {HELD} g；上面的角度画大 {BIG} 倍</span></p>
    </Play>
  );
}
export function PokeReads() {
  const { share, radius } = use((s) => s), x = Math.abs(rest(share, radius)), c = grips((n) => need(share, n), HELD), v = kmh(critical(c));
  return <Reads><Read name="车速" was={`原始 ${num(kmh(speedAt(HELD, RADIUS)))}`}>{num(kmh(speedAt(HELD, radius)))} km/h</Read><Read name={<>临界车速 {m`\vvc`}</>}>{Number.isFinite(v) ? `${num(v)} km/h` : "没有"}</Read><Read name="三秒以后，偏差是原来的">{x > 20 ? "二十倍以上" : `${num(x * 100)}%`}</Read></Reads>;
}
