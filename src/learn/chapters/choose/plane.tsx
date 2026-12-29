import type { Setup } from "../../../library/index.ts";
import { Range, Read, Reads } from "../../kit/controls.tsx";
import { Art, Letter, line, Show, Span, usePx, Vec, type P2 } from "../../kit/draw.tsx";
import { num, pct, pts } from "../../kit/format.ts";
import { Holds } from "../../kit/Holds.tsx";
import { hands } from "../../state.ts";
import { along, Axes, first, lean, Mark, Mini, of, only, place, Road } from "./map.tsx";
import { TRACK } from "./lap.ts";
import { carOf, cellsOf, column, FAST_OUT, MOVES, SLOW_IN, solution, wanted } from "./model.ts";
import { start, type Hands } from "./start.ts";
import { lines, pairNow } from "./trials.ts";

const { use, put } = hands("choose"), say = (b: number) => pct(b / 100), by = (b: number) => pts(b / 100);
export const moveOf = (id: keyof Setup) => MOVES.find((m) => m.id === id)!;
const at = (id: keyof Setup): P2 => { const c = column(id); return [c[SLOW_IN]!, c[FAST_OUT]!]; };

const FRONT = { min: 1, max: 6 }, TOP = place(TRACK, 150, 26, 0.25);
/** single：一个滑块，两种抱怨。每一格一把尺，往右是更推头 */
export function Single() {
  const front = use((s) => s.front), px = usePx(), was = cellsOf(carOf()), now = cellsOf(carOf({ "arb.f": front })), one = column("arb.f"), K = 108, slow = TOP.parts[0]!, fast = TOP.parts[4]!, D = (d: number) => 190 + (d - 1) * 66, name = Math.max(26, 20 * px);
  const rows = [{ i: SLOW_IN, name: "低速弯入弯", y: 304, low: 20.6, zero: "零在左边" }, { i: FAST_OUT, name: "高速弯出弯", y: 452, low: -7.3, zero: "零在右边" }];
  return (
    <div className="sheet"><Art h={600} label={`前防倾杆 D${front}。${rows.map((r) => `${r.name}原来 ${say(was[r.i]!)}，现在 ${say(now[r.i]!)}`).join("；")}`}>
      <Road at={TOP} plain /><path className="band" strokeWidth={6} d={along(TOP, slow.from, slow.from + 22)} /><path className="band" strokeWidth={6} d={along(TOP, fast.from + fast.long - 60, fast.from + fast.long)} />
      <text x={TOP.P(slow.from)[0] - 12} y={TOP.P(slow.from)[1] - 16} textAnchor="end">低速入弯</text><text x={TOP.P(fast.from + fast.long / 2)[0] - 14} y={TOP.P(fast.from + fast.long / 2)[1] + 2} textAnchor="end">高速出弯</text>
      {rows.map((r, k) => {
        const X = (b: number) => 190 + (b - r.low) * K, a = X(was[r.i]!), b = X(now[r.i]!), step = X(was[r.i]! + one[r.i]!), y = r.y;
        return <g key={r.name}>
          <Mini x={80} y={y} long={92} warn={first(now[r.i]!)} turn={lean(now[r.i]!)} /><text x={150} y={y - 40 - name * 0.7}>{r.name}<tspan className="dim">，{r.zero}</tspan></text>
          <path className="thin" d={line([190, y], [700, y])} />
          <path className="line a" d={line([a, y - 30], [a, y + 16])} /><path className="line b" d={line([b, y - 30], [b, y + 16])} />
          {Math.abs(b - a) > 6 && <Vec className="b" from={[a, y]} to={[b, y]} />}
          {k ? <g className="def" data-s={of("cij")}><Span from={[a, y - 38]} to={[step, y - 38]} /></g> : <><Mark s="cij" at={[step + 12, y - 34]} say="动一步"><Span from={[a, y - 38]} to={[step, y - 38]} /></Mark><Mark s="Boi" at={[a - 8, y - 18]} anchor="end"><path className="line a" d={line([a, y - 8], [a, y + 8])} /></Mark><Mark s="Bi" at={[b, y + 34 + name * 0.5]} anchor="middle" after={` = ${say(now[r.i]!)}`}><path className="line b" d={line([b, y - 8], [b, y + 8])} /></Mark></>}
          {k === 1 && <text x={b} y={y + 34 + name * 0.5} textAnchor="middle">{say(now[r.i]!)}</text>}
        </g>;
      })}
      <path className="thin" d={line([D(1), 552], [D(6), 552])} />{[1, 2, 3, 4, 5, 6].map((d) => <g key={d}><path className={d === start.front ? "line a" : "thin"} d={line([D(d), 546], [D(d), 558])} /><text className={d === front ? "" : "dim"} x={D(d)} y={558 + name} textAnchor="middle">D{d}</text></g>)}
      <circle className="now" cx={D(front)} cy={552} r={7} /><text x={0} y={558}>前防倾杆</text>
      <Mark s="xj" at={[D(6) + 20, 558]} after={` = ${num(front - start.front)} 步`}>{front !== start.front && <Span from={[D(start.front), 536]} to={[D(front), 536]} />}</Mark>
    </Art></div>
  );
}
export const SingleKnob = () => { const front = use((s) => s.front); return <div className="sliders"><Range of={of("xj")} name={<>前防倾杆</>} value={front} from={start.front} {...FRONT} step={1} show={(v) => `D${v} / 6`} onChange={(front) => put({ front })} /></div>; };

export const FAMILY: Record<Hands["family"], { name: string; ids: (keyof Setup)[] }> = {
  bars: { name: "防倾杆", ids: ["arb.f", "arb.r"] }, springs: { name: "弹簧", ids: ["spring.f", "spring.r"] }, height: { name: "车高", ids: ["ride.f", "ride.r"] }, air: { name: "下压力", ids: ["aero.f", "aero.r"] }, brakes: { name: "刹车和松油门", ids: ["brake.front", "diff.brake"] },
};
/** 两根轴一格一样长，“变得一样多”才正好是 45° */
export const ONE = 85, X0 = 372, Y0 = 296, WIDE = 3.7, TALL = 3.2;
const X = (x: number) => X0 + x * ONE, Y = (y: number) => Y0 - y * ONE;
/** 名字写在哪里，才不压着斜线、轴和别的箭头。竖着走的几样写在纵轴的另一边 */
const TAG: Partial<Record<keyof Setup, { by: P2; anchor: "start" | "middle" | "end" }>> = {
  "arb.f": { by: [14, 6], anchor: "start" }, "arb.r": { by: [-14, 4], anchor: "end" }, "spring.f": { by: [14, 8], anchor: "start" }, "spring.r": { by: [-14, 28], anchor: "end" },
  "ride.f": { by: [14, 6], anchor: "start" }, "ride.r": { by: [-14, 6], anchor: "end" }, "aero.f": { by: [-14, 4], anchor: "end" }, "aero.r": { by: [14, 34], anchor: "start" }, "brake.front": { by: [0, -18], anchor: "middle" }, "diff.brake": { by: [-50, 116], anchor: "start" },
};
const stepSay = ({ name, step, unit }: (typeof MOVES)[number]) => `${name} +${step}${unit && (unit === "%" ? unit : ` ${unit}`)}`;
/** 两种抱怨的平面。原点是原来的车 */
function Cross({ x = WIDE, y = TALL }: { x?: number; y?: number }) {
  const px = usePx(), low = Math.max(24, 18 * px);
  return <g><path className="line faint" d={line([X(-2.5), Y(-2.5)], [X(2.5), Y(2.5)])} /><Vec className="soft" from={[X(-x), Y(0)]} to={[X(x), Y(0)]} /><Vec className="soft" from={[X(0), Y(-y)]} to={[X(0), Y(y)]} />
    {[-2, -1, 1, 2].map((t) => <g key={t}><path className="thin" d={line([X(t), Y(0) - 5], [X(t), Y(0) + 5])} /><path className="thin" d={line([X(0) - 5, Y(t)], [X(0) + 5, Y(t)])} /></g>)}
    <text className="dim" x={X(2)} y={Y(0) + low} textAnchor="middle">+2</text><text className="dim" x={X(-2)} y={Y(0) + low} textAnchor="middle">−2</text><text className="dim" x={X(0) - 10} y={Y(2) + 5} textAnchor="end">+2</text><text className="dim" x={X(0) + 10} y={Y(-2) + 5}>−2</text>
    <text x={X(x)} y={Y(0) + low * 2.1} textAnchor="end">低速入弯更推</text><text x={X(0) + 14} y={Y(y) + 8}>高速出弯更推</text></g>;
}
/** plane：每个滑块动一步，车在两个抱怨的平面上往哪里走 */
export function Plane() {
  const family = use((s) => s.family), lit = FAMILY[family].ids, wide = usePx() <= 1;
  return (
    <div className="sheet"><Art h={600} label={`每个滑块动一步的方向。${FAMILY[family].name}：${lit.map((id) => `${stepSay(moveOf(id))}，低速弯入弯 ${by(at(id)[0])} 点，高速弯出弯 ${by(at(id)[1])} 点`).join("；")}`}>
      <Cross />
      {[...MOVES].sort((a, b) => Number(lit.includes(a.id)) - Number(lit.includes(b.id))).map((m) => { const [x, y] = at(m.id), on = lit.includes(m.id), t = m.id === "diff.brake" && wide ? { by: [0, 34], anchor: "middle" } as const : TAG[m.id]!; return <g key={m.id}><Vec className={on ? "b" : "soft quiet"} from={[X(0), Y(0)]} to={[X(x), Y(y)]} />{on && <text x={X(x) + t.by[0]} y={Y(y) + t.by[1]} textAnchor={t.anchor}>{stepSay(m)}</text>}</g>; })}
    </Art></div>
  );
}
export const PlaneReads = () => { const family = use((s) => s.family); return <Reads>{FAMILY[family].ids.map((id) => <Read key={id} name={stepSay(moveOf(id))}>{by(at(id)[0])}，{by(at(id)[1])}</Read>)}</Reads>; };

/** 两列撑开的平行四边形：越扁，两个滑块越是一回事 */
const Leaf = ({ a, b, o, k }: { a: P2; b: P2; o: P2; k: number }) => { const p = (x: number, y: number): P2 => [o[0] + x * k, o[1] - y * k]; return <g><path className="leaf" d={`${line(p(0, 0), p(...a), p(a[0] + b[0], a[1] + b[1]), p(...b))}Z`} /><Vec from={p(0, 0)} to={p(...a)} className="b" /><Vec from={p(0, 0)} to={p(...b)} /></g>; };
/** cross：两列张开多少；然后两个箭头首尾相接，正好走到要去的地方 */
export function Collinear() {
  const px = usePx(), low = Math.max(28, 21 * px), f = at("arb.f"), r = at("arb.r"), a = at("aero.r"), { x, y, det } = solution(), flat = f[0] * r[1] - r[0] * f[1], k = 84, l: P2 = [180, 330], R: P2 = [530, 330], K = 78, o: P2 = [300, 500], p = (u: number, v: number): P2 => [o[0] + u * K, o[1] - v * K], mid: P2 = [a[0] * x, a[1] * x], up = wanted();
  return (
    <Art h={600} label={`两根防倾杆的两列几乎在一条直线上，围出的面积 ${flat.toFixed(2)}；后下压力和后防倾杆围出 ${det.toFixed(2)}。后下压力走 ${x.toFixed(1)} 步，后防倾杆走 ${y.toFixed(1)} 步，高速弯正好变 ${by(up)} 点，低速弯不变`}>
      <Show on={only(0)}>
        {[l, R].map((o, i) => <g key={i}><path className="thin" d={line([o[0] - 130, o[1]], [o[0] + 130, o[1]])} /><path className="thin" d={line([o[0], o[1] + 120], [o[0], o[1] - 250])} /></g>)}
        <Leaf a={f} b={r} o={l} k={k} /><Leaf a={a} b={r} o={R} k={k} />
        <text x={l[0] + f[0] * k + 8} y={l[1] - f[1] * k - 12} textAnchor="middle">前杆</text><text x={l[0] + r[0] * k} y={l[1] - r[1] * k + low} textAnchor="middle">后杆</text>
        <text x={R[0] + a[0] * k + 14} y={R[1] - a[1] * k + 6}>后下压力</text><text x={R[0] + r[0] * k} y={R[1] - r[1] * k + low} textAnchor="middle">后杆</text>
        <text x={l[0]} y={500} textAnchor="middle">两根防倾杆</text><text x={R[0]} y={500} textAnchor="middle">后下压力和后杆</text>
        <text className="dim" x={l[0]} y={500 + low} textAnchor="middle">围出的面积 {flat.toFixed(2)}</text><text className="dim" x={R[0]} y={500 + low} textAnchor="middle">围出的面积 {det.toFixed(2)}</text>
        <text className="dim" x={l[0] + 12} y={R[1] - 236}>高速出弯</text><text className="dim" x={360} y={R[1] - 12} textAnchor="middle">低速入弯</text>
      </Show>
      <Show on={only(1)}>
        <path className="thin" d={line([90, o[1]], [660, o[1]])} /><path className="mark" d={line([o[0], 560], [o[0], 60])} /><text className="dim" x={660} y={o[1] + low} textAnchor="end">低速弯入弯变几点 →</text><text className="dim" x={o[0] - 14} y={72} textAnchor="end">高速弯出弯变几点 ↑</text>
        <circle className="was" cx={o[0]} cy={o[1]} r={7} /><circle className="aim" cx={p(0, up)[0]} cy={p(0, up)[1]} r={13} />
        <Span from={[o[0] - 40, o[1]]} to={[o[0] - 40, p(0, up)[1]]} /><text x={o[0] - 54} y={(o[1] + p(0, up)[1]) / 2 + 6} textAnchor="end">想要 {by(up)}</text>
      </Show>
      <Mark s="x" on={only(1)} at={[(p(0, 0)[0] + p(...mid)[0]) / 2 + 18, (p(0, 0)[1] + p(...mid)[1]) / 2 + 10]} before="后下压力 " after={` = ${x.toFixed(1)} 步`}><Vec className="b" from={p(0, 0)} to={p(...mid)} />{[1].map((i) => <path key={i} className="line b" d={line([p(a[0] * i, a[1] * i)[0] - 7, p(a[0] * i, a[1] * i)[1]], [p(a[0] * i, a[1] * i)[0] + 7, p(a[0] * i, a[1] * i)[1]])} />)}</Mark>
      <Mark s="y" on={only(1)} at={[p(...mid)[0] + 16, p(...mid)[1] + 6]} before="后杆 " after={` = ${y.toFixed(1)} 步`}><Vec from={p(...mid)} to={p(0, up)} /></Mark>
    </Art>
  );
}

/** pair 的两个滑块能走多远 */
export const AERO = { min: 90, max: 140, step: 5 }, BAR = { min: 2, max: 7, step: 1 };
/** pair：照列加的两个箭头首尾相接，完整计算的那一点一直在。两条线以内的一角是两样都顾到的地方 */
export const FIELD = { x: [19.5, 26] as P2, y: [-12, 8] as P2 };
export function Pair() {
  const aero = use((s) => s.aero), bar = use((s) => s.bar), px = usePx(), b = cellsOf(carOf()), air = at("aero.r"), rod = at("arb.r"), sx = (aero - start.aero) / moveOf("aero.r").step, sy = bar - start.bar, limit = lines(), real = cellsOf(carOf({ "aero.r": aero, "arb.r": bar }));
  const U = (x: number) => 76 + ((x - FIELD.x[0]) / (FIELD.x[1] - FIELD.x[0])) * 604, W = (y: number) => 500 - ((y - FIELD.y[0]) / (FIELD.y[1] - FIELD.y[0])) * 420, from: P2 = [b[SLOW_IN]!, b[FAST_OUT]!], mid: P2 = [from[0] + sx * air[0], from[1] + sx * air[1]], to: P2 = [mid[0] + sy * rod[0], mid[1] + sy * rod[1]], p = ([x, y]: P2): P2 => [U(x), W(y)], low = Math.max(24, 18 * px);
  return (
    <div className="sheet"><Art h={600} label={`后下压力 ${aero}%，后防倾杆 D${bar}：完整计算，低速弯入弯 ${say(real[SLOW_IN]!)}，高速弯出弯 ${say(real[FAST_OUT]!)}。照列相加是 ${say(to[0])} 和 ${say(to[1])}`}>
      <rect className="zone" x={U(FIELD.x[0])} y={W(FIELD.y[1])} width={U(limit.slow) - U(FIELD.x[0])} height={W(limit.fast) - W(FIELD.y[1])} />
      <Axes x={[76, 700]} y={[500, 70]} xs={[20, 22, 24, 26].map((x) => [U(x), pct(x / 100, 0)])} ys={[-10, -5, 0, 5].map((y) => [W(y), pct(y / 100, 0)])} side="高速弯出弯的平衡" name="低速弯入弯的平衡" />
      <path className="mark" d={line([U(limit.slow), W(limit.fast)], [U(limit.slow), W(FIELD.y[1])]) + line([U(FIELD.x[0]), W(limit.fast)], [U(limit.slow), W(limit.fast)])} />
      <text className="dim" x={U(FIELD.x[0]) + 12} y={W(FIELD.y[1]) + low}>两格都顾到</text>
      <g className="def" data-s={of("x")}>{sx !== 0 && <Vec from={p(from)} to={p(mid)} />}</g><g className="def" data-s={of("y")}>{sy !== 0 && <Vec className="soft" from={p(mid)} to={p(to)} />}</g>
      <circle className="was" cx={p(from)[0]} cy={p(from)[1]} r={7} /><circle className="now" cx={U(real[SLOW_IN]!)} cy={W(real[FAST_OUT]!)} r={7} />
      <text x={704} y={W(-8.6)} textAnchor="end">后下压力 <Letter s={of("x")} /> = {num(sx, sx % 1 ? 1 : 0)} 步</text><text x={704} y={W(-8.6) + low * 1.1} textAnchor="end">后杆 <Letter s={of("y")} /> = {num(sy)} 步</text>
    </Art></div>
  );
}
export function PairKnobs() {
  const aero = use((s) => s.aero), bar = use((s) => s.bar);
  return <div className="sliders"><Range of={of("x")} name="后下压力" value={aero} from={start.aero} {...AERO} show={(v) => `${v}%`} onChange={(aero) => put({ aero })} /><Range of={of("y")} name="后防倾杆" value={bar} from={start.bar} {...BAR} show={(v) => `D${v} / 7`} onChange={(bar) => put({ bar })} /></div>;
}
export function PairReads() {
  const aero = use((s) => s.aero), bar = use((s) => s.bar), now = pairNow({ aero, bar }), limit = lines();
  return <Holds label="两格现在的平衡" items={[{ name: "高速弯出弯", now: say(now.fast), limit: say(limit.fast), side: "least", ok: now.ok.fast }, { name: "低速弯入弯", now: say(now.slow), limit: say(limit.slow), side: "most", ok: now.ok.slow }]} />;
}
