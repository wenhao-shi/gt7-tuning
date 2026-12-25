import { useMemo } from "react";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { num, once, share } from "../../kit/format.ts";
import { live } from "../../kit/Live.tsx";
import { Plot } from "../../kit/plot.tsx";
import { G } from "../../model/reference.ts";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { benchStrokes, benchView } from "./bench.ts";
import { FULL, IDLE, peakRpm, PEAK_TORQUE, powerAt, REDLINE, torqueAt } from "./engine.ts";
import { labCost, labEdge, OUT } from "./lab.ts";
import { cornerG, costOf, EFF, edgeAt, hookAt, K, pushAt, topOf, WAYS, WHEEL } from "./model.ts";
import { TO, tuneOf } from "./start.ts";
import "./style.css";

const { use, put } = hands("power"), Rigs = live(() => import("./Bench.tsx"));
const kw = (w: number) => `${num(w / 1e3)} kW`, kn = (x: number) => `${num(x / 1e3, 1)} kN`, path = (p: [number, number][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const RPM = { min: 1500, max: REDLINE, ticks: [2000, 4000, 6000], name: "发动机转速（转/分）" }, LATER = "过了检查再显示";

/** pull：车速固定在 140 km/h，换挡位就是换转速 */
export function Pull() {
  const rpm = use((s) => s.rpm), passed = usePassed("power/pull"), v = 140 / 3.6, push = (n: number) => pushAt(powerAt(n) * EFF, v), best = peakRpm();
  return (
    <>
      <Plot label={`扭矩随转速先升后降，${PEAK_TORQUE} 转最高。现在 ${rpm} 转，扭矩 ${torqueAt(rpm).toFixed(0)} 牛米`} height={250} x={RPM} y={{ min: 0, max: 700, ticks: [0, 200, 400, 600], name: "踩到底时的扭矩（N·m）" }}>
        {({ X, Y, curve }) => <><path className="mark" d={`M${X(PEAK_TORQUE)} ${Y(torqueAt(PEAK_TORQUE))}V${Y(0)}`} /><path className="line" d={curve((n) => torqueAt(n))} /><text x={X(PEAK_TORQUE) - 8} y={Y(40)} textAnchor="end" className="dim">扭矩最大</text><circle className="here" cx={X(rpm)} cy={Y(torqueAt(rpm))} r={5} /></>}
      </Plot>
      <Range name="选一个挡位，让发动机转到" value={rpm} min={2000} max={REDLINE} step={20} show={(x) => `${x} 转/分`} onChange={(rpm) => put({ rpm })} />
      <Reads><Read name="扭矩">{torqueAt(rpm).toFixed(0)} N·m</Read><Read name="每秒转过">{((rpm * Math.PI) / 30).toFixed(0)} rad</Read><Read name="地面推力">{passed ? `${push(rpm).toFixed(0)} N` : LATER}</Read></Reads>
      {passed && <Plot label="同一个车速，地面推力随转速的变化。最高点在功率最高的转速，不在扭矩最高的转速" height={250} x={RPM} y={{ min: 0, max: 10000, ticks: [0, 4000, 8000], name: "140 km/h 时地面的推力（N）" }}>
        {({ X, Y, curve }) => <><path className="mark" d={`M${X(PEAK_TORQUE)} ${Y(push(PEAK_TORQUE))}V${Y(0)}M${X(best)} ${Y(push(best))}V${Y(0)}`} /><path className="line" d={curve(push)} /><text x={X(PEAK_TORQUE) - 8} y={Y(600)} textAnchor="end" className="dim">扭矩最大</text><text x={X(best) - 8} y={Y(600)} textAnchor="end" className="dim">功率最大</text><circle className="here" cx={X(rpm)} cy={Y(push(rpm))} r={5} /></>}
      </Plot>}
    </>
  );
}

/** 实验室里那台有六个挡的车，发动机在每个车速最多能送到地面多少功率 */
const real = new Map<number, [number, number][]>();
function delivered(cut: number) {
  let r = real.get(cut);
  if (!r) { const car = OUT(cut); real.set(cut, (r = Array.from({ length: 131 }, (_, i) => 12 + i * 2).map((k): [number, number] => { const v = k / 3.6; return [k, car.drive.push(v) * v]; }))); }
  return r;
}
/** top：功率的账。天花板、空气收走的、低速时后轮接不住的 */
export function Top() {
  const cut = use((s) => s.cut), passed = usePassed("power/top"), power = (WHEEL * cut) / 100, top = topOf(power) * 3.6;
  return (
    <>
      <Plot label={`到达地面的功率最多 ${kw(power)}，空气收走的功率随车速的三次方上升，两条线相交的地方就是最高车速`} height={330} x={{ min: 0, max: 300, ticks: [0, 50, 100, 150, 200, 250, 300], name: "车速（km/h）" }} y={{ min: 0, max: 400e3, ticks: [0, 1e5, 2e5, 3e5, 4e5], name: "功率（kW）", show: (w) => `${w / 1e3}` }}>
        {({ X, Y, curve }) => {
          const drag = (k: number) => K * (k / 3.6) ** 3, slope = hookAt(0, 0) / 3.6;
          return <>
            {passed && <path className="line faint" d={path(delivered(cut).map(([k, w]) => [X(k), Y(w)]))} />}
            <path className="line soft" d={`M${X(0)} ${Y(0)}L${X(WHEEL / slope)} ${Y(WHEEL)}`} /><path className="line" d={curve(drag, 0, 296)} />
            <path className="line a" d={`M${X(0)} ${Y(WHEEL)}H${X(300)}`} /><path className="line b" d={`M${X(0)} ${Y(power)}H${X(300)}`} />
            {passed && <><path className="mark" d={`M${X(top)} ${Y(power)}V${Y(0)}`} /><circle className="now" cx={X(top)} cy={Y(power)} r={5} /></>}
            <text x={X(200)} y={Y(drag(200)) + 26}>空气收走的</text><text x={X(38)} y={Y(38 * slope) + 26}>后轮接得住的</text>
          </>;
        }}
      </Plot>
      <p className="key"><i className="a" />到达地面的功率，原始<i className="b" />现在，{cut}%{passed && <span>虚的细线是实验室里有六个挡的车</span>}</p>
      <Range name="功率" value={cut} from={100} min={40} max={100} step={5} show={(x) => `${x}%`} onChange={(cut) => put({ cut })} />
      <Reads><Read name="到达地面" was={`原始 ${kw(WHEEL)}`}>{kw(power)}</Read><Read name="最高车速" was={passed ? `原始 ${(topOf(WHEEL) * 3.6).toFixed(0)}` : undefined}>{passed ? `${top.toFixed(0)} km/h` : LATER}</Read>{passed && <Read name="是原来的">{share(top / (topOf(WHEEL) * 3.6))}</Read>}</Reads>
    </>
  );
}

const NS = Array.from({ length: 67 }, (_, i) => i * 0.02);
/** 分界线：每个横向加速度对应一个车速 km/h */
const border = (cut: number) => NS.map((n): [number, number] => [edgeAt(n, (WHEEL * cut) / 100) * 3.6, n]).filter(([k]) => k <= 240);
const inLab = once(() => NS.filter((_, i) => i % 5 === 0).map((n): [number, number] => [labEdge(n), n]));
/** edge：此刻是发动机不够，还是后轮不够 */
export function Edge() {
  const cut = use((s) => s.cut), v = use((s) => s.v), n = use((s) => s.n), passed = usePassed("power/edge"), [ref, w] = useWidth();
  const was = useMemo(() => border(100), []), now = useMemo(() => border(cut), [cut]);
  const engine = pushAt((WHEEL * cut) / 100, v / 3.6), tyre = hookAt(n, v / 3.6), full = 24e3, L = 78, scale = (w - L - 70) / full, rows = [{ name: "发动机能推", x: engine }, { name: "后轮能接", x: tyre }];
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={76} viewBox={`0 0 ${w} 76`} role="img" aria-label={rows.map((r) => `${r.name} ${kn(r.x)}`).join("，")}>
          {rows.map((r, i) => { const wide = Math.min(r.x, full) * scale; return <g key={r.name}><text x={0} y={22 + i * 38}>{r.name}</text><rect className="track" x={L} y={6 + i * 38} width={full * scale} height={24} rx={3} /><rect className="bar" x={L} y={6 + i * 38} width={wide} height={24} rx={3} /><text x={L + full * scale + 8} y={22 + i * 38}>{kn(r.x)}</text></g>; })}
        </svg>
      </div>
      <div className="sliders">
        <Range name="车速" value={v} min={50} max={240} step={1} show={(x) => `${x} km/h`} onChange={(v) => put({ v })} />
        <Range name="横向还有多少" value={n} min={0} max={1.3} step={0.05} show={(x) => `${x.toFixed(2)} g`} onChange={(n) => put({ n })} />
        <Range name="功率" value={cut} from={100} min={40} max={100} step={5} show={(x) => `${x}%`} onChange={(cut) => put({ cut })} />
      </div>
      <Reads><Read name="真正推得出来的">{kn(Math.min(engine, tyre))}</Read><Read name="谁说了算">{engine < tyre ? "发动机" : "后轮"}</Read></Reads>
      {passed && <><Plot label="分界线：横向加速度越大，要到越高的车速发动机才说了算" height={330} x={{ min: 40, max: 240, ticks: [50, 100, 150, 200], name: "车速（km/h）" }} y={{ min: 0, max: 1.5, ticks: [0, 0.5, 1, 1.5], name: "横向几个 g", show: (x) => x.toFixed(1) }}>
        {({ X, Y }) => { const seam = X(now.find(([, y]) => y >= 0.1)?.[0] ?? 0); return <>
          {[20, 55, 130].map((r) => { const most = Math.sqrt(cornerG(0) * G * r) * 3.6, p: [number, number][] = []; for (let k = 40; k < most; k += 2) p.push([X(k), Y((k / 3.6) ** 2 / (G * r))]); p.push([X(most), Y(cornerG(0))]); return p.length > 1 && <g key={r}><path className="road" d={path(p)} /><text x={X(most)} y={Y(cornerG(0)) - 8} textAnchor="middle" className="dim">{r} m</text></g>; })}
          <path className="line faint" d={path(inLab().map(([k, y]) => [X(k), Y(y)]))} />
          <path className="line a" d={path(was.map(([k, y]) => [X(k), Y(y)]))} /><path className="line b" d={path(now.filter(([k]) => k >= 40).map(([k, y]) => [X(k), Y(y)]))} />
          {seam - X(40) > 56 && <text textAnchor="end" y={Y(0.18)}><tspan x={seam - 16}>后轮</tspan><tspan x={seam - 16} dy={18}>说了算</tspan></text>}<text x={X(236)} y={Y(0.12)} textAnchor="end">发动机说了算</text>
          <circle className="here" cx={X(v)} cy={Y(n)} r={5} />
        </>; }}
      </Plot><p className="key"><i className="a" />分界线，满功率<i className="b" />现在，{cut}%<span>虚的细线是实验室的完整计算，满功率。灰线是半径 20、55、130 m 的三种弯，从弯里出来时横向变小，点就往下走</span></p></>}
    </>
  );
}

const NAME = { output: `输出调整 ${TO}%`, restrictor: `限制器 ${TO}%` } as const;
/** bench：两台发动机转得一样快，一台减过 */
export function Bench() {
  const way = use((s) => s.way), rpm = use((s) => s.dyno), [ref, w] = useWidth(), wide = w > 560, tune = useMemo(() => tuneOf(way), [way]);
  return (
    <div ref={ref} className="play">
      <div data-tall={!wide || undefined} className="rigs"><Rigs key={String(wide)} className="fillbox" rpm={rpm} tune={tune} wide={wide} still={<Sketch view={benchView(wide)} label="两台发动机装在测功台上，箭头是扭矩" strokes={benchStrokes(rpm, tune, wide)} />} /></div>
      <p className="key"><i className="a" />没动过<i className="b" />{NAME[way]}<span>箭头是扭矩</span></p>
      <Plot label="功率随转速的变化。输出调整每个转速都减，限制器只压平高转速" height={230} x={RPM} y={{ min: 0, max: 400e3, ticks: [0, 1e5, 2e5, 3e5, 4e5], name: "功率（kW）", show: (p) => `${p / 1e3}` }}>
        {({ X, Y, curve }) => <><path className="line a" d={curve((n) => powerAt(n))} /><path className="line b" d={curve((n) => powerAt(n, tune))} /><circle className="was" cx={X(rpm)} cy={Y(powerAt(rpm))} r={5} /><circle className="now" cx={X(rpm)} cy={Y(powerAt(rpm, tune))} r={5} /></>}
      </Plot>
      <div className="pick" role="group" aria-label="用哪种办法减功率">{(["output", "restrictor"] as const).map((k) => <button key={k} type="button" aria-pressed={way === k} onClick={() => put({ way: k })}>{NAME[k]}</button>)}</div>
      <Range name="两台都转到" value={rpm} min={IDLE + 500} max={REDLINE} step={100} show={(x) => `${x} 转/分`} onChange={(dyno) => put({ dyno })} />
      <Reads><Read name="扭矩" was={`没动过 ${torqueAt(rpm, FULL).toFixed(0)}`}>{torqueAt(rpm, tune).toFixed(0)} N·m</Read><Read name="功率" was={`没动过 ${num(powerAt(rpm) / 1e3)}`}>{kw(powerAt(rpm, tune))}</Read></Reads>
    </div>
  );
}

const LENGTHS = Array.from({ length: 15 }, (_, i) => 100 + i * 100);
/** 两种办法亏多少随直道长度的变化，小模型和实验室 */
const losses = once(() => (["power", "ballast"] as const).map((k) => ({ mine: LENGTHS.map((straight) => costOf(WAYS[k], { radius: 55, straight }).all), lab: LENGTHS.map((straight) => labCost(WAYS[k], { radius: 55, straight })) })));
/** trade：弯里亏的、直道亏的，分开画 */
export function Trade() {
  const straight = use((s) => s.straight), passed = usePassed("power/trade"), [ref, w] = useWidth(), wide = w > 520, L = wide ? 80 : 0, H = wide ? 44 : 58, leg = { radius: 55, straight };
  const rows = [{ name: "减功率", ...costOf(WAYS.power, leg) }, { name: "加配重", ...costOf(WAYS.ballast, leg) }], X = (t: number) => L + (t / 0.7) * (w - L - 70);
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={26 + 2 * H} viewBox={`0 0 ${w} ${26 + 2 * H}`} role="img" aria-label={rows.map((r) => `${r.name}多花 ${r.all.toFixed(2)} 秒，其中弯里 ${r.corner.toFixed(2)} 秒`).join("；")}>
          <text x={L} y={13} className="dim">比原来多花的时间</text>
          {rows.map((r, i) => { const y = 26 + i * H, top = wide ? y + 6 : y + 20; return <g key={r.name}><text x={0} y={wide ? y + 23 : y + 13}>{r.name}</text>{r.corner > 0 && <rect className="turning" x={X(0)} y={top} width={X(r.corner) - X(0)} height={24} />}<rect className="move" x={X(r.corner) + (r.corner ? 2 : 0)} y={top} width={Math.max(0, X(r.all) - X(r.corner) - 2)} height={24} /><text x={X(r.all) + 9} y={top + 17}>{r.all.toFixed(2)} 秒</text></g>; })}
        </svg>
      </div>
      <p className="key"><i className="box" style={{ background: "#6b7385" }} />弯里亏的<i className="box" style={{ background: "#a9b1c1" }} />直道亏的</p>
      <Range name="弯后面的直道有多长" value={straight} min={100} max={1500} step={10} show={(x) => `${x} m`} onChange={(straight) => put({ straight })} />
      <Reads><Read name="减功率多花">{rows[0]!.all.toFixed(3)} 秒</Read><Read name="加配重多花">{rows[1]!.all.toFixed(3)} 秒</Read></Reads>
      {passed && <><Plot label="直道越长，减功率亏得越快，加配重亏得慢一些，两条线相交" height={280} x={{ min: 0, max: 1500, ticks: [0, 500, 1000, 1500], name: "直道多长（m）" }} y={{ min: 0, max: 0.7, ticks: [0, 0.2, 0.4, 0.6], name: "多花几秒", show: (t) => t.toFixed(1) }}>
        {({ X, Y }) => <><path className="mark" d={`M${X(straight)} ${Y(0)}V${Y(0.66)}`} />{losses().map(({ mine, lab }, i) => <g key={i}><path className="line faint" d={path(lab.map((t, j) => [X(LENGTHS[j]!), Y(t)]))} /><path className={i ? "line soft" : "line"} d={path(mine.map((t, j) => [X(LENGTHS[j]!), Y(t)]))} /></g>)}
          <text x={X(1240)} y={Y(losses()[0]!.mine[12]!) - 8} textAnchor="end">减功率</text><text x={X(1300)} y={Y(losses()[1]!.mine[12]!) + 26} className="dim">加配重</text></>}
      </Plot><p className="key">实线是这一章的小模型，虚的细线是实验室的完整计算</p></>}
    </>
  );
}
