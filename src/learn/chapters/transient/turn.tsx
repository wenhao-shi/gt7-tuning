import { useContext } from "react";
import { Range, Read, Reads } from "../../kit/controls.tsx";
import { At } from "../../kit/Beside.tsx";
import { A, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { degree, num } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play } from "../../kit/Play.tsx";
import { Plot } from "../../kit/plot.tsx";
import { Cell } from "../../kit/room.tsx";
import { during, since } from "../../kit/scrub.ts";
import { G, WHEELBASE } from "../../model/reference.ts";
import { hands } from "../../state.ts";
import { Bend, Car, chart, ends, go, Grid, Inside, Mark, of, Ray, type F } from "./car.tsx";
import { CALM, lag, need, step } from "./model.ts";
import { start } from "./start.ts";
import { nineTenths } from "./trials.ts";

const { m } = kit("transient"), { use, put } = hands("transient"), V = 100 / 3.6, TAU = lag(V);

/** gain：刚打方向时，斜多少就出多少力。横着是侧偏角，竖着是那一头的横向加速度 */
export function Gain() {
  const c = chart([104, 680], [500, 80], [0, 2.4], [0, 13]), curve = (a: "f" | "r") => line(...Array.from({ length: 80 }, (_, i): P2 => { const n = 0.001 + i * 0.0117; return [c.X(degree(need(0.5, n)[a])), c.Y(n * G)]; })), rise = degree(0.02), straight: F = (x) => (CALM * x * Math.PI) / 180;
  return (
    <Art label="侧偏角很小时，车头和车尾的横向加速度几乎沿着同一条直线涨，斜率就是 c。斜得多了，曲线才弯到直线下面">
      <Grid c={c} xs={[[0, "0"], [1, "1°"], [2, "2°"]]} ys={[[5, "5"], [10, "10"]]} name="侧偏角" side="那一头的横向加速度（m/s²）" />
      <path className="span dash" d={c.curve(straight, 0, 2.3)} /><path className="line soft" d={curve("r")} /><path className="line" d={curve("f")} />
      <Mark s="c" at={[c.X(rise) + 14, c.Y(CALM * 0.01) + 6]} after=" = 竖 ÷ 横"><Span from={[c.X(0), c.Y(0) - 1]} to={[c.X(rise), c.Y(0) - 1]} /><Span from={[c.X(rise), c.Y(0)]} to={[c.X(rise), c.Y(CALM * 0.02)]} /></Mark>
      <text x={c.X(rise / 2)} y={c.Y(0) - 14} textAnchor="middle">多斜</text>
      <text x={c.X(2.24)} y={c.Y(straight(2.3)) - 10} textAnchor="end" className="dim">直线</text><text x={c.X(2.02)} y={c.Y(7.5)}>前、后轴</text>
    </Art>
  );
}

const LONG = 0.45;
/** relay：方向一下打过去。先看车头怎么追，再看前轮、车头、后轮谁先谁后 */
export function Relay() {
  const at = useContext(At), one: F = () => during(at.t, 0), two: F = () => since(at.t, 1), both: F = () => 1;
  const cg: P2 = [182, 330], k = 88, de = 15, turn: F = (t) => 55 * (t - TAU * (1 - Math.exp(-t / TAU))), s = (t: number) => step(V, t), e = (t: number) => ends(cg, turn(t), k);
  const c = chart([372, 692], [440, 130], [0, LONG], [0, 1.12]), rows = [["① 前轴的侧向力", 150, (t: number) => s(t).front], ["② 车头转多快", 320, (t: number) => s(t).turn], ["③ 后轴的侧向力", 490, (t: number) => s(t).rear]] as const, r3 = rows.map(([, y]) => chart([372, 692], [y, y - 90], [0, LONG], [0, 1.1]));
  const push = (p: P2, deg: number, x: number): [P2, P2] => [go(p, deg + 90, 22), go(p, deg + 90, 22 + 84 * x)];
  return (
    <Play name="方向一下打过去" length={LONG} rest={0.1} slow={10}>
      <Art label="方向一下打过去以后：前轮马上出力，车头开始转，转得越来越快，后轮的力最后才上来">
        <Inside />
        <InTime>
          <Car at={cg} k={k} head={turn} steer={de} />
          <Mark s="de" on={both} at={(t) => go(e(t).f, turn(t) - 12, 92)}><Ray from={(t) => e(t).f} deg={turn} long={92} /><Ray from={(t) => e(t).f} deg={(t) => turn(t) + de} long={92} /><Bend at={(t) => e(t).f} r={78} from={turn} to={(t) => turn(t) + de} /></Mark>
          <Mark s="Ff" on={both} at={(t) => { const p = go(e(t).f, turn(t) + 90, 60); return [p[0], p[1] + 34]; }} anchor="middle"><Vec from={(t) => push(e(t).f, turn(t), s(t).front)[0]} to={(t) => push(e(t).f, turn(t), s(t).front)[1]} /></Mark>
          <Mark s="Fr" on={both} at={(t) => { const p = go(e(t).r, turn(t) + 90, 60); return [p[0], p[1] + 34]; }} anchor="middle"><Vec from={(t) => push(e(t).r, turn(t), s(t).rear)[0]} to={(t) => push(e(t).r, turn(t), s(t).rear)[1]} /></Mark>
          <Mark s="om" on={both} at={[cg[0] + 92, cg[1] - 44]}><Turn at={cg} r={66} from={-0.5} to={(t) => -0.5 + 1.3 * s(t).turn} /></Mark>
        </InTime>
        {/* 第一屏：车头追着最后的快慢走 */}
        <Show on={one}>
          <Grid c={c} xs={[[0, "0"], [0.2, "0.2"], [0.4, "0.4 秒"]]} ys={[]} side="" />
          <path className="span dash" d={line([c.x0, c.Y(1)], [c.x1, c.Y(1)])} /><path className="faint" d={line([c.X(0), c.Y(0)], [c.X(TAU), c.Y(1)])} /><path className="line" d={c.curve((t) => s(t).turn)} />
          <path className="span dash" d={line([c.X(TAU), c.Y(1)], [c.X(TAU), c.Y(0)])} /><circle className="here" cx={c.X(TAU)} cy={c.Y(1 - Math.exp(-1))} r={5} /><text x={c.X(TAU) + 12} y={c.Y(1 - Math.exp(-1)) + 14}>到了六成多</text>
        </Show>
        <Mark s="tau" on={one} anchor="middle" at={[c.X(TAU / 2), c.Y(1) - 28]}><Span from={[c.X(0), c.Y(1) - 14]} to={[c.X(TAU), c.Y(1) - 14]} /></Mark>
        <Mark s="om" on={one} at={[c.x0 + 4, c.y1 - 44]} say="车头转多快" />
        <Mark s="de" on={one} anchor="end" at={[c.x1, c.Y(1) - 14]} before={<>最后：<It>v</It></>} after={<>/<It>L</It></>} />
        {/* 第二屏：三样东西一个接一个 */}
        {rows.map(([name, , f], i) => { const q = r3[i]!; return <Show key={name} on={two}><path className="thin" d={line([q.x0, q.y1], [q.x0, q.y0], [q.x1, q.y0])} /><path className="span dash" d={line([q.x0, q.Y(1)], [q.x1, q.Y(1)])} /><path className="line" d={q.curve(f)} /><text x={q.x0} y={q.y1 - 12}>{name}</text></Show>; })}
        <Show on={two}>{[Math.LN10, 3.89].map((x, i) => { const q = r3[i + 1]!; return <g key={x}><path className="span dash" d={line([q.X(x * TAU), q.Y(0.9)], [q.X(x * TAU), q.Y(0)])} /><circle className="here" cx={q.X(x * TAU)} cy={q.Y(0.9)} r={5} /><text x={q.X(x * TAU) - 8} y={q.y0 - 10} textAnchor="end">九成</text></g>; })}{[0, 0.2, 0.4].map((t) => <text key={t} className="dim" x={r3[2]!.X(t)} y={r3[2]!.y0 + 28} textAnchor={t ? "middle" : "start"}>{t ? `${t} 秒` : "0"}</text>)}<text className="dim" x={r3[0]!.x1} y={r3[0]!.Y(1) - 10} textAnchor="end">最后</text></Show>
        <Mark s="ard" on={two} at={[r3[2]!.X(TAU * 1.1) - 6, r3[2]!.Y(0.62)]} anchor="end" before="斜率 "><path className="span dash" d={line(...[0.35, 1.75].map((x): P2 => [r3[2]!.X(x * TAU), r3[2]!.Y(1 - 2 / Math.E + (x - 1) / Math.E)]))} /></Mark>
        <InTime>
          <Show on={one}><A as="circle" className="here" r={6} cx={(t: number) => c.X(t)} cy={(t: number) => c.Y(s(t).turn)} /></Show>
          <Show on={two}>{rows.map(([name, , f], i) => <A key={name} as="circle" className="here" r={6} cx={(t: number) => r3[i]!.X(t)} cy={(t: number) => r3[i]!.Y(f(t))} />)}</Show>
        </InTime>
      </Art>
    </Play>
  );
}

/** 目标用 T 秒从 from 直着走到 to，追的那个慢 τ：t 秒时到了哪里 */
export const chase = (from: number, to: number, T: number, tau: number) => (t: number) => { const rate = (to - from) / T, late = (x: number) => rate * tau * (1 - Math.exp(-x / tau)); return t <= 0 ? from : t < T ? from + rate * t - late(t) : to - late(T) * Math.exp(-(t - T) / tau); };
/** 左右换向时，假设方向用这么久打到另一边 s */
export const FLIP = 0.3;
/** pace：同样慢 τ，慢慢打方向时几乎感觉不到，急着换向时差一大截 */
export function Pace({ ease }: { ease: number }) {
  const T = 1.8, a = chart([70, 690], [250, 80], [0, T], [0, 1]), b = chart([70, 690], [530, 330], [0, T], [-1, 1]), t0 = 0.2;
  const slow = chase(0, 1, ease, TAU), quick = chase(1, -1, FLIP, TAU), ramp = (from: number, to: number, long: number): F => (t) => from + (to - from) * Math.min(1, Math.max(0, t / long)), A0 = ramp(0, 1, ease), B0 = ramp(1, -1, FLIP), at = 0.9, hit = t0 + FLIP * 0.72;
  return (
    <Art label="两种打方向的快慢。慢慢打，车头几乎贴着方向走；零点三秒从左打到右，车头落后一大截">
      <text x={a.x0} y={40}>中速弯：从直行打到底，约 {num(ease, 1)} 秒</text><path className="thin" d={line([a.x0, a.y1], [a.x0, a.y0], [a.x1, a.y0])} />
      <path className="span dash" d={a.curve((t) => A0(t - t0))} /><path className="line" d={a.curve((t) => slow(t - t0))} />
      <Span from={[a.X(at), a.Y(A0(at - t0))]} to={[a.X(at), a.Y(slow(at - t0))]} /><text x={a.X(at) + 14} y={a.Y(slow(at - t0)) + 28}>几乎贴着</text><text x={a.X(at) - 16} y={a.Y(A0(at - t0)) - 14} textAnchor="end" className="dim">方向</text><text x={a.x1} y={a.y0 - 14} textAnchor="end">车头</text>
      <text x={b.x0} y={300}>左右换向：{FLIP} 秒从左打到右</text><path className="thin" d={line([b.x0, b.y1], [b.x0, b.y0]) + line([b.x0, b.Y(0)], [b.x1, b.Y(0)])} /><text className="dim" x={b.x0 - 10} y={b.Y(1) + 8} textAnchor="end">左</text><text className="dim" x={b.x0 - 10} y={b.Y(-1) + 4} textAnchor="end">右</text>
      <path className="span dash" d={b.curve((t) => B0(t - t0), 0, T, 240)} /><path className="line" d={b.curve((t) => quick(t - t0), 0, T, 240)} />
      <Span from={[b.X(hit), b.Y(B0(hit - t0))]} to={[b.X(hit), b.Y(quick(hit - t0))]} /><text x={b.X(hit) + 20} y={b.Y(0.62)}>落后一大截</text>
      <text className="dim" x={b.x1} y={b.y0 + 34} textAnchor="end">两幅的时间一样长</text>
    </Art>
  );
}

/* ---------- turnin ---------- */
const WAS = start.speed / 3.6;
export const TurninKnob = () => <Range name={<>车速 {m`\vv`}</>} of={of("v")} value={use((s) => s.speed)} from={start.speed} min={60} max={220} step={5} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed })} />;
/** 从上面看一段直路：车头朝右开，front 是前轴走了几米。车按真的大小画 */
function Road({ y, v, tone, name }: { y: number; v: number; tone: "a" | "b"; name: string }) {
  const X = (s: number) => 118 + s * 20.6, { s: nine, way } = nineTenths(v), DE = 1, end = (v * DE) / WHEELBASE, head: F = (t) => end * (t - lag(v) * (1 - Math.exp(-t / lag(v)))), k = 20.6;
  return (
    <g>
      <path className="thin" d={line([10, y - 32], [710, y - 32]) + line([10, y + 32], [710, y + 32])} />
      <InTime><Car at={(t) => [X(v * Math.min(t, nine)) - 1.3 * k, y]} k={k} head={(t) => -90 + head(Math.min(t, nine))} tone={tone} masses={false} /></InTime>
      <path className={`gapline ${tone}`} d={line([X(0), y + 48], [X(way), y + 48]) + line([X(way), y - 32], [X(way), y + 56]) + line([X(0), y + 40], [X(0), y + 56])} /><text x={X(way) + 10} y={y + 54}>{num(way, 0)} 米</text><text x={12} y={y + 54} className="dim">{name}</text>
    </g>
  );
}
/** turnin：上面是路，走了多远车头才转到位；下面是同一段时间里转到了几成 */
export function Turnin() {
  const speed = use((s) => s.speed), v = speed / 3.6, now = nineTenths(v), was = nineTenths(WAS), T = 0.5;
  return (
    <Play name="方向打下去以后" length={0.5} rest={0.2} slow={8}>
      <div className="road"><Cell wide={1} tall={270}><Art h={262} label={`两段一样的路。原始车速，车头转到九成时走了 ${num(was.way, 0)} 米；现在走了 ${num(now.way, 0)} 米`}>
        <text x={118} y={16} textAnchor="middle">从这里打方向</text><path className="span dash" d={line([118, 24], [118, 222])} />
        <Road y={64} v={WAS} tone="a" name="原始" /><Road y={180} v={v} tone="b" name="现在" />
        <text x={712} y={16} textAnchor="end" className="dim">车头转到九成，走了多远</text>
      </Art></Cell></div>
      <Plot label={`方向一下打过去以后，车头转动到了最后快慢的几成。原始 ${num(was.s, 2)} 秒到九成，现在 ${num(now.s, 2)} 秒`} height={300} x={{ min: 0, max: T, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], name: "方向打下去以后（秒）" }} y={{ min: 0, max: 1.08, ticks: [0, 0.5, 0.9], name: "到了最后的几成", show: (y) => `${Math.round(y * 100)}%` }}>
        {({ X, Y, curve }) => <>
          <path className="mark" d={`M${X(0)} ${Y(0.9)}H${X(T)}`} /><path className="line soft" d={curve((t) => step(v, t).rear)} /><path className="line b" d={curve((t) => step(v, t).turn)} /><path className="line a" d={curve((t) => step(WAS, t).turn)} />
          {([["b", now.s, 0.1], ["a", was.s, 0.24]] as const).filter(([tone]) => tone === "a" || v !== WAS).map(([tone, t, y]) => <g key={tone}><path className={`line ${tone}`} d={`M${X(t)} ${Y(0.9)}V${Y(0)}`} /><text x={X(t) + 7} y={Y(y)}>{num(t, 2)} 秒</text></g>)}
          <InTime><A as="circle" className="now" r={6} cx={(t: number) => X(t)} cy={(t: number) => Y(step(v, t).turn)} /><A as="circle" className="was" r={6} cx={(t: number) => X(t)} cy={(t: number) => Y(step(WAS, t).turn)} /></InTime>
        </>}
      </Plot>
      <p className="key"><i className="a" />车头，原始 {start.speed} km/h<i className="b" />车头，现在<i className="soft" />后轴的侧向力，现在</p>
    </Play>
  );
}
export function TurninReads() {
  const v = use((s) => s.speed) / 3.6, now = nineTenths(v), was = nineTenths(WAS);
  return <Reads><Read name={<>追上方向要的时间 {m`\vtau`}</>} was={`原始 ${num(lag(WAS) * 1000)}`}>{num(lag(v) * 1000)} ms</Read><Read name="车头转到九成" was={`原始 ${num(was.s, 2)}`}>{num(now.s, 2)} 秒</Read><Read name="这段时间车走了" was={`原始 ${num(was.way, 1)}`}>{num(now.way, 1)} m</Read></Reads>;
}
