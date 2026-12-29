import "./style.css";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { Art, line, Vec, type P2 } from "../../kit/draw.tsx";
import { degree, num, once, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { Plot } from "../../kit/plot.tsx";
import { G, RADIUS, REF } from "../../model/reference.ts";
import { hands } from "../../state.ts";
import { Car, Hairs, LF, LR, Mark, of, Piece } from "./car.tsx";
import { frontEdge, wheels } from "./drive.ts";
import { INNER_MOST, TENTH } from "./inner.ts";
import { PUSH_MAX, start } from "./start.ts";
import { ends, moment } from "./tilt.ts";
import { cruise, onCircle, pressed } from "./trials.ts";

export { Bristles, Jobs, Rear, Round } from "./grip.tsx";
export { Coast, Exit, Knobs, Leave, Other, Pitch, Product, Scrub, Soft, Trade } from "./drag.tsx";
export { Nose, Slant, SlantKnobs, SlantReads, Sum, Tip, Tug } from "./tilted.tsx";

const { m } = kit("tyre"), { use, put } = hands("tyre"), N = (x: number) => num(x, 0, "N"), deg = (rad: number) => `${degree(rad).toFixed(1)}°`;

/* circle ———— 摩擦圆是大的那一幅；旁边是接地面里的刷毛 */
export const CircleKnobs = () => (
  <div className="sliders">
    <Range name={<>朝前推 {m`\vFx`}，一个轮子</>} of={of("Fx")} value={use((s) => s.push)} from={start.push} min={0} max={PUSH_MAX} step={1} show={N} onChange={(push) => put({ push })} />
    <Range name={<>侧偏角 {m`\val`}</>} of={of("al")} value={use((s) => s.alpha)} from={start.alpha} min={0} max={9} step={0.1} show={(x) => `${x.toFixed(1)}°`} onChange={(alpha) => put({ alpha })} />
  </div>
);
export function CircleReads() {
  const s = use((h) => h), now = onCircle(s), was = onCircle(start);
  return <Reads><Read name={<>现在的侧向力 {m`\vFy`}</>} was={`原始 ${(was.y * INNER_MOST).toFixed(0)}`}>{N(now.y * INNER_MOST)}</Read><Read name="侧面最多还剩" was={`原始 ${N(INNER_MOST)}`}>{N(now.left * INNER_MOST)}</Read><Read name={<>在滑的占 {m`\vt`}</>} was={`原始 ${share(was.slide)}`}>{share(now.slide)}</Read></Reads>;
}
export function Circle() {
  const s = use((h) => h), now = onCircle(s), was = onCircle(start), R = 210, C: P2 = [300, 262], at = (side: number, ahead: number): P2 => [C[0] - side * R, C[1] - ahead * R], left = at(now.left, now.x), size = Math.hypot(now.x, now.y) || 1;
  const x = 34, y = 44, w = 140, h = 400, cut = y + h * (1 - now.slide);
  return (
    <>
      <div className="circle-pair">
        <div className="sheet"><Art w={560} h={510} label={`摩擦圆：朝前 ${share(now.x)}，朝弯心 ${share(now.y)}，侧面最多还剩 ${share(now.left)}，不推时是 100%`}>
          <circle className="ring" cx={C[0]} cy={C[1]} r={R} /><path className="cross" d={line([C[0] - R - 16, C[1]], [C[0] + R + 16, C[1]]) + line([C[0], C[1] - R - 16], [C[0], C[1] + R + 16])} />
          <text x={C[0]} y={26} textAnchor="middle" className="dim">朝前</text><text x={C[0] - R - 18} y={C[1] + 7} textAnchor="end" className="dim">弯心</text>
          <path className="span dash" d={line([C[0], left[1]], left, [left[0], C[1]])} />
          {/* 侧面亏掉的那一段，画在朝弯心的那根轴上 */}
          <path className="gap" d={line(at(1, 0), [left[0], C[1]])} />
          <Vec className="b" from={C} to={at(now.y, now.x)} /><Vec className="a" from={C} to={at(was.y, was.x)} />
          <circle className="now" cx={left[0]} cy={left[1]} r={7} /><circle className="was" cx={C[0] - R} cy={C[1]} r={7} />
          <Mark s="Fx" at={[C[0] + 14, Math.min(C[1] - 14, (C[1] + left[1]) / 2 + 8)]} after={` ${share(now.x)}`} />
          {now.left < 0.9995 && <text x={C[0] - R + 16} y={C[1] + 50}>亏掉 {share(1 - now.left, 1 - now.left < 0.1 ? 1 : 0)}</text>}
          <Mark s="mu" at={[C[0] + 92, C[1] + 80]} after={<tspan className="it">N</tspan>}><Vec className="soft" from={C} to={[C[0] + R * Math.cos(0.9), C[1] + R * Math.sin(0.9)]} /></Mark>
        </Art></div>
        <div className="sheet"><Art w={250} h={510} label={`接地面：后面 ${share(now.slide)} 在滑`}>
          <text x={x + w / 2} y={26} textAnchor="middle" className="dim">前端</text><rect className="contact" x={x} y={y} width={w} height={h} rx={14} /><rect className="sliding" x={x} y={cut} width={w} height={y + h - cut} />
          <Hairs x={x} y={y} w={w} h={h} bend={(u) => Math.min(6 * now.slide * u, 6 * u * (1 - u)) * 26} way={[now.x / size, now.y / size]} slid={now.slide} rows={11} />
          <text x={x + w / 2} y={y + h + 32} textAnchor="middle" className="dim">后端</text>{now.slide < 0.9 && <text x={x + w + 10} y={(y + cut) / 2 + 6}>粘住</text>}{now.slide > 0.08 && <text x={x + w + 10} y={(cut + y + h) / 2 + 6}>在滑</text>}
        </Art></div>
      </div>
      <p className="key"><i className="a dot" />不推车时，侧面最多到这里<i className="b dot" />现在最多到这里<span>箭头是现在真正出的力，箭尖不能出圈。粗红线是亏掉的</span></p>
    </>
  );
}

/* steady ———— 三段接起来就是要推的 */
/** 滑块最多到这里，前轴差一点用满；曲线一直画到前轴用满 */
const LIMIT = 1.345;
/** 三条曲线上的点，只算一次。快到头时很陡，多取一些 */
const climb = once(() => { const end = frontEdge() - 1e-4; return [...Array.from({ length: 40 }, (_, i) => 0.4 + (0.9 * i) / 40), ...Array.from({ length: 41 }, (_, i) => 1.3 + ((end - 1.3) * i) / 40)].map((n) => wheels(n)); });
const kmh = (n: number) => (Math.sqrt(n * G * RADIUS) * 3.6).toFixed(0), kW = (n: number) => (wheels(n).P * Math.sqrt(n * G * RADIUS)) / 1000;
export const SteadyKnob = () => <Range name={<>横向加速度 {m`\vn`}</>} of={of("n")} value={use((s) => s.n)} from={start.n} min={0.4} max={LIMIT} step={0.005} show={(x) => `${x.toFixed(3)} g，${kmh(x)} km/h`} onChange={(n) => put({ n })} />;
export function SteadyReads() {
  const n = use((s) => s.n), now = cruise(n), was = cruise(start.n);
  return <Reads><Read name={<>两个后轮一共推 {m`\vP`}</>} was={`原始 ${was.P.toFixed(0)}`}>{N(now.P)}</Read><Read name="发动机出力" was={`原始 ${kW(start.n).toFixed(0)}`}>{num(kW(n), 0, "kW")}</Read><Read name={<>侧偏角 {m`\valf`}，{m`\valr`}</>} was={`原始 ${deg(was.alf)}，${deg(was.alr)}`}>{deg(now.alf)}，{deg(now.alr)}</Read></Reads>;
}
export function Steady() {
  const n = use((s) => s.n), now = wheels(n), was = wheels(start.n), k = 680 / 2800, bar = (w: typeof now, y: number, h: number) => <><Piece x={10} y={y} w={w.air * k} h={h} tone="pale" /><Piece x={10 + w.air * k} y={y} w={w.front * k} h={h} /><Piece x={10 + (w.air + w.front) * k} y={y} w={w.rear * k} h={h} tone="dark" /></>;
  return (
    <>
      <div className="sheet low"><Art h={232} label={`空气 ${N(now.air)}，前轮的拖拽 ${N(now.front)}，后轮自己的 ${N(now.rear)}，加起来是 ${N(now.P)}；原始 ${N(was.P)}`}>
        <text x={10} y={26} className="dim">原始</text>{bar(was, 38, 26)}<path className="line a" d={line([10 + was.P * k, 30], [10 + was.P * k, 178])} />
        <text x={10} y={112} className="dim">现在</text>{bar(now, 124, 46)}<path className="line b" d={line([10 + now.P * k, 114], [10 + now.P * k, 178])} />
        <Mark s="P" anchor={now.P > 1900 ? "end" : "start"} at={[10 + now.P * k + (now.P > 1900 ? -4 : 4), 222]} before="接起来：" after={` ${now.P.toFixed(0)} N`}><path className="span" d={line([10, 190], [10 + now.P * k, 190])} /></Mark>
      </Art></div>
      <p className="key"><i className="box pale" />空气<i className="box" />前轮的拖拽<i className="box dark" />后轮自己的</p>
      <Plot label="匀速过弯，横向越大，后轮要推得越多，而且越来越陡" height={330} x={{ min: 0.4, max: 1.4, ticks: [0.4, 0.6, 0.8, 1, 1.2, 1.4], name: "横向加速度 n（g）", show: (x) => x.toFixed(1) }} y={{ min: 0, max: 3000, ticks: [0, 1000, 2000, 3000], name: "往后拖的力，也就是要推的（N）" }}>
        {({ X, Y }) => { const up = (f: (x: ReturnType<typeof wheels>) => number) => climb().map((s, i) => `${i ? "L" : "M"}${X(s.n).toFixed(1)} ${Y(f(s)).toFixed(1)}`).join(""); return <>
          <path className="line faint" d={up((s) => s.air)} /><path className="line soft" d={up((s) => s.air + s.front)} /><path className="line" d={up((s) => s.P)} />
          <path className="mark" d={`M${X(0.4)} ${Y(2 * TENTH)}H${X(1.4)}`} /><text x={X(0.42)} y={Y(2 * TENTH) - 8} className="dim">推到这里，内侧后轮的侧面少一成</text>
          <path className="line b" d={`M${X(n)} ${Y(0)}V${Y(now.P)}`} /><path className="line a" d={`M${X(start.n)} ${Y(0)}V${Y(was.P)}`} /><circle className="now" cx={X(n)} cy={Y(now.P)} r={6} /><circle className="was" cx={X(start.n)} cy={Y(was.P)} r={6} />
        </>; }}
      </Plot>
      <p className="key"><i className="a" />原始 {start.n.toFixed(1)} g<i className="b" />现在 {n.toFixed(3)} g<span>三条线从下到上：空气；加上前轮；再加后轮，就是全部</span></p>
    </>
  );
}

/* throttle ———— 两根轴各用掉几成，用满的线在哪里 */
export const ThrottleKnobs = () => (
  <div className="sliders">
    <Range name={<>向前的加速度 {m`\vax`}，油门</>} of={of("ax")} value={use((s) => s.ax)} from={start.ax} min={0} max={0.5} step={0.005} show={(x) => `${x.toFixed(3)} g`} onChange={(ax) => put({ ax })} />
    <Range name={<>横向加速度 {m`\vn`}，方向</>} of={of("n")} value={use((s) => s.nx)} from={start.nx} min={0.8} max={1.4} step={0.005} show={(x) => `${x.toFixed(3)} g`} onChange={(nx) => put({ nx })} />
  </div>
);
export function ThrottleReads() {
  const nx = use((s) => s.nx), ax = use((s) => s.ax), now = moment(nx, "now", { ahead: ax }), was = moment(start.nx, "now"), or = (x: number) => (pressed({ nx, ax }).state === "over" ? "—" : N(x));
  return <Reads><Read name={<>两个后轮一共推 {m`\vP`}</>} was={`原始 ${was.push.toFixed(0)}`}>{or(now.push)}</Read><Read name="其中用来加速的" was="原始 0">{or(REF.mass * ax * G)}</Read></Reads>;
}
const LINES = once(() => Array.from({ length: 26 }, (_, i) => ({ a: i / 50, ...ends({ ahead: i / 50 }) })));
const SLID = { f: "车头往外推", r: "车尾往外甩", spin: "内侧轮空转" };
export function Throttle() {
  const nx = use((s) => s.nx), ax = use((s) => s.ax), now = pressed({ nx, ax }), was = pressed(start), over = now.state === "over", [ref, w] = useWidth(), L = 44, full = (w - L - 10) / 1.2, bar = (x: number) => full * Math.min(x, 1.2), rear = now.end === "r", spin = now.end === "spin", says = over ? SLID[now.end] : "还在线上";
  const C: P2 = [150, 120], turn = over && !spin ? (rear ? 28 : -6) : 10, q = (turn * Math.PI) / 180, k = 42, spot: P2 = rear ? [C[0] + LR * k * Math.sin(q) + 46, C[1] + LR * k * Math.cos(q)] : [C[0] - LF * k * Math.sin(q) + 46, C[1] - LF * k * Math.cos(q)];
  /** 用掉几成。连推力都给不出的，没有几成可说 */
  const used = (x: number) => (x === Infinity ? "推不出来" : x > 2 ? "200% 以上" : share(x, x > 0.985 && x < 1.015 ? 1 : 0)), trace = (Y: (n: number) => number, X: (a: number) => number, of: (l: { f: number; r: number }) => number) => `M${LINES().map((l) => `${X(l.a).toFixed(1)} ${Y(of(l)).toFixed(1)}`).join("L")}`;
  return (
    <>
      <div className="used">
        <div ref={ref}>
          <svg width={w} height={150} viewBox={`0 0 ${w} 150`} role="img" aria-label={`前轴用掉 ${used(now.f)}，后轴${spin ? "" : "用掉 "}${used(now.r)}；原始 ${share(was.f)} 和 ${share(was.r)}`}>
            <text x={0} y={12} className="dim">各用掉了几成</text><path className="mark" d={`M${L + full} 18V146`} /><text x={L + full} y={12} textAnchor="middle">用满</text>
            {([["前轴", now.f, was.f], ["后轴", now.r, was.r]] as const).map(([name, x, x0], i) => { const y = 30 + i * 62; return (
              <g key={name}><text x={0} y={y + 19}>{name}</text><rect className="track" x={L} y={y} width={full} height={28} /><rect className={x > 1 ? "bar over" : "bar"} x={L} y={y} width={bar(x)} height={28} />
                <path className="line b" d={`M${L + bar(x)} ${y - 4}v36`} /><path className="line a" d={`M${L + bar(x0)} ${y - 4}v36`} /><text x={L + 8} y={y + 19} className="in">{used(x)}</text></g>); })}
          </svg>
        </div>
        <div className="slide"><Art w={300} h={230} label={over ? says : "车在线上"}>
          <Car at={C} k={k} turn={turn} tone={{ f: now.f > 1 ? "over" : "", r: now.r > 1 && !spin ? "over" : "", ri: spin ? "over" : "" }} />{over && !spin && <Vec from={spot} to={[spot[0] + 54, spot[1] + (rear ? 14 : 0)]} />}<text x={296} y={222} textAnchor="end">{says}</text>
        </Art></div>
      </div>
      <Plot label={`向前加速 ${ax.toFixed(3)} g，横向 ${nx.toFixed(3)} g`} height={360} x={{ min: 0, max: 0.5, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], name: "向前的加速度（g）", show: (x) => x.toFixed(1) }} y={{ min: 0.8, max: 1.45, ticks: [0.8, 1, 1.2, 1.4], name: "横向加速度（g）", show: (x) => x.toFixed(1) }}>
        {({ X, Y }) => <>
          <path className="area" d={`${trace(Y, X, (l) => Math.min(l.f, l.r))}L${X(0.5)} ${Y(0.8)}L${X(0)} ${Y(0.8)}Z`} />
          <path className="line soft" d={trace(Y, X, (l) => l.f)} /><path className="line" d={trace(Y, X, (l) => l.r)} />
          <text x={X(0.49)} y={Y(LINES()[20]!.f) - 14} textAnchor="end" className="dim">前轴用满</text><text x={X(0.36)} y={Y(LINES()[18]!.r) + 34} textAnchor="end">后轴用满</text><text x={X(0.03)} y={Y(0.87)} className="dim">线以下，两根轴都够用</text>
          <path className="line b" d={`M${X(start.ax)} ${Y(start.nx)}L${X(ax)} ${Y(nx)}`} strokeDasharray="2 4" /><circle className="now" cx={X(ax)} cy={Y(nx)} r={7} /><circle className="was" cx={X(start.ax)} cy={Y(start.nx)} r={6} />
        </>}
      </Plot>
      <p className="key"><i className="a dot" />原始，匀速<i className="b dot" />现在<span>琥珀色：要出的比能出的多，抓不住了</span></p>
    </>
  );
}
