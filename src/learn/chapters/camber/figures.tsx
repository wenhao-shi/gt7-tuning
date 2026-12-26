import { Cell } from "../../kit/room.tsx";
import { useId } from "react";
import { ByStep } from "../../kit/Beside.tsx";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { arc, Letter, line, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import type { Scrub } from "../../kit/scrub.ts";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { times, timesLong } from "./lean.ts";
import { axleMost, DEG, EDGE, leanAt, most, RANGE, rollOf, SET, STOCK, topOf } from "./model.ts";
import { LIMIT, start } from "./start.ts";
import { brakeLoss, lawOf, plateau, shifted, under } from "./trials.ts";
import { ACTS, strokes, VIEW } from "./upright.ts";
import "./style.css";

export { Angles, Back, Both, CarAxles } from "./wheels.tsx";
export { Across, Arc, Hill } from "./tyre.tsx";
export { Design, Laps, Laws } from "./whole.tsx";

const { m, of } = kit("camber"), { use, put } = hands("camber"), Upright3d = live(() => import("./Upright.tsx"));
const say = (x: number, digits = 1) => { const t = x.toFixed(digits); return Number(t) === 0 ? t.replace("-", "") : t.replace("-", "−"); }, toward = (x: number) => (Math.abs(x) < 0.05 ? "立直" : `朝弯${x < 0 ? "外" : "内"} ${Math.abs(x).toFixed(1)}°`);
const leanDeg = (n: number, set: number) => { const x = leanAt("f", n, { "camber.f": set }); return { out: x.out / DEG, in: x.in / DEG }; };
const SIDES = ["in", "out"] as const, BEST = STOCK.best / DEG;

/** three：装歪、车身歪、车轮抬起，车轮各往哪边倒。字读到哪一屏，画面就做到哪一步 */
export const Three = ({ at }: { at: Scrub }) => (
  <Upright3d className="stage3d" at={at} label="右前轮和它的悬挂，从车后面看：装歪、车身歪、车轮抬起" still={<ByStep>{(i) => { const { id, label } = ACTS[i]!; return <Sketch view={VIEW} label={label} strokes={strokes(id)} />; }}</ByStep>} />
);

const FrontKnob = () => <Range name={<>前轮的外倾 {m`\vcs`}</>} of={of("cs")} value={use((s) => s.front)} from={SET.f} {...RANGE} show={(x) => `${x.toFixed(1)}°`} onChange={(front) => put({ front })} />;
export const LeanKnobs = () => <div className="sliders"><Range name={<>横向加速度 {m`\vn`}</>} of={of("n")} value={use((s) => s.n)} from={LIMIT} min={0} max={LIMIT} step={0.01} show={(x) => `${x.toFixed(2)} g`} onChange={(n) => put({ n })} /><FrontKnob /></div>;
export const AxleKnob = FrontKnob;

const BIG = 4, SHELL: P2[] = [[-0.62, 0], [-0.62, 40], [-0.54, 66], [-0.36, 74], [-0.25, 122], [-0.18, 130], [0.18, 130], [0.25, 122], [0.36, 74], [0.54, 66], [0.62, 40], [0.62, 0]];
/** lean：开得越快，车身越歪，外侧轮站起来，内侧轮倒得更厉害 */
export function Lean() {
  const n = use((s) => s.n), front = use((s) => s.front), [ref, w] = useWidth(), now = leanDeg(n, front), was = leanDeg(n, SET.f), roll = rollOf("f", n).roll / DEG;
  const small = w < 520, g = small ? 214 : 316, tall = small ? 112 : 176, fat = small ? 34 : 50, h = g + 52, cx = w / 2, half = Math.min(w * 0.34, 260), xs = { in: cx - half, out: cx + half }, R = tall + (small ? 24 : 40), k = small ? 0.62 : 1;
  const top = (x: number, deg: number, r: number): P2 => [x - r * Math.sin(deg * BIG * DEG), g - r * Math.cos(deg * BIG * DEG)], wheel = (x: number, deg: number, cls: string) => <rect className={`tyre ${cls}`} x={x - fat / 2} y={g - tall} width={fat} height={tall} rx={11} transform={`rotate(${-deg * BIG} ${x} ${g})`} />;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从车后面看前轴，车往左拐。外侧轮${toward(now.out)}，内侧轮${toward(now.in)}，车身歪 ${roll.toFixed(2)} 度`}>
          <path className="thin" d={`M0 ${g}H${w}`} /><path className="body" transform={`rotate(${roll * BIG} ${cx} ${g - 36 * k})`} d={`${line(...SHELL.map(([x, y]): P2 => [cx + x * half, g - 36 * k - y * k]))}Z`} />
          {SIDES.map((s) => <g key={s}>{wheel(xs[s], now[s], "b")}{wheel(xs[s], was[s], "a")}
            <path className="span dash" d={line([xs[s], g], [xs[s], g - R - 16])} /><path className="span" d={line([xs[s], g], top(xs[s], now[s], R + 16))} />
            {n > 0.2 && front > 0 && <path className="parked" d={line([xs[s], g], top(xs[s], s === "in" ? -front : front, R + 16))} />}
            <g className="def" data-s={of(s === "in" ? "ci" : "co")}><path className="span" d={arc([xs[s], g], R, Math.PI / 2, Math.PI / 2 + now[s] * BIG * DEG)} /><text x={xs[s]} y={g - R - 26} textAnchor="middle"><Letter s={of(s === "in" ? "ci" : "co")} /> = {say(now[s])}°</text></g>
            <text x={xs[s]} y={g + 22} textAnchor="middle">{s === "in" ? "内侧" : "外侧"}</text><text x={xs[s]} y={g + 42} textAnchor="middle" className="dim">{toward(now[s])}</text></g>)}
          <g className="def" data-s={of("n")}><Arrow x1={cx + 40} y1={18} x2={cx + 40 - 80 * (n / LIMIT)} y2={18} /><text x={cx} y={42} textAnchor="middle"><Letter s={of("n")} /> = {n.toFixed(2)}</text></g>
        </svg>
      </div>
      <Plot label={`外侧前轮${toward(now.out)}，内侧前轮${toward(now.in)}`} height={small ? 216 : 262} x={{ min: 0, max: 1.4, ticks: [0, 0.4, 0.8, 1.2], name: "横向加速度（g）" }} y={{ min: -8, max: 6.5, ticks: [-6, -3, 0, 3, 6], name: "倾斜（°），正的朝弯内", show: (y) => say(y, 0) }}>
        {({ X, Y, curve }) => <><path className="mark" d={`M${X(0)} ${Y(BEST)}H${X(1.4)}`} /><path className="base thin" d={`M${X(0)} ${Y(0)}H${X(1.4)}`} />
          {SIDES.map((s) => <g key={s}><path className="line b" d={curve((x) => leanDeg(x, front)[s], 0, LIMIT)} /><path className="line a" d={curve((x) => leanDeg(x, SET.f)[s], 0, LIMIT)} /><circle className="was" cx={X(n)} cy={Y(was[s])} r={5} /><circle className="now" cx={X(n)} cy={Y(now[s])} r={5} /><text x={X(0.62)} y={Y(leanDeg(0.62, front)[s]) + (s === "in" && front > 0.8 ? 22 : -11)} opacity={front < 0.8 && s === "in" ? 0 : 1}>{front < 0.8 ? "里外一样" : s === "in" ? "内侧轮" : "外侧轮"}</text></g>)}</>}
      </Plot>
      <p className="key"><i className="a" />原始 {SET.f}°<i className="b" />现在 {front.toFixed(1)}°<span>灰线：停着时的车轮中线。横虚线：假设轮胎最喜欢的 {BEST.toFixed(0)}°。上面的角度画大 {BIG} 倍</span></p>
    </>
  );
}
export function LeanReads() {
  const n = use((s) => s.n), front = use((s) => s.front), now = leanDeg(n, front), was = leanDeg(n, SET.f), { roll, lost } = rollOf("f", n);
  return <Reads><Read name={<>外侧轮 {m`\vco`}</>} was={`原始 ${say(was.out)}`}>{say(now.out)}°</Read><Read name={<>内侧轮 {m`\vci`}</>} was={`原始 ${say(was.in)}`}>{say(now.in)}°</Read><Read name={<>车身歪 {m`\vph`}</>}>{(roll / DEG).toFixed(2)}°</Read><Read name={<>带走 {m`\vcl`}</>}>{(lost / DEG).toFixed(2)}°</Read></Reads>;
}

const PERCENT = (set: number) => { const F = most("f"); return (axleMost("f", set) / (F.out + F.in)) * 100; };
/** axle：大的一张是整根前轴的山顶；小的两张是里外两个轮子各在哪里，直着刹车少抓多少 */
export function Axles() {
  const front = use((s) => s.front), now = leanDeg(EDGE, front), was = leanDeg(EDGE, SET.f), F = most("f"), flat = plateau(), size = { out: 9, in: 5 }, times1 = (d: number) => times(STOCK, d * DEG) * 100, stop = (d: number) => timesLong(STOCK, d * DEG) * 100;
  return (
    <>
      <Plot label={`弯里前轴最多能抓的，是两个轮子都立直时的 ${PERCENT(front).toFixed(1)}%，原始是 ${PERCENT(SET.f).toFixed(1)}%`} height={320} x={{ min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6], name: "前轮的外倾（°）" }} y={{ min: 97, max: 101.6, ticks: [97, 98, 99, 100, 101], name: "弯里：整根前轴最多能抓多少，都立直时算 100" }}>
        {({ X, Y, curve }) => <><rect className="fill stick" x={X(flat.from)} width={X(flat.to) - X(flat.from)} y={Y(101.6)} height={Y(97) - Y(101.6)} />{front > 3.4 ? <text x={X(flat.from) - 8} y={Y(97) - 14} textAnchor="end">山顶很平 →</text> : <text x={X(flat.to) + 8} y={Y(97) - 14}>← 山顶很平</text>}
          <path className="line" d={curve(PERCENT)} /><path className="line b" d={`M${X(front)} ${Y(97)}V${Y(PERCENT(front))}`} /><path className="line a" d={`M${X(SET.f)} ${Y(97)}V${Y(PERCENT(SET.f))}`} /><circle className="now" cx={X(front)} cy={Y(PERCENT(front))} r={7} /><circle className="was" cx={X(SET.f)} cy={Y(PERCENT(SET.f))} r={5} />
          <text x={X(1.05)} y={Y(PERCENT(1.05)) + 26}>外侧太直</text><text x={X(5.1)} y={Y(PERCENT(5.1)) + 34} textAnchor="end">内侧倒错太多</text></>}
      </Plot>
      <div className="pair">
        <Cell wide={0.48}>
        <Plot label={`直着刹车，前轮最多能抓的是立直时的 ${stop(front).toFixed(1)}%`} height={208} x={{ min: 0, max: 6, ticks: [0, 2, 4, 6], name: "前轮的外倾（°）" }} y={{ min: 88, max: 101.5, ticks: [90, 95, 100], name: "代价：直着刹车，前轮还剩" }}>
          {({ X, Y, curve }) => <><path className="line" d={curve(stop)} />{brakeLoss(front) > 0.004 && <><path className="mark" d={`M${X(front)} ${Y(100)}H${X(0)}`} /><Arrow className="b" x1={X(front)} y1={Y(100)} x2={X(front)} y2={Y(stop(front))} /></>}<circle className="now" cx={X(front)} cy={Y(stop(front))} r={6} /><circle className="was" cx={X(SET.f)} cy={Y(stop(SET.f))} r={4.5} /></>}
        </Plot>
        <Plot label={`外侧轮${toward(now.out)}，内侧轮${toward(now.in)}`} height={208} x={{ min: -8, max: 6, ticks: [-6, -3, 0, 3, 6], name: "倾斜（°），正的朝弯内", show: (x) => say(x, 0) }} y={{ min: 66, max: 108, ticks: [70, 80, 90, 100], name: "原因：里外两个轮子各在哪里" }}>
          {({ X, Y, curve }) => <><path className="line" d={curve(times1)} />{SIDES.map((s) => <g key={s}><circle className="now" cx={X(now[s])} cy={Y(times1(now[s]))} r={size[s]} /><circle className="was" cx={X(was[s])} cy={Y(times1(was[s]))} r={size[s] - 1.5} /></g>)}<text x={X(now.out)} y={Y(times1(now.out)) + 30} textAnchor="middle">{front < 1 ? "里外" : "外侧"}</text>{front >= 1 && <text x={X(now.in) + 12} y={Y(times1(now.in)) + 20}>内侧</text>}</>}
        </Plot>
        </Cell>
      </div>
      <p className="key"><i className="a dot" />原始 {SET.f}°<i className="b dot" />现在 {front.toFixed(1)}°<span>大点是外侧轮，出的力大约是内侧的八倍。弯里都是 {EDGE.toFixed(2)} g</span></p>
    </>
  );
}
export function AxleReads() {
  const front = use((s) => s.front), F = most("f"), less = (x: number) => `少 ${(x * 100).toFixed(1)}%`;
  return <Reads><Read name="弯里，比山顶" was={`原始 ${less(under(SET.f))}`}>{less(under(front))}</Read><Read name="直着刹车，比立直" was={`原始 ${less(brakeLoss(SET.f))}`}>{less(brakeLoss(front))}</Read><Read name={<>外侧 {m`\vFo`}</>}>{F.out.toFixed(0)} N</Read><Read name={<>内侧 {m`\vFi`}</>}>{F.in.toFixed(0)} N</Read></Reads>;
}

export const OtherKnobs = () => (
  <div className="sliders">
    <Range name={<>轮胎最喜欢的倾斜 {m`\vcb`}</>} of={of("cb")} value={use((s) => s.best)} from={start.best} min={1.5} max={5} step={0.5} show={(x) => `${x.toFixed(1)}°`} onChange={(best) => put({ best })} />
    <Range name={<>倒到那里多出 {m`\vnu`}</>} of={of("nu")} value={use((s) => s.more)} from={start.more} min={0} max={10} step={1} show={(x) => `${x}%`} onChange={(more) => put({ more })} />
  </div>
);
/** other：两座山顶对齐到同一高，只看山顶在几度、旁边多陡 */
export function Other() {
  const best = use((s) => s.best), more = use((s) => s.more), clip = useId(), low = -8, off = (h: { best: number; more: number }) => { const law = lawOf(h), top = topOf(law), high = axleMost("f", top, law); return { top, f: (x: number) => (axleMost("f", x, law) / high - 1) * 100 }; }, was = off(start), now = off({ best, more }), here = now.f(SET.f);
  return (
    <>
      <Plot label={`最好的外倾 ${now.top.toFixed(1)} 度，原始假设是 ${was.top.toFixed(1)} 度。还装 ${SET.f} 度，少抓 ${(-here).toFixed(1)}%`} height={430} x={{ min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6], name: "前轮的外倾（°）" }} y={{ min: low, max: 1, ticks: [-8, -6, -4, -2, 0], name: "弯里：整根前轴比山顶少抓百分之几", show: (y) => say(y, 0) }}>
        {({ X, Y, curve }) => <><clipPath id={clip}><rect x={X(0)} y={0} width={X(6) - X(0)} height={Y(low)} /></clipPath><path className="mark" d={`M${X(SET.f)} ${Y(low)}V${Y(0)}`} /><text x={X(SET.f) + 8} y={Y(low) - 12}>车上装的还是 {SET.f}°</text>
          <g clipPath={`url(#${clip})`}><path className="line b" d={curve(now.f)} /><path className="line a" d={curve(was.f)} /></g>
          {more > 0 && <><circle className="now" cx={X(now.top)} cy={Y(0)} r={7} /><text x={X(now.top)} y={Y(0) - 14} textAnchor="middle">最好 {now.top.toFixed(1)}°</text></>}<circle className="was" cx={X(was.top)} cy={Y(0)} r={5} />
          {here < -0.25 && <Arrow className="b" x1={X(SET.f)} y1={Y(0)} x2={X(SET.f)} y2={Y(here)} />}</>}
      </Plot>
      <p className="key"><i className="a" />原始假设<i className="b" />换了假设<span>两座山顶画得一样高，只比在几度、旁边多陡</span></p>
    </>
  );
}
export function OtherReads() {
  const best = use((s) => s.best), more = use((s) => s.more), now = shifted({ best, more }), was = shifted(start);
  return <Reads><Read name="前轴最好装" was={`原始假设 ${was.top.toFixed(1)}°`}>{more ? `${now.top.toFixed(1)}°` : "都一样"}</Read><Read name={`还装 ${SET.f}°，少抓`} was={`原始假设 ${(was.lost * 100).toFixed(1)}%`}>{(now.lost * 100).toFixed(1)}%</Read></Reads>;
}
