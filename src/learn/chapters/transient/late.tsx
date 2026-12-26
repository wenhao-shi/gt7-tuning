import type { ReactNode } from "react";
import { A, Art, It, line, Show, Span, Sub, Vec, type P2 } from "../../kit/draw.tsx";
import { degree, num, once, radian } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play } from "../../kit/Play.tsx";
import { since, until } from "../../kit/scrub.ts";
import { REF, TYRE } from "../../model/reference.ts";
import { Bend, chart, go, Grid, Inside, Mark, Ray, Way, type F } from "./car.tsx";
import { reachIn, rollK, when, type Moment } from "./drive.ts";
import { flick, HARD, LIMP, TOE } from "./numbers.ts";

const { quote } = kit("transient");
/** 三次同样的打方向：原始，前硬后软，前软后硬 */
export const runs = once(() => ({ was: flick(), a: flick({ valve: { f: HARD, r: LIMP } }), b: flick({ valve: { f: LIMP, r: HARD } }) }));
const read = (all: Moment[], pick: (m: Moment) => number, t: number) => { const i = Math.min(all.length - 2, Math.floor(t / all[1]!.t)), u = Math.min(1, t / all[1]!.t - i), a = pick(all[i]!), b = pick(all[i + 1]!); return a + (b - a) * u; };
/** 前轴顶住侧倾的力矩 kN·m：弹簧和防倾杆的一份，减振器的一份 */
export const holding = (t: number) => { const all = runs().was, roll = read(all, (m) => m.roll, t), sum = (read(all, (m) => m.moved.f, t) * REF.track) / 1000, still = (rollK().f * roll) / 1000; return { still, moving: sum - still, sum, roll }; };

/** lean：车身歪过去的头半秒。前轴顶住它的力矩，先是减振器给的，后来是弹簧和防倾杆给的 */
export function Lean() {
  const T = 0.6, c = chart([84, 690], [540, 350], [0, T], [0, 6.4]), LEAN = 14, foot = 244, x0 = 330, half = 150, tilt: F = (t) => degree(holding(t).roll) * LEAN, area = (lo: F, hi: F) => `${c.curve(lo, 0, T, 60)}L${Array.from({ length: 61 }, (_, i) => { const t = T - (i * T) / 60; return `${c.X(t).toFixed(1)} ${c.Y(hi(t)).toFixed(1)}`; }).join("L")}Z`, mid: P2 = [x0, foot - 10], top = (t: number) => go(mid, -tilt(t), 190);
  const press: F = (t) => 44 + 9 * holding(t).sum, light: F = (t) => 44 - 5.5 * holding(t).sum;
  return (
    <Play name="方向打下去以后" length={T} rest={0.06} slow={8}>
      <Art label="从车后面看，车身往弯外歪。前轴顶住它的力矩分两份：减振器的一份开头就很大，然后退下去；弹簧和防倾杆的一份跟着歪的角度慢慢涨上来">
        <Inside y={26} />
        <InTime>
          <A as="g" transform={(t: number) => `rotate(${tilt(t).toFixed(2)} ${x0} ${foot - 10})`}><path className="body solid" d={`${line([x0 - 138, foot - 40], [x0 - 138, foot - 84], [x0 - 84, foot - 96], [x0 - 60, foot - 150], [x0 + 60, foot - 150], [x0 + 84, foot - 96], [x0 + 138, foot - 84], [x0 + 138, foot - 40])}Z`} /></A>
          {[-1, 1].map((s) => <g key={s}><rect className="wheel" x={x0 + s * half - 17} y={foot - 74} width={34} height={74} rx={6} /></g>)}<path className="thin" d={line([90, foot], [570, foot])} />
          <Ray from={mid} deg={0} long={196} /><Ray from={mid} deg={(t) => -tilt(t)} long={196} className="line soft" />
          <Mark s="ph" at={(t) => [top(t)[0] + 12, top(t)[1] + 8]}><Bend at={mid} r={178} from={0} to={(t) => -tilt(t)} /></Mark>
          <Mark s="Df" at={[x0 + half + 34, foot - 30]} before="多压 "><Vec from={(t) => [x0 + half + 26, foot + 2]} to={(t) => [x0 + half + 26, foot - press(t) + 44 - 6]} /></Mark><Mark s="Df" anchor="end" at={[x0 - half - 34, foot - 30]} before="少压 "><Vec from={(t) => [x0 - half - 26, foot - light(t) - 14]} to={[x0 - half - 26, foot - 6]} className="soft" /></Mark>
          <Mark s="Ix" at={[x0 + 12, foot - 58]} say="歪过去有多难" />
        </InTime>
        <Mark s="T" anchor="middle" at={[x0, foot + 42]}><Span from={[x0 - half, foot + 18]} to={[x0 + half, foot + 18]} /></Mark>
        <Grid c={c} xs={[[0, "0"], [0.2, "0.2"], [0.4, "0.4"], [0.6, "0.6 秒"]]} ys={[[2, "2"], [4, "4"], [6, "6"]]} side="前轴顶住侧倾的力矩（kN·m）" />
        <path className="area spring" d={area(() => 0, (t) => holding(t).still)} /><path className="area oil" d={area((t) => holding(t).still, (t) => holding(t).sum)} /><path className="line" d={c.curve((t) => holding(t).sum)} />
        <Mark s="Kf" at={[c.X(0.36), c.Y(1.6)]} after={<It>φ</It>} say="弹簧和防倾杆" /><Mark s="Hf" at={[c.X(0.13), c.Y(holding(0.13).sum) - 24]} anchor="middle" after={<It>φ̇</It>} say="减振器" /><Mark s="Hr" at={[c.x1, c.Y(5.4)]} anchor="end" before={<>后轴也一样：<It>K</It><Sub>r</Sub><It>φ</It> + </>} after={<It>φ̇</It>} />
        <InTime><A className="span" d={(t: number) => line([c.X(t), c.y0], [c.X(t), c.y1])} /></InTime>
      </Art>
    </Play>
  );
}

/** 一次载荷转移亏掉的抓地 N：两根轴各按 2bΔ² 算，再加起来 */
export const loss = (m: Moment) => 2 * ((TYRE.mu0 * TYRE.s) / TYRE.N0) * (m.moved.f ** 2 + m.moved.r ** 2);
export const FEEL = 0.1;
/** late：第一屏，分法差得远，车头转得几乎一样；第二屏，为什么不在乎 */
export function Late() {
  const all = runs(), T = 0.6, a: F = (t) => until(t, 0), b: F = (t) => since(t, 1), A1 = chart([84, 690], [214, 44], [0, T], [0.2, 1]), B1 = chart([84, 690], [440, 272], [0, T], [0, 30]);
  const trace = (list: Moment[], pick: (m: Moment) => number, c: typeof A1, from: number) => line(...list.filter((m) => m.t >= from && m.t <= T + 1e-9).map((m): P2 => [c.X(m.t), c.Y(pick(m))])), at = (k: "a" | "b" | "was", t: number) => when(all[k], t);
  const X = (cm: number) => 84 + (cm / 450) * 570, end = (k: "a" | "b") => at(k, 1).aside * 100;
  const max = loss(all.was.at(-1)!), W = (x: number) => (x / max) * 500, bars: [string, number, number, string][] = [["前硬后软", 150, loss(at("a", FEEL)), "b"], ["前软后硬", 220, loss(at("b", FEEL)), "b"], ["原始", 290, loss(at("was", FEEL)), "a"]];
  return (
    <Art label="同样一下方向，前后减振器调到相反的两头。上面：前轴分走的载荷差得很远。中间：车头转动的三条线几乎叠在一起。下面：一秒以后往弯里走了多远，几乎一样">
      <Show on={a}>
        <Grid c={A1} xs={[]} ys={[[0.4, "40%"], [0.6, "60%"], [0.8, "80%"]]} side="搬走的载荷，前轴占几成" />
        {(["a", "b"] as const).map((k) => <path key={k} className="line b" d={trace(all[k], (m) => m.share, A1, 0.03)} />)}<path className="line a" d={trace(all.was, (m) => m.share, A1, 0.03)} />
        <text x={A1.X(0.16)} y={A1.Y(0.82)}>前面最硬，后面最软</text><text x={A1.X(0.16)} y={A1.Y(0.36)}>前面最软，后面最硬</text>
        <Span from={[A1.X(FEEL), A1.Y(at("a", FEEL).share)]} to={[A1.X(FEEL), A1.Y(at("b", FEEL).share)]} />
        <Grid c={B1} xs={[[0, "0"], [0.2, "0.2"], [0.4, "0.4"], [0.6, "0.6 秒"]]} ys={[[10, "10"], [20, "20"]]} side="车头转多快（度每秒）" />
        {(["a", "b"] as const).map((k) => <path key={k} className="line b" d={trace(all[k], (m) => degree(m.turn), B1, 0)} />)}<path className="line a" d={trace(all.was, (m) => degree(m.turn), B1, 0)} />
        <path className="span dash" d={line([B1.X(0.2), B1.Y(degree(at("was", 0.2).turn)) + 8], [B1.X(0.2) + 40, B1.Y(9) - 16])} /><text x={B1.X(0.2) + 44} y={B1.Y(9)}>三条叠在一起，只差 {quote("turnGap")}</text>
        <text x={84} y={510}>一秒以后，往弯里走了多远</text>
        <path className="line soft" d={line([X(0), 540], [X(end("a")), 540])} />{(["a", "b"] as const).map((k) => <path key={k} className="line b" d={line([X(end(k)), 528], [X(end(k)), 552])} />)}<text x={X(end("b")) + 10} y={546}>差 {quote("asideGap")}</text><text x={X(200)} y={572} textAnchor="middle" className="dim">{quote("aside")}</text>
      </Show>
      <Show on={b}>
        <text x={40} y={60}>开头 {FEEL} 秒，亏掉的抓地</text>
        {bars.map(([name, y, x, tone]) => <g key={name}><rect className={`lost ${tone}`} x={40} y={y - 16} width={W(x)} height={24} /><text x={40} y={y - 26} className="dim">{name}</text><text x={52 + W(x)} y={y + 3}>{num(x, 0)} N</text></g>)}
        <text x={40} y={384}>车身歪到底，亏掉的抓地</text><rect className="front" x={40} y={404} width={W(max)} height={24} /><text x={52 + W(max)} y={423}>{num(max, 0)} N</text>
        <text x={40} y={486} className="dim">按 2<It>b</It>(<It>Δ</It><Sub>f</Sub>² + <It>Δ</It><Sub>r</Sub>²) 算，同一个比例</text>
        <text x={40} y={528}>开头没有多少可分，怎么分都差不多</text>
      </Show>
    </Art>
  );
}

/** 拐到同一个 0.8 g，前轮内束、没有、外束 */
export const turnings = once(() => [TOE, 0, -TOE].map((x) => reachIn(0.8, { v: 100 / 3.6, toe: { f: radian(x), r: 0 } })));
/** toe：第一屏，内束时左右前轮各斜多少；第二屏，拐同一个弯，要斜多少、多久到位 */
export function Toe() {
  const a: F = (t) => until(t, 0), b: F = (t) => since(t, 1), al = 16, be = 9, one: P2 = [520, 340], two: P2 = [190, 340 + 330 * Math.tan(radian(al))], c = chart([84, 690], [500, 250], [0, 0.6], [0, 1.25]), all = turnings(), ends_ = all.map((x) => x.at(-1)!.turn), slip = [quote("slipIn"), quote("slipOut")], wide = (s: string) => parseFloat(s) * 150;
  const Tyre = ({ at, turn }: { at: P2; turn: number }) => <g transform={`translate(${at.join(" ")}) rotate(${-turn})`}><rect className="wheel" x={-24} y={-66} width={48} height={132} rx={10} /></g>;
  const one_ = (at: P2, s: 1 | -1, say: ReactNode) => <><Ray from={at} deg={al} long={200} /><Ray from={at} deg={al + s * be} long={206} className="line soft" /><Way from={at} deg={0} long={170} className="soft" />{say}</>;
  return (
    <Art label="从上面看前轴，左转。内束时外侧轮斜得更多，内侧轮斜得更少；外侧轮压得重，所以两个加起来前轴多出力。外束正好相反：拐同一个弯要多打方向，车头也更早到位">
      <Show on={a}><Inside y={34} /><path className="frame" d={line(two, one)} /><Tyre at={one} turn={al + be} /><Tyre at={two} turn={al - be} />
        {one_(one, 1, null)}{one_(two, -1, null)}<text x={one[0]} y={one[1] + 100} textAnchor="middle">外侧轮</text><text x={two[0]} y={two[1] + 100} textAnchor="middle">内侧轮</text><text x={one[0] + 12} y={one[1] - 166} className="dim">正在走的方向</text></Show>
      {([[one, 1], [two, -1]] as const).map(([p, s]) => <g key={s}><Mark s="alf" on={a} at={go(p, al / 2 - 1, 126)} anchor="middle"><Bend at={p} r={106} from={0} to={al} /></Mark><Mark s="be" on={a} at={s > 0 ? go(p, al + be + 5, 184) : go(p, al - be / 2 + 1, 222)} anchor={s > 0 ? "end" : "middle"}><Bend at={p} r={188} from={al} to={al + s * be} /></Mark></g>)}
      <Mark s="Wf" on={a} at={[one[0], one[1] + 134]} anchor="middle" before="压着 " after={<>/2 + <It>Δ</It><Sub>f</Sub></>} /><Mark s="Df" on={a} at={[two[0], two[1] + 134]} anchor="middle" before={<>压着 <It>W</It><Sub>f</Sub>/2 − </>} />
      <Show on={b}>
        <text x={84} y={40}>稳在 0.8 g，前轴要斜多少</text>
        {slip.map((s, i) => <g key={i}><rect className={i ? "lost b" : "front"} x={84} y={62 + i * 48} width={wide(s)} height={20} /><text x={84 + wide(s) + 12} y={79 + i * 48}>{s}　{i ? "外束" : "内束"} {TOE}°</text></g>)}
        <Grid c={c} xs={[[0, "0"], [0.2, "0.2"], [0.4, "0.4"], [0.6, "0.6 秒"]]} ys={[[0.5, "50%"], [0.9, "90%"]]} side="车头转到了最后的几成" />
        {all.map((run, i) => <path key={i} className={["line soft", "line a", "line b"][i]} d={line(...run.filter((m) => m.t <= 0.6).map((m): P2 => [c.X(m.t), c.Y(m.turn / ends_[i]!)]))} />)}
        <text x={c.X(0.2)} y={c.Y(1.1)}>外束，{quote("tFo")}</text><text x={c.X(0.33)} y={c.Y(0.72)}>内束，{quote("tFi")}</text>
      </Show>
    </Art>
  );
}
