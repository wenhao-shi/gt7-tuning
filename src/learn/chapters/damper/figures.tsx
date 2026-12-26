import { Cell } from "../../kit/room.tsx";
import { useContext } from "react";
import { At, ByStep } from "../../kit/Beside.tsx";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { A, Art, line, type P2 } from "../../kit/draw.tsx";
import { num, once, share } from "../../kit/format.ts";
import { Holds } from "../../kit/Holds.tsx";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { InTime, Play, Says, useClock, useTick } from "../../kit/Play.tsx";
import { Plot } from "../../kit/plot.tsx";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import type { BumpId } from "../../../library/index.ts";
import { Corner, to, type F, type Spot } from "./corner.tsx";
import { ACTS, CYCLE, forceOf, moment, SLOWER, STILL, strokes, viewOf, type Act } from "./inside.ts";
import { calm, caseOf, CASES, FRONT, heightOf, lab, lockHz, MEAN, OWN, overshoot, ratios, release, VALVE, weightOn, wheelDamping, type Valve } from "./model.ts";
import { ROADS } from "./road.tsx";
import { DROP, drop, read } from "./ride.ts";
import { bothNow } from "./start.ts";
import { LIMIT, SLACK, standing, dip, sink, top } from "./trials.ts";
import { Plane } from "./view.tsx";
import "./style.css";

export { Curve, Holes, Lever } from "./flow.tsx";
export { Loops, OneMass } from "./mass.tsx";
export { Contact, Frozen, Modes, PlaneMap, Release } from "./release.tsx";
export { Band, Bent, Sides, Ucurve, ValveMap } from "./road.tsx";

const { m, of } = kit("damper"), { use, put } = hands("damper");
const Cut = live(() => import("./Inside.tsx"));

/* ---------- 减振器里面 ---------- */
/** 此刻是压缩还是回弹、多大的力 */
function Flow() {
  const at = useContext(At), act = () => ACTS[Math.min(ACTS.length - 1, Math.max(0, Math.round(at.t)))]!.id, clock = useClock(), full = 1400;
  let box: HTMLDivElement | null = null;
  useTick((t) => { const { down } = moment(act(), t); box?.querySelectorAll<HTMLElement>("[data-side]").forEach((el) => el.toggleAttribute("data-now", el.dataset.side === (down ? "down" : "up"))); });
  return <div ref={(el) => { box = el; }} className="flow">{([true, false] as const).map((down) => { const side = down ? "down" : "up", n = forceOf(down); return <p key={side} data-side={side} data-now={moment(act(), clock.t).down === down || undefined}><span>{down ? "压缩，油走外圈" : "回弹，油走里圈"}</span><i style={{ width: `${(n / full) * 60}%` }} /><output>{num(n, 0, "N")}</output></p>; })}</div>;
}
const actAt = (i: number): Act => ACTS[Math.min(i, ACTS.length - 1)]!.id;
function Cutaway() { const clock = useClock(); return <ByStep>{(i) => { const act = actAt(i), { label } = ACTS.find((a) => a.id === act)!; return <Cut className="stage3d" act={act} clock={clock} label={label} still={<Sketch view={viewOf(act)} label={label} strokes={strokes(act)} />} />; }}</ByStep>; }
/** inside：先看它和弹簧装在一起，再凑近看油怎么过活塞 */
export const Inside = () => <Play name="压下去再拉回来" length={(i) => CYCLE[actAt(i)]} rest={(i) => STILL[actAt(i)]} slow={(i) => SLOWER[actAt(i)]} hold={0}><Cutaway /><Flow /></Play>;

/* ---------- settle ---------- */
const pct0 = (x: number) => `${x}%`;
export const SettleKnob = () => <Range name={<>阻尼比 {m`\vze`}</>} of={of("ze")} value={use((s) => s.percent)} from={MEAN} min={10} max={150} step={0.5} show={pct0} onChange={(percent) => put({ percent })} />;
const T = 0.6, STOPS = once(() => calm(MEAN / 100, OWN));
/** settle：两个车身同时松手，一个是原始阻尼，一个是现在的 */
export function Settle() {
  const percent = use((s) => s.percent), k = percent / 100, stop = calm(k, OWN), was = STOPS(), z = (r: number): F => (t) => -release(r, OWN, t), X0 = 54, one: Spot = { x: 180, y: 336, k: 1 }, two: Spot = { x: 540, y: 336, k: 1 };
  const Body = ({ s, r, end, tone, name }: { s: Spot; r: number; end: number; tone: "a" | "b"; name: string }) => <><Corner spot={s} z={(t) => X0 * z(r)(t)} fixed tone={tone} /><text x={s.x - 112} y={to(s, 0, 74)[1]} textAnchor="end" className="dim">{name}</text><A as="text" className="on" x={s.x} y={(t: number) => to(s, 0, 275 + X0 * z(r)(t))[1] + 6} textAnchor="middle"><Says>{(t) => (t >= end ? "停稳了" : "还在动")}</Says></A><path className="span dash" d={line(to(s, -150, 275), to(s, -108, 275)) + line(to(s, 108, 275), to(s, 150, 275))} /></>;
  return (
    <Play name="松手以后" length={T} rest={0.19} slow={6}>
      <div className="stage low"><Art h={300} label={`两个车身同时松手，原始阻尼的 ${num(was * 1000)} 毫秒停稳，现在的 ${num(stop * 1000)} 毫秒停稳`}><InTime><g transform="translate(0 -36)"><Body s={one} r={MEAN / 100} end={was} tone="a" name="原始" /><Body s={two} r={k} end={stop} tone="b" name="现在" /></g></InTime></Art></div>
      <Plot label={`松手以后车身的位置，阻尼 ${percent}%`} height={310} x={{ min: 0, max: T, ticks: [0, 0.2, 0.4, 0.6], name: "松手以后（秒）" }} y={{ min: -1, max: 0.8, ticks: [-1, -0.5, 0, 0.5], name: "离停稳的位置还有几成", show: (x) => String(x).replace("-", "−") }}>
        {({ X, Y, curve }) => <>
          <rect className="band" x={X(0)} width={X(T) - X(0)} y={Y(0.05)} height={Y(-0.05) - Y(0.05)} /><text x={X(T)} y={Y(0.05) - 8} textAnchor="end" className="dim">±5% 以内算停稳</text>
          <path className="line b" d={curve(z(k), 0, T, 240)} /><path className="line a" d={curve(z(MEAN / 100), 0, T, 240)} />
          {([["a", was, -0.42], ["b", stop, -0.66]] as const).filter(([c]) => c === "a" || percent !== MEAN).map(([c, at, y]) => <g key={c}>{at <= T ? <><path className={`line ${c}`} d={`M${X(at)} ${Y(0)}V${Y(y)}`} /><text x={X(at) + 6} y={Y(y) + 4}>{num(at * 1000)} ms 停稳</text></> : <text x={X(T)} y={Y(y) + 4} textAnchor="end">{num(at * 1000)} ms 才停稳，在图外面 →</text>}</g>)}
          <InTime><A as="circle" className="now" r={6} cx={(t: number) => X(t)} cy={(t: number) => Y(z(k)(t))} /><A as="circle" className="was" r={6} cx={(t: number) => X(t)} cy={(t: number) => Y(z(MEAN / 100)(t))} /></InTime>
        </>}
      </Plot>
      <p className="key"><i className="a" />原始 {MEAN}%<i className="b" />现在 {percent}%</p>
    </Play>
  );
}
export function SettleReads() {
  const percent = use((s) => s.percent), ms = (p: number) => num(calm(p / 100, OWN) * 1000, 0);
  return <Reads><Read name="停进 ±5% 要多久" was={`原始 ${ms(MEAN)}`}>{ms(percent)} ms</Read><Read name="第一次冲过头" was={`原始 ${share(overshoot(MEAN / 100), 1)}`}>{share(overshoot(percent / 100), 1)}</Read><Read name={<>车轮处的阻尼 {m`\vcw`}</>} was={`原始 ${num(wheelDamping(FRONT, MEAN), 0)}`}>{num(wheelDamping(FRONT, percent), 0)} N·s/m</Read></Reads>;
}

/* ---------- lock ---------- */
/** 从 5% 调到 150%，特征值走过的路和两个阻尼比 */
const sweep = once(() => Array.from({ length: 146 }, (_, i) => ({ at: i + 5, ...ratios(FRONT, i + 5) })));
export const LockKnob = () => <Range name={<>阻尼 {m`\vcw`}，占临界的几成</>} of={of("cw")} value={use(bothNow)} from={MEAN} min={5} max={150} step={0.5} show={pct0} onChange={(both) => put({ both })} />;
/** lock：最大的一幅是车身的位置，标出弹起来以后又沉下去的那一次；下面是两个角、两种晃法的阻尼比、车身那个特征值 */
export function Lock() {
  const percent = use(bothNow), now = ratios(FRONT, percent), was = ratios(FRONT, MEAN), all = sweep(), hold = lockHz(FRONT), L = 0.8, X0 = 46, a = drop(FRONT, MEAN), b = drop(FRONT, percent), peak = top(), same = percent === MEAN;
  const path = (pick: "body" | "wheel", X: (x: number) => number, Y: (y: number) => number) => all.map((p, i) => `${i ? "L" : "M"}${X(p.at).toFixed(1)} ${Y(p[pick]).toFixed(1)}`).join(""), f = (run: typeof a, k: "z" | "y"): F => (t) => X0 * read(run[k], t), one: Spot = { x: 180, y: 336, k: 0.94 }, two: Spot = { x: 540, y: 336, k: 0.94 }, z = (run: typeof a): F => (t) => read(run.z, t);
  const old = sink(MEAN), dent = sink(percent), left = dent.at < old.at;
  /** 沉得很深的时候，字让到旁边去，不压在线上 */
  const deep = dent.deep > 0.66, rows = left ? { old: -0.7, now: -0.9 } : deep ? { old: -0.7, now: -0.94 } : { old: -0.9, now: -0.7 };
  return (
    <Play name="压下去，松手" length={L} rest={0.23} slow={5}>
      <Plot label={`两个角同时松手，车身的位置。弹起来以后，原始阻尼又沉下去 ${share(dip(MEAN))}，现在 ${share(dip(percent))}`} height={370} x={{ min: 0, max: L, ticks: [0, 0.2, 0.4, 0.6, 0.8], name: "松手以后（秒）" }} y={{ min: -1, max: 1, ticks: [-1, -0.5, 0, 0.5], name: "车身的位置：0 是停稳，−1 是压下去的地方", show: (x) => String(x).replace("-", "−") }}>
        {({ X, Y, curve }) => { const Dip = ({ c, d, row, end, say }: { c: "a" | "b"; d: typeof old; row: number; end?: boolean; say: string }) => <g><path className="mark" d={`M${X(d.at)} ${Y(-d.deep)}V${Y(row) + 4}`} /><path className={`line ${c} dent`} d={`M${X(d.at)} ${Y(0)}V${Y(-d.deep)}`} /><text x={X(d.at) + (end ? -7 : 7)} y={Y(row) + 4} textAnchor={end ? "end" : "start"}>{say}</text></g>; return <>
          {([["b", b, dent], ["a", a, old]] as const).map(([c, run, d]) => <path key={c} className={`sunk ${c}`} d={`M${X(d.from)} ${Y(0)}L${curve(z(run), d.from, Math.min(d.to, L), 80).slice(1)}V${Y(0)}Z`} />)}
          <path className="line b" d={curve(z(b), 0, L, 400)} /><path className="line a" d={curve(z(a), 0, L, 400)} />
          {same ? <Dip c="a" d={old} row={-0.7} say={`原始，又沉下去 ${share(old.deep)}`} /> : <><Dip c="b" d={dent} row={rows.now} say={`现在又沉下去 ${share(dent.deep)}`} /><Dip c="a" d={old} row={rows.old} end={!left && deep} say={`原始 ${share(old.deep)}`} /></>}
          <InTime><A as="circle" className="now" r={6} cx={(t: number) => X(t)} cy={(t: number) => Y(z(b)(t))} /><A as="circle" className="was" r={6} cx={(t: number) => X(t)} cy={(t: number) => Y(z(a)(t))} /></InTime>
        </>; }}
      </Plot>
      <div className="trio">
        <Cell wide={0.26} tall={200}><Art h={420} label="同样的两个角，左边是原始阻尼，右边是现在的"><InTime><Corner spot={one} z={f(a, "z")} y={f(a, "y")} tone="a" /><Corner spot={two} z={f(b, "z")} y={f(b, "y")} tone="b" /></InTime><text x={one.x} y={392} textAnchor="middle" className="dim">原始</text><text x={two.x} y={392} textAnchor="middle" className="dim">现在</text></Art></Cell>
        <Cell wide={0.36}><Plot label={`两种晃法的阻尼比：车身 ${num(now.body, 2)}，车轮 ${num(now.wheel, 2)}`} height={230} x={{ min: 0, max: 150, ticks: [0, 50, 100, 150], name: "滑块（%）" }} y={{ min: 0, max: 1.05, ticks: [0, 0.5, 1], name: "阻尼比 ζ" }}>
          {({ X, Y }) => <>
            <path className="line faint" d={`M${X(0)} ${Y(0)}L${X(100)} ${Y(1)}`} /><text x={X(92)} y={Y(0.72)} className="dim">一个质量时</text>
            <path className="line" d={path("body", X, Y)} /><path className="line soft" d={path("wheel", X, Y)} /><text x={X(150)} y={Y(all.at(-1)!.body) - 16} textAnchor="end">车身慢晃</text><text x={X(150)} y={Y(1) + 18} textAnchor="end" className="dim">车轮快跳</text>
            <path className="mark" d={`M${X(peak.at)} ${Y(peak.body) - 8}V${Y(0)}`} /><text x={X(peak.at) + 5} y={Y(0) - 8} className="dim">顶在 {peak.at}%</text>
            <circle className="now" cx={X(percent)} cy={Y(now.body)} r={5} /><circle className="now" cx={X(percent)} cy={Y(now.wheel)} r={5} /><circle className="was" cx={X(MEAN)} cy={Y(was.body)} r={6} /><circle className="was" cx={X(MEAN)} cy={Y(was.wheel)} r={6} />
          </>}
        </Plot></Cell>
        <Cell wide={0.32}><Plane label={`阻尼 ${percent}% 时，车身慢晃的特征值在哪里`} height={230} now={now.roots} was={was.roots} trail={all.map((p) => p.roots)}>
          {({ X, Y }) => <><path className="line" d={`M${X(0) - 7} ${Y(hold)}h14`} /><text x={X(0) - 10} y={Y(hold) - 7} textAnchor="end">锁死 {num(hold, 2)}</text></>}
        </Plane></Cell>
      </div>
      <p className="key"><i className="a" />原始 {MEAN}%<i className="b" />现在 {percent}%<span>涂色的是又沉到停稳位置以下的那一段。车轮的特征值在图外</span></p>
    </Play>
  );
}
export function LockReads() {
  const percent = use(bothNow), now = ratios(FRONT, percent), was = ratios(FRONT, MEAN), w = (x: number) => (x < 1 ? num(x, 2) : "不再来回");
  return <Reads><Read name="车身慢晃的阻尼比" was={`原始 ${num(was.body, 2)}`}>{num(now.body, 2)}</Read><Read name="车轮快跳的阻尼比" was={`原始${w(was.wheel)}`}>{w(now.wheel)}</Read><Read name="只有一个质量时应该是">{num(percent / 100, 2)}</Read></Reads>;
}

/* ---------- split ---------- */
/** 右前轮的接地力画成一条线。同一套设定只算一次 */
const traces = new Map<string, P2[]>();
function trace(v: Valve, id: BumpId) {
  const key = `${v.bump}/${v.rebound}/${id}`; let line = traces.get(key);
  if (!line) { const { frames } = lab(v, id), step = Math.ceil(frames.length / 420); traces.set(key, (line = frames.filter((_, i) => i % step === 0).map((f): P2 => [f.s, f.wheels[1].load / weightOn(FRONT)]))); }
  return line;
}
export function SplitKnobs() {
  const valve = use((s) => s.valve), one = (key: keyof Valve, name: string, s: "cb" | "cr") => <Range name={<>{name} {s === "cb" ? m`\vcb` : m`\vcr`}，前后一样</>} of={of(s)} value={valve[key]} from={VALVE[key]} min={10} max={150} step={5} show={pct0} onChange={(x) => put({ valve: { ...valve, [key]: x } })} />, { kerb, air, rough, holds } = standing(valve);
  const more = (x: number) => `${x > 0.0005 ? "+" : x < -0.0005 ? "−" : ""}${Math.abs(x * 100).toFixed(1)}`;
  return <><div className="sliders">{one("bump", "压缩", "cb")}{one("rebound", "回弹", "cr")}</div>
    <Holds label="几个数现在各是多少，上限在哪里" items={[
      { name: "压上路肩，右前轮波动", now: share(kerb, 1), side: "most", limit: share(LIMIT), ok: holds.kerb }, { name: "压上路肩，右侧车轮离地", now: num((air[0] + air[1]) * 1000), side: "most", limit: "0 ms", ok: holds.air },
      { name: "粗糙路面，前轮波动加了", now: more(rough[0]!), side: "most", limit: `${(SLACK * 100).toFixed(1)} 点`, ok: holds.front }, { name: "粗糙路面，后轮波动加了", now: more(rough[1]!), side: "most", limit: `${(SLACK * 100).toFixed(1)} 点`, ok: holds.rear },
    ]} /></>;
}
/** 一条横条：蓝线是原始，红色是变了的那一段 */
const Bar = ({ now, was, max, say }: { now: number; was: number; max: number; say: string }) => { const w = (v: number) => `${(v / max) * 100}%`; return <td><div className="gauge"><i className="same" style={{ width: w(Math.min(now, was)) }} /><i className={now >= was ? "over" : "under"} style={{ left: w(Math.min(now, was)), width: w(Math.abs(now - was)) }} /><i className="tick" style={{ left: w(was) }} /></div><output>{say}</output></td>; };
/** split：压缩和回弹各调多少 */
export function Split() {
  const valve = use((s) => s.valve), road = use((s) => s.road), on = caseOf(road), end = road === "rough" ? 90 : road === "teeth" ? 45 : 32, [ref, w] = useWidth();
  return (
    <div ref={ref}>
      <Plot label={`${ROADS[road]}：右前轮的接地力随走过的距离变化`} height={w > 520 ? 330 : 230} x={{ min: 0, max: end, ticks: Array.from({ length: Math.floor(end / 10) + 1 }, (_, i) => i * 10), name: "走过的距离（m）" }} y={{ min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5], name: `${ROADS[road]}：右前轮的接地力，是静载的几倍` }}>
        {({ X, Y }) => { const path = (v: Valve) => trace(v, road).filter(([s]) => s <= end).map(([s, n], i) => `${i ? "L" : "M"}${X(s).toFixed(1)} ${Y(Math.min(n, 5)).toFixed(1)}`).join(""); return <>
          <path className="mark" d={`M${X(0)} ${Y(1)}H${X(end)}`} /><text x={X(end)} y={Y(0) - 7} textAnchor="end" className="dim">0，离地</text><path className="line b" d={path(valve)} /><path className="line a" d={path(VALVE)} />
          <path className="mark" d={`M${X(on.road.start)} ${Y(0)}V${Y(4.6)}`} />
        </>; }}
      </Plot>
      <table className="cars"><thead><tr><th scope="col">点一下看那段路</th><th scope="col">右前轮接地力波动</th><th scope="col">车身受的冲击</th></tr></thead><tbody>
        {CASES.map((id) => { const now = lab(valve, id), was = lab(VALVE, id); return (
          <tr key={id}><th scope="row"><button type="button" aria-pressed={road === id} onClick={() => put({ road: id })}>{ROADS[id]}</button></th><Bar now={now.variation[1]} was={was.variation[1]} max={0.5} say={share(now.variation[1], 1)} /><Bar now={now.jolt} was={was.jolt} max={45} say={num(now.jolt, 1)} /></tr>); })}
      </tbody></table>
      <p className="key"><i className="a" />原始 {VALVE.bump}/{VALVE.rebound}<i className="b" />现在 {valve.bump}/{valve.rebound}<span>红的是变了的那一段；波动越短越稳，冲击的单位是 m/s²</span></p>
    </div>
  );
}
export function SplitReads() {
  const valve = use((s) => s.valve), air = (v: Valve) => num(lab(v, "hump").airborne[1] * 1000), high = (v: Valve) => num(heightOf(lab(v, "rough")) * 1000, 1);
  return <Reads><Read name="两个的平均" was={`原始 ${MEAN}%`}>{(valve.bump + valve.rebound) / 2}%</Read><Read name="过单个颠簸，右前轮在空中" was={`原始 ${air(VALVE)}`}>{air(valve)} ms</Read><Read name="粗糙路面上，车头平均离地" was={`原始 ${high(VALVE)}`}>{high(valve)} mm</Read></Reads>;
}
