import { Letter } from "../../kit/draw.tsx";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { ByStep } from "../../kit/Beside.tsx";
import { degree } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow } from "../../kit/plot.tsx";
import type { Scrub } from "../../kit/scrub.ts";
import { G, REF } from "../../model/reference.ts";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { Point as PointIn, WithStep } from "./axle.tsx";
import { bare, drawnHeight, handed, PIVOT, pivotCentre, pivotHeight, splitOf, STEP, STOCK, weight, withPivot, type Heights } from "./model.ts";
import { ACTS, strokes, viewOf } from "./view3d.ts";
import "./style.css";

export { Centre, Work } from "./axle.tsx";
export { Carry, Design, Even, High, Lift, Own, Parts, Ride, Used } from "./whole.tsx";

const { m, of, R } = kit("links"), { use, put } = hands("links"), Arms3d = live(() => import("./Arms.tsx")), HALF = REF.track / 2;
const signed = (x: number, digits = 0) => { const t = x.toFixed(digits); return Number(t) === 0 ? t.replace("-", "") : t.replace("-", "−"); };
export const Point = () => <WithStep><PointIn /></WithStep>;

/** arms：两根摆臂长什么样，车轮抬起时怎么动，从上面看为什么是 A 字 */
export const Arms = ({ at }: { at: Scrub }) => (
  <Arms3d className="stage3d" at={at} label="右前轮和它的两根摆臂：停着、车轮抬起、从上面看" still={<ByStep>{(i) => { const { id, label } = ACTS[i]!; return <Sketch view={viewOf(id)} label={label} strokes={strokes(id)} />; }}</ByStep>} />
);

/** 一条线从 a 沿着斜度走到横坐标 to */
const reach = (a: { across: number; up: number }, slope: number, to: number) => ({ across: to, up: a.up + slope * (to - a.across) });
/** pivot 的滑块。挪了它，后轴画出来的高度跟着交给下一个实验 */
export const PivotKnob = () => { const hc = use((s) => s.hc); return <Range name={<>上摆臂的车身端离地 {m`\vyp`}</>} of={of("yp")} value={use((s) => s.pivot)} from={PIVOT} min={420} max={520} step={5} show={(x) => `${x} mm`} onChange={(pivot) => put({ pivot, hc: { ...hc, r: handed(pivot) } })} />; };
export function PivotReads() {
  const mm = use((s) => s.pivot), O = pivotCentre(mm), was = pivotCentre(PIVOT), tilt = (x: number) => signed(degree(x * 0.01), 2);
  return (
    <Reads>
      <Read name={<>侧倾中心离地 {m`\vhc`}</>} was={`原始 ${signed(pivotHeight(PIVOT) * 1000)}`}>{signed(pivotHeight(mm) * 1000)} mm</Read>
      <Read name={<>O 离接地点 {m`\vxO`}</>} was={`原始 ${(1 / was.tilt).toFixed(2)}`}>{Math.abs(O.tilt) < 1e-9 ? "无穷远" : `${signed(1 / O.tilt, 2)} m`}</Read>
      <Read name="车轮每抬 10 mm，倒多少" was={`原始 ${tilt(was.tilt)}°`}>{tilt(O.tilt)}°</Read>
    </Reads>
  );
}
/** pivot：挪上摆臂的车身端，看 O、连线和侧倾中心一起去哪里 */
export function Pivot() {
  const mm = use((s) => s.pivot), [ref, w] = useWidth(), wide = w > 560, FAR = 3.5, sx = (w - 14) / (FAR + 0.22), sy = wide ? Math.min(560, w * 0.68) : 330, base = 0.7 * sy + 24, h = base + (wide ? 66 : 62);
  const X = (a: number) => w - 6 - (a + 0.19) * sx, Y = (u: number) => base - u * sy, at = (p: { across: number; up: number }) => `${X(p.across).toFixed(1)} ${Y(p.up).toFixed(1)}`, down = (a: { ball: { across: number; up: number }; pivot: { across: number; up: number } }) => (a.pivot.up - a.ball.up) / (a.pivot.across - a.ball.across);
  const moved = mm !== PIVOT, { lower, upper } = withPivot(mm), was = withPivot(PIVOT).upper, O = pivotCentre(mm), o = pivotCentre(PIVOT), hc = pivotHeight(mm), h0 = pivotHeight(PIVOT), seen = O.tilt > 0 && 1 / O.tilt < FAR, end = seen ? 1 / O.tilt : O.tilt < 0 ? 2 : FAR, foot = { across: 0, up: 0 };
  const tyre = (a: number) => <rect className="tyre" x={X(a + 0.14)} y={Y(0.66)} width={0.28 * sx} height={0.66 * sy} rx={Math.min(10, 0.1 * sx)} />, mid = X(HALF), side = mid + (wide ? 34 : 22);
  const say = Math.abs(O.tilt) < 1e-6 ? "两根平行，O 在无穷远" : O.tilt > 0 ? "← O 在更远的地方" : "O 跑到车轮外侧去了 →";
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从车后面看，上摆臂的车身端离地 ${mm} 毫米，侧倾中心离地 ${signed(hc * 1000)} 毫米，原始 ${signed(h0 * 1000)} 毫米。${seen ? "两根摆臂的延长线交在车内侧" : say}`}>
          <path className="thin" d={`M0 ${base}H${w}`} />{tyre(0)}{tyre(REF.track)}
          <path className="mark" d={`M${mid} ${Y(0.7)}V${base + 12}`} /><text x={mid} y={14} textAnchor="middle" className="dim">车的中线</text><text x={0} y={base + 26} className="dim">地面是 0</text>
          {/* 现在的：上摆臂的延长线、下摆臂的延长线、接地点到 O 的连线 */}
          <path className="reach" d={`M${at(lower.pivot)}L${at(reach(lower.pivot, down(lower), 1 / o.tilt))}`} />
          <path className="reach b" d={`M${at(upper.pivot)}L${at(reach(upper.pivot, down(upper), end))}`} />
          <path className="line b" d={`M${at(foot)}L${at({ across: end, up: O.push * end })}`} /><path className="line faint" d={`M${at({ across: REF.track, up: 0 })}L${at({ across: HALF, up: hc })}`} />
          <path className="line a" d={`M${at(was.pivot)}L${at(reach(was.pivot, down(was), 1 / o.tilt))}`} /><path className="line a" d={`M${at(foot)}L${at({ across: 1 / o.tilt, up: o.push / o.tilt })}`} />
          <path className="arm quiet" d={`M${at(lower.ball)}L${at(lower.pivot)}`} /><path className="arm" d={`M${at(upper.ball)}L${at(upper.pivot)}`} /><path className="line a" d={`M${at(was.ball)}L${at(was.pivot)}`} />
          {[lower.ball, upper.ball, lower.pivot, upper.pivot].map((p, i) => <circle key={i} className="joint" cx={X(p.across)} cy={Y(p.up)} r={3.5} />)}
          <g className="def" data-s={of("yp")}><path className="span" d={`M${X(upper.pivot.across) - 14} ${base}V${Y(upper.pivot.up)}m-5 0h10`} /><text x={X(upper.pivot.across) - (wide ? 22 : 6)} y={Y(wide ? 0.29 : 0.33)} textAnchor={wide ? "end" : "start"}><Letter s={of("yp")} /></text></g>
          {moved && <circle className="was" cx={X(1 / o.tilt)} cy={Y(o.push / o.tilt)} r={5} />}
          {seen ? <g className="def" data-s={of("O")}><circle className={moved ? "now" : "here"} cx={X(1 / O.tilt)} cy={Y(O.push / O.tilt)} r={6} /><text x={Math.max(12, X(1 / O.tilt))} y={Y(O.push / O.tilt) - 14} textAnchor="middle"><Letter s={of("O")} /></text></g> : <text x={0} y={Y(O.tilt < 0 ? 0.32 : 0.58)}>{say}</text>}
          {/* 最要紧的：连线在中线上有多高 */}
          <circle className="was" cx={mid} cy={Y(h0)} r={6} /><circle className="now" cx={mid} cy={Y(hc)} r={7} />
          <g className="def" data-s={of("hc")}>{Math.abs(hc) > 0.004 && <Arrow x1={side} y1={base} x2={side} y2={Y(hc)} />}<text x={side + 8} y={hc < 0 ? base + 30 : Y(Math.max(hc, 0.05)) - 6}><Letter s={of("hc")} /></text></g>
          {wide && <text x={mid - 14} y={Y(Math.max(hc, h0)) - 16} textAnchor="end">侧倾中心</text>}
          <text x={0} y={base + 54} className="dim">竖着画高了 {(sy / sx).toFixed(1)} 倍</text>
        </svg>
      </div>
      <p className="key"><i className="a" />原始<i className="b" />现在<span>红线从接地点画到 O，穿过中线的那一点就是侧倾中心</span></p>
    </>
  );
}

const AXLE = { f: "前轴", r: "后轴" } as const, HC = { f: "hcf", r: "hcr" } as const;
export function HeightKnobs() {
  const hc = use((s) => s.hc);
  return <div className="sliders">{(["f", "r"] as const).map((a) => <Range key={a} name={<>{AXLE[a]}的侧倾中心 {a === "f" ? m`\vhcf` : m`\vhcr`}</>} of={of(HC[a])} value={Math.round(hc[a] * 1000)} from={STOCK[a] * 1000} min={-50} max={430} step={STEP} show={(x) => `${signed(x)} mm`} onChange={(x) => put({ hc: { ...hc, [a]: x / 1000 } })} />)}</div>;
}
export function HeightReads() {
  const now = splitOf(use((s) => s.hc)), was = splitOf();
  return <Reads><Read name={<>前轴分走几成 {m`\vlam`}</>} was={`原始 ${was.share.toFixed(3)}`}>{now.share.toFixed(3)}</Read><Read name="每 1 g 车身歪" was={`原始 ${degree(was.roll).toFixed(2)}°`}>{degree(now.roll).toFixed(2)}°</Read></Reads>;
}
/** 后轴的高度是哪里来的 */
function Source({ hc }: { hc: Heights }) {
  const pivot = use((s) => s.pivot), mm = <data>{signed(hc.r * 1000)} mm</data>;
  if (pivot !== PIVOT && hc.r === handed(pivot)) return <p className="caveat">后轴现在用 {mm}，是<R fig="pivot" />里画出来的高度。</p>;
  return <p className="caveat">{hc.r === STOCK.r ? <>后轴现在用 {mm}，是实验室假设的，不是那套摆臂画出来的 <data>{signed(drawnHeight() * 1000)} mm</data>。</> : <>后轴现在用 {mm}，是滑块上放的。</>}在<R fig="pivot" />里挪上摆臂，这里就换成画出来的。</p>;
}
/** height：两个侧倾中心放多高，摆臂和弹簧各传多少，前轴因此分走几成 */
export function Height() {
  const hc = use((s) => s.hc), [ref, w] = useWidth(), now = splitOf(hc), was = splitOf(), wide = w > 560;
  const tall = wide ? 210 : 180, base = 0.68 * tall + 2, h = base + (wide ? 26 : 38), L = wide ? 120 : 88, Xa = { f: L, r: w - L }, Y = (u: number) => base - u * tall, cg = { x: Xa.f + (Xa.r - Xa.f) * (1 - REF.frontWeight), y: Y(REF.cgHeight) };
  // 零线两边都留够：滑块能拖到的每一个数都装得下
  const left = wide ? 48 : 0, scale = (w - left - (wide ? 74 : 8)) / (2700 + 220), zero = left + 220 * scale, bar = wide ? 36 : 20, row = bar * 2 + (wide ? 34 : 48), T0 = wide ? 26 : 46;
  const lam = (x: number) => 12 + ((x - 0.34) / 0.41) * (w - 24), none = bare(), lone = weight("f") / (REF.mass * G), moved = Math.abs(now.share - was.share) > 5e-4;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={T0 + row * 2} viewBox={`0 0 ${w} ${T0 + row * 2}`} role="img" aria-label={(["f", "r"] as const).map((a) => `${AXLE[a]}：摆臂传走 ${now.arms[a].toFixed(0)} 牛，原始 ${was.arms[a].toFixed(0)}；车轮自己 ${now.own[a].toFixed(0)} 牛；弹簧和杆 ${(now.moved[a] - now.arms[a] - now.own[a]).toFixed(0)} 牛，原始 ${(was.moved[a] - was.arms[a] - was.own[a]).toFixed(0)}`).join("；")}>
          <text x={0} y={12} className="dim">1 g 时，每根轴的载荷转移走哪条路（N）</text>
          {(["f", "r"] as const).map((a, i) => { const y = T0 + i * row, arm = zero + now.arms[a] * scale, end = zero + now.moved[a] * scale, blue = zero + was.arms[a] * scale, blueEnd = zero + was.moved[a] * scale, mine = arm + now.own[a] * scale, held = now.moved[a] - now.arms[a] - now.own[a], y2 = y + bar + 4; return (
            <g key={a}><text x={0} y={wide ? y + bar + 6 : y - 8}>{AXLE[a]}</text><path className="mark" d={`M${zero} ${y - 4}v${bar * 2 + 12}`} />
              <rect className="passed" x={Math.min(zero, arm)} y={y} width={Math.max(1, Math.abs(arm - zero))} height={bar} /><text x={Math.max(zero, arm, blue) + 9} y={y + bar / 2 + 5}>摆臂 {signed(now.arms[a])}<tspan className="dim">{"\u2003"}车轮自己 {signed(now.own[a])}</tspan></text>
              <rect className="lost" x={arm} y={y2} width={Math.max(0, mine - arm)} height={bar} /><rect className="held" x={mine} y={y2} width={end - mine} height={bar} />{held * scale > 110 ? <text className="in" x={mine + 8} y={y2 + bar / 2 + 5}>弹簧和杆 {signed(held)}</text> : <text x={end + 9} y={y2 + bar / 2 + 5}>弹簧和杆 {signed(held)}</text>}
              {wide && held * scale > 110 && <text x={Math.max(end, blueEnd) + 9} y={y2 + bar / 2 + 5} className="dim">共 {signed(now.moved[a])}</text>}
              <path className="line a" d={`M${blue} ${y - 4}V${y2 + bar + 4}M${blueEnd} ${y2 - 4}v${bar + 8}`} /></g>); })}
        </svg>
        <svg className="below" width={w} height={78} viewBox={`0 0 ${w} 78`} role="img" aria-label={`前轴分走 ${now.share.toFixed(3)}，原始 ${was.share.toFixed(3)}，摆臂不传时 ${none.toFixed(3)}`}>
          <text x={0} y={12} className="dim">前轴分走几成 <Letter s={of("lam")} /></text><path className="base" d={`M${lam(0.34)} 44H${lam(0.75)}`} />
          <path className="line soft" d={`M${lam(none)} 34v20M${lam(lone)} 34v20`} /><text x={lam(none) + 4} y={72} className="dim">{wide ? "摆臂不传时 " : "不传 "}{none.toFixed(3)}</text><text x={lam(lone)} y={72} textAnchor="end" className="dim">按重量分 {lone.toFixed(2)}</text>
          {moved && Math.abs(lam(now.share) - lam(was.share)) > 14 && <Arrow className="b" x1={lam(was.share)} y1={44} x2={lam(now.share) - Math.sign(now.share - was.share) * 6} y2={44} />}<circle className="now" cx={lam(now.share)} cy={44} r={7} /><path className="line a" d={`M${lam(was.share)} 31v26`} />
          <text x={w} y={12} textAnchor="end" className="dim">推头 →</text>{wide && <text x={w - 70} y={12} textAnchor="end" className="dim">← 甩尾</text>}
        </svg>
        <svg className="below" width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从侧面看，前轴的侧倾中心离地 ${signed(hc.f * 1000)} 毫米，后轴 ${signed(hc.r * 1000)} 毫米，重心 ${REF.cgHeight * 1000} 毫米`}>
          <path className="thin" d={`M0 ${base}H${w}`} />{(["f", "r"] as const).map((a) => <circle key={a} className="tyre" cx={Xa[a]} cy={Y(0.33)} r={0.33 * tall} />)}
          <path className="line b" d={`M${Xa.f} ${Y(hc.f)}L${Xa.r} ${Y(hc.r)}`} /><path className="line a" d={`M${Xa.f} ${Y(STOCK.f)}L${Xa.r} ${Y(STOCK.r)}`} />
          <circle className="here" cx={cg.x} cy={cg.y} r={6} /><text x={cg.x} y={cg.y - 12} textAnchor="middle">重心</text>
          {(["f", "r"] as const).map((a) => { const out = a === "f" ? -1 : 1, x = Xa[a] + out * 15; return (
            <g key={a}><circle className="now" cx={Xa[a]} cy={Y(hc[a])} r={6} /><circle className="was" cx={Xa[a]} cy={Y(STOCK[a])} r={4} />
              <g className="def" data-s={of(HC[a])}>{Math.abs(hc[a]) > 0.02 && <Arrow x1={x} y1={base} x2={x} y2={Y(hc[a])} />}
                {/* 手机上轮子里外都放不下这几个字，写到地面下面 */}
                {wide ? <text x={x + out * 8} y={hc[a] < 0 ? Y(hc[a]) + 8 : Math.min(base - 7, Y(hc[a]) + 5)} textAnchor={a === "f" ? "end" : "start"}><Letter s={of(HC[a])} /> {signed(hc[a] * 1000)}</text> : <text x={Xa[a]} y={h - 6} textAnchor="middle">{AXLE[a]} <Letter s={of(HC[a])} /> {signed(hc[a] * 1000)}</text>}</g>
              {wide && <text x={a === "f" ? 0 : w} y={h - 4} textAnchor={a === "f" ? "start" : "end"} className="dim">{AXLE[a]}</text>}</g>); })}
        </svg>
      </div>
      <p className="key"><i className="a" />原始<i className="b box" />摆臂传走的<i className="lost box" />车轮自己的<i className="held box" />弹簧和杆扛的<span>侧面图里，前后轮画近了</span></p>
      <Source hc={hc} />
    </>
  );
}
