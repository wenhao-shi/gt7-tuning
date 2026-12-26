import { useMemo, type ReactNode } from "react";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { Letter } from "../../kit/draw.tsx";
import { num, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { benchStrokes, benchView } from "./bench.ts";
import { FULL, IDLE, OMEGA, peakRpm, PEAK_TORQUE, powerAt, REDLINE, torqueAt } from "./engine.ts";
import { EFF, hookAt, pushAt, topOf, WHEEL } from "./model.ts";
import { drag, FORCE, POWER_BOX, seam } from "./road.tsx";
import { N_MAX, start, TO, tuneOf } from "./start.ts";
import { BITE, chain, cost, EVEN, forces, V } from "./trials.ts";
import "./style.css";

export { Curves, Cylinder, Gears, TwoGears } from "./source.tsx";
export { Drag, Left, Map2, Meet, Rear, Six, Time, Triangle } from "./road.tsx";
export { Even, Fair, Hole, Leg, Race, Ways, Zones } from "./cuts.tsx";

const { m, of } = kit("power"), { use, put } = hands("power"), Rigs = live(() => import("./Bench.tsx"));
const kw = (w: number) => `${num(w / 1e3)} kW`, kn = (x: number) => `${num(x / 1e3, 1)} kN`, BEST = peakRpm();
const RPM = { min: 1500, max: REDLINE, ticks: [2000, 3000, 4000, 5000, 6000, 7000], name: "发动机转速（转/分）" };
/** 图里的一个量，指着字母会亮 */
const Def = ({ s, children }: { s: string; children: ReactNode }) => <g className="def" data-s={s}>{children}</g>;

/* ---------- pull ---------- */
export const PullKnob = () => <Range name={<>换挡，让发动机转到 {m`\vom`}</>} of={of("om")} value={use((s) => s.rpm)} from={start.rpm} min={2000} max={REDLINE} step={20} show={(x) => `${x} 转/分`} onChange={(rpm) => put({ rpm })} />;
const push = (n: number) => pushAt(powerAt(n) * EFF, V / 3.6), ratioAt = (n: number) => (n * OMEGA * 0.35) / (V / 3.6);
export function PullReads() {
  const rpm = use((s) => s.rpm);
  return <Reads><Read name={<>扭矩 {m`\vM`}</>} was={`原始 ${torqueAt(start.rpm).toFixed(0)}`}>{torqueAt(rpm).toFixed(0)} N·m</Read><Read name={<>齿比 {m`\vi`}</>} was={`原始 ${ratioAt(start.rpm).toFixed(2)}`}>{ratioAt(rpm).toFixed(2)}</Read><Read name={<>转速 {m`\vom`}</>} was={`原始 ${(start.rpm * OMEGA).toFixed(0)}`}>{(rpm * OMEGA).toFixed(0)} rad/s</Read><Read name={<>推力 {m`\vX`}</>} was={`原始 ${push(start.rpm).toFixed(0)}`}>{push(rpm).toFixed(0)} N</Read></Reads>;
}
/** pull：扭矩 × 齿轮 = 推力。三条都和扭矩最大的那个挡比，蓝线是它 */
export function Pull() {
  const rpm = use((s) => s.rpm), [ref, w] = useWidth(), wide = w > 520, c = chain(rpm), L = wide ? 132 : 0, X = (x: number) => L + (x / 1.75) * (w - L - 4), H = wide ? 46 : 54, bar = wide ? 28 : 24, up = wide ? 0 : 22;
  const rows = [{ s: "M", name: "扭矩", x: c.torque, big: false }, { s: "i", name: "× 齿比", x: c.gear, big: false }, { s: "X", name: "= 地面推力", x: c.push, big: true }] as const, tall = 26 + H * 2 + H + 22;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={tall} viewBox={`0 0 ${w} ${tall}`} role="img" aria-label={`和扭矩最大的挡比：扭矩是 ${share(c.torque)}，齿轮放大是 ${share(c.gear)}，推力是 ${share(c.push)}`}>
          {rows.map(({ s, name, x, big }, i) => { const y = 20 + i * H + up, h = big ? bar + 14 : bar, end = X(x); return (
            <Def key={s} s={of(s)}><text x={0} y={wide ? y + h / 2 + 5 : y - 7}>{name} <Letter s={of(s)} /></text>
              <rect className={big ? "front" : "rear"} x={X(0)} y={y} width={X(Math.min(x, 1)) - X(0)} height={h} />{x > 1 && <rect className="more" x={X(1)} y={y} width={end - X(1)} height={h} />}{x < 1 && <rect className="lost" x={end} y={y + 1} width={X(1) - end} height={h - 2} />}
              <text x={wide ? Math.max(end, X(1)) + 10 : w} y={wide ? y + h / 2 + 5 : y - 7} textAnchor={wide ? "start" : "end"}>{share(x)}</text></Def>); })}
          <path className="line a" d={`M${X(1)} ${wide ? 14 : 38}V${tall - 4}`} />
        </svg>
      </div>
      <p className="key"><i className="a" />扭矩最大的挡<i className="b box" />比它多的<span>红框空着的是比它少的。三条都按它的几成画</span></p>
      <Plot label="同一个车速，地面推力随转速的变化。最高点在功率最高的转速，不在扭矩最高的转速" height={wide ? 330 : 250} x={RPM} y={{ min: 0, max: 10000, ticks: [0, 2000, 4000, 6000, 8000], name: `车速 ${V} km/h 时，地面推力 X（N）` }}>
        {({ X, Y, curve }) => <><path className="line" d={curve(push)} /><path className="mark" d={`M${X(BEST)} ${Y(push(BEST))}V${Y(0)}`} /><path className="line a" d={`M${X(PEAK_TORQUE)} ${Y(0)}V${Y(push(PEAK_TORQUE))}`} />
          <text x={X(PEAK_TORQUE) - 9} y={Y(700)} textAnchor="end" className="dim">扭矩最大</text><text x={X(BEST) - 9} y={Y(700)} textAnchor="end" className="dim">功率最大</text>
          <path className="line b" d={`M${X(rpm)} ${Y(0)}V${Y(push(rpm))}`} /><circle className="was" cx={X(PEAK_TORQUE)} cy={Y(push(PEAK_TORQUE))} r={6} /><circle className="now" cx={X(rpm)} cy={Y(push(rpm))} r={6} /></>}
      </Plot>
    </>
  );
}

/* ---------- top ---------- */
export const CutKnob = () => <Range name={<>功率 {m`\vPw`}</>} of={of("Pw")} value={use((s) => s.cut)} from={100} min={40} max={100} step={5} show={(x) => `${x}%`} onChange={(cut) => put({ cut })} />;
const MAX = topOf(WHEEL) * 3.6;
export function TopReads() {
  const cut = use((s) => s.cut), top = topOf((WHEEL * cut) / 100) * 3.6;
  return <Reads><Read name={<>到达地面 {m`\vPw`}</>} was={`原始 ${kw(WHEEL)}`}>{kw((WHEEL * cut) / 100)}</Read><Read name={<>最高车速 {m`\vvt`}</>} was={`原始 ${MAX.toFixed(0)}`}>{top.toFixed(0)} km/h</Read><Read name="是原来的">{share(top / MAX)}</Read></Reads>;
}
/** top：天花板降一大截，交点只挪一点 */
export function Top() {
  const cut = use((s) => s.cut), power = (WHEEL * cut) / 100, top = topOf(power) * 3.6, [ref, w] = useWidth(), wide = w > 520, L = wide ? 92 : 78, Z = (x: number) => L + x * (w - L - 56);
  const rows = [{ name: "功率", x: cut / 100 }, { name: "最高车速", x: top / MAX }];
  return (
    <>
      <Plot label={`到达地面的功率最多 ${kw(power)}，空气收走的功率随车速的三次方上升，两条线在 ${top.toFixed(0)} 公里每小时相交`} height={wide ? 430 : 300} x={{ min: 0, max: 300, ticks: wide ? POWER_BOX.xt : [0, 100, 200, 300], name: "车速（km/h）" }} y={{ min: 0, max: 400e3, ticks: POWER_BOX.yt, name: "功率（kW）", show: (x) => `${x / 1e3}` }}>
        {({ X, Y, curve }) => <>
          <path className="line" d={curve(drag, 0, 296)} /><text x={X(wide ? 196 : 106)} y={wide ? Y(drag(196)) + 34 : Y(46e3)}>{wide ? "空气收走的" : "空气"}</text>
          <Def s={of("Pw")}><path className="line b" d={`M${X(0)} ${Y(power)}H${X(300)}`} /><path className="line a" d={`M${X(0)} ${Y(WHEEL)}H${X(300)}`} /><text x={X(6)} y={Y(WHEEL) - 9}>到达地面的 <Letter s={of("Pw")} /></text></Def>
          <Arrow className="b" x1={X(110)} y1={Y(WHEEL)} x2={X(110)} y2={Y(power)} />
          <path className="line a" d={`M${X(MAX)} ${Y(WHEEL)}V${Y(0)}`} /><path className="line b" d={`M${X(top)} ${Y(power)}V${Y(0)}`} />
          <circle className="was" cx={X(MAX)} cy={Y(WHEEL)} r={6} /><circle className="now" cx={X(top)} cy={Y(power)} r={6} />
          <Def s={of("vt")}><Arrow className="b" x1={X(MAX)} y1={Y(25e3)} x2={X(top)} y2={Y(25e3)} /><text x={X(top) - 8} y={Y(12e3)} textAnchor="end"><Letter s={of("vt")} /></text></Def>
        </>}
      </Plot>
      <div ref={ref}>
        <svg width={w} height={84} viewBox={`0 0 ${w} 84`} role="img" aria-label={rows.map((r) => `${r.name}剩 ${share(r.x)}`).join("，")}>
          {rows.map(({ name, x }, i) => { const y = 8 + i * 38; return <g key={name}><text x={0} y={y + 18}>{name}</text><rect className="front" x={Z(0)} y={y} width={Z(x) - Z(0)} height={26} />{x < 1 && <rect className="lost" x={Z(x)} y={y + 1} width={Z(1) - Z(x)} height={24} />}<text x={Z(1) + 10} y={y + 18}>{share(x)}</text></g>; })}
          <path className="line a" d={`M${Z(1)} 2V80`} />
        </svg>
      </div>
      <p className="key"><i className="a" />原始<i className="b" />现在 {cut}%<span>红框空着的是少掉的，两条用同一把尺子</span></p>
    </>
  );
}

/* ---------- edge ---------- */
export const EdgeKnobs = () => (
  <div className="sliders">
    <Range name={<>车速 {m`\vv`}</>} of={of("v")} value={use((s) => s.v)} from={start.v} min={50} max={240} step={1} show={(x) => `${x} km/h`} onChange={(v) => put({ v })} />
    <Range name={<>横向 {m`\vn`}</>} of={of("n")} value={use((s) => s.n)} from={start.n} min={0} max={N_MAX} step={0.05} show={(x) => `${x.toFixed(2)} g`} onChange={(n) => put({ n })} />
    <CutKnob />
  </div>
);
export function EdgeReads() {
  const h = use((s) => s), { engine, tyre } = forces(h), e = seam(h.n, h.cut);
  return <Reads><Read name="最多推得出">{kn(Math.min(engine, tyre))}</Read><Read name="谁先到头">{engine < tyre ? "发动机" : "后轮"}</Read><Read name={<>分界 {m`\vvc`}</>}>{e ? `${e.toFixed(0)} km/h` : "240 以上"}</Read></Reads>;
}
/** edge：和上面那张图同一副坐标轴。白的是后轮能接的，红的是发动机能推的，谁低谁说了算 */
export function Edge() {
  const cut = use((s) => s.cut), v = use((s) => s.v), n = use((s) => s.n), [ref, w] = useWidth(), wide = w > 520, { engine, tyre } = forces({ cut, v, n }), e = seam(n, cut), P = (WHEEL * cut) / 100;
  const L = wide ? 110 : 92, full = 26e3, Z = (x: number) => L + (Math.min(x, full) / full) * (w - L - 62), rows = [{ name: "发动机能推", x: engine, c: cut === start.cut ? "rear" : "more" }, { name: "后轮能接", x: tyre, c: "front" }], low = Math.min(engine, tyre);
  const tyreCurve = useMemo(() => Array.from({ length: 41 }, (_, i) => { const k = 40 + i * 5; return [k, hookAt(n, k / 3.6)] as const; }), [n]);
  return (
    <>
      <Plot label={`车速 ${v}、横向 ${n.toFixed(2)} g 时，发动机能推 ${kn(engine)}，后轮能接 ${kn(tyre)}`} height={wide ? 430 : 300} x={{ min: FORCE.xs[0], max: FORCE.xs[1], ticks: FORCE.xt, name: "车速（km/h）" }} y={{ min: 0, max: 20e3, ticks: FORCE.yt, name: "推力 X（kN）", show: (x) => `${x / 1e3}` }}>
        {({ X, Y, curve }) => { const eng = (p: number) => { const from = Math.max(40, (p / 20e3) * 3.6); return curve((k) => pushAt(p, k / 3.6), from, 240); }, tyres = tyreCurve.map(([k, x], i) => `${i ? "L" : "M"}${X(k).toFixed(1)} ${Y(x).toFixed(1)}`).join(""), split = e ?? 240, last = tyreCurve.at(-1)![1]; return <>
          <rect className="tyrezone" x={X(40)} y={Y(20e3)} width={Math.max(0, X(split) - X(40))} height={Y(0) - Y(20e3)} />
          <path className="line" d={tyres} /><path className="line b" d={eng(P)} /><path className="line a" d={eng(WHEEL)} />
          <Def s={of("v")}><path className="mark" d={`M${X(v)} ${Y(0)}V${Y(19e3)}`} /></Def>
          {e && <Def s={of("vc")}><path className="even" d={`M${X(e)} ${Y(0)}v-10`} /><text x={X(e)} y={Y(1100)} textAnchor="middle"><Letter s={of("vc")} /></text></Def>}
          {engine > tyre && <path className="waste" d={`M${X(v)} ${Y(tyre)}V${Y(Math.min(20e3, engine))}`} />}
          <circle className="here" cx={X(v)} cy={Y(low)} r={7} />
          <text x={X(236)} y={Math.min(Y(last) - 12, last < 10e3 ? Y(10e3) - 6 : Infinity)} textAnchor="end">后轮能接的</text>
          {split - 40 > 34 && <text x={X(40) + 8} y={Y(2600)} className="dim">后轮说了算</text>}{split < 170 && <text x={X(236)} y={Y(1000)} textAnchor="end" className="dim">发动机说了算</text>}
        </>; }}
      </Plot>
      <div ref={ref}>
        <svg width={w} height={76} viewBox={`0 0 ${w} 76`} role="img" aria-label={rows.map((r) => `${r.name} ${kn(r.x)}`).join("，")}>
          {rows.map(({ name, x, c }, i) => { const y = 6 + i * 36; return <g key={name}><text x={0} y={y + 18}>{name}</text><rect className={c} x={Z(0)} y={y} width={Z(Math.min(x, low)) - Z(0)} height={24} />{x > low && <rect className={i ? "spare" : "lost"} x={Z(low)} y={y + 1} width={Math.max(0, Z(x) - Z(low) - 1)} height={22} />}<text x={Z(x) + 8} y={y + 18}>{kn(x)}</text></g>; })}
          <path className="even" d={`M${Z(low)} 1V72`} />
        </svg>
      </div>
      <p className="key"><i className="a" />发动机，满功率<i className="b" />发动机，现在 {cut}%<span>白点是最多推得出的；空框是用不上的。功率接着上一个实验里留下的数</span></p>
    </>
  );
}

/* ---------- bench ---------- */
const NAME = { output: `输出调整 ${TO}%`, restrictor: `限制器 ${TO}%` } as const;
export const BenchKnob = () => <Range name={<>两台都转到 {m`\vom`}</>} of={of("om")} value={use((s) => s.dyno)} from={start.dyno} min={IDLE + 500} max={REDLINE} step={100} show={(x) => `${x} 转/分`} onChange={(dyno) => put({ dyno })} />;
export function BenchReads() {
  const way = use((s) => s.way), rpm = use((s) => s.dyno), tune = tuneOf(way);
  return <Reads><Read name={<>扭矩 {m`\vM`}</>} was={`没动过 ${torqueAt(rpm, FULL).toFixed(0)}`}>{torqueAt(rpm, tune).toFixed(0)} N·m</Read><Read name={<>功率 {m`\vP`}</>} was={`没动过 ${num(powerAt(rpm) / 1e3)}`}>{kw(powerAt(rpm, tune))}</Read></Reads>;
}
export function Bench() {
  const way = use((s) => s.way), rpm = use((s) => s.dyno), [ref, w] = useWidth(), wide = w > 560, tune = useMemo(() => tuneOf(way), [way]), was = powerAt(rpm), now = powerAt(rpm, tune);
  return (
    <div ref={ref}>
      <div data-tall={!wide || undefined} className="rigs"><Rigs key={String(wide)} className="fillbox" rpm={rpm} tune={tune} wide={wide} still={<Sketch view={benchView(wide)} label="两台发动机装在测功台上，箭头是扭矩" strokes={benchStrokes(rpm, tune, wide)} />} /></div>
      <Plot label={`功率随转速的变化。${way === "output" ? "输出调整每个转速都减三成" : "限制器只压平高转速"}`} height={wide ? 340 : 260} x={{ ...RPM, ticks: wide ? RPM.ticks : [2000, 4000, 6000] }} y={{ min: 0, max: 400e3, ticks: [0, 1e5, 2e5, 3e5, 4e5], name: "功率 P（kW）", show: (p) => `${p / 1e3}` }}>
        {({ X, Y, curve }) => <>
          <path className="gapfill" d={`${curve((n) => powerAt(n), RPM.min, REDLINE, 120)}${curve((n) => powerAt(n, tune), REDLINE, RPM.min, 120).replace("M", "L")}Z`} />
          {/* 限制器在低转速什么都没做，那一段只画蓝的 */}<path className="line b" d={curve((n) => powerAt(n, tune), way === "restrictor" ? BITE : RPM.min, REDLINE, 160)} /><path className="line a" d={curve((n) => powerAt(n), RPM.min, REDLINE, 160)} /><path className="mark" d={`M${X(rpm)} ${Y(0)}V${Y(Math.max(was, 1))}`} />
          <Arrow className="b" x1={X(rpm)} y1={Y(was) + 7} x2={X(rpm)} y2={Y(now)} /><circle className="was" cx={X(rpm)} cy={Y(was)} r={6} /><circle className="now" cx={X(rpm)} cy={Y(now)} r={6} />
          {way === "restrictor" && <text x={X(BITE)} y={Y(powerAt(BITE)) + 40} className="dim">{wide ? "从这里起压平" : "压平"}</text>}
        </>}
      </Plot>
      <p className="key"><i className="a" />没动过<i className="b" />{NAME[way]}<span>台子上的箭头是扭矩：壳体不让跟着转，一米长的臂要用多少牛顶住</span></p>
    </div>
  );
}

/* ---------- trade ---------- */
export const TradeKnob = () => <Range name={<>直道 {m`\vS`}</>} of={of("S")} value={use((s) => s.straight)} from={start.straight} min={100} max={1500} step={10} show={(x) => `${x} m`} onChange={(straight) => put({ straight })} />;
export function TradeReads() {
  const { power, ballast } = cost(use((s) => s.straight));
  return <Reads><Read name="减功率多花">{power.all.toFixed(3)} 秒</Read><Read name="加配重多花">{ballast.all.toFixed(3)} 秒</Read></Reads>;
}
const LENGTHS = Array.from({ length: 29 }, (_, i) => 100 + i * 50);
let gaps: number[] | undefined;
/** trade：两种办法差多少秒，在哪里过零；下面是各自亏在弯里还是直道 */
export function Trade() {
  const straight = use((s) => s.straight), [ref, w] = useWidth(), wide = w > 520, L = wide ? 80 : 0, H = wide ? 44 : 58, { power, ballast, by } = cost(straight), was = cost(start.straight).by, D = (gaps ??= LENGTHS.map((s) => cost(s).by));
  const rows = [{ name: "减功率", ...power }, { name: "加配重", ...ballast }], Z = (t: number) => L + (t / 0.7) * (w - L - 70);
  return (
    <>
      <Plot label={`直道 ${straight} 米时，${by < 0 ? "减功率" : "加配重"}少慢 ${Math.abs(by).toFixed(2)} 秒；分界在 ${EVEN.toFixed(0)} 米`} height={wide ? 390 : 290} x={{ min: 0, max: 1500, ticks: [0, 500, 1000, 1500], name: "直道多长 S（m）" }} y={{ min: -0.08, max: 0.2, ticks: [-0.05, 0, 0.05, 0.1, 0.15], name: "减功率比加配重多慢几秒", show: (t) => (t < 0 ? `−${(-t).toFixed(2)}` : t.toFixed(2)) }}>
        {({ X, Y }) => { const p = LENGTHS.map((s, i) => `${i ? "L" : "M"}${X(s).toFixed(1)} ${Y(D[i]!).toFixed(1)}`).join(""); return <>
          <path className="workarea" d={`${p}L${X(1500)} ${Y(0)}H${X(100)}Z`} /><path className="line soft" d={`M${X(0)} ${Y(0)}H${X(1500)}`} /><path className="line" d={p} />
          <path className="mark" d={`M${X(EVEN)} ${Y(-0.08)}V${Y(0.16)}`} /><text x={X(EVEN)} y={Y(0.17)} textAnchor="middle">一样亏</text>
          <text x={X(EVEN) - 12} y={Y(0.135)} textAnchor="end">{wide ? "← 短：减功率好" : "← 减功率"}</text><text x={X(EVEN) + 12} y={Y(0.135)}>{wide ? "长：加配重好 →" : "加配重 →"}</text>
          <path className="line a" d={`M${X(start.straight)} ${Y(0)}V${Y(was)}`} /><circle className="was" cx={X(start.straight)} cy={Y(was)} r={6} />
          <path className="line b" d={`M${X(straight)} ${Y(0)}V${Y(by)}`} /><circle className="now" cx={X(straight)} cy={Y(by)} r={6} />
        </>; }}
      </Plot>
      <div ref={ref}>
        <svg width={w} height={26 + 2 * H} viewBox={`0 0 ${w} ${26 + 2 * H}`} role="img" aria-label={rows.map((r) => `${r.name}多花 ${r.all.toFixed(2)} 秒，其中弯里 ${r.corner.toFixed(2)} 秒`).join("；")}>
          <text x={L} y={13} className="dim">各自比没动过多花的时间</text>
          {rows.map((r, i) => { const y = 26 + i * H, top = wide ? y + 6 : y + 20; return <g key={r.name}><text x={0} y={wide ? y + 23 : y + 13}>{r.name}</text>{r.corner > 0 && <rect className="turning" x={Z(0)} y={top} width={Z(r.corner) - Z(0)} height={24} />}<rect className="move" x={Z(r.corner) + (r.corner ? 2 : 0)} y={top} width={Math.max(0, Z(r.all) - Z(r.corner) - 2)} height={24} /><text x={Z(r.all) + 9} y={top + 17}>{r.all.toFixed(2)} 秒</text></g>; })}
        </svg>
      </div>
      <p className="key"><i className="a" />原始 {start.straight} m<i className="b" />现在 {straight} m<i className="box dark" />弯里亏的<i className="box pale" />直道亏的</p>
    </>
  );
}
