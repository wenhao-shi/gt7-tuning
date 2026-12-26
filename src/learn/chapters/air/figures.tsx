import type { ReactNode } from "react";
import { AXLE_Z, HALF } from "../../../assembly/index.ts";
import { ByStep } from "../../kit/Beside.tsx";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { Letter } from "../../kit/draw.tsx";
import { num, pct, pts, share } from "../../kit/format.ts";
import { Holds } from "../../kit/Holds.tsx";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { RADIUS } from "../../model/reference.ts";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { bestGap, FLOOR, narrowing } from "./floor.ts";
import { ACTS, strokes, viewOf } from "./flow.ts";
import { FAST, full, GOAL, gripTimes, loadTimes, nameOf, pressed, RANGE, SLOW, standing, STOCK, top, WEIGHT, type Wings } from "./model.ts";
import { NARROW, thickAt } from "./slot.tsx";
import { start } from "./start.ts";
import { suck } from "./trials.ts";
import "./style.css";

export { Both, Even, Limit, Price, Use } from "./bends.tsx";
export { Flow, Load } from "./scenes.tsx";
export { Measure, Slot } from "./slot.tsx";

const { m, of } = kit("air"), { use, put } = hands("air"), View = live(() => import("./Parts.tsx"));
const WHEELS = { x: HALF, z: AXLE_Z, r: 0.35 };
/** parts：前唇、底板、尾翼，字读到哪一屏，画面就到哪里 */
export const Pieces = () => <ByStep>{(i) => { const { id, label } = ACTS[Math.min(i, ACTS.length - 1)]!; return <View className="stage3d" act={id} label={label} still={<Sketch view={viewOf(id)} label={label} strokes={strokes(id, WHEELS, pressed(STOCK, 200))} />} />; }}</ByStep>;

/* throat ———— 一条缝，和它吸得多紧 */
const H0 = bestGap(), PEAK = narrowing(H0) - 1, fast = (mm: number) => Math.sqrt(narrowing(mm / 1000));
export const GapKnob = () => <Range name={<>底板离地 {m`\vH`}</>} of={of("H")} value={use((s) => s.gap)} from={start.gap} min={10} max={110} step={1} show={(x) => `${x} mm`} onChange={(gap) => put({ gap })} />;
export function GapReads() {
  const gap = use((s) => s.gap);
  return <Reads><Read name={<>窄缝里的空气 {m`\vw`}，是车速的</>} was={`原始 ${fast(start.gap).toFixed(2)}`}>{fast(gap).toFixed(2)} 倍</Read><Read name="吸力，是最紧时的" was={`原始 ${share(suck(start.gap))}`}>{share(suck(gap))}</Read></Reads>;
}
export function Throat() {
  const gap = use((s) => s.gap), [ref, w] = useWidth(), h = 160, g = 132, k = 860, x0 = 8, x1 = w - 46, X = (u: number) => x0 + u * (x1 - x0), roof = (mm: number, f = 1) => Array.from({ length: 61 }, (_, i) => `${i ? "L" : "M"}${X(i / 60).toFixed(1)} ${(g - f * k * thickAt(i / 60, mm / 1000)).toFixed(1)}`).join(""), mid = X((NARROW[0] + NARROW[1]) / 2), wide = w > 520;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从侧面看车底：底板离地 ${gap} 毫米，原始 ${start.gap} 毫米`}>
          <path className="ground" d={`M0 ${g}H${w}`} />{[0.25, 0.5, 0.75].map((f) => <path key={f} className="line soft" d={roof(gap, f)} />)}<path className="line b" d={roof(gap)} /><path className="line a" d={roof(start.gap)} />
          <g className="def" data-s={of("H")}><path className="span" d={`M${mid} ${g}V${g - (k * gap) / 1000}M${mid - 5} ${g}h10M${mid - 5} ${g - (k * gap) / 1000}h10`} /><text x={mid} y={g + 20} textAnchor="middle"><Letter s={of("H")} /></text></g>
          <g className="def" data-s={of("He")}><path className="span" d={`M${x1 + 12} ${g}V${g - k * FLOOR.exit}M${x1 + 7} ${g}h10M${x1 + 7} ${g - k * FLOOR.exit}h10`} /><text x={x1 + 20} y={g - 44}><Letter s={of("He")} /></text></g>
          <text x={0} y={g + 20} className="dim">车头在左边</text>
        </svg>
      </div>
      <Plot label={`底板离地 ${gap} 毫米时，吸力是最紧时的 ${share(suck(gap))}；最紧的高度是 ${(H0 * 1000).toFixed(0)} 毫米`} height={wide ? 380 : 270} x={{ min: 0, max: 120, ticks: [0, 20, 40, 60, 80, 100, 120], name: "底板离地 H（mm）" }} y={{ min: 0, max: 1.2, ticks: [0, 0.5, 1], name: "车底吸得多紧（最紧时是 1）" }}>
        {({ X, Y, curve }) => { const ideal = (mm: number) => ((FLOOR.exit / (mm / 1000)) ** 2 - 1) / PEAK, from = (FLOOR.exit * 1000) / Math.sqrt(1 + 1.2 * PEAK), best = H0 * 1000, now = suck(gap); return <>
          <path className="line faint" d={curve(ideal, from, 120)} /><text x={X(from) + 14} y={Y(1.1)} className="dim">没有摩擦</text>
          <path className="line" d={curve(suck, 1, 120, 160)} />
          <path className="mark" d={`M${X(best)} ${Y(0)}V${Y(1)}`} /><text x={X(best)} y={Y(1.08)} textAnchor="middle">最好 {best.toFixed(0)}</text>
          <path className="line b" d={`M${X(gap)} ${Y(0)}V${Y(now)}`} /><path className="line a" d={`M${X(start.gap)} ${Y(0)}V${Y(suck(start.gap))}`} /><circle className="now" cx={X(gap)} cy={Y(now)} r={6} /><circle className="was" cx={X(start.gap)} cy={Y(suck(start.gap))} r={5} />
          <text x={X(best) - 12} y={Y(0.1)} textAnchor="end" className="dim">{wide ? "← 摩擦拖住" : "← 摩擦"}</text><text x={X(best) + 12} y={Y(0.1)} className="dim">{wide ? "缝宽，不用挤 →" : "缝宽 →"}</text>
        </>; }}
      </Plot>
      <p className="key"><i className="a" />原始 {start.gap} mm<i className="b" />现在 {gap} mm<span>上面的缝，高度放大了，长度没有</span></p>
    </>
  );
}

/* press ———— 上面比牛，下面比各自的几成 */
export const SpeedKnob = () => <Range name={<>车速 {m`\vv`}</>} of={of("v")} value={use((s) => s.speed)} from={start.speed} min={0} max={270} step={5} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed })} />;
export function SpeedReads() {
  const v = use((s) => s.speed), Z = pressed(STOCK, v), was = pressed(STOCK, start.speed), ratio = (z: Wings) => (z.f ? (z.r / WEIGHT.r / (z.f / WEIGHT.f)).toFixed(2) : "—");
  return <Reads><Read name={<>前轴多压 {m`\vZf`}</>} was={`原始 ${num(was.f)}`}>{num(Z.f, 0, "N")}</Read><Read name={<>后轴多压 {m`\vZr`}</>} was={`原始 ${num(was.r)}`}>{num(Z.r, 0, "N")}</Read><Read name={<>{m`\vzr`} 是 {m`\vzf`} 的几倍</>} was={`原始 ${ratio(was)}`}>{ratio(Z)}</Read></Reads>;
}
/** 灰的不变，红的是现在，蓝虚线是原始 */
const Tick = ({ x, y, h }: { x: number; y: number; h: number }) => <path className="line a" d={`M${x} ${y - 5}v${h + 10}`} />;
export function Press() {
  const v = use((s) => s.speed), Z = pressed(STOCK, v), was = pressed(STOCK, start.speed), [ref, w] = useWidth(), wide = w > 520, L = wide ? 92 : 40, s = (w - L - (wide ? 70 : 60)) / 13800, p = (w - L - 58) / 0.92;
  const share4: [string, number, number, "zf" | "zr" | null][] = [["前轴", Z.f / WEIGHT.f, was.f / WEIGHT.f, "zf"], ["后轴", Z.r / WEIGHT.r, was.r / WEIGHT.r, "zr"], [wide ? "整车多压" : "整车", loadTimes(Z) - 1, loadTimes(was) - 1, null], [wide ? "整车多抓" : "抓地", gripTimes(Z) - 1, gripTimes(was) - 1, null]];
  return (
    <div ref={ref}>
      <svg width={w} height={158} viewBox={`0 0 ${w} 158`} role="img" aria-label={`时速 ${v} 公里，空气把前轴多压 ${num(Z.f)} 牛，后轴多压 ${num(Z.r)} 牛`}>
        <text x={0} y={12} className="dim">轮子一共压着多少（N）</text>
        {(["f", "r"] as const).map((a, i) => { const y = 32 + i * 62, own = WEIGHT[a] * s; return <g key={a}><text x={0} y={y + 24}>{a === "f" ? "前轴" : "后轴"}</text>
          <g className="def" data-s={of(a === "f" ? "Wf" : "Wr")}><rect className="front" x={L} y={y} width={own - 2} height={36} /><text x={L + 8} y={y + 23} className="in">重量 <Letter s={of(a === "f" ? "Wf" : "Wr")} /> {WEIGHT[a].toFixed(0)}</text></g>
          <g className="def" data-s={of(a === "f" ? "Zf" : "Zr")}><rect className="more" x={L + own} y={y} width={Z[a] * s} height={36} /><text x={L + own + Math.max(Z[a], was[a]) * s + 9} y={y + 23}><Letter s={of(a === "f" ? "Zf" : "Zr")} />{wide ? ` ${num(Z[a])}` : ""}</text></g><Tick x={L + own + was[a] * s} y={y} h={36} /></g>; })}
      </svg>
      <svg className="own" width={w} height={236} viewBox={`0 0 ${w} 236`} role="img" aria-label={share4.map(([name, x]) => `${name} ${share(x)}`).join("，")}>
        <text x={0} y={12} className="dim">比没有风时多几成（两根轴各除以自己的重量）</text>
        {share4.map(([name, x, x0, z], i) => { const y = 32 + i * 46 + (i > 1 ? 18 : 0), row = <><rect className="more" x={L} y={y} width={x * p} height={26} /><text x={L + Math.max(x, x0) * p + 9} y={y + 18}>{z && <><Letter s={of(z)} /> </>}{share(x)}</text></>; return <g key={name}><path className="base thin" d={`M${L} ${y - 5}v36`} /><text x={0} y={y + 18}>{name}</text>{z ? <g className="def" data-s={of(z)}>{row}</g> : row}<Tick x={L + x0 * p} y={y} h={26} /></g>; })}
      </svg>
      <p className="key"><i className="a" />原始 {start.speed} km/h<i className="b box" />现在空气多给的<i className="box own" />重量<span>重量不随车速变</span></p>
    </div>
  );
}

/* split ———— 平衡从慢弯到快弯怎么走 */
const SOME = [SLOW, 30, 40, RADIUS, 75, 100, FAST], sayTop = (x: number) => num(Math.round(x), 0, "km/h");
export function SplitKnobs() {
  const w: Wings = { f: use((s) => s.front), r: use((s) => s.rear) }, { holds, apart, limit, was, top: speed } = standing(w);
  return <><div className="sliders">{([["front", "前下压力", STOCK.f, "Af"], ["rear", "后下压力", STOCK.r, "Ar"]] as const).map(([k, name, from, s]) => <Range key={k} name={<>{name}，按比例改 {s === "Af" ? m`\vAf` : m`\vAr`}</>} of={of(s)} value={k === "front" ? w.f : w.r} from={from} {...RANGE} step={1} show={(x) => `${x}%`} onChange={(x) => put(k === "front" ? { front: x } : { rear: x })} />)}</div>
    <Holds label="三个数现在各是多少，上限或者下限在哪里" items={[
      { name: "快弯和中速弯的平衡，相差", now: `${(Math.abs(apart) * 100).toFixed(1)}`, side: "most", limit: `${GOAL.apart * 100} 点`, ok: holds.apart }, { name: "快弯的极限，下限是原始", now: limit.toFixed(3), side: "least", limit: `${was.toFixed(3)} g`, ok: holds.limit }, { name: "最高车速", now: speed.toFixed(1), side: "least", limit: `${GOAL.top} km/h`, ok: holds.top },
    ]} /></>;
}
export function SplitReads() {
  const w: Wings = { f: use((s) => s.front), r: use((s) => s.rear) }, B = (x: Wings, R = RADIUS) => pct(full(x, R).balance);
  return <Reads><Read name="中速弯的平衡" was={`原始 ${B(STOCK)}`}>{B(w)}</Read><Read name="快弯的平衡" was={`原始 ${B(STOCK, FAST)}`}>{B(w, FAST)}</Read></Reads>;
}
/** 一条横的刻度：蓝虚线是原始，灰线是要守住的，红的是现在 */
function Gauge({ w, y, name, min, max, now, was, goal, say }: { w: number; y: number; name: ReactNode; min: number; max: number; now: number; was: number; goal: number; say: string }) {
  const L = w > 520 ? 118 : 0, R = w > 520 ? 90 : 0, top = w > 520 ? y : y + 18, X = (v: number) => L + ((v - min) / (max - min)) * (w - L - R), a = X(was), b = X(now), g = X(goal);
  return <g><text x={0} y={y + 12}>{name}</text><text x={w} y={y + 12} textAnchor="end">{say}</text><rect className="track" x={L} y={top} width={w - L - R} height={16} /><rect className="enough" x={g} y={top} width={X(max) - g} height={16} /><rect className="more" x={Math.min(a, b)} y={top} width={Math.abs(b - a)} height={16} /><path className="line a" d={`M${a} ${top - 4}v24`} /><circle className="now" cx={b} cy={top + 8} r={6} /></g>;
}
export function Split() {
  const now: Wings = { f: use((s) => s.front), r: use((s) => s.rear) }, [ref, w] = useWidth(), wide = w > 520, B = (x: Wings, R: number) => full(x, R).balance * 100, { limit, was, top: speed } = standing(now), mid = B(now, RADIUS), quick = B(now, FAST), gap = quick - mid;
  return (
    <>
      <Plot label={`${nameOf(now)}：中速弯 ${pct(mid / 100)}，快弯 ${pct(quick / 100)}`} height={wide ? 400 : 290} x={{ min: 15, max: 145, ticks: [SLOW, RADIUS, 100, FAST], name: "弯的半径（m）" }} y={{ min: -24, max: 12, ticks: [-24, -18, -12, -6, 0, 6, 12], name: "平衡 B（%）", show: (x) => String(x).replace("-", "−") }}>
        {({ X, Y }) => { const line = (x: Wings) => SOME.map((R, i) => `${i ? "L" : "M"}${X(R).toFixed(1)} ${Y(B(x, R)).toFixed(1)}`).join(""); return <>
          <path className="mark" d={`M${X(15)} ${Y(0)}H${X(145)}`} /><text x={X(17)} y={Y(9.4)} className="dim">↑ 车头先滑</text><text x={X(17)} y={Y(-20)} className="dim">↓ 车尾先滑</text>
          <path className="line b" d={line(now)} /><path className="line a" d={line(STOCK)} />
          <path className="span dash" d={`M${X(RADIUS)} ${Y(mid)}H${X(FAST) + 12}`} />{Math.abs(gap) > 1 && <Arrow x1={X(FAST) + 12} y1={Y(mid)} x2={X(FAST) + 12} y2={Y(quick)} />}<text x={X(145)} y={Y(gap > 0 ? quick : quick) + (gap > 0 ? -14 : 24)} textAnchor="end">差 {pts(gap / 100).replace(/[+−]/, "")} 点</text>
          {[SLOW, RADIUS, FAST].map((R) => <g key={R}><circle className="now" cx={X(R)} cy={Y(B(now, R))} r={6} /><circle className="was" cx={X(R)} cy={Y(B(STOCK, R))} r={4} /></g>)}
          {([[SLOW, "慢弯"], [RADIUS, "中速弯"], [FAST, "快弯"]] as const).map(([R, name]) => <text key={R} x={X(R) + (R === SLOW ? 2 : 0)} y={Y(-23.2)} textAnchor="middle" className="dim">{name}</text>)}
        </>; }}
      </Plot>
      <div ref={ref}><svg width={w} height={wide ? 64 : 104} viewBox={`0 0 ${w} ${wide ? 64 : 104}`} role="img" aria-label={`快弯的极限 ${limit.toFixed(3)} g，最高车速 ${sayTop(speed)}`}>
        <Gauge w={w} y={6} name="快弯的极限" min={1.47} max={1.74} now={limit} was={was} goal={was} say={`${limit.toFixed(3)} g`} /><Gauge w={w} y={wide ? 42 : 60} name="最高车速" min={256} max={292} now={speed} was={top(STOCK)} goal={GOAL.top} say={`${speed.toFixed(0)} km/h`} />
      </svg></div>
      <p className="key"><i className="a" />原始 {nameOf(STOCK)}<i className="b" />现在 {nameOf(now)}<span>两条横条里，浅灰的一段是够好的范围</span></p>
    </>
  );
}
