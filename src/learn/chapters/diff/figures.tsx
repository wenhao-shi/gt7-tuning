import "./style.css";
import { ByStep } from "../../kit/Beside.tsx";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { Letter } from "../../kit/draw.tsx";
import { degree, num } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Cell } from "../../kit/room.tsx";
import { at, carOf } from "../../model/gap.ts";
import { RADIUS } from "../../model/reference.ts";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { ACTS, strokes, viewOf } from "./inside.ts";
import { standing, state, WELDED, weldedAt, type Hold as Holding } from "./model.ts";
import { PER_STEP } from "./numbers.ts";
import { start } from "./start.ts";
import { AXLE, beyond, clutchOf, endOf, pushOf, LEVELS, LIMIT, REACH } from "./trials.ts";

export { Ends, Levels, Phases, Where } from "./back.tsx";
export { Clamp, Law } from "./clutch.tsx";
export { Welded, Yaw } from "./force.tsx";
export { Gears, Paths } from "./turn.tsx";

const { m, of } = kit("diff"), { use, put } = hands("diff"), N = (x: number) => num(x, 0, "N"), /** 滑块半格半格走，正好在两格中间的多写一位 */ g = (x: number) => `${x.toFixed(Math.abs(x * 100 - Math.round(x * 100)) > 0.1 ? 3 : 2)} g`;

const Inside3d = live(() => import("./Inside.tsx"));
/** inside：坐在壳体上看，读到哪一屏就做到哪一步 */
export const Inside = () => <ByStep>{(i) => { const { id, label } = ACTS[Math.min(i, ACTS.length - 1)]!; return <Inside3d className="stage3d" act={id} label={label} still={<Sketch view={viewOf(id)} label={label} strokes={strokes(id)} />} />; }}</ByStep>;

/** 一个半径上，焊死的后轴从慢开到快，到有一根轴用满为止。到头以前弯得最厉害，那里取得密。换了半径才重算 */
const lastOf = (R: number) => endOf(R)?.n ?? LIMIT, stops = (to: number) => Array.from({ length: 41 }, (_, i) => to - (to - 0.4) * (1 - i / 40) ** 2), known = new Map<number, { n: number; P: number; Pd: number }[]>();
const lineAt = (R: number) => { let l = known.get(R); if (!l) known.set(R, (l = stops(lastOf(R)).map((n) => { const { P, Pd } = state({ n, R }, WELDED); return { n, P, Pd }; }))); return l; };
const through = (R: number, X: (x: number) => number, Y: (y: number) => number, f: (p: { P: number; Pd: number }) => number, top = Infinity) => lineAt(R).map((p, i) => `${i ? "L" : "M"}${X(p.n).toFixed(1)} ${Y(Math.min(f(p), top)).toFixed(1)}`).join("");
/** 用满以后，算式还给得出的那一段：到不了，画成细灰线 */
const past = (R: number, X: (x: number) => number, Y: (y: number) => number) => { const from = lastOf(R); return from >= LIMIT ? "" : [0, 0.25, 0.5, 0.75, 1].map((u, i) => { const n = from + (LIMIT - from) * u; return `${i ? "L" : "M"}${X(n).toFixed(1)} ${Y(state({ n, R }, WELDED).Pd).toFixed(1)}`; }).join(""); };
const GX = { min: 0.4, max: 1.4, ticks: [0.4, 0.6, 0.8, 1, 1.2, 1.4], name: "横向加速度（g）", show: (x: number) => x.toFixed(1) };

export const ApartKnobs = () => (
  <div className="sliders">
    <Range name={<>弯的半径 {m`\vR`}</>} of={of("R")} value={use((s) => s.R)} from={start.R} min={20} max={150} step={5} show={(x) => `${x} m`} onChange={(R) => put({ R })} />
    <Range name={<>横向加速度 {m`\vn`}</>} of={of("n")} value={use((s) => s.n)} from={start.n} min={0.4} max={LIMIT} step={0.01} show={g} onChange={(n) => put({ n })} />
  </div>
);
/** 两个后轮，从上面看：蓝虚线是原始的推力，红的是现在的；中间的弧是车头被往哪边拧，越长拧得越狠 */
function Pair({ now, was, out }: { /** 到不了 */ out?: boolean; now: { in: number; out: number }; was: { in: number; out: number } }) {
  const [ref, w] = useWidth(320), H = 330, y = 178, k = 108 / 4300, xs = [w * 0.22, w * 0.78] as const, c = w / 2, by = now.in - now.out, sweep = Math.max(-1.15, Math.min(1.15, by / 3200)), r = Math.min(64, w * 0.17), tip = (a: number, R: number) => [c + R * Math.sin(a), y + 12 - R * Math.cos(a)] as const, old = Math.max(-1.15, Math.min(1.15, (was.in - was.out) / 3200));
  const bow = (a: number, R: number, cls: string) => { if (Math.abs(a) < 0.05) return null; const [x1, y1] = tip(0, R), [x2, y2] = tip(a, R), [x0, y0] = tip(a - Math.sign(a) * 0.12, R); return <g><path className={`line ${cls}`} d={`M${x1} ${y1}A${R} ${R} 0 0 ${a > 0 ? 1 : 0} ${x2} ${y2}`} /><Arrow className={cls} x1={x0} y1={y0} x2={x2} y2={y2} /></g>; };
  return (
    <div ref={ref}>
      <svg data-beyond={out || undefined} width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={out ? "车开不到这么快" : `从上面看两个后轮：内侧${now.in < 0 ? "被往后拖" : "往前推"} ${N(Math.abs(now.in))}，外侧${now.out < 0 ? "被往后拖" : "往前推"} ${N(Math.abs(now.out))}`}>
        <text x={0} y={14} className="dim">从上面看两个后轮，往上是往前推</text><path className="frame" d={`M${xs[0]} ${y}H${xs[1]}`} />
        {(["in", "out"] as const).map((e, i) => <g key={e} className="def" data-s={of(i ? "Fxo" : "Fxi")}><rect className="patch" x={xs[i] - 14} y={y - 32} width={28} height={64} rx={5} />
          <Arrow className="b" x1={xs[i] + 5} y1={y} x2={xs[i] + 5} y2={y - now[e] * k} /><Arrow className="a" x1={xs[i] - 5} y1={y} x2={xs[i] - 5} y2={y - was[e] * k} />
          <text x={xs[i]} y={H - 24} textAnchor="middle" className="dim">{i ? "外侧" : "内侧"} <Letter s={of(i ? "Fxo" : "Fxi")} /></text><text x={xs[i]} y={H - 5} textAnchor="middle">{out ? "—" : N(now[e])}</text></g>)}
        {bow(sweep, r, "b")}{bow(old, r - 14, "a")}<text x={c} y={y + 38} textAnchor="middle">{out ? "到不了" : Math.abs(by) < 150 ? "几乎不拧" : by > 0 ? "往弯外拧" : "往弯里拧"}</text>
      </svg>
    </div>
  );
}
/** apart：两段长度相减，和它对车头做的事 */
export function Apart() {
  const n = use((s) => s.n), R = use((s) => s.R), out = beyond({ n, R }), end = endOf(R), now = weldedAt({ n, R }), was = weldedAt({ n: start.n, R: start.R }), [ref, w] = useWidth(), lo = -2500, hi = 8300, X = (v: number) => 2 + ((v - lo) / (hi - lo)) * (w - 4), split = ({ P, Pd }: { P: number; Pd: number }) => ({ in: (P + Pd) / 2, out: (P - Pd) / 2 });
  const rows = [{ name: "路不一样长，给内侧添", from: 0, to: now.path, a: 0, b: was.path, say: now.path, tone: "bar" }, { name: "压得不一样重，还给外侧", from: now.path, to: now.Pd, a: was.path, b: was.Pd, say: -now.weight, tone: "bar2" }, { name: now.Pd < 0 ? "剩下：外侧多推" : "剩下：内侧比外侧多推", from: 0, to: now.Pd, a: 0, b: was.Pd, say: now.Pd, tone: "now0" }] as const;
  return (
    <>
      <div ref={ref}>
        <svg data-beyond={out ? true : undefined} width={w} height={256} viewBox={`0 0 ${w} 256`} role="img" aria-label={out ? `${AXLE[out]}已经用满，车开不到这么快` : `路不一样长给内侧添 ${N(now.path)}，压得不一样重还给外侧 ${N(-now.weight)}，剩下${now.Pd < 0 ? "外侧" : "内侧"}多推 ${N(Math.abs(now.Pd))}`}>
          <path className="mark" d={`M${X(0)} 24V252`} /><text x={X(0) - 8} y={14} textAnchor="end" className="dim">← 外侧多推</text><text x={X(0) + 8} y={14} className="dim">内侧多推 →</text>
          {rows.map((r, i) => { const y = 30 + i * 76; return (
            <g key={r.name} className={i === 2 ? "def" : undefined} data-s={i === 2 ? of("Pd") : undefined}><text className={i === 2 ? undefined : "clear"} x={X(0) + 8} y={y + 14}>{i < 2 ? (out ? r.name : `${r.name} ${N(r.say)}`) : out ? <>剩下 <Letter s={of("Pd")} /></> : r.say < 0 ? <>{r.name} {N(-r.say)}，<Letter s={of("Pd")} /> = {N(r.say)}</> : <>{r.name} <Letter s={of("Pd")} /> {N(r.say)}</>}</text>
              <rect className={r.tone} x={Math.min(X(r.from), X(r.to))} y={y + 26} width={Math.max(1.5, Math.abs(X(r.to) - X(r.from)))} height={32} /><rect className="old0" x={Math.min(X(r.a), X(r.b))} y={y + 22} width={Math.abs(X(r.b) - X(r.a))} height={40} />
              {i < 2 && <path className="mark" d={`M${X(r.to)} ${y + 58}V${y + 102}`} />}</g>); })}
        </svg>
      </div>
      <div className="pair">
        <Cell wide={0.48}><Pair now={split(now)} was={split(was)} out={!!out} /></Cell>
        <Cell wide={0.48}><Plot label={`弯半径 ${R} m，焊死的后轴，内侧比外侧多推的力随横向加速度怎么变`} height={330} x={GX} y={{ min: -2000, max: 8000, ticks: [-2000, 0, 2000, 4000, 6000, 8000], name: "内侧比外侧多推（N）", show: (y) => num(y) }}>
          {({ X, Y }) => <><path className="mark" d={`M${X(0.4)} ${Y(0)}H${X(1.4)}`} /><path className="past" d={past(start.R, X, Y)} /><path className="past" d={past(R, X, Y)} /><path className="line b" d={through(R, X, Y, (p) => p.Pd)} /><path className="line a" d={through(start.R, X, Y, (p) => p.Pd)} />
            {end && (() => { const l = lineAt(R), stop = Y(l.at(-1)!.Pd), front = end.axle === "f", y = front ? Y(l.find((p) => p.n >= 1.1)!.Pd) - 12 : stop + 24; return <><path className="past" d={`M${X(end.n)} ${front ? stop - 3 : stop + 3}V${front ? y + 5 : y - 12}`} /><text x={X(1.4)} y={y} textAnchor="end">{AXLE[end.axle]}先用满</text></>; })()}<text x={X(0.42)} y={Y(-1100)} className="dim">0 以下，外侧推得多</text>
            <circle className={out ? "past" : "now"} cx={X(n)} cy={Y(now.Pd)} r={5} /><circle className="was" cx={X(start.n)} cy={Y(was.Pd)} r={6} /></>}
        </Plot></Cell>
      </div>
      <p className="key"><i className="a" />原始 {start.R} m，{start.n.toFixed(1)} g<i className="b" />现在 {R} m，{n.toFixed(2)} g<span>后轴焊死，匀速；灰的到不了</span></p>
    </>
  );
}
export function ApartReads() {
  const n = use((s) => s.n), R = use((s) => s.R), s = weldedAt({ n, R }), was = weldedAt({ n: start.n, R: start.R }), or = (x: string) => (beyond({ n, R }) ? "—" : x);
  return <Reads>
    <Read name={<>一共推 {m`\vP`}</>} was={num(was.P)}>{or(N(s.P))}</Read><Read name={<>内侧侧向 {m`\vFyi`}</>} was={num(was.side.in)}>{or(N(s.side.in))}</Read><Read name={<>外侧侧向 {m`\vFyo`}</>} was={num(was.side.out)}>{or(N(s.side.out))}</Read><Read name={<>侧偏角 {m`\valr`}</>} was={`${degree(was.al).toFixed(1)}°`}>{or(`${degree(s.al).toFixed(1)}°`)}</Read>
  </Reads>;
}

const step = (x: number) => `${x} 级`;
export const HoldKnobs = () => (
  <div className="sliders">
    <Range name={<>加速灵敏度，给油一面的 {m`\vbe`}</>} of={of("be")} value={use((s) => s.accel)} from={start.accel} {...LEVELS} step={1} show={step} onChange={(accel) => put({ accel })} />
    <Range name={<>初始扭矩，预紧 {m`\vMz`}</>} of={of("Mz")} value={use((s) => s.initial)} from={start.initial} {...LEVELS} step={1} show={step} onChange={(initial) => put({ initial })} />
    <Range name={<>横向加速度 {m`\vn`}</>} of={of("n")} value={use((s) => s.at)} from={start.at} min={0.4} max={REACH} step={0.005} show={g} onChange={(at) => put({ at })} />
  </div>
);
/** 从慢开到快，横向到几个 g 开始锁住。一直锁不住就是空的 */
export function locksAt(hold: Holding) {
  const l = lineAt(RADIUS), i = l.findIndex((p) => hold(p.P) >= p.Pd); if (i <= 0) return i ? undefined : l[0]!.n;
  const a = l[i - 1]!, b = l[i]!, x = a.Pd - hold(a.P), y = b.Pd - hold(b.P); return a.n + ((b.n - a.n) * x) / (x - y);
}
const TOP = 4400;
/** hold：要扛住的，和扛得住的 */
export function Hold() {
  const h = use((s) => s), hold = clutchOf(h), stock = clutchOf(start), c = { n: h.at, R: RADIUS }, now = standing(c, hold), was = standing(c, stock), from = locksAt(hold), old = locksAt(stock), [ref, w] = useWidth(), X0 = (v: number) => (v / TOP) * (w - 2), pre = hold(0);
  return (
    <>
      <Plot label={`中速弯，横向 ${g(h.at)}：锁住要扛 ${N(now.want)}，离合片扛得住 ${N(now.can)}，${now.locked ? "锁住了" : "离合片在打滑"}`} height={420} x={GX} y={{ min: 0, max: TOP, ticks: [0, 1000, 2000, 3000, 4000], name: "左右差多少力（N）" }}>
        {({ X, Y }) => <>
          {from !== undefined && <><rect className="zone" x={X(from)} y={Y(TOP)} width={X(lastOf(RADIUS)) - X(from)} height={Y(0) - Y(TOP)} /><text x={X(lastOf(RADIUS)) + 6} y={Y(TOP) + 18}>锁住</text></>}
          <path className="line" d={through(RADIUS, X, Y, (p) => p.Pd, TOP)} /><path className="line b" d={through(RADIUS, X, Y, (p) => hold(p.P), TOP)} /><path className="line a" d={through(RADIUS, X, Y, (p) => stock(p.P), TOP)} />
          <text x={X(0.86)} y={Y(lineAt(RADIUS).find((p) => p.n >= 0.86)!.Pd) - 14}>锁住要扛这么多</text><path className="mark" d={`M${X(h.at)} ${Y(0)}V${Y(TOP)}`} />
          <circle className="here" cx={X(h.at)} cy={Y(now.want)} r={5} /><circle className="now" cx={X(h.at)} cy={Y(now.can)} r={5} />{old !== undefined && <circle className="was" cx={X(old)} cy={Y(stock(lineAt(RADIUS).find((p) => p.n >= old)!.P))} r={6} />}
        </>}
      </Plot>
      <div ref={ref}>
        <svg width={w} height={132} viewBox={`0 0 ${w} 132`} role="img" aria-label={`锁住要扛 ${N(now.want)}；现在扛得住 ${N(now.can)}，其中预紧 ${N(pre)}；原始扛得住 ${N(was.can)}`}>
          <g className="def" data-s={of("Pd")}><text x={0} y={14}>横向 {g(h.at)}，锁住要扛 <Letter s={of("Pd")} /></text><text x={w} y={14} textAnchor="end">{N(now.want)}</text><rect className="bar" x={0} y={24} width={X0(now.want)} height={20} /></g>
          <text className="clear" x={0} y={72}>{`现在扛得住：预紧${w > 420 ? "（深）加坡道（浅）" : "加坡道"}`}</text><text x={w} y={72} textAnchor="end">{N(now.can)}，{now.locked ? "锁住了" : "离合片在打滑"}</text>
          <rect className="now0 deep" x={0} y={84} width={X0(pre)} height={20} /><rect className="now0" x={X0(pre)} y={84} width={X0(now.can - pre)} height={20} /><path className="line a" d={`M${X0(was.can)} 78V110`} /><path className="mark" d={`M${X0(now.want)} 44V112`} />
        </svg>
      </div>
      <p className="key"><i className="a" />原始扛得住的<i className="b" />现在扛得住的<span>红线高过白线的地方，两个后轮锁在一起</span></p>
    </>
  );
}
export function HoldReads() {
  const h = use((s) => s), hold = clutchOf(h), stock = clutchOf(start), now = pushOf(h.at, h), was = pushOf(h.at, start), from = (x: Holding) => { const n = locksAt(x); return n === undefined ? "一直锁不住" : `${n.toFixed(2)} g`; }, { diff } = carOf(at({ "diff.accel": h.accel, "diff.initial": h.initial })).drive, d0 = carOf(at()).drive.diff;
  return <Reads><Read name={<>预紧 {m`\vMz`}</>} was={num(d0.preload)}>{num(diff.preload, 0, "N·m")}</Read><Read name={<>给油一面 {m`\vbe`}</>} was={num(d0.power, 2)}>{num(h.accel * PER_STEP, 2)}</Read><Read name="从这里起锁住" was={from(stock)}>{from(hold)}</Read><Read name="内侧真的多推" was={num(was)}>{N(now)}</Read></Reads>;
}
