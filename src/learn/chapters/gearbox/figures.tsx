import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { Art, line, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { num, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Plot, type Frame } from "../../kit/plot.tsx";
import { Cell } from "../../kit/room.tsx";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { band, peakRpm, powerAt, REDLINE } from "../power/index.ts";
import { boxStrokes, viewOf } from "./bench.ts";
import { ceiling, curveOf, drag, EVENS, LATES, late, push, spreadCost, STEP, STRAIGHT, tipOf, toothOf } from "./lines.ts";
import { boxOf, lostBy, SAFE, pick, RATIOS, rpmIn, run, spread, STEEL, STOCK_BOX, TOP, TOPS, type Box } from "./model.ts";
import { start } from "./start.ts";
import { depth, solid } from "./teeth.tsx";
import { jump } from "./trials.ts";
import "./style.css";

export { Chain, Cross, Left, Need, Place } from "./speed.tsx";
export { Cost, Slide, Tenth, Top } from "./steps.tsx";
export { Mesh, Widths } from "./teeth.tsx";
export { Feel, Toll, Use, Who } from "./real.tsx";

const { m, of, Mark } = kit("gearbox"), { use, put } = hands("gearbox"), Rig = live(() => import("./Bench.tsx"));
const path = (p: readonly (readonly [number, number])[]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(""), kn = (x: number) => `${num(x / 1e3, 1)} kN`, turns = (n: number) => `${Math.round(n / 10) * 10} 转`;
const on = ({ X, Y }: Frame, p: readonly (readonly [number, number])[]) => path(p.map(([x, y]) => [X(x), Y(y)] as const));
const ROAD = { min: 0, max: 300, ticks: [0, 50, 100, 150, 200, 250, 300], name: "车速（km/h）" }, range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/* —— box —— */
export const BoxKnob = () => <Range name={<>车速 {m`\vv`}</>} of={of("v")} value={use((s) => s.v)} from={start.v} min={40} max={270} step={2} show={(x) => `${x} km/h`} onChange={(v) => put({ v })} />;
export function BoxReads() {
  const at = (v: number) => { const { gear, rpm } = pick(STOCK_BOX, v); return { gear, rpm, f: push(STOCK_BOX[gear]!, v) }; }, now = at(use((s) => s.v)), was = at(start.v);
  return <Reads><Read name={<>齿比 {m`\vik`}</>} was={`原始 ${RATIOS[was.gear]!.toFixed(2)}`}>{RATIOS[now.gear]!.toFixed(2)}</Read><Read name={<>发动机 {m`\vom`}</>} was={`原始 ${turns(was.rpm)}`}>{turns(now.rpm)}</Read><Read name={<>后轮推力 {m`\vX`}</>} was={`原始 ${kn(was.f)}`}>{kn(now.f)}</Read></Reads>;
}
/** box：真的箱子，看哪一对在传力；下面是六个挡接力，转速一直回到同一段 */
export function Inside() {
  const v = use((s) => s.v), { gear, rpm } = pick(STOCK_BOX, v), force = push(STOCK_BOX[gear]!, v), [ref, w] = useWidth(), tall = w < 560, [lo, hi] = band(0.95), was = pick(STOCK_BOX, start.v);
  const ray = (k: number): [number, number][] => [[0, 0], [STOCK_BOX[k]!, REDLINE]];
  return (
    <>
      <div ref={ref}><Rig className={tall ? "rig tall" : "rig"} v={v} gear={gear + 1} rpm={rpm} push={force} tall={tall} still={<Sketch view={viewOf(tall)} label="变速箱里的两根轴、六对齿轮，接着一个后轮；旁边是正在用的那一对，放大了" strokes={boxStrokes(gear + 1, force, tall)} />} /></div>
      <div>
        <Plot label={`车速 ${v} 时挂 ${gear + 1} 挡，发动机 ${rpm.toFixed(0)} 转。每换一个挡，转速都回到五六千转`} height={230} x={ROAD} y={{ min: 0, max: 8400, ticks: [0, 4000, 8000], name: "发动机转速（转/分）" }}>
          {(f) => <><rect className="good" x={f.X(0)} width={f.X(300) - f.X(0)} y={f.Y(hi)} height={f.Y(lo) - f.Y(hi)} />{STOCK_BOX.map((tip, k) => <g key={k}><path className="line faint" d={on(f, ray(k))} /><text x={f.X(tip)} y={f.Y(REDLINE) - 5} textAnchor="middle" className="dim">{k + 1}</text></g>)}
            <path className="line soft" d={on(f, range(40, 280, 480).map((x) => [x, pick(STOCK_BOX, x).rpm] as const))} /><path className="line b" d={on(f, ray(gear))} /><path className="line a" d={on(f, ray(was.gear))} />
            <circle className="now" cx={f.X(v)} cy={f.Y(rpm)} r={6} /><circle className="was" cx={f.X(start.v)} cy={f.Y(was.rpm)} r={5} /></>}
        </Plot>
        <p className="key"><i className="a" />原始 {start.v} km/h<i className="b" />现在，挂 {gear + 1} 挡<span>横着的灰带是好用的转速</span></p>
      </div>
    </>
  );
}

/* —— six —— */
export const RatioKnob = () => <Range name={<>一个挡的齿比 {m`\vik`}</>} of={of("ik")} value={use((s) => s.ratio)} from={start.ratio} min={1} max={3.7} step={0.01} show={(x) => x.toFixed(2)} onChange={(ratio) => put({ ratio })} />;
const touch = (ratio: number) => { const tip = tipOf(ratio), v = (tip * peakRpm()) / REDLINE; return { tip, v, f: push(tip, v) }; };
export function SixReads() {
  const now = touch(use((s) => s.ratio)), was = touch(start.ratio);
  return <Reads><Read name="碰到白线的车速" was={`原始 ${was.v.toFixed(0)}`}>{now.v.toFixed(0)} km/h</Read><Read name={<>那里的推力 {m`\vX`}</>} was={`原始 ${kn(was.f)}`}>{kn(now.f)}</Read><Read name="到红线的车速" was={`原始 ${was.tip.toFixed(0)}`}>{now.tip.toFixed(0)} km/h</Read></Reads>;
}
/** six：别的挡不动，挪一个挡。它一直贴着那条白线走 */
export function Six() {
  const ratio = use((s) => s.ratio), now = touch(ratio), was = touch(start.ratio), draw = (f: Frame, tip: number) => on(f, curveOf(tip).filter(([v]) => v <= 300));
  return (
    <div>
      <Plot label={`一个挡的齿比从 ${start.ratio} 改成 ${ratio.toFixed(2)}，它的推力曲线沿着功率不变的双曲线滑，在每小时 ${now.v.toFixed(0)} 公里处碰到它`} height={430} x={ROAD} y={{ min: 0, max: 20e3, ticks: [0, 5e3, 10e3, 15e3, 20e3], name: "后轮推力（kN）", show: (x) => `${x / 1e3}` }}>
        {(f) => { const { X, Y } = f; return <>
          <path className="line" d={f.curve(ceiling, 71, 300)} /><text x={X(210)} y={Y(ceiling(210)) - 26}>功率一直最大</text>
          {STOCK_BOX.slice(1).map((t, k) => <g key={k}><path className="line faint" d={draw(f, t)} /><text x={X(t)} y={Y(push(t, t * 0.9999)) + 18} textAnchor="middle" className="dim">{k + 2}</text></g>)}
          <path className="line b" d={draw(f, now.tip)} /><path className="line a" d={draw(f, was.tip)} />
          <circle className="now" cx={X(now.v)} cy={Y(now.f)} r={6} /><circle className="was" cx={X(was.v)} cy={Y(was.f)} r={5} />
        </>; }}
      </Plot>
      <p className="key"><i className="a" />原始的 1 挡<i className="b" />现在<i />功率一直最大<span>灰的是另外五个挡，不动</span></p>
    </div>
  );
}

/* —— shift —— */
const TWO = STOCK_BOX[1]!, THREE = STOCK_BOX[2]!, kw = (tip: number) => (v: number) => powerAt(rpmIn(tip, v)) / 1e3, at = (rpm: number) => (TWO * rpm) / REDLINE;
export const ShiftKnob = () => <Range name={<>2 挡拉到多少转 {m`\vom`}</>} of={of("om")} value={use((s) => s.rpm)} from={start.rpm} min={6000} max={REDLINE} step={10} show={(x) => `${x} 转`} onChange={(rpm) => put({ rpm })} />;
export function ShiftReads() {
  const rpm = use((s) => s.rpm), up = Math.round(jump(rpm) / 1e3);
  return <Reads><Read name={<>换挡后 {m`\vom/\vsp`}</>} was={`原始 ${turns(start.rpm / STEP)}`}>{turns(rpm / STEP)}</Read><Read name="换过去，功率" was="原始 不变">{up === 0 ? "不变" : `${up > 0 ? "多" : "少"} ${Math.abs(up)} kW`}</Read><Read name="100 → 200 km/h" was="原始 +0.00">+{late(rpm).toFixed(2)} 秒</Read></Reads>;
}
/** 改了的那一段：早换就先掉到 3 挡，晚换就在 2 挡上多拖一会儿 */
const detour = (v: number, v0: number) => (v === v0 ? [] : v < v0 ? [[v, kw(TWO)(v)] as const, ...range(v, v0, 40).map((x) => [x, kw(THREE)(x)] as const)] : [...range(v0, v, 40).map((x) => [x, kw(TWO)(Math.min(x, TWO * 0.99999))] as const), [v, kw(THREE)(v)] as const]);
/** 从 98 加到 170 km/h，在 cut 换挡，一路送出多少功率 */
const track = (cut: number) => [...range(98, cut, 60).map((v) => [v, kw(TWO)(Math.min(v, TWO * 0.99999))] as const), ...range(cut, 170, 60).map((v) => [v, kw(THREE)(v)] as const)];
/** shift：先用 2 挡，换过去是 3 挡。红线塌下去的地方就是丢掉的功率 */
export function Shift() {
  const rpm = use((s) => s.rpm), v = at(rpm), v0 = at(start.rpm), gap = range(Math.min(v, v0), Math.max(v, v0), 40), used = v < v0 ? THREE : TWO, other = v < v0 ? TWO : THREE;
  return (
    <>
      <div>
        <Plot label={`2 挡拉到 ${rpm} 转，车速 ${v.toFixed(0)} 时换 3 挡，功率从 ${kw(TWO)(v * 0.99999).toFixed(0)} 变成 ${kw(THREE)(v).toFixed(0)} 千瓦`} height={330} x={{ min: 95, max: 172, ticks: [100, 120, 140, 160], name: "车速（km/h）" }} y={{ min: 270, max: 425, ticks: [300, 350, 400], name: "功率（kW，不从零开始）" }}>
          {(f) => { const { X, Y } = f, a = kw(TWO)(v * 0.99999), b = kw(THREE)(v); return <>
            <path className="line faint" d={f.curve(kw(TWO), 95.5, TWO * 0.9999)} /><path className="line faint" d={f.curve(kw(THREE), 95.5, 172)} /><text className="dim" x={X(98)} y={Y(kw(TWO)(98)) + 24}>2 挡</text><text className="dim" x={X(99)} y={Y(kw(THREE)(99)) + 26}>3 挡</text>
            {Math.abs(v - v0) > 1 && <path className="lost" d={`${on(f, gap.map((x) => [x, kw(used)(Math.min(x, TWO * 0.9999))] as const))}${on(f, gap.toReversed().map((x) => [x, kw(other)(Math.min(x, other * 0.9999))] as const)).replace("M", "L")}Z`} />}
            <path className="line b" d={on(f, detour(v, v0))} /><path className="line a" d={on(f, track(v0))} />
            <circle className="now" cx={X(v)} cy={Y(a)} r={6} /><circle className="now" cx={X(v)} cy={Y(b)} r={6} /><circle className="was" cx={X(v0)} cy={Y(kw(THREE)(v0))} r={5} />
            <text x={X(v)} y={Y(Math.max(a, b)) - 14} textAnchor="middle">{Math.abs(a - b) < 8 ? "换挡" : a > b ? "换挡前" : "换挡后"}</text>{Math.abs(a - b) >= 8 && <text x={X(v)} y={Y(Math.min(a, b)) + 24} textAnchor="middle">{a > b ? "换挡后" : "换挡前"}</text>}
          </>; }}
        </Plot>
        <p className="key"><i className="a" />原始，{start.rpm} 转换<i className="b" />现在，{rpm} 转换<i className="b box" />白白丢掉的功率</p>
      </div>
      <Plot label={`每个挡都拉到同一个转速才换，100 到 200 公里每小时多花几秒。${start.rpm} 转附近最少，现在多 ${late(rpm).toFixed(2)} 秒`} height={190} x={{ min: 6000, max: 7800, ticks: [6000, 6500, 7000, 7500], name: "每个挡都拉到多少转才换" }} y={{ min: 0, max: 0.5, ticks: [0, 0.2, 0.4], name: "100 → 200 km/h 多花几秒", show: (t) => t.toFixed(1) }}>
        {(f) => <><path className="line soft" d={on(f, LATES())} /><path className="line b" d={`M${f.X(rpm)} ${f.Y(0)}V${f.Y(late(rpm))}`} /><circle className="now" cx={f.X(rpm)} cy={f.Y(late(rpm))} r={6} /><circle className="was" cx={f.X(start.rpm)} cy={f.Y(late(start.rpm))} r={5} /></>}
      </Plot>
    </>
  );
}

/* —— steps —— */
export const StepsKnob = () => <Range name={<>中间四个挡怎么分，挪的是 {m`\vsp`}</>} of={of("sp")} value={use((s) => s.even)} from={start.even} min={0} max={3} step={0.05} show={(x) => (x === 0 ? "倍数一样" : x === 1 ? "车速差一样" : x < 1 ? `往车速差一样走了 ${share(x)}` : `走过头 ${share(x - 1)}`)} onChange={(even) => put({ even })} />;
export function StepsReads() {
  const even = use((s) => s.even), b = spread(even), a = spread(start.even), more = spreadCost(even), f = (x: Box, k: number) => (x[k + 1]! / x[k]!).toFixed(2);
  return <Reads><Read name={<>1 换 2 的 {m`\vsp`}</>} was={`原始 ${f(a, 0)}`}>{f(b, 0)}</Read><Read name={<>5 换 6 的 {m`\vsp`}</>} was={`原始 ${f(a, 4)}`}>{f(b, 4)}</Read><Read name="100 → 250 km/h" was="和倍数一样比">{more > 0 ? "+" : ""}{num(more, 3)} 秒</Read></Reads>;
}
const SEEN = range(70, 280, 420), shape = (b: Box) => SEEN.map((v) => [v, pick(b, v).share] as const);
/** steps：缺口挪来挪去；下面是总时间，最低的地方很平 */
export function Steps() {
  const even = use((s) => s.even), b = spread(even), now = shape(b), more = spreadCost(even);
  return (
    <>
      <div>
        <Plot label={`每个车速送出最大功率的几成。每次换挡有一个缺口。五个挡到红线的车速是 ${b.slice(0, 5).map((t) => t.toFixed(0)).join("、")}`} height={340} x={{ min: 60, max: 285, ticks: [100, 150, 200, 250], name: "车速（km/h）" }} y={{ min: 0.8, max: 1.03, ticks: [0.8, 0.9, 1], name: "送出最大功率的几成（不从零开始）", show: (x) => share(x) }}>
          {(f) => <>{even !== start.even && <path className="lost" d={`${on(f, now)}L${f.X(280)} ${f.Y(1)}H${f.X(70)}Z`} />}<path className="line b" d={on(f, now)} /><path className="line a" d={on(f, shape(spread(start.even)))} />{b.slice(0, 5).map((t, k) => (k === 0 || t - b[k - 1]! > 12) && 290 - t > 5 && <text key={k} x={f.X((t + (b[k - 1] ?? 70)) / 2 - (k ? 6 : 0))} y={f.Y(1.012)} textAnchor="middle" className="dim">{k + 1}</text>)}</>}
        </Plot>
        <p className="key"><i className="a" />倍数一样<i className="b" />现在<span>上面的数是挂第几挡。往下的尖角是换挡时的缺口</span></p>
      </div>
      <Plot label={`100 到 250 公里每小时，比倍数一样多花 ${more.toFixed(3)} 秒`} height={180} x={{ min: 0, max: 3, ticks: [0, 1, 2, 3], name: "中间四个挡怎么分", show: (x) => ["倍数一样", "车速差一样", "", "过头"][x]! }} y={{ min: -0.09, max: 0.06, ticks: [-0.05, 0, 0.05], name: "100 → 250 km/h 多花几秒", show: (t) => num(t, 2) }}>
        {(f) => <><path className="line soft" d={on(f, EVENS())} /><path className="line b" d={`M${f.X(even)} ${f.Y(0)}V${f.Y(more)}`} /><circle className="now" cx={f.X(even)} cy={f.Y(more)} r={6} /><circle className="was" cx={f.X(0)} cy={f.Y(0)} r={5} /></>}
      </Plot>
    </>
  );
}

/* —— final —— */
export const FinalKnob = () => <Range name={<>最高速度 {m`\vvs`}</>} of={of("vs")} value={use((s) => s.top)} from={TOP} min={220} max={340} step={5} show={(x) => `${x} km/h`} onChange={(top) => put({ top })} />;
const goes = (top: number) => ({ ...run(boxOf(top), STRAIGHT), lost: lostBy(STRAIGHT)[TOPS.indexOf(top)]! });
export function FinalReads() {
  const now = goes(use((s) => s.top)), was = goes(TOP);
  return <Reads><Read name={`跑完 ${STRAIGHT} m，比最好的慢`} was={`原始 ${was.lost.toFixed(2)}`}>{now.lost.toFixed(2)} 秒</Read><Read name="直道末端" was={`原始 ${was.end.toFixed(0)}`}>{now.end.toFixed(0)} km/h</Read><Read name={`末端 ${now.gear} 挡，发动机`} was={`原始 ${turns(was.rpm)}`}>{turns(now.rpm)}</Read></Reads>;
}
/** final：整张图一起挪，推力少了哪一块；下面是定低和定高各亏多少 */
export function Final() {
  const top = use((s) => s.top), box = boxOf(top), now = goes(top), was = goes(TOP), pull = (b: Box, v: number) => (v > b[5]! ? 0 : push(b[pick(b, v).gear]!, v)), xs = range(120, 290, 340), trace = (b: Box) => xs.map((v) => [v, pull(b, v)] as const), loss = TOPS.map((t, i) => [t, lostBy(STRAIGHT)[i]!] as const);
  return (
    <>
      <div>
        <Plot label={`最高速度 ${top}：六个挡接起来的推力和空气阻力。直道末端每小时 ${now.end.toFixed(0)} 公里，原始 ${was.end.toFixed(0)}`} height={290} x={{ min: 120, max: 300, ticks: [150, 200, 250, 300], name: "车速（km/h）" }} y={{ min: 0, max: 10e3, ticks: [0, 5e3, 10e3], name: "后轮推力（kN）", show: (x) => `${x / 1e3}` }}>
          {(f) => { const { X, Y } = f, cut = xs.filter((v) => v <= was.end); return <>
            <path className="line faint" d={f.curve(drag, 120, 300)} /><text className="dim" x={X(146)} y={Y(drag(146)) - 12} textAnchor="middle">空气阻力</text>
            {top !== TOP && <path className="lost" d={`${on(f, cut.map((v) => [v, pull(STOCK_BOX, v)] as const))}${on(f, cut.toReversed().map((v) => [v, Math.min(pull(box, v), pull(STOCK_BOX, v))] as const)).replace("M", "L")}Z`} />}
            <path className="line b" d={on(f, trace(box))} /><path className="line a" d={on(f, trace(STOCK_BOX))} />
            <circle className="now" cx={X(now.end)} cy={Y(0)} r={6} /><circle className="was" cx={X(was.end)} cy={Y(0)} r={5} />
            {box[5]! < was.end && <text x={X(box[5]!) - 8} y={Y(1.2e3)} textAnchor="end">6 挡到红线</text>}
          </>; }}
        </Plot>
        <p className="key"><i className="a" />原始 {TOP}<i className="b" />现在 {top}<i className="b box" />少掉的推力<span>底下的两个点是直道末端的车速</span></p>
      </div>
      <Plot label={`最高速度定低了，亏得越来越快；定高了，几乎不亏。现在慢 ${now.lost.toFixed(2)} 秒`} height={240} x={{ min: 220, max: 340, ticks: [220, 250, 280, 310, 340], name: "最高速度（km/h）" }} y={{ min: 0, max: 1, ticks: [0, 0.5, 1], name: `跑完 ${STRAIGHT} m，比最好的慢几秒`, show: (t) => t.toFixed(1) }}>
        {(f) => <><path className="line soft" d={on(f, loss)} /><path className="line b" d={`M${f.X(top)} ${f.Y(0)}V${f.Y(now.lost)}`} /><circle className="now" cx={f.X(top)} cy={f.Y(now.lost)} r={6} /><circle className="was" cx={f.X(TOP)} cy={f.Y(was.lost)} r={5} /><text x={f.X(236)} y={f.Y(0.62)}>← 定低，越来越贵</text><text x={f.X(338)} y={f.Y(0.13)} textAnchor="end">定高，几乎不要钱 →</text></>}
      </Plot>
    </>
  );
}

/* —— tooth —— */
export const ToothKnobs = () => (
  <div className="sliders">
    <Range name={<>第几挡，齿比 {m`\vik`}</>} of={of("ik")} value={use((s) => s.gear)} from={start.gear} min={1} max={6} step={1} show={(x) => `${x} 挡，${RATIOS[x - 1]!.toFixed(2)}`} onChange={(gear) => put({ gear })} />
    <Range name={<>两轴相距 {m`\vda`}</>} of={of("da")} value={use((s) => s.gap)} from={start.gap} min={72} max={120} step={1} show={(x) => `${x} mm`} onChange={(gap) => put({ gap })} />
    <Range name={<>齿宽 {m`\vwt`}</>} of={of("wt")} value={use((s) => s.wide)} from={start.wide} min={15} max={40} step={1} show={(x) => `${x} mm`} onChange={(wide) => put({ wide })} />
  </div>
);
const useTooth = () => { const gear = use((s) => s.gear), gap = use((s) => s.gap), wide = use((s) => s.wide); return { gear, gap, wide, ...toothOf({ gear, gap, wide }) }; }, WAS = { ...start, ...toothOf(start) };
export function ToothReads() {
  const t = useTooth(), mpa = (x: number) => Math.round(x / 1e7) * 10;
  return <Reads><Read name={<>互相推 {m`\vFt`}</>} was={`原始 ${kn(WAS.force)}`}>{kn(t.force)}</Read><Read name={<>模数 {m`\vmo`}</>} was={`原始 ${(WAS.module * 1e3).toFixed(1)}`}>{(t.module * 1e3).toFixed(1)} mm</Read><Read name={<>齿根应力 {m`\vsi`}</>} was={`原始 ${mpa(WAS.stress)}`}>{mpa(t.stress)} MPa</Read><Read name="好钢的上限是应力的几倍，要 1.2" was={`原始 ${(STEEL / WAS.stress).toFixed(2)}`}>{(STEEL / t.stress).toFixed(2)}</Read></Reads>;
}
/** tooth：两个齿轮多大，一个齿多粗多宽，力多大，齿根受不受得住 */
export function Tooth() {
  const t = useTooth(), k = 1.65, cx = 140, foot = 452, pair = (x: typeof WAS) => ({ a: x.r * 1e3 * k, b: (x.gap - x.r * 1e3) * k }), p = pair(t as typeof WAS), q = pair(WAS), y1 = 66, z = 9, tx = 454, by = 370, F = (x: number) => 40 + (x / 36e3) * 70, back = (w: number): P2 => [w * z * 0.42, -w * z * 0.27], tip = (mo: number) => by - 2.25 * mo * 1e3 * z, B = (s: number) => 20 + (s / 2.9e9) * 670;
  // 只改齿宽时，正面和原来一样：红的只画挪了的边，不压在蓝线上
  const moved = t.module === WAS.module ? depth(tx, by, t.module * 1e3 * z, back(Math.min(t.wide, WAS.wide)), back(t.wide)) : solid(tx, by, t.module * 1e3 * z, back(t.wide));
  const force = (x: typeof WAS, cls: string, dy = 0) => { const m0 = x.module * 1e3 * z, y = tip(x.module) + 5 + dy; return <Vec className={cls} from={[tx - 0.42 * m0 - 6 - F(x.force), y]} to={[tx - 0.42 * m0 - 6, y]} />; };
  return (
    <>
      <div className="sheet"><Cell wide={1} tall={520}><Art h={580} label={`${t.gear} 挡，两轴相距 ${t.gap}、齿宽 ${t.wide} 毫米：咬合处的力 ${kn(t.force)}，齿根应力 ${(t.stress / 1e6).toFixed(0)} 兆帕，好钢的上限是 ${STEEL / 1e6}`}>
        {([["b", p], ["a", q]] as const).map(([c, r]) => <g key={c}><circle className={`line ${c}`} cx={cx} cy={y1} r={r.a} /><circle className={`line ${c}`} cx={cx} cy={y1 + r.a + r.b} r={r.b} /></g>)}
        <Mark s="da" at={[cx + 10, y1 + p.a + p.b * 0.55]}><Span from={[cx, y1]} to={[cx, y1 + p.a + p.b]} /></Mark>
        {(t.module !== WAS.module || t.wide !== WAS.wide) && <><path className="toothfill" d={solid(tx, by, t.module * 1e3 * z, back(t.wide))} /><path className="toothb" d={moved} /></>}<path className="tootha" d={solid(tx, by, WAS.module * 1e3 * z, back(WAS.wide))} />
        {force(t as typeof WAS, "b")}{force(WAS, "a")}
        <Mark s="Ft" at={[tx - 0.42 * t.module * 1e3 * z - 6 - F(t.force), tip(t.module) - 12]} anchor="middle" />
        <Mark s="wt" at={[tx + t.module * 1e3 * z + back(t.wide)[0] / 2 + 20, by + back(t.wide)[1] / 2 + 22]}><Span from={[tx + t.module * 1e3 * z + 8, by + 6]} to={[tx + t.module * 1e3 * z + 8 + back(t.wide)[0], by + 6 + back(t.wide)[1]]} /></Mark>
        <Mark s="tt" at={[tx, by + 52]} anchor="middle" say="齿根"><Span from={[tx - t.module * 1e3 * z, by + 20]} to={[tx + t.module * 1e3 * z, by + 20]} /></Mark>
        <text className="dim" x={tx + 60} y={50} textAnchor="middle">一个齿，放大</text>
        <Mark s="si" at={[20, foot + 24]} say="齿根每平方米受多大力"><rect className={t.stress > STEEL / SAFE ? "bar over" : "front"} x={B(0)} y={foot + 40} width={B(t.stress) - B(0)} height={30} /></Mark>
        <path className="line a" d={line([B(WAS.stress), foot + 30], [B(WAS.stress), foot + 80])} /><path className="line" d={line([B(STEEL), foot + 32], [B(STEEL), foot + 82])} /><path className="mark" d={line([B(STEEL / SAFE), foot + 32], [B(STEEL / SAFE), foot + 82])} /><text className="dim" x={B(STEEL / SAFE) - 2} y={foot + 110} textAnchor="end">留两成</text><text x={B(STEEL) - 4} y={foot + 110}>好钢的上限</text>
      </Art></Cell></div>
      <p className="key"><i className="a" />原始 1 挡，{WAS.gap} / {WAS.wide} mm<i className="b" />现在 {t.gear} 挡，{t.gap} / {t.wide} mm<span>箭头越长，力越大；应力条变黄是没有留够两成余量</span></p>
    </>
  );
}
