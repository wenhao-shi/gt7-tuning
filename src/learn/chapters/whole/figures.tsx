import { Cell } from "../../kit/room.tsx";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { A, arc, Art, line, Vec, type P2 } from "../../kit/draw.tsx";
import { pct, radian as rad } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { limits, loads, plain, used } from "../../model/car.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { axleGrip, grip, slipUse } from "../../model/tyre.ts";
import { hands } from "../../state.ts";
import { need } from "./bend.ts";
import { HALF, HT, LF, LR, Mark, plot, RearCar, TopCar, Way } from "./car.tsx";
import { shareNow, start, target } from "./start.ts";
import { best, first, lost, past } from "./trials.ts";
import "./style.css";

export { Bodies, Circle, Limits, Missing, Question, Rubber, Shift } from "./scenes.tsx";
export { Tread } from "./tread.tsx";

const { m, of } = kit("whole"), { use, put } = hands("whole");
const W = REF.mass * G, Wf = W * REF.frontWeight;
const round = (x: number, d = 0) => x.toFixed(d).replace("-", "−"), pc = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;

/* turning ———— 四块接地面上的力加起来，把车往弯心拉 */
export const SpeedKnob = () => <Range name={<>车速 {m`\vv`}</>} of={of("v")} value={use((s) => s.speed)} from={start.speed} min={40} max={110} step={1} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed })} />;
export function SpeedReads() {
  const n = need(use((s) => s.speed)), was = need(start.speed);
  return <Reads><Read name={<>横向加速度 {m`\vn`}</>} was={`原始 ${round(was, 2)}`}>{round(n, 2)} g</Read><Read name={<>四块接地面一共要出 {m`\vF`}</>} was={`原始 ${round((was * W) / 1000, 1)}`}>{round((n * W) / 1000, 1)} kN</Read></Reads>;
}
export function Turning() {
  const speed = use((s) => s.speed), n = need(speed), was = need(start.speed), C: P2 = [470, 205], k = 78, far = (x: number) => x * 130, top = best();
  return (
    <>
      <div className="sheet tall"><Art h={420} label={`俯视图：车以每小时 ${speed} 公里左转，四块接地面上的侧向力都指向弯心。红箭头是现在，蓝箭头是原始车速`}>
        <Way /><TopCar at={C} k={k} />
        {[-LF, LR].map((y) => [-HT, HT].map((x) => { const from: P2 = [C[0] + x * k, C[1] + y * k]; return <g key={`${x}${y}`}><Vec className="b" from={from} to={[from[0] - far(n), from[1]]} /><Vec className="a" from={[from[0], from[1] + 13]} to={[from[0] - far(was), from[1] + 13]} /></g>; }))}
        <Mark s="F" anchor="end" at={[C[0] - 110, C[1] + 6]} before="同色的四支加起来是 " />
        {/* 车速画在车外面，长短按比例，不和侧向力的箭头挤在一起 */}
        <Mark s="v" at={[636, 300 - speed * 0.9]}><Vec className="b" from={[606, 300]} to={[606, 300 - speed * 1.8]} /><Vec className="a" from={[620, 300]} to={[620, 300 - start.speed * 1.8]} /></Mark>
      </Art></div>
      <Plot label={`车速 ${speed} 公里每小时，横向加速度 ${n.toFixed(2)} 个 g；原始 ${was.toFixed(2)}。这辆车最多 ${top.toFixed(2)}`} height={260} x={{ min: 40, max: 110, ticks: [40, 60, 80, 100], name: "车速（km/h）" }} y={{ min: 0, max: 1.8, ticks: [0, 0.5, 1, 1.5], name: "四块接地面平均要达到的摩擦系数 n" }}>
        {({ X, Y, curve }) => <>
          <path className="line soft" d={curve(need)} /><path className="mark" d={`M${X(40)} ${Y(top)}H${X(110)}`} /><text x={X(41)} y={Y(top) - 8}>这辆车最多能给 {top.toFixed(2)}</text>
          <path className="line b" d={`M${X(speed)} ${Y(0)}V${Y(n)}`} /><path className="line a" d={`M${X(start.speed)} ${Y(0)}V${Y(was)}`} /><circle className="now" cx={X(speed)} cy={Y(n)} r={5} /><circle className="was" cx={X(start.speed)} cy={Y(was)} r={5} />
        </>}
      </Plot>
      <p className="key"><i className="a" />原始 {start.speed} km/h<i className="b" />现在 {speed} km/h</p>
    </>
  );
}

/* slip ———— 左：接地面里每一处出多少力；右：合起来的侧向力 */
export const SlipKnobs = () => (
  <div className="sliders">
    <Range name={<>侧偏角 {m`\val`}</>} of={of("al")} value={use((s) => s.alpha)} from={start.alpha} min={0} max={10} step={0.1} show={(x) => `${x.toFixed(1)}°`} onChange={(alpha) => put({ alpha })} />
    <Range name={<>这个轮子压着 {m`\vN`}</>} of={of("N")} value={use((s) => s.load)} from={start.load} min={500} max={7500} step={100} show={(x) => `${round(x)} N`} onChange={(load) => put({ load })} />
  </div>
);
const part = (alpha: number) => Math.min(rad(alpha) / TYRE.full, 1), push = (alpha: number, load: number) => slipUse(TYRE, rad(alpha)) * grip(TYRE, load);
export function SlipReads() {
  const alpha = use((s) => s.alpha), load = use((s) => s.load);
  return <Reads><Read name={<>侧向力 {m`\vF`}</>} was={`原始 ${round(push(start.alpha, start.load))}`}>{round(push(alpha, load))} N</Read><Read name="用掉了最大侧向力的" was={`原始 ${pc(slipUse(TYRE, rad(start.alpha)), 1)}`}>{pc(slipUse(TYRE, rad(alpha)), 1)}</Read><Read name={<>在滑的占 {m`\vt`}</>} was={`原始 ${pc(part(start.alpha))}`}>{pc(part(alpha))}</Read></Reads>;
}
export function Slip() {
  const alpha = use((s) => s.alpha), load = use((s) => s.load), t = part(alpha), F = push(alpha, load), t0 = part(start.alpha);
  const x0 = 308, top = 50, long = 340, Y = (u: number) => top + long * u, unit = 260 / (1.5 * grip(TYRE, 7500)), at = (N: number, v: number, u: number): P2 => [x0 - unit * grip(TYRE, N) * v, Y(u)], most = (u: number) => 6 * u * (1 - u), edge = 1 - t;
  const shape = (N: number, s: number) => plot((u) => at(N, Math.min(6 * s * u, most(u)), u), 0, 1, 80);
  return (
    <>
      <div className="pair">
        <Cell wide={0.48}>
        <div className="sheet deep"><Art w={420} h={430} label={`接地面从前到后每一处的侧向力，指向弯心。后面 ${pc(t)} 在滑`}>
          <text x={x0} y={24} textAnchor="end" className="dim">← 弯心　每一截出多少力</text>
          <rect className="contact" x={x0 + 4} y={top} width={46} height={long} rx={8} /><rect className="sliding" x={x0 + 4} y={Y(edge)} width={46} height={long * t} />
          <path className="line faint" d={plot((u) => at(load, most(u), u), 0, 1)} />
          {alpha > 0 && <><path className="area now" d={`${plot((u) => at(load, Math.min(6 * t * u, most(u)), u), 0, Math.max(0.001, edge))}L${x0} ${Y(edge)}Z`} />{t > 0.005 && <path className="area now slid" d={`${plot((u) => at(load, most(u), u), edge, 1)}L${x0} ${Y(edge)}Z`} />}</>}
          <path className="line b" d={shape(load, t)} /><path className="line a" d={shape(start.load, t0)} />
          <g className="def" data-s={of("u")}><text x={x0 + 58} y={Y(0) + 6}>前端</text><text x={x0 + 58} y={Y(1) + 2}>后端</text></g>
          {edge > 0.12 && <text x={x0 + 58} y={Y(edge / 2) + 6} className="dim">粘住</text>}
          {t > 0.1 && t < 1 && <Mark s="t" at={[x0 + 58, Y(Math.min(0.9, 1 - t / 2)) + 6]} after=" 在滑" />}{t >= 1 && <text x={x0 + 58} y={Y(0.5)}>在滑</text>}
          <g className="def" data-s={of("mu")}><text x={x0 - 6} y={Y(1) + 34} textAnchor="end" className="dim">灰虚线：摩擦的上限</text></g>
        </Art></div>
        <Plot label={`侧偏角 ${alpha.toFixed(1)} 度时，侧向力 ${round(F)} 牛`} height={430} x={{ min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], name: "侧偏角 α（度）" }} y={{ min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], name: "侧向力 F（kN）" }}>
          {({ X, Y, curve }) => <>
            <path className="line b" d={curve((x) => push(x, load) / 1000)} /><path className="line a" d={curve((x) => push(x, start.load) / 1000)} />
            <circle className="now" cx={X(alpha)} cy={Y(F / 1000)} r={6} /><circle className="was" cx={X(start.alpha)} cy={Y(push(start.alpha, start.load) / 1000)} r={5} />
            <path className="mark" d={`M${X(8)} ${Y(0)}V${Y(9.4)}`} /><g className="def" data-s={of("as")}><text x={X(8) - 8} y={Y(0.35)} textAnchor="end">从这里起整块在滑</text></g>
          </>}
        </Plot>
        </Cell>
      </div>
      <p className="key"><i className="a" />原始 {start.alpha}°，{start.load} N<i className="b" />现在<span>两幅里的红色面积和红点，是同一个侧向力</span></p>
    </>
  );
}

/* load ———— 抓地曲线是弯的，两点连线的中点总在曲线下面 */
export const LoadKnob = () => <Range name={<>前轴的载荷转移 {m`\vD`}</>} of={of("D")} value={use((s) => s.delta)} from={start.delta} min={0} max={3390} step={10} show={(x) => `${round(x)} N`} onChange={(delta) => put({ delta })} />;
export function LoadReads() {
  const delta = use((s) => s.delta), was = axleGrip(TYRE, Wf, start.delta);
  return <Reads><Read name={<>前轴最多能出 {m`\vFax`}</>} was={`原始 ${round(was)}`}>{round(axleGrip(TYRE, Wf, delta))} N</Read><Read name="比压得一样时亏了" was={`原始 ${pc(lost(start.delta), 1)}`}>{pc(lost(delta), 1)}</Read></Reads>;
}
export function Load() {
  const delta = use((s) => s.delta), half = Wf / 2, f = (N: number) => grip(TYRE, N) / 1000, mid = (d: number) => axleGrip(TYRE, Wf, d) / 2000, px = 62 / half, [L, R] = [360 - HALF * 0.8, 360 + HALF * 0.8];
  return (
    <>
      <div className="sheet"><Art h={330} label={`从车后面看前轴：内侧轮压着 ${round(half - delta)} 牛，外侧轮压着 ${round(half + delta)} 牛`}>
        <Way /><RearCar x={360} y={190} k={0.8} />
        {([[L, half - delta, half - start.delta, "end", -1], [R, half + delta, half + start.delta, "start", 1]] as const).map(([x, now, was, anchor, s]) => <g key={x}><Vec className="b" from={[x, 198 + now * px]} to={[x, 196]} /><Vec className="a" from={[x - s * 16, 198 + was * px]} to={[x - s * 16, 196]} /><text x={x + s * 10} y={226} textAnchor={anchor}>{s < 0 ? "内侧轮" : "外侧轮"} {round(now)} N</text></g>)}
        <Mark s="D" anchor="middle" at={[360, 262]} before="左右各差 " />
      </Art></div>
      <div className="pair">
        <Cell wide={0.48}>
        <Plot label={`内侧轮压着 ${round(half - delta)} 牛，外侧轮压着 ${round(half + delta)} 牛，两个轮子平均最多出 ${mid(delta).toFixed(2)} 千牛`} height={330} x={{ min: 0, max: 7000, ticks: [0, 2000, 4000, 6000], name: "一个轮子的载荷 N（N）" }} y={{ min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], name: "一个轮子最多能出（kN）" }}>
          {({ X, Y, curve }) => <>
            <path className="line soft" d={curve(f)} />
            {([["b", delta], ["a", start.delta]] as const).map(([c, d]) => <g key={c}><path className={`line ${c}`} d={`M${X(half - d)} ${Y(f(half - d))}L${X(half + d)} ${Y(f(half + d))}`} />{[-1, 1].map((s) => <circle key={s} className={c === "b" ? "now" : "was"} cx={X(half + s * d)} cy={Y(f(half + s * d))} r={5} />)}</g>)}
            <circle className="here" cx={X(half)} cy={Y(f(half))} r={4} /><path className="gap" strokeWidth={4} d={`M${X(half)} ${Y(f(half))}V${Y(mid(delta))}`} />
            
            {delta > 1500 && <g className="def" data-s={of("b")}><text x={X(half) + 12} y={Y(mid(delta)) + 26}>每个轮子平均少 <tspan className="it">b</tspan><tspan className="it">Δ</tspan>²</text></g>}
            <text x={Math.max(X(half - delta) + 12, X(0) + 44)} y={Math.min(Y(f(half - delta)) + 20, Y(0) - 8)} className="dim">内侧轮</text><text x={X(half + delta) - 8} y={Y(f(half + delta)) - 12} textAnchor="end" className="dim">外侧轮</text>
          </>}
        </Plot>
        <Plot label={`载荷转移 ${round(delta)} 牛时，前轴亏掉 ${pc(lost(delta), 1)} 的抓地；原始亏 ${pc(lost(start.delta), 1)}`} height={330} x={{ min: 0, max: 3500, ticks: [0, 1000, 2000, 3000], name: "载荷转移 Δ（N）" }} y={{ min: 0, max: 14, ticks: [0, 5, 10], name: "整根前轴亏了几成抓地（%）" }}>
          {({ X, Y, curve }) => <>
            <path className="line soft" d={curve((d) => lost(d) * 100, 0, 3390)} />
            <path className="line b" strokeWidth={4} d={`M${X(delta)} ${Y(0)}V${Y(lost(delta) * 100)}`} /><path className="line a" d={`M${X(start.delta)} ${Y(0)}V${Y(lost(start.delta) * 100)}`} />
            <circle className="now" cx={X(delta)} cy={Y(lost(delta) * 100)} r={6} /><circle className="was" cx={X(start.delta)} cy={Y(lost(start.delta) * 100)} r={5} />
          </>}
        </Plot>
        </Cell>
      </div>
      <p className="key"><i className="a dot" />原始 Δ = {start.delta} N<i className="b dot" />现在<span>白点是压得一样时，红的竖线是亏掉的那一份</span></p>
    </>
  );
}

/* ends ———— λ 和 n 两个滑块，两根轴各用掉几成 */
const LAMS: P2 = [0.3, 0.8];
export const EndsKnobs = () => (
  <div className="sliders">
    <Range name={<>前轴分走几成 {m`\vlam`}</>} of={of("lam")} value={use(shareNow)} from={start.lam} min={LAMS[0]} max={LAMS[1]} step={0.005} show={(x) => x.toFixed(3)} onChange={(lam) => put({ lam })} />
    <Range name={<>横向加速度 {m`\vn`}</>} of={of("n")} value={use((s) => s.n)} from={start.n} min={0} max={1.6} step={0.005} show={(x) => `${x.toFixed(3)} g`} onChange={(n) => put({ n })} />
  </div>
);
export function EndsReads() {
  const at = limits(plain(REF, use(shareNow))), was = limits(plain(REF, start.lam)), B = (x: typeof at) => pct(x.r / x.f - 1);
  return <Reads><Read name={<>前轴的极限 {m`\vnf`}</>} was={`原始 ${was.f.toFixed(2)}`}>{at.f.toFixed(2)} g</Read><Read name={<>后轴的极限 {m`\vnr`}</>} was={`原始 ${was.r.toFixed(2)}`}>{at.r.toFixed(2)} g</Read><Read name={<>平衡 {m`\vB`}</>} was={`原始 ${B(was)}`}>{B(at)}</Read></Reads>;
}
/** 和 question 里同一辆车、同一个弯。没到极限，车好好地走在线上，只标出哪一头会先用满；超过了，才画它滑出去 */
export function EndsCar({ end, over, f, r }: { end: "f" | "r" | "both"; over: boolean; f: boolean; r: boolean }) {
  const O: P2 = [-120, 292], R = 330, on = 0.5, [turn, out] = !over ? [on * 57.3, 0] : end === "f" ? [12, 48] : end === "r" ? [56, 8] : [on * 57.3, 48], at: P2 = [O[0] + (R + out) * Math.cos(on), O[1] - (R + out) * Math.sin(on)];
  const lit = (axle: "f" | "r", hot: boolean) => (hot ? "over" : !over && (end === "both" || end === axle) ? "soon" : ""), axle = (y: number, x = 1.15): P2 => { const q = (turn / 180) * Math.PI; return [at[0] + 33 * (x * Math.cos(q) + y * Math.sin(q)), at[1] + 33 * (y * Math.cos(q) - x * Math.sin(q))]; };
  const says = over ? { f: "车头往外推", r: "车尾往外甩", both: "整辆车往外滑" }[end] : { f: "前轴会先用满", r: "后轴会先用满", both: "两头一起用满" }[end], spot = axle(end === "f" ? -LF : end === "r" ? LR : 0), go = axle(end === "f" ? -LF : end === "r" ? LR : 0, 1.3);
  return (
    <div className="ends-car"><Cell wide={0.41} tall={190}><Art w={380} h={270} label={`从上面看左转的车。${says}${over ? "" : "，现在还没有滑"}`}>
      <path className="span dash" d={arc(O, R, 0.02, 0.86)} />
      <TopCar at={at} k={33} turn={turn} tyres={{ f: lit("f", f), r: lit("r", r) }} />
      {over ? <Vec from={go} to={[go[0] + 46, go[1] + (end === "r" ? 34 : 8)]} /> : <path className="thin" d={line([spot[0] + 4, spot[1]], [spot[0] + 24, spot[1]])} />}
      <text x={over ? 372 : spot[0] + 30} y={over ? 258 : spot[1] + 6} textAnchor={over ? "end" : "start"}>{says}</text>
      {!over && <text x={372} y={258} textAnchor="end" className="dim">现在还没有滑</text>}
    </Art></Cell></div>
  );
}
/** 每根轴用掉了几成抓地 */
function EndsBars() {
  const lam = use(shareNow), n = use((s) => s.n), [ref, w] = useWidth(), now = plain(REF, lam), u = used(now, n), u0 = used(plain(REF, start.lam), start.n), N = loads(now, n), L = 48, full = (w - L - 46) / 1.15, bar = (x: number) => full * Math.min(x, 1.15);
  return (
    <div ref={ref} className="limits-bars">
      <svg width={w} height={150} viewBox={`0 0 ${w} 150`} role="img" aria-label={`前轴用掉 ${pc(u.f, 1)}，后轴用掉 ${pc(u.r, 1)}`}>
        <text x={0} y={12} className="dim">现在用掉了几成抓地</text><path className="mark" d={`M${L + full} 18V146`} /><text x={L + full} y={12} textAnchor="middle">用满</text>
        {([["前轴", u.f, u0.f, N.fi, N.fo], ["后轴", u.r, u0.r, N.ri, N.ro]] as const).map(([name, x, x0, i, o], j) => { const y = 28 + j * 62; return (
          <g key={name}>
            <text x={0} y={y + 17}>{name}</text><rect className="track" x={L} y={y} width={full} height={24} /><rect className={x > 1.0005 ? "bar over" : "bar"} x={L} y={y} width={bar(x)} height={24} />
            <path className="line b" d={`M${L + bar(x)} ${y - 4}v32`} /><path className="line a" d={`M${L + bar(x0)} ${y - 4}v32`} /><text x={w} y={y + 17} textAnchor="end">{pc(x, 0)}</text>
            <text x={L} y={y + 42} className="dim">内侧轮 {round(i)} N　外侧轮 {round(o)} N</text>
          </g>); })}
      </svg>
    </div>
  );
}
export function Ends() {
  const lam = use(shareNow), n = use((s) => s.n), now = plain(REF, lam), was = plain(REF, start.lam), u = used(now, n), star = target(), one = first(lam);
  return (
    <>
      <div className="ends-top">
      <Cell wide={0.556}><EndsBars /></Cell>
      <EndsCar end={one.even ? "both" : one.end} over={past(n, one.g)} f={u.f > 1.0005} r={u.r > 1.0005} />
      </div>
      <Plot label={`前后轴各自的极限随 λ 怎么变。两条线在 ${star.toFixed(2)} 相交，那里整车的极限最高。现在 λ 是 ${lam.toFixed(3)}`} height={360} x={{ min: LAMS[0], max: LAMS[1], ticks: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8], name: "前轴分走几成 λ" }} y={{ min: 1.2, max: 1.5, ticks: [1.2, 1.3, 1.4, 1.5], name: "用满时是几个 g" }}>
        {({ X, Y, curve }) => { const f = (x: number) => limits(plain(REF, x)).f, r = (x: number) => limits(plain(REF, x)).r, y = Math.max(1.2, Math.min(1.5, n)), left = X(lam) + 84 > X(LAMS[1]); return <>
          <path className="mark" d={`M${X(star)} ${Y(1.2)}V${Y(1.5)}`} /><text x={X(star)} y={Y(1.2) - 40} textAnchor="end" className="dim">车尾先滑 ←　</text><text x={X(star)} y={Y(1.2) - 40} className="dim">　→ 车头先滑</text><text x={X(star) + 8} y={Y(1.48)}>平衡点 {star.toFixed(2)}</text>
          <path className="line" d={curve(f, ...LAMS, 40)} /><path className="line soft" d={curve(r, ...LAMS, 40)} />
          <text x={X(0.795)} y={Y(f(0.8)) + 24} textAnchor="end">前轴的极限</text><text x={X(0.795)} y={Y(r(0.8)) - 12} textAnchor="end">后轴的极限</text>
          {!one.even && <path className="span" d={`M${X(lam)} ${Y(one.g)}V${Y(one.other)}`} />}{Math.abs(one.B) > 0.03 && <g className="def" data-s={of("B")}><text x={X(lam) + (left ? -10 : 10)} y={Y((one.g + one.other) / 2) + 4} textAnchor={left ? "end" : "start"}><tspan className="it">B</tspan> {pct(one.B)}</text></g>}
          <circle className="now" cx={X(lam)} cy={Y(y)} r={6} /><circle className="was" cx={X(start.lam)} cy={Y(start.n)} r={5} />
        </>; }}
      </Plot>
      <p className="key"><i className="a dot" />原始<i className="b dot" />现在开到的 λ 和 g<span>竖线：两根轴的极限差多少，就是 B</span><span>琥珀色：超过了极限</span></p>
    </>
  );
}
