import { A, arc, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { num, once } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { during, path, ramp, since } from "../../kit/scrub.ts";
import { RADIUS, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { SPIN, STIFFER } from "./axle.ts";
import { state, weldedAt } from "./model.ts";
import { STOCK } from "./numbers.ts";
import { MOMENT } from "./start.ts";
import { outward } from "./sweep.ts";
import { REACH } from "./trials.ts";

/* 从上面看的力：焊死的两个后轮，和整辆车 */
const { Mark } = kit("diff");
type Num = (t: number) => number;
const N = (x: number) => num(x, 0, "N"), rad = (d: number) => (d * Math.PI) / 180;

/** 图里的两刻：快到极限时外侧的推力才看得清；正文和后面实验里的数是 1.2 g 的 */
export const FAST = once(() => weldedAt({ n: REACH, R: RADIUS })), THEN = once(() => weldedAt({ n: MOMENT, R: RADIUS }));
const pushOf = ({ P, Pd }: { P: number; Pd: number }) => ({ in: (P + Pd) / 2, out: (P - Pd) / 2 });

/** welded：k_x 怎么量；两个后轮的力各朝哪里；推力差是两段长度相减 */
export function Welded() {
  const first: Num = (t) => during(t, 0), wheels: Num = (t) => since(t, 1), second: Num = (t) => during(t, 1), third: Num = (t) => since(t, 2), a = FAST(), b = THEN(), fa = pushOf(a), fb = pushOf(b), u = (t: number) => ramp(t, 1.3, 1.7), mix = (x: number, y: number) => (t: number) => x + (y - x) * u(t);
  const F = 0.032, y0 = 260, spots = [{ k: "in", x: 214, fy: mix(a.side.in, b.side.in), fx: mix(fa.in, fb.in) }, { k: "out", x: 560, fy: mix(a.side.out, b.side.out), fx: mix(fa.out, fb.out) }] as const, tilt = rad(15);
  const S = 0.19, X = 90, Z = 500 / b.path, D = 34;
  const block = (x: number, dx: number, dy: number) => <><rect className="was0" x={x - 45} y={170} width={90} height={190} rx={8} /><rect className="patch" x={x - 45 + dx} y={170 + dy} width={90} height={190} rx={8} />{[0.12, 0.31, 0.5, 0.69, 0.88].flatMap((v) => [-26, 0, 26].map((q) => <g key={`${v}${q}`}><path className="hair" d={line([x + q, 170 + 190 * v], [x + q + dx, 170 + 190 * v + dy])} /><circle className="root" cx={x + q + dx} cy={170 + 190 * v + dy} r={3.2} /></g>))}</>;
  return (
    <Art h={650} label="同一块胎面，拉歪同样远，往前要的力是往旁边的一点四倍；焊死以后内侧后轮的力更偏向前；路不一样长的那一段减去压得不一样重的那一段，就是内侧比外侧多推的">
      <Show on={first}>
        <text x={20} y={30} className="dim">从上面看一块胎面，毛尖踩着地不动</text>{block(230, -D, 0)}{block(530, 0, -D)}
        <text x={230} y={92} textAnchor="middle">往旁边拉歪 <It>d</It></text><text x={530} y={430} textAnchor="middle">往前拉歪同样的 <It>d</It></text>
        <Span from={[230 + 45 - D, 374]} to={[230 + 45, 374]} /><text x={230 + 45 - D / 2} y={402} textAnchor="middle"><It>d</It></text><Span from={[474, 360 - D]} to={[474, 360]} /><text x={462} y={349} textAnchor="end"><It>d</It></text>
        <text x={X} y={500} className="dim">整块打滑以前，毛根最多能错开多少</text>
        {([["往旁边", Math.tan(TYRE.full), 516], ["往前", SPIN, 568]] as const).map(([name, x, y]) => <g key={name}><rect className="front" x={X} y={y} width={x * 2600} height={36} /><text className="in" x={X + 12} y={y + 25}>{name}</text><text x={X + x * 2600 + 12} y={y + 25}>{(x * 100).toFixed(0)}%</text></g>)}
      </Show>
      <Mark s="k" on={first} after={<> · <It>ℓ</It> · <It>d</It></>} at={[20, 226]}><Vec from={[230 - 45 - D, 246]} to={[230 - 45 - D - 100, 246]} /></Mark>
      <Mark s="kx" on={first} after={<> · <It>ℓ</It> · <It>d</It></>} at={[546, 40]}><Vec from={[530, 170 - D]} to={[530, 170 - D - 100 * STIFFER]} /></Mark>
      <Mark s="ell" on={first} at={[610, 272]}><Span from={[596, 170 - D]} to={[596, 360 - D]} /></Mark>

      <Show on={wheels}>
        <text x={20} y={30} className="dim">从上面看，车头朝上，← 弯心</text>
        {spots.map(({ k, x, fy, fx }) => { const tip = (t: number): P2 => [x - fy(t) * F, y0 - fx(t) * F]; return (
          <g key={k}><rect className="patch" x={x - 20} y={y0 - 52} width={40} height={104} rx={8} />
            <A className="faint" d={(t: number) => { const [X, Y] = tip(t); return line([X, y0], [X, Y], [x, Y]); }} /><Vec className="soft" from={[x, y0]} to={(t) => [x - fy(t) * F, y0]} /><Vec className="soft" from={[x, y0]} to={(t) => [x, y0 - fx(t) * F]} /><Vec from={[x, y0]} to={tip} />
            <text x={x} y={y0 + 124} textAnchor="middle" className="dim">{k === "in" ? "内侧后轮" : "外侧后轮"}</text></g>); })}
      </Show>
      {spots.map(({ k, x, fy, fx }) => <g key={k}>
        <Mark s={k === "in" ? "Fyi" : "Fyo"} on={wheels} anchor="middle" at={(t) => [x - 26 - (fy(t) * F) / 2, y0 + 30]} />
        <Mark s={k === "in" ? "Fxi" : "Fxo"} on={wheels} at={(t) => [x + 28, y0 + 6 - (fx(t) * F) / 2]} />
        <Mark s="alr" on={wheels} anchor="middle" at={[x + 22, y0 - 164]}><path className="span dash" d={line([x, y0 - 56], [x, y0 - 148])} /><path className="span" d={line([x + 15, y0 - 54], [x + 148 * Math.tan(tilt), y0 - 148])} /><path className="span" d={arc([x, y0], 132, Math.PI / 2, Math.PI / 2 - tilt)} /></Mark>
      </g>)}
      <Show on={third}><text x={690} y={y0 + 88} textAnchor="end">外侧几乎不推</text></Show>

      <Show on={second}><rect className="front" x={X} y={468} width={fa.in * S} height={38} /><rect className="rear" x={X + fa.in * S} y={468} width={fa.out * S} height={38} /><rect className="rear" x={X} y={540} width={fa.out * S} height={38} /></Show>
      <Mark s="P" on={second} anchor="middle" at={[X + (a.P * S) / 2, 440]} say="两个后轮一共推的"><Span from={[X, 454]} to={[X + a.P * S, 454]} /></Mark>
      <Mark s="Fxi" inside on={second} at={[X + 12, 494]} /><g className="plain"><Mark s="Fxo" on={second} at={[X + fa.in * S + 12, 494]} /><Mark s="Fxo" on={second} at={[X + 12, 566]} /></g>
      <Mark s="Pd" on={second} at={[X + fa.in * S + 14, 566]} say="内侧减外侧"><Span from={[X + fa.out * S, 559]} to={[X + fa.in * S, 559]} /></Mark>

      <Show on={third}>
        <rect className="front" x={X} y={436} width={500} height={38} /><text className="in" x={X + 12} y={462}>路不一样长，内侧多推 {N(b.path)}</text>
        <rect className="rear" x={X + b.Pd * Z} y={492} width={-b.weight * Z} height={38} /><text x={X + b.Pd * Z - 12} y={518} textAnchor="end">压得不一样重，还给外侧 {N(-b.weight)}</text>
        <path className="span dash" d={line([X + 500, 436], [X + 500, 530]) + line([X + b.Pd * Z, 492], [X + b.Pd * Z, 586])} /><rect className="front" x={X} y={548} width={b.Pd * Z} height={38} />
      </Show>
      <Mark s="Pd" inside on={third} before="剩下 " after={` = ${N(b.Pd)}`} at={[X + 12, 574]} />
    </Art>
  );
}

/** 推力差每多 1 N，前轴多担几 N */
const T2L = REF.track / (2 * WHEELBASE);
/** yaw 的三刻：焊死，匀速；原始的离合片，松着油门；按抓地去分，加速半个 g */
export const MOMENTS = once(() => {
  const steady = THEN(), lift = state({ n: 0.8, R: RADIUS, a: -0.3 }, STOCK), hard = outward({ R: RADIUS, a: 0.5 });
  return [pushOf(steady), pushOf(lift), pushOf({ P: hard.P, Pd: -hard.owed / T2L })];
});
export function Yaw() {
  const K = 88, S = 0.036, X = 360, HT = (REF.track / 2) * K, front = 142, rear = front + WHEELBASE * K, cg = front + WHEELBASE * (1 - REF.frontWeight) * K, B = 96, m = MOMENTS(), side = (k: "in" | "out"): Num => (t) => path(t, m.map((x) => x[k])) * S, more: Num = (t) => (side("in")(t) - side("out")(t)) * T2L * 1.6;
  const out: Num = (t) => during(t, 0, 1), into: Num = (t) => since(t, 2), all = () => 1, L = X - HT - 22, fTip: Num = (t) => L - B - more(t), rTip: Num = (t) => L - B + more(t), steady = outward({ R: RADIUS }), hard = outward({ R: RADIUS, a: 0.5 }), Z = 0.36;
  const words = (y: number, on: Num, s: string) => <Show on={on}><text x={20} y={y}>{s}</text></Show>;
  return (
    <Art h={650} label="从上面看整辆车。内侧推得多，把车头往弯外拧，前轴要多出侧向力，后轴少出；松油门时方向一样；外侧推得多时全部反过来">
      <text x={20} y={30} className="dim">从上面看，← 弯心</text>
      <rect className="body solid" x={X - HT} y={front - 60} width={2 * HT} height={rear - front + 112} rx={34} />
      {[-1, 1].flatMap((s) => [front, rear].map((y) => <rect key={`${s}${y}`} className="patch" x={X + s * HT - 13} y={y - 31} width={26} height={62} rx={5} transform={y === front ? `rotate(-8 ${X + s * HT} ${y})` : undefined} />))}
      <circle className="dot" cx={X} cy={cg} r={5} />
      <Show on={out}><Turn at={[X, cg]} r={52} from={rad(150)} to={rad(25)} /><text x={X} y={cg + 36} textAnchor="middle">往弯外拧</text></Show>
      <Show on={into}><Turn at={[X, cg]} r={52} from={rad(30)} to={rad(155)} /><text x={X} y={cg + 36} textAnchor="middle">往弯里拧</text></Show>
      <Mark s="L" on={all} at={[X + HT + 92, (front + rear) / 2 + 5]} say="轴距"><Span from={[X + HT + 78, front]} to={[X + HT + 78, rear]} /></Mark>
      <Mark s="T" on={out} anchor="middle" after="/2" at={(t) => [X + HT / 2, rear + 42]}><Span from={[X, rear + 14]} to={[X + HT, rear + 14]} /></Mark>
      <Mark s="Fxi" on={all} anchor="end" at={(t) => [X - HT - 20, rear - side("in")(t) + (t > 0.5 && t < 1.5 ? 6 : -6)]}><Vec from={[X - HT, rear]} to={(t) => [X - HT, rear - side("in")(t)]} /></Mark>
      <Mark s="Fxo" on={all} at={(t) => [X + HT + 18, rear - side("out")(t) + (side("out")(t) < -40 ? 0 : 22)]}><Vec from={[X + HT, rear]} to={(t) => [X + HT, rear - side("out")(t)]} /></Mark>
      {([["Ff", "Wf", front, fTip], ["Fr", "Wr", rear, rTip]] as const).map(([F, W, y, tip]) => { const lift = F === "Fr" ? 70 : 0; return (
        <g key={F}>
          <Mark s={F} on={all} anchor="middle" at={[L - B / 2, y - 14 + lift]}><Vec from={[L, y + lift]} to={(t) => [tip(t), y + lift]} /></Mark>
          <Mark s={W} on={all} anchor="middle" before={<It>n </It>} at={[L - B / 2 + 4, y + 42 + lift]}><path className="span dash" d={line([L - B, y - 16 + lift], [L - B, y + 34 + lift])} /><Span from={[L - B, y + 18 + lift]} to={[L, y + 18 + lift]} /></Mark>
        </g>); })}
      {words(front - 40, out, "前轴多出")}{words(front - 40, into, "前轴少出")}{words(rear + 42, out, "后轴少出")}{words(rear + 42, into, "后轴多出")}
      <Mark s="Pd" on={out} after={<> <It>T</It>/2<It>L</It></>} at={[20, front - 10]} />
      <Show on={into}>{([["匀速", steady, 514], ["加速 0.5 g", hard, 590]] as const).map(([name, x, y]) => <g key={name}><text x={20} y={y + 36}>{name}</text>{([["轮子省回", x.saved, "front"], ["车头要还", x.owed, "rear"]] as const).map(([what, v, tone], i) => <g key={what}><rect className={tone} x={272} y={y + i * 32} width={v * Z * 0.72} height={24} /><text x={262} y={y + i * 32 + 19} textAnchor="end" className="dim">{what}</text><text x={282 + v * Z * 0.72} y={y + i * 32 + 19}>{N(v)}</text></g>)}</g>)}</Show>
    </Art>
  );
}
