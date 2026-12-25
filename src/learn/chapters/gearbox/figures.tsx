import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { num, once, pct, share } from "../../kit/format.ts";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { hookAt, K, peakRpm, powerAt, REDLINE, WHEEL } from "../power/index.ts";
import { boxStrokes, viewOf } from "./bench.ts";
import { STRAIGHT } from "./checks.ts";
import { boxOf, FREE, lostBy, pick, RATIOS, rpmIn, run, shareAt, spread, sprint, STEEL, STOCK_BOX, TEETH, tooth, TOP, TOPS, type Box } from "./model.ts";
import "./style.css";

const { use, put } = hands("gearbox"), Rig = live(() => import("./Bench.tsx"));
const path = (p: [number, number][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(""), LATER = "过了检查再显示", kn = (x: number) => `${num(x / 1e3, 1)} kN`;
const turns = (n: number) => `${Math.round(n / 10) * 10} 转`;
/** 到顶车速是 tip 的挡，车速 v（km/h）时推多少 N */
const push = (tip: number, v: number) => (shareAt(rpmIn(tip, v)) * WHEEL * 3.6) / v;
/** 一个挡的推力曲线，从 2000 转画到红线 */
const curveOf = (tip: number): [number, number][] => Array.from({ length: 61 }, (_, i) => { const v = tip * (2000 / REDLINE + ((1 - 2000 / REDLINE) * i) / 60) * 0.99999; return [v, push(tip, v)]; });

/** box：真的箱子，拖车速看哪一对在干活 */
export function Inside() {
  const v = use((s) => s.v), { gear, rpm } = pick(STOCK_BOX, v), force = push(STOCK_BOX[gear]!, v), [ref, w] = useWidth(), tall = w < 560;
  return (
    <div className="play" ref={ref}>
      <Rig className={tall ? "rig tall" : "rig"} v={v} gear={gear + 1} rpm={rpm} push={force} tall={tall} still={<Sketch view={viewOf(tall)} label="变速箱里的两根轴、六对齿轮，接着一个后轮；旁边是正在用的那一对，放大了" strokes={boxStrokes(gear + 1, force, tall)} />} />
      <Range name="车速" value={v} min={40} max={270} step={2} show={(x) => `${x} km/h`} onChange={(v) => put({ v })} />
      <Reads><Read name="挂着">{gear + 1} 挡</Read><Read name="齿比">{RATIOS[gear]!.toFixed(2)}</Read><Read name="发动机">{turns(rpm)}</Read><Read name="后轮推力">{kn(force)}</Read></Reads>
    </div>
  );
}

const V_AXIS = { min: 0, max: 300, ticks: [0, 50, 100, 150, 200, 250, 300], name: "车速（km/h）" };
/** six：六条曲线和一条双曲线，再加一个可以挪的挡 */
export function Six() {
  const ratio = use((s) => s.ratio), tip = boxOf(TOP, [ratio])[0]!, best = (tip * peakRpm()) / REDLINE;
  return (
    <div className="play">
      <Plot label={`六个挡的推力曲线都碰着同一条双曲线。红色的挡齿比 ${ratio.toFixed(2)}，在每小时 ${best.toFixed(0)} 公里处碰到它`} height={360} x={V_AXIS} y={{ min: 0, max: 20e3, ticks: [0, 5e3, 10e3, 15e3, 20e3], name: "后轮推力（kN）", show: (x) => `${x / 1e3}` }}>
        {({ X, Y, curve }) => <>
          <path className="mark" d={`M${X(0)} ${Y(hookAt(0, 0))}H${X(300)}`} /><text x={X(298)} y={Y(hookAt(0, 0)) - 8} textAnchor="end" className="dim">后轮最多接住这么多</text>
          <path className="line" d={curve((v) => (WHEEL * 3.6) / v, 61, 300)} /><text x={X(114)} y={Y((WHEEL * 3.6) / 111)}>功率一直最大</text>
          {STOCK_BOX.map((t, k) => <g key={k}><path className="line soft" d={path(curveOf(t).map(([v, f]) => [X(v), Y(f)]))} /><text x={X(t)} y={Y(push(t, t * 0.9999)) + 17} textAnchor="middle" className="dim">{k + 1}</text></g>)}
          <path className="line b" d={path(curveOf(tip).filter(([v]) => v <= 300).map(([v, f]) => [X(v), Y(f)]))} /><circle className="now" cx={X(best)} cy={Y(push(tip, best))} r={5} />
        </>}
      </Plot>
      <p className="key"><i />功率一直最大<i className="grey" />六个挡<i className="b" />你手里的挡</p>
      <Range name="它的齿比" value={ratio} min={1} max={3.7} step={0.01} show={(x) => x.toFixed(2)} onChange={(ratio) => put({ ratio })} />
      <Reads><Read name="碰到双曲线的车速">{best.toFixed(0)} km/h</Read><Read name="那里的推力">{kn(push(tip, best))}</Read><Read name="到红线的车速">{tip.toFixed(0)} km/h</Read></Reads>
    </div>
  );
}

const STEP = RATIOS[1]! / RATIOS[2]!, REVS = Array.from({ length: 37 }, (_, i) => 6000 + i * 50);
const lateness = once(() => { const best = sprint(STOCK_BOX, 100, 200); return REVS.map((n): [number, number] => [n, sprint(STOCK_BOX, 100, 200, FREE, n) - best]); });
/** shift：换挡前后，发动机各在功率曲线的哪里 */
export function Shift() {
  const rpm = use((s) => s.rpm), passed = usePassed("gearbox/shift"), after = rpm / STEP, gain = powerAt(after) - powerAt(rpm), kw = Math.round(gain / 1e3);
  return (
    <>
      <Plot label={`换挡前 ${rpm} 转，换挡后 ${after.toFixed(0)} 转，两处的功率相差 ${kw} 千瓦`} height={320} x={{ min: 4000, max: REDLINE, ticks: [4000, 5000, 6000, 7000], name: "发动机转速（转/分）" }} y={{ min: 240e3, max: 400e3, ticks: [250e3, 300e3, 350e3, 400e3], name: "功率（kW，纵轴不从零开始）", show: (w) => `${w / 1e3}` }}>
        {({ X, Y, curve }) => <>
          <path className="line" d={curve((n) => powerAt(n))} />
          <path className="mark" d={`M${X(after)} ${Y(powerAt(after))}V${Y(240e3)}M${X(rpm)} ${Y(powerAt(rpm))}V${Y(240e3)}M${X(4000)} ${Y(powerAt(after))}H${X(after)}M${X(4000)} ${Y(powerAt(rpm))}H${X(rpm)}`} />
          <circle className="here" cx={X(after)} cy={Y(powerAt(after))} r={5} /><circle className="here" cx={X(rpm)} cy={Y(powerAt(rpm))} r={5} />
          <text x={X(after)} y={Y(246e3)} textAnchor="middle">3 挡</text><text x={X(rpm) - 6} y={Y(246e3)} textAnchor="end">2 挡</text>
        </>}
      </Plot>
      <Range name="2 挡拉到" value={rpm} min={6000} max={REDLINE} step={10} show={(x) => `${x} 转`} onChange={(rpm) => put({ rpm })} />
      <Reads><Read name="换挡后">{after.toFixed(0)} 转</Read><Read name="换过去，功率">{kw === 0 ? "不变" : `${kw > 0 ? "多" : "少"} ${Math.abs(kw)} kW`}</Read></Reads>
      {passed && <Plot label="每个挡都拉到同一个转速才换，100 到 200 公里每小时多花几秒。七千转附近最少" height={240} x={{ min: 6000, max: REDLINE, ticks: [6000, 6500, 7000, 7500], name: "每个挡都拉到多少转才换" }} y={{ min: 0, max: 0.5, ticks: [0, 0.2, 0.4], name: "100 → 200 km/h 多花几秒", show: (t) => t.toFixed(1) }}>
        {({ X, Y }) => <><path className="line" d={path(lateness().map(([n, t]) => [X(n), Y(t)]))} /><path className="mark" d={`M${X(rpm)} ${Y(0)}V${Y(0.48)}`} /></>}
      </Plot>}
    </>
  );
}

const SPEEDS = Array.from({ length: 401 }, (_, i) => 60 + i * 0.55);
const shape = (box: Box) => SPEEDS.map((v): [number, number] => [v, pick(box, v).share]);
/** steps：中间四个挡挪来挪去，缺口跟着挪 */
export function Steps() {
  const even = use((s) => s.even), passed = usePassed("gearbox/steps"), box = spread(even), more = sprint(box, 100, 250) - sprint(spread(0), 100, 250);
  return (
    <>
      <Plot label="箱子在每个车速送出最大功率的几成。每次换挡有一个缺口，迈得越大，缺口越深" height={300} x={{ min: 60, max: 280, ticks: [60, 100, 150, 200, 250], name: "车速（km/h）" }} y={{ min: 0.86, max: 1.02, ticks: [0.86, 0.9, 0.95, 1], name: "送出最大功率的几成（纵轴不从零开始）", show: (x) => share(x) }}>
        {({ X, Y }) => { const draw = (b: Box) => path(shape(b).filter(([, s]) => s >= 0.86).map(([v, s]) => [X(v), Y(s)])); return <><path className="line a" d={draw(spread(0))} /><path className="line b" d={draw(box)} />{box.slice(0, 5).map((t, i) => <g key={i}><path className="mark" d={`M${X(t)} ${Y(1.005)}V${Y(0.86)}`} /><text x={X(t)} y={Y(1.009)} textAnchor="middle" className="dim">{t.toFixed(0)}</text></g>)}</>; }}
      </Plot>
      <p className="key"><i className="a" />每步倍数一样<i className="b" />现在<span>竖虚线和上面的数，是 1 到 5 挡到红线的车速</span></p>
      <Range name="中间四个挡怎么分" value={even} from={0} min={0} max={1.5} step={0.05} show={(x) => (x === 0 ? "倍数一样" : x === 1 ? "车速差一样" : x < 1 ? `走了 ${share(x)}` : `再往前 ${share(x - 1)}，高挡更密`)} onChange={(even) => put({ even })} />
      <Reads><Read name="100 → 250 km/h">{passed ? `${pct(more / sprint(spread(0), 100, 250), 2)}` : LATER}</Read>{passed && <Read name="也就是">{num(more, 3)} 秒</Read>}</Reads>
    </>
  );
}

const LENGTHS = [500, STRAIGHT, 1500];
/** final：整张图一起左右挪 */
export function Final() {
  const top = use((s) => s.top), passed = usePassed("gearbox/final"), box = boxOf(top), r = run(box, STRAIGHT), lost = lostBy(STRAIGHT)[TOPS.indexOf(top)]!;
  const best = (b: Box) => { const p: [number, number][] = []; for (let v = 80; v <= Math.min(b[5]!, 300); v += 1) p.push([v, push(b[pick(b, v).gear]!, v)]); return p; };
  return (
    <>
      <Plot label={`最高速度 ${top}，六个挡接起来的推力和空气阻力。直道末端每小时 ${r.end.toFixed(0)} 公里`} height={340} x={{ min: 80, max: 300, ticks: [100, 150, 200, 250, 300], name: "车速（km/h）" }} y={{ min: 0, max: 15e3, ticks: [0, 5e3, 10e3, 15e3], name: "后轮推力（kN）", show: (x) => `${x / 1e3}` }}>
        {({ X, Y, curve }) => { const p = best(box), last = p.at(-1)!; return <>
          <path className="line soft" d={curve((v) => K * (v / 3.6) ** 2, 80, 300)} /><text x={X(150)} y={Y(K * (150 / 3.6) ** 2) - 12} textAnchor="middle">空气阻力</text>
          <path className="line a" d={path(best(STOCK_BOX).map(([v, f]) => [X(v), Y(f)]))} /><path className="line b" d={`${path(p.map(([v, f]) => [X(v), Y(f)]))}${last[0] < 299 ? `V${Y(0)}` : ""}`} />
          <path className="mark" d={`M${X(r.end)} ${Y(0)}V${Y(9.4e3)}`} /><text x={X(r.end)} y={Y(9.4e3) - 8} textAnchor="middle">直道末端</text>
        </>; }}
      </Plot>
      <p className="key"><i className="a" />默认的 {TOP}<i className="b" />现在的 {top}<span>红线垂直掉下去的地方是 6 挡到了红线</span></p>
      <Range name="最高速度" value={top} from={TOP} min={220} max={340} step={5} show={(x) => `${x} km/h`} onChange={(top) => put({ top })} />
      <Reads><Read name={`跑完 ${STRAIGHT} m，比最好的慢`}>{lost.toFixed(2)} 秒</Read><Read name="直道末端">{r.end.toFixed(0)} km/h</Read><Read name={`${r.gear} 挡，发动机`}>{turns(r.rpm)}</Read></Reads>
      {passed && <><Plot label="最高速度定低了，亏得很快；定高了，几乎不亏。直道越长，要定得越高" height={260} x={{ min: 220, max: 340, ticks: [220, 250, 280, 310, 340], name: "最高速度（km/h）" }} y={{ min: 0, max: 1, ticks: [0, 0.5, 1], name: "比最好的慢几秒", show: (t) => t.toFixed(1) }}>
        {({ w, X, Y }) => <>{LENGTHS.map((m) => { const at = TOPS.map((t, i): [number, number] => [t, lostBy(m)[i]!]), seen = at.filter(([, t]) => t <= 1); return <g key={m}><path className={m === STRAIGHT ? "line" : "line soft"} d={path(seen.map(([t, y]) => [X(t), Y(y)]))} />{m !== 500 && <text x={X(seen[0]![0]) + (w > 560 ? 24 : 7)} y={Y(seen[0]![1]) + 10}>{m} m</text>}</g>; })}<text x={X(221)} y={Y(0.05) - 5}>500 m</text><path className="mark" d={`M${X(top)} ${Y(0)}V${Y(0.96)}`} /></>}
      </Plot></>}
    </>
  );
}

/** 一个齿轮的外形：梯形的齿，圆心 (x, y)，转过 turn */
function cog(x: number, y: number, r: number, teeth: number, tall: number, turn: number) {
  const p: [number, number][] = [];
  for (let i = 0; i < teeth; i++) for (const [k, d] of [[-0.3, -0.55], [-0.13, 0.45], [0.13, 0.45], [0.3, -0.55]] as const) { const a = turn + ((i + k) / teeth) * Math.PI * 2, q = r + d * tall; p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); }
  return `${path(p)}Z`;
}
/** tooth：一对齿轮，一个放大的齿，和齿根的应力 */
export function Tooth() {
  const gear = use((s) => s.gear), gap = use((s) => s.gap), wide = use((s) => s.wide), [ref, w] = useWidth(), side = w > 560, ratio = RATIOS[gear - 1]!, t = tooth(ratio, gap / 1e3, wide / 1e3);
  const px = 1180, r1 = t.r * px, r2 = (gap / 1e3 - t.r) * px, half = side ? w / 2 : w, cx = half / 2, top = 18, y1 = top + r1 + 6, y2 = y1 + r1 + r2, tall = 2.25 * t.module * px, many = Math.round(TEETH * ratio), arrow = (t.force / 36e3) * 84, H = side ? 322 : 304;
  // 力的大小写在两个齿轮之间的空当里：离咬合处够远，字才碰不到齿
  const clear = Math.max(arrow + 8, Math.sqrt(2 * Math.max(r1, r2) * (10 + tall / 2)) + 6);
  // 放大的一个齿：h_t 和 t_t 的比例是真的
  const ox = side ? half + half / 2 : w / 2, oy = (side ? 30 : H) + 222, big = 62, over = t.stress > STEEL, X = (s: number) => (Math.min(s, 2.2e9) / 2.2e9) * (w - 4);
  return (
    <div className="play">
      <div ref={ref}>
        <svg width={w} height={(side ? H : 2 * H) + 62} viewBox={`0 0 ${w} ${(side ? H : 2 * H) + 62}`} role="img" aria-label={`${gear} 挡，咬合处的力 ${kn(t.force)}，齿根应力 ${(t.stress / 1e6).toFixed(0)} 兆帕`}>
          <path className="cog" d={cog(cx, y2, r2, many, tall, -Math.PI / 2)} /><path className="cog other" d={cog(cx, y1, r1, TEETH, tall, Math.PI / 2 + Math.PI / TEETH)} />
          <circle className="dot" cx={cx} cy={y1} r={3} /><circle className="dot" cx={cx} cy={y2} r={3} />
          <Arrow x1={cx} y1={y1 + r1} x2={cx + arrow} y2={y1 + r1} /><Arrow x1={cx} y1={y1 + r1} x2={cx - arrow} y2={y1 + r1} />
          <text x={cx + r1 + 14} y={y1 - r1 + 8}>接发动机</text><text x={cx} y={y2 + 24} textAnchor="middle">接后轮</text><text x={cx + clear} y={y1 + r1 + 4}>{kn(t.force)}</text>
          <path className="cog" d={`M${ox - 110} ${oy}H${ox - big}L${ox - big * 0.36} ${oy - 2.25 * big}H${ox + big * 0.36}L${ox + big} ${oy}H${ox + 110}`} />
          <Arrow x1={ox - big * 0.36 - 74} y1={oy - 2.05 * big} x2={ox - big * 0.42} y2={oy - 2.05 * big} /><text x={ox - big * 0.36 - 74} y={oy - 2.05 * big - 10}>全部的力</text>
          <path className="size" d={`M${ox + big + 24} ${oy}V${oy - 2.25 * big}M${ox - big} ${oy + 14}H${ox + big}`} /><text x={ox + big + 32} y={oy - 1.1 * big}>齿高</text><text x={ox} y={oy + 34} textAnchor="middle">齿根的厚度</text>
          <g transform={`translate(0 ${(side ? H : 2 * H) + 16})`}><rect className="track" x={0} y={0} width={w - 4} height={18} rx={3} /><rect className={over ? "bar over" : "bar"} x={0} y={0} width={X(t.stress)} height={18} rx={3} /><path className="line" d={`M${X(STEEL)} -5V23`} /><text x={X(STEEL)} y={40}>好钢一直受得住的</text></g>
        </svg>
      </div>
      <div className="sliders">
        <Range name="第几挡" value={gear} min={1} max={6} step={1} show={(x) => `${x} 挡，齿比 ${RATIOS[x - 1]!.toFixed(2)}`} onChange={(gear) => put({ gear })} />
        <Range name="两根轴相距" value={gap} min={72} max={120} step={1} show={(x) => `${x} mm`} onChange={(gap) => put({ gap })} />
        <Range name="齿宽" value={wide} min={15} max={40} step={1} show={(x) => `${x} mm`} onChange={(wide) => put({ wide })} />
      </div>
      <Reads><Read name="两个齿轮互相推">{kn(t.force)}</Read><Read name="齿根的应力">{Math.round(t.stress / 1e6)} MPa</Read><Read name="是好钢受得住的">{(t.stress / STEEL).toFixed(1)} 倍</Read></Reads>
    </div>
  );
}
