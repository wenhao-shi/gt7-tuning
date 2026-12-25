import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { degree, num, once } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { RADIUS } from "../../model/reference.ts";
import { hands, useLearn, usePassed } from "../../state.ts";
import { target } from "../whole/index.ts";
import { left } from "./checks.ts";
import type { Moment } from "./drive.ts";
import { critical, grips, lag, need, smallEdge, speedAt, step, topOf, type Pair } from "./model.ts";
import { flick, HARD, LIMP } from "./numbers.ts";
import { ASK, HELD } from "./start.ts";
import "./style.css";

const { m } = kit("transient"), { use, put } = hands("transient");
const kmh = (v: number) => num(v * 3.6, 0);

/** rod：从上面看，一根杆连着两团质量，两头各有自己的方向 */
export function Rod() {
  const [ref, w] = useWidth(), wide = w > 560, h = wide ? 310 : 246, k = wide ? 1 : 0.72, span = Math.min(w * (wide ? 0.5 : 0.56), 430);
  const rad = (d: number) => (d * Math.PI) / 180, nose = 10, x0 = w * (wide ? 0.16 : 0.12), y0 = h * (wide ? 0.72 : 0.74), x1 = x0 + span * Math.cos(rad(nose)), y1 = y0 - span * Math.sin(rad(nose));
  const ray = (x: number, y: number, d: number, len: number) => ({ x1: x, y1: y, x2: x + len * k * Math.cos(rad(d)), y2: y - len * k * Math.sin(rad(d)) });
  const arc = (x: number, y: number, from: number, to: number, r: number) => { const p = (d: number) => `${x + r * k * Math.cos(rad(d))} ${y - r * k * Math.sin(rad(d))}`; return `M${p(from)}A${r * k} ${r * k} 0 0 0 ${p(to)}`; };
  const wheel = (x: number, y: number, d: number) => <rect className="wheel" x={x - 24 * k} y={y - 8 * k} width={48 * k} height={16 * k} rx={3} transform={`rotate(${-d} ${x} ${y})`} />;
  const dash = (x: number, y: number, d: number, len: number) => { const r = ray(x, y, d, len); return <path className="line faint" d={`M${r.x1} ${r.y1}L${r.x2} ${r.y2}`} />; };
  const steer = 34, front = 14, rear = -8, F = 92;
  return (
    <div ref={ref}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="俯视：一根杆连着车头和车尾两团质量。前轮朝着的方向和车头走的方向差前轴侧偏角，车尾同样">
        <text x={12} y={18} className="dim">弯心在上面这一侧</text>
        <path className="rodline" d={`M${x0} ${y0}L${x1} ${y1}`} />
        {dash(x1, y1, steer, 130)}{dash(x0, y0, nose, 130)}
        <Arrow className="soft" {...ray(x1, y1, front, 130)} /><Arrow className="soft" {...ray(x0, y0, rear, 130)} />
        <Arrow {...ray(x1, y1, steer + 90, F)} /><Arrow {...ray(x0, y0, nose + 90, F)} />
        <path className="line soft" d={arc(x1, y1, front, steer, 84)} /><path className="line soft" d={arc(x0, y0, rear, nose, 84)} />
        {wheel(x1, y1, steer)}{wheel(x0, y0, nose)}<circle className="here" cx={x1} cy={y1} r={6} /><circle className="here" cx={x0} cy={y0} r={6} />
        <text x={x1 + 92 * k} y={y1 - 92 * k * Math.sin(rad(24)) + 4}>α 前</text><text x={x0 + 92 * k} y={y0 - 92 * k * Math.sin(rad(1)) + 4}>α 后</text>
        <text x={ray(x1, y1, steer, 134).x2 - 8} y={ray(x1, y1, steer, 134).y2 - 8} textAnchor={wide ? "start" : "end"} className="dim">前轮朝着</text>
        <text x={wide ? x1 + 60 : w - 4} y={y1 + (wide ? 24 : 30)} textAnchor={wide ? "start" : "end"} className="dim">车头正往这边走</text><text x={x0 + 40 * k} y={y0 + 46 * k} className="dim">车尾正往这边走</text>
        <text x={ray(x1, y1, steer + 90, F).x2} y={ray(x1, y1, steer + 90, F).y2 - 8} textAnchor="middle">前轴的侧向力</text><text x={Math.max(42, ray(x0, y0, nose + 90, F).x2)} y={ray(x0, y0, nose + 90, F).y2 - 8} textAnchor="middle">后轴的侧向力</text>
      </svg>
    </div>
  );
}

/** turnin：方向一下打过去，车头和车尾各到了最后的几成 */
export function Turnin() {
  const speed = use((s) => s.speed), passed = usePassed("transient/turnin"), v = speed / 3.6, was = 100 / 3.6, T = 1;
  return (
    <>
      <Plot label={`车速 ${speed} 公里每小时，方向一下打过去以后，车头转动到了最后快慢的几成`} height={300} x={{ min: 0, max: T, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], name: "方向打过去以后（秒）" }} y={{ min: 0, max: 1.08, ticks: [0, 0.5, 0.9], name: "到了最后的几成", show: (y) => `${Math.round(y * 100)}%` }}>
        {({ X, Y, curve }) => <>
          <path className="mark" d={`M${X(0)} ${Y(0.9)}H${X(T)}`} />
          <path className="line soft" d={curve((t) => step(v, t).rear)} /><path className="line a" d={curve((t) => step(was, t).turn)} /><path className="line b" d={curve((t) => step(v, t).turn)} />
        </>}
      </Plot>
      <p className="key"><i className="a" />车头转动，100 km/h<i className="b" />车头转动，现在<i className="soft" />后轴的侧向力，现在</p>
      <Range name="车速" value={speed} from={100} min={40} max={280} step={5} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed })} />
      <Reads><Read name={<>追上方向要的时间 {m`\vtau`}</>}>{num(lag(v) * 1000)} ms</Read><Read name="车头转到九成">{passed ? `${num(Math.LN10 * lag(v), 2)} 秒` : "过了检查再显示"}</Read><Read name="这段时间车走了">{passed ? `${num(Math.LN10 * lag(v) * v, 1)} m` : "过了检查再显示"}</Read></Reads>
    </>
  );
}

const TOP = 1.4, N0 = 0.2;
/** edge：一幅两根轴要斜多少，一幅车速和临界车速 */
export function Edge() {
  const { lam, n: want } = use((s) => s), passed = usePassed("transient/edge"), mine = useLearn((s) => target(s.hands["whole"] as Parameters<typeof target>[0], s.passed));
  const top = topOf(lam), n = Math.min(want, top - 0.002), curve = (x: number) => need(lam, x), c = grips(curve, n), edge = smallEdge(lam, RADIUS), slips = need(lam, n), end = top - 1e-4;
  const vc = (x: number) => critical(grips(curve, x)) * 3.6, start = (() => { let x = end; while (x > N0 && vc(x) < 200) x -= 0.004; return x; })();
  const axle = (a: keyof Pair, x: number) => Math.min(degree(need(lam, x)[a]), 8), x = { min: N0, max: TOP, ticks: [0.4, 0.6, 0.8, 1, 1.2, 1.4], name: "横向加速度（g）" };
  return (
    <>
      <div className="pair">
        <Plot label={`前后轴各要斜多少度，前轴 ${num(degree(slips.f), 1)}，后轴 ${num(degree(slips.r), 1)}`} height={300} x={x} y={{ min: 0, max: 8, ticks: [0, 2, 4, 6, 8], name: "要的侧偏角（度）" }}>
          {({ X, Y, curve: draw }) => { const tip = (a: keyof Pair) => { const p = axle(a, end); return p; }; return <>
            {passed && edge && <path className="mark" d={`M${X(edge)} ${Y(0)}V${Y(8)}`} />}
            <path className="line" d={draw((x) => axle("f", x), N0, end, 200)} /><path className="line soft" d={draw((x) => axle("r", x), N0, end, 200)} />
            <circle className="here" cx={X(n)} cy={Y(axle("f", n))} r={5} /><circle className="here" cx={X(n)} cy={Y(axle("r", n))} r={5} />
            <text x={X(1.02)} y={Y(6.9)} textAnchor="end">{Math.abs(tip("f") - tip("r")) < 0.6 ? "两根轴一起竖起来" : tip("r") > tip("f") ? "后轴先竖起来" : "前轴先竖起来"}</text>
          </>; }}
        </Plot>
        <Plot label={`半径 55 米的弯里，车速 ${kmh(speedAt(n, RADIUS))} 公里每小时${passed ? `，临界车速 ${c.f > c.r ? kmh(critical(c)) : "没有"}` : ""}`} height={300} x={x} y={{ min: 0, max: 200, ticks: [0, 50, 100, 150, 200], name: "车速（km/h）" }}>
          {({ X, Y, curve: draw }) => <>
            {passed && edge && <path className="mark" d={`M${X(edge)} ${Y(0)}V${Y(200)}`} />}
            <path className="line" d={draw((x) => speedAt(x, RADIUS) * 3.6, N0, end)} /><circle className="here" cx={X(n)} cy={Y(speedAt(n, RADIUS) * 3.6)} r={5} /><text x={X(0.62)} y={Y(speedAt(0.62, RADIUS) * 3.6) - 16} textAnchor="end">车自己的速度</text>
            {passed && start < end - 0.006 && <><path className="line b" d={draw((x) => Math.min(200, vc(x)), start, end, 160)} /><text x={X(start) - 10} y={Y(186)} textAnchor="end">临界车速</text></>}
            {passed && edge && <text x={X(edge) - 8} y={Y(0) - 10} textAnchor="end" className="dim">{num(edge, 2)} g</text>}
          </>}
        </Plot>
      </div>
      <p className="key"><i />前轴<i className="soft" />后轴<span>车速那幅是在 55 m 的弯里慢慢加快。两个 c 的单位是 m/s² 每弧度</span></p>
      <div className="sliders">
        <Range name={<>前轴分走几成 {m`\vlam`}</>} value={lam} from={Math.round(mine * 100) / 100} min={0.4} max={0.6} step={0.01} show={(x) => num(x, 2)} onChange={(lam) => put({ lam })} />
        <Range name="横向加速度" value={want} min={0.4} max={1.38} step={0.01} show={(x) => `${num(x, 2)} g`} onChange={(n) => put({ n })} />
      </div>
      <Reads><Read name={<>{m`\vcf`}，前轴还有多硬</>}>{num(c.f, 1)}</Read><Read name={<>{m`\vcr`}，后轴还有多硬</>}>{num(c.r, 1)}</Read><Read name="车自己的速度">{kmh(speedAt(n, RADIUS))} km/h</Read><Read name="临界车速">{!passed ? "过了检查再显示" : c.f > c.r && critical(c) < 200 ? `${kmh(critical(c))} km/h` : c.f > c.r ? "很高，碰不到" : "没有"}</Read><Read name="极限">{num(top, 3)} g</Read></Reads>
      {want > n + 1e-9 && <p className="say">这个 {m`\vlam`} 到不了这么多 g，停在极限上。</p>}
    </>
  );
}

/** poke：碰歪 1 度以后，车尾还多斜几度 */
export function Poke() {
  const { share, radius } = use((s) => s), T = 3, now = Math.abs(left(share, radius, T));
  return (
    <>
      <Plot label={`半径 ${radius} 米，三秒以后偏差变成原来的 ${num(now, 1)} 倍`} height={300} x={{ min: 0, max: T, ticks: [0, 1, 2, 3], name: "碰了以后（秒）" }} y={{ min: -0.5, max: 2.5, ticks: [0, 1, 2], name: "车尾比稳态多斜几度" }}>
        {({ X, Y, curve }) => { const until = (() => { for (let t = 0; t < T; t += 0.02) if (left(share, radius, t) > 2.5) return t; return T; })(); return <>
          <path className="mark" d={`M${X(0)} ${Y(0)}H${X(T)}`} />
          <path className="line a" d={curve((t) => left(ASK.lam, RADIUS, t), 0, T, 120)} /><path className="line b" d={curve((t) => left(share, radius, t), 0, until, 160)} />
        </>; }}
      </Plot>
      <p className="key"><i className="a" />原始，55 m 的弯，λ 是 0.46<i className="b" />现在<span>都稳在 {num(HELD, 2)} g</span></p>
      <div className="sliders">
        <Range name="弯的半径" value={radius} from={RADIUS} min={20} max={130} step={5} show={(x) => `${x} m`} onChange={(radius) => put({ radius })} />
        <Range name={<>前轴分走几成 {m`\vlam`}</>} value={share} from={ASK.lam} min={0.4} max={0.6} step={0.005} show={(x) => num(x, 3)} onChange={(share) => put({ share })} />
      </div>
      <Reads><Read name="车速">{kmh(speedAt(HELD, radius))} km/h</Read><Read name="三秒以后，偏差是原来的">{now > 20 ? "二十倍以上" : `${num(now * 100)}%`}</Read><Read name="极限" was={`原来 ${num(topOf(ASK.lam), 3)}`}>{num(topOf(share), 3)} g</Read></Reads>
    </>
  );
}

const runs = once(() => ({ was: flick(), a: flick({ valve: { f: HARD, r: LIMP } }), b: flick({ valve: { f: LIMP, r: HARD } }) }));
/** late：前后减振器调到两头，载荷的分法和车头的转动 */
export function Late() {
  const all = runs(), T = 0.6;
  const line = (list: Moment[], pick: (x: Moment) => number, X: (x: number) => number, Y: (y: number) => number, from: number) => list.filter((x) => x.t >= from && x.t <= T + 1e-9).map((x, i) => `${i ? "L" : "M"}${X(x.t).toFixed(1)} ${Y(pick(x)).toFixed(1)}`).join("");
  const x = { min: 0, max: T, ticks: [0, 0.2, 0.4, 0.6], name: "开始打方向以后（秒）" };
  const three = (pick: (x: Moment) => number, from: number) => ({ X, Y }: { X: (x: number) => number; Y: (y: number) => number }) => <><path className="line" d={line(all.a, pick, X, Y, from)} /><path className="line soft" d={line(all.b, pick, X, Y, from)} /><path className="line a" d={line(all.was, pick, X, Y, from)} /></>;
  return (
    <>
      <div className="pair">
        <Plot label="搬走的载荷里前轴占几成：减振器两头调，开头差很多，半秒以后合到一起" height={280} x={x} y={{ min: 0.2, max: 1, ticks: [0.2, 0.4, 0.6, 0.8, 1], name: "搬走的载荷，前轴占几成", show: (y) => `${Math.round(y * 100)}%` }}>{three((x) => x.share, 0.03)}</Plot>
        <Plot label="车头转多快：三条线几乎叠在一起" height={280} x={x} y={{ min: 0, max: 30, ticks: [0, 10, 20, 30], name: "车头转多快（度每秒）" }}>{three((x) => degree(x.turn), 0)}</Plot>
      </div>
      <p className="key"><i />前面最硬、后面最软<i className="soft" />前面最软、后面最硬<i className="a" />原始</p>
    </>
  );
}
