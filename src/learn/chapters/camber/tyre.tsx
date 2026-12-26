import { A, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { during, path, since, until } from "../../kit/scrub.ts";
import { TYRE } from "../../model/reference.ts";
import { times, timesLong } from "./lean.ts";
import { DEG, STOCK } from "./model.ts";

/* 倒着的轮胎：从旁边看斜的圆，从上面看刷毛，沿宽度看压力，最后是抓地随倾斜的山包 */
const { Mark } = kit("camber");
type Num = (t: number) => number;
const many = (n: number, f: (u: number) => P2) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), UP = Math.PI / 2;

/** arc：上，斜着的圆为什么在地上走弧线；下，从上面看刷毛。第二屏换成每一处的力 */
export function Arc() {
  const a: Num = (t) => until(t, 0), b: Num = (t) => since(t, 1), R = 176, cx = 170, g = 236, half = 118, X0 = 80, X1 = 640, tip = 392, bow = 96, X = (u: number) => X0 + (X1 - X0) * u, gap = (u: number) => bow * 4 * u * (1 - u), at = 0.72, xs = 78;
  const drop = (x: number) => R - Math.sqrt(R * R - x * x), circle = (from: number, to: number) => line(...many(40, (u) => { const w = from + (to - from) * u; return [cx + R * Math.sin(w), g - R + R * Math.cos(w)]; })), w = Math.asin(half / R), foot: P2 = [540, g], tilt = 0.32, along = (r: number): P2 => [foot[0] - r * Math.sin(tilt), foot[1] - r * Math.cos(tilt)], h = 96;
  const base = 300, hill = (k: number) => line(...many(48, (u): P2 => [X(u), base - k * 4 * u * (1 - u)]));
  return (
    <Art label="从旁边看，离最低点 x 的地方，圆高出 x²/2r；从车后面看，圆是斜的，高出多少就往倒的那边偏出一份。从上面看，毛尖走直线，毛根走弧线，中间错开得最多。每一处的力和压力形状一样">
      <Show on={a}>
        <text x={20} y={22}>从旁边看</text><text x={400} y={22}>从车后面看</text>
        <path className="line soft" d={circle(-1.05, 1.05)} /><path className="line" d={circle(-w, w)} /><path className="thin" d={line([10, g], [330, g])} /><path className="span dash" d={line([cx, g], [cx, g - R])} />
        <Span from={[cx, g + 14]} to={[cx + xs, g + 14]} /><text x={cx + xs / 2} y={g + 42} textAnchor="middle"><It>x</It></text><Span from={[cx + xs, g]} to={[cx + xs, g - drop(xs)]} /><text x={cx + xs + 26} y={g - 8}><It>x</It>²/2<It>r</It></text>
        <path className="thin" d={line([400, g], [700, g])} /><path className="span dash" d={line(foot, [foot[0], g - 170])} /><path className="line" d={line(foot, along(170))} />
        <Span from={[foot[0] + 14, g]} to={[foot[0] + 14, along(h)[1]]} /><text x={foot[0] + 26} y={g - 40}>高出</text><Span from={along(h)} to={[foot[0], along(h)[1]]} /><text x={along(h)[0] - 14} y={along(h)[1] + 8} textAnchor="end">偏出</text>
        <text x={20} y={322}>从上面看，轮子朝画面上方倒</text>
        {many(10, (u) => [X(u), 0]).map(([x], i) => <path key={i} className="hair" d={line([x, tip], [x, tip + gap(i / 10)])} />)}<path className="line" d={line([X0, tip], [X1, tip])} /><path className="line soft" d={line(...many(40, (u) => [X(u), tip + gap(u)]))} />
        <text x={X(0.5)} y={tip - 12} textAnchor="middle">毛尖</text><text x={X(0.5)} y={tip + bow + 32} textAnchor="middle">毛根</text><text className="dim" x={X0 - 8} y={tip + 8} textAnchor="end">前</text><text className="dim" x={X1 + 8} y={tip + 8}>后</text>
      </Show>
      <Mark s="r" on={a} anchor="end" at={[cx - 8, g - R / 2]}><Vec from={[cx, g - R]} to={[cx, g]} /></Mark>
      <Mark s="c" on={a} anchor="middle" at={[foot[0] - 26, g - 178]}><Turn at={foot} r={158} from={UP} to={UP + tilt} /></Mark>
      <Mark s="ell" on={a} anchor="middle" at={[X(0.86), 578]}><Span from={[X0, 540]} to={[X1, 540]} /></Mark>
      <Mark s="u" on={a} anchor="end" at={[X(at) - 92, 578]} before="从前端起 "><circle className="here" cx={X(at)} cy={540} r={5} /></Mark>
      <Show on={b}><text x={20} y={30}>每一处出多少力</text><path className="fill slide" d={`${hill(210)}Z`} /><path className="line soft" d={hill(210)} /><path className="line" d={hill(66)} /><path className="thin" d={line([X0, base], [X1, base])} /><text className="dim" x={X0} y={base + 32}>前端</text><text className="dim" x={X1} y={base + 32} textAnchor="end">后端</text>
        <text x={360} y={420} textAnchor="middle">再倒，<It>q</It> 长高，最多贴住上面这条</text></Show>
      <Mark s="mu" on={b} anchor="middle" after={<It>p</It>} at={[360, base - 224]} say="地面最多给得出" /><Mark s="q" on={b} anchor="start" at={[372, base - 26]} say="刷毛出的"><Vec from={[360, base]} to={[360, base - 66]} /></Mark>
      <Show on={b}><Vec from={[250, 520]} to={[250, 470]} /><text x={270} y={504}>力朝着轮子倒的那边</text></Show>
    </Art>
  );
}

/** 立直过弯时，画的压力偏多少 */
export const SKEW = 0.8;
/** 压力是平均的 1+wx 倍时，这一条能出的侧向力是压匀时的几倍。s 是负荷敏感度，压着参考载荷 */
export const strip = (w: number, x: number) => (1 + w * x) * (1 - TYRE.s * w * x);
/** across：压力怎么偏；偏了以后每一条多出、少出多少；倒过来压匀 */
export function Across() {
  const mid = 360, W = 280, g = 268, one = 84, roof = 104, X = (x: number) => mid + (x * W) / 2, w: Num = (t) => path(t, [SKEW, SKEW, 0]), lean: Num = (t) => path(t, [0, 0, 11]), a: Num = (t) => until(t, 0), b: Num = (t) => during(t, 1), c: Num = (t) => since(t, 2);
  const n = 7, slices = Array.from({ length: n }, (_, i) => -1 + (2 * i + 1) / n), pw = W / n - 4, top = g + 14, gy = 470, gain = (x: number) => strip(SKEW, x) - 1;
  return (
    <Art label="外侧轮从后面看。过弯时靠外的一边压得更重，里边变轻，最外边比平均重 ω 倍。重的一条多出的力，抵不上轻的一条少掉的。轮子朝弯内倒，压力又匀了">
      <A className="tyre" transform={(t: number) => `skewX(${lean(t).toFixed(2)}) translate(${(-Math.tan(lean(t) * DEG) * g).toFixed(2)} 0)`} d={`M${X(-1)} ${g}L${X(-1)} ${roof + 30}Q${X(-1)} ${roof} ${X(-1) + 30} ${roof}H${X(1) - 30}Q${X(1)} ${roof} ${X(1)} ${roof + 30}L${X(1)} ${g}Z`} /><path className="thin" d={line([60, g], [660, g])} />
      {slices.map((x) => <A key={x} as="rect" className="press" x={X(x) - pw / 2} width={pw} y={top} height={(t: number) => one * (1 + w(t) * x)} />)}
      <path className="span dash" d={line([X(-1) - 30, top + one], [X(1) + 30, top + one])} />
      <text x={X(-1) - 22} y={top + 34} textAnchor="end">里</text><text x={X(1) + 40} y={top + 34}>外</text>
      <text x={X(-1) - 40} y={top + one + 8} textAnchor="end" className="dim">平均</text>
      <Show on={(t) => a(t) + c(t)}><Vec from={[mid - 20, g - 22]} to={[mid - 130, g - 22]} /><text x={mid + 12} y={g - 14}>地面推</text></Show><Show on={a}><Vec from={[mid + 20, 150]} to={[mid + 130, 150]} /><text x={mid + 8} y={158} textAnchor="end">车往外拉</text></Show>
      <Show on={a}><text x={360} y={24} textAnchor="middle">过弯，轮子立直</text><text x={360} y={530} textAnchor="middle" className="dim">灰条越长，那里压得越重</text></Show>
      <Mark s="om" on={a} at={[X(1) + 40, top + one * (1 + SKEW / 2) + 10]} before="平均 × "><Span from={[X(1) + 18, top + one]} to={[X(1) + 18, top + one * (1 + SKEW)]} /></Mark>
      <Show on={b}><text x={360} y={24} textAnchor="middle">压偏了，每一条能出的侧向力</text><path className="span dash" d={line([X(-1) - 30, gy + 20], [X(1) + 30, gy + 20])} />
        {slices.map((x) => { const v = gain(x) * 80; return <rect key={x} className={v > 0 ? "win" : "lose"} x={X(x) - pw / 2} width={pw} y={v > 0 ? gy + 20 - v : gy + 20} height={Math.abs(v)} />; })}
        <text x={X(1) + 40} y={gy + 2}>多出 {Math.round(gain(1) * 100)}%</text><text x={X(-1) - 40} y={gy + 62} textAnchor="end">少出 {Math.round(-gain(-1) * 100)}%</text></Show>
      <Show on={c}><text x={360} y={24} textAnchor="middle">过弯，朝弯内倒</text><path className="span dash" d={line([mid, g], [mid, 50])} /><path className="span" d={line([mid, g], [mid - 218 * Math.tan(11 * DEG), 50])} /></Show>
      <Mark s="cb" on={c} at={[mid + 14, 82]} say="正好压匀时的倾斜"><Turn at={[mid, g]} r={194} from={UP} to={UP + 11 * DEG} /></Mark>
      <Show on={c}><text x={360} y={530} textAnchor="middle" className="dim">再往里倒，里边又太重了</text></Show>
    </Art>
  );
}

/** hill：侧向力的山包；再加上往前往后的那一座 */
export function Hill() {
  const x0 = 96, x1 = 694, y0 = 470, y1 = 60, lo = 0.88, hi = 1.05, X = (deg: number) => x0 + ((deg + 3) / 9.3) * (x1 - x0), Y = (v: number) => y0 - ((v - lo) / (hi - lo)) * (y0 - y1), curve = (f: typeof times, from: number, to: number) => line(...many(80, (u): P2 => { const d = from + (to - from) * u; return [X(d), Y(f(STOCK, d * DEG))]; })), a: Num = (t) => until(t, 0), b: Num = (t) => since(t, 1), best = STOCK.best / DEG, pick = 1.2;
  return (
    <Art label="侧向力随倾斜变化是一座小山包：立直是 1，倒到 χb 多出 ν，倒到两倍又回到 1。往前往后的力在立直时最大，倒 3 度少 3%，倒 6 度少 11%">
      <text x={20} y={26}>最多能出的力，是立直时的几倍</text><path className="thin" d={`M${x0} ${y1 - 10}V${y0}H${x1}`} />
      {[0.9, 0.95, 1].map((v) => <text key={v} className="dim" x={x0 - 10} y={Y(v) + 8} textAnchor="end">{v}</text>)}{[-3, 0, 3, 6].map((d) => <g key={d}><rect className="patch" x={X(d) - 9} y={500} width={18} height={44} rx={5} transform={`rotate(${-d * 4} ${X(d)} 544)`} /><text className="dim" x={X(d)} y={578} textAnchor="middle">{d < 0 ? `−${-d}` : d}°</text></g>)}
      <path className="span dash" d={line([x0, Y(1)], [x1, Y(1)])} />
      <A className="line" d={curve(times, -3, 6.3)} opacity={(t: number) => path(t, [1, 0.45])} /><circle className="here" cx={X(best)} cy={Y(1 + STOCK.more)} r={6} />
      <Mark s="Fax" on={a} at={[X(-2.85), Y(1) - 14]} before="立直时 " />
      <Mark s="nu" on={a} at={[X(best) + 14, Y(1.012)]}><Span from={[X(best), Y(1)]} to={[X(best), Y(1 + STOCK.more)]} /></Mark>
      <Mark s="Fc" on={a} anchor="end" at={[X(pick) - 12, Y(0.955)]} say="倒着时"><Vec from={[X(pick), y0]} to={[X(pick), Y(times(STOCK, pick * DEG))]} /></Mark>
      <Mark s="cb" on={a} anchor="middle" at={[X(best) + 34, y0 - 30]}><path className="span dash" d={line([X(best), Y(1)], [X(best), y0])} /><Span from={[X(0), y0 - 14]} to={[X(best), y0 - 14]} /></Mark>
      <Show on={b}><path className="line" d={curve(timesLong, -3, 6.2)} /><text x={X(best)} y={Y(1 + STOCK.more) - 14} textAnchor="middle" className="dim">侧向力</text><circle className="here" cx={X(0)} cy={Y(1)} r={6} />
        {[best, 6].map((d) => <g key={d}><Span from={[X(d), Y(1)]} to={[X(d), Y(timesLong(STOCK, d * DEG))]} /><text x={d < 6 ? X(d) + 12 : X(d) - 12} y={d < 6 ? Y(1) + 30 : Y(0.96)} textAnchor={d < 6 ? "start" : "end"}>少 {Math.round((1 - timesLong(STOCK, d * DEG)) * 100)}%</text></g>)}
        <circle className="face" cx={X(-1.3)} cy={382} r={42} /><path className="thin" d={line([X(-1.3) - 78, 424], [X(-1.3) + 78, 424])} /></Show>
      <Mark s="Fx" on={b} anchor="middle" at={[X(-1.3), 322]} say="从旁边看"><Vec from={[X(-1.3) - 6, 412]} to={[X(-1.3) - 72, 412]} /><Vec from={[X(-1.3) + 6, 412]} to={[X(-1.3) + 72, 412]} /></Mark>
    </Art>
  );
}
