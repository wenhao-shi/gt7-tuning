import { useEffect, useState } from "react";
import { Range, Read, Reads } from "../../kit/controls.tsx";
import { Art, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { num, once, pct, pts } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { Plot } from "../../kit/plot.tsx";
import { Cell } from "../../kit/room.tsx";
import { during, since } from "../../kit/scrub.ts";
import { REF, WHEELBASE as L } from "../../model/reference.ts";
import type { SimpleCar } from "../../model/car.ts";
import { hands } from "../../state.ts";
import { shareOf, STEPS, STOCK, SWING } from "../arb/index.ts";
import { dash, Mark, of, Rear, Side, type Num } from "./car.tsx";
import { COUPE, frontWheels, grouped, reach, swung, worthTimes } from "./model.ts";
import { start } from "./start.ts";
import { carOfHands } from "./trials.ts";

/* 没见过的车：四个数，同一个改动 */
const { m } = kit("again"), { use, put } = hands("again");
const PAIR = [{ name: "参考车", car: REF }, { name: "轿跑", car: COUPE }] as const;
/** cars：先看两辆车差在哪四个数，再看杆挪一点载荷，两辆车各差多少 */
export function Cars() {
  const one: Num = (t) => during(t, 0), two: Num = (t) => since(t, 1), k = 118, g = 236, ks = 68, gs = 500, kq = 640;
  return (
    <Art label={`两辆车按同一把尺子画。${PAIR.map(({ name, car }) => `${name} ${car.mass} kg，重心高 ${car.cgHeight} m，轮距 ${car.track} m，前轴占 ${(car.frontWeight * 100).toFixed(0)}%`).join("；")}。方块的面积是一根轴亏掉的抓地：前杆调软，前轴的方块变小，后轴的变大，轿跑的两块都差得更多`}>
      {PAIR.map(({ name, car }, i) => { const c = 172 + i * 330, hy = g - car.cgHeight * k, half = (car.track / 2) * k, x = c - (L / 2) * ks, f = car.frontWeight; return (
        <g key={name}>
          <text x={c} y={26} textAnchor="middle">{name}</text>
          <Show on={one}><Rear x={c} y={g} k={k} car={car} /><path className="thin" d={line([c - 160, g], [c + 160, g])} /><circle className="here" cx={c} cy={hy} r={7} /><Side x={x} y={gs} k={ks} car={car} /><path className="thin" d={line([c - 165, gs], [c + 165, gs])} />
            {([[x, f], [x + L * ks, 1 - f]] as const).map(([X, s], j) => <g key={j}>{j ? <text x={X} y={gs + 62} textAnchor="middle">{(s * 100).toFixed(0)}%</text> : null}<Vec from={[X, gs + 34]} to={[X, gs + 4]} /></g>)}</Show>
          <Mark s="h" on={one} at={[c + half + 34, (hy + g) / 2 + 8]} after={` ${car.cgHeight.toFixed(2)}`} ><path className="span dash" d={line([c, hy], [c + half + 24, hy])} /><Span from={[c + half + 24, hy]} to={[c + half + 24, g]} /></Mark>
          <Mark s="T" on={one} anchor="middle" at={[c, g + 48]} after={` ${car.track.toFixed(2)} m`}><Span from={[c - half, g + 16]} to={[c + half, g + 16]} /></Mark>
          <Mark s="m" on={one} anchor="middle" at={[c, gs - 118]} after={` ${num(car.mass, 0, "kg")}`} />
          <Mark s="Wf" on={one} anchor="middle" at={[x, gs + 62]} after={` ${(f * 100).toFixed(0)}%`} />
          <Squares car={car} c={c} k={kq} on={two} />
        </g>); })}
      <Show on={two}><text x={360} y={480} textAnchor="middle">方块的边长：这根轴搬的载荷</text><text x={360} y={514} textAnchor="middle">面积：亏掉的抓地</text><text x={360} y={556} textAnchor="middle" className="dim">蓝虚线是原来，红的是前杆最软、后杆最硬</text></Show>
    </Art>
  );
}
/** 一辆车前后两根轴，边长是每 1 g 搬走几成 */
function Squares({ car, c, k, on }: { car: SimpleCar; c: number; k: number; on: Num }) {
  const s = car.cgHeight / car.track, a = shareOf(STOCK), b = shareOf(SWING), base = 330, x0 = c - (s * k) / 2 - 12, y0 = 86, U = s * k;
  const sq = (x: number, side: number, cls: string) => <path className={cls} d={`${line([x, base], [x + side, base], [x + side, base - side], [x, base - side] as P2)}Z`} />;
  return (
    <>
      <Show on={on}>{sq(x0, a * U, "line a")}{sq(x0, b * U, "line b")}{sq(x0 + a * U + 24, (1 - a) * U, "line a")}{sq(x0 + a * U + 24, (1 - b) * U, "line b")}
        <text x={x0 + (a * U) / 2} y={base + 34} textAnchor="middle">前轴</text><text x={x0 + a * U + 24 + ((1 - a) * U) / 2} y={base + 34} textAnchor="middle">后轴</text></Show>
      <Mark s="Do" on={on} anchor="middle" at={[x0 + U / 2 + 12, y0 + 40]} say="一共要搬的"><Span from={[x0 + 12, y0 + 58]} to={[x0 + 12 + U, y0 + 58]} /></Mark>
      <Mark s="lam" on={on} anchor="middle" at={[x0 + (a * U) / 2, base + 72]} after={<Do />} />
    </>
  );
}
const Do = () => <tspan className="say-more"> 份归前轴</tspan>;

/* —— stranger —— */
export const StrangerKnobs = () => {
  const { mass, h, track, front } = use((s) => s);
  return (
    <div className="sliders tightly">
      <Range name={<>质量 {m`\vm`}</>} of={of("m")} value={mass} from={start.mass} min={1200} max={1700} step={20} show={(x) => num(x, 0, "kg")} onChange={(mass) => put({ mass })} />
      <Range name={<>重心高 {m`\vh`}</>} of={of("h")} value={h} from={start.h} min={0.36} max={0.58} step={0.01} show={(x) => `${x.toFixed(2)} m`} onChange={(h) => put({ h })} />
      <Range name={<>轮距 {m`\vT`}</>} of={of("T")} value={track} from={start.track} min={1.5} max={1.8} step={0.05} show={(x) => `${x.toFixed(2)} m`} onChange={(track) => put({ track })} />
      <Range name={<>前轴压着的 {m`\vWf`}，占几成</>} of={of("Wf")} value={front} from={start.front} min={0.44} max={0.54} step={0.01} show={(x) => `${(x * 100).toFixed(0)}%`} onChange={(front) => put({ front })} />
    </div>
  );
};
/** stranger：左边两辆车叠着画，右边同一个改动让两根轴和平衡各变多少 */
export function Stranger() {
  const h = use((s) => s), car = carOfHands(h), now = swung(car), ref = swung(), same = h.mass === start.mass && h.h === start.h && h.track === start.track && h.front === start.front, c = 200, k = 172, g = 262, ks = 98, gs = 480, xs = c - (L / 2) * ks, hy = g - car.cgHeight * k, half = (car.track / 2) * k, weigh = (x: SimpleCar, a: 0 | 1) => x.mass * (a ? 1 - x.frontWeight : x.frontWeight), Z = 262, X = (v: number) => Z + v * 4100;
  const rows = [{ name: "前轴的极限", v: now.f, v0: ref.f }, { name: "后轴的极限", v: now.r, v0: ref.r }, { name: "平衡", v: now.by, v0: ref.by }];
  return (
    <>
      <div className="pair sheet twin">
        <Cell wide={0.48} tall={540}><Art w={420} h={560} label={`两辆车叠着画：蓝虚线是参考车，红线是现在这辆，${h.mass} kg，重心高 ${h.h.toFixed(2)} m，轮距 ${h.track.toFixed(2)} m，前轴占 ${(h.front * 100).toFixed(0)}%`}>
          <path className="thin" d={line([20, g], [400, g])} /><Rear x={c} y={g} k={k} car={car} tone="b" /><Rear x={c} y={g} k={k} car={REF} tone="a" /><circle className="was" cx={c} cy={g - REF.cgHeight * k} r={6} /><circle className="now" cx={c} cy={hy} r={6} />
          <Mark s="h" at={[c + half + 38, (hy + g) / 2 + 6]}><Span from={[c + half + 30, hy]} to={[c + half + 30, g]} /></Mark>
          <Mark s="T" anchor="middle" at={[c, g + 40]}><Span from={[c - half, g + 16]} to={[c + half, g + 16]} /></Mark>
          <path className="thin" d={line([20, gs], [400, gs])} /><Side x={xs} y={gs} k={ks} car={car} tone="b" /><Side x={xs} y={gs} k={ks} car={REF} tone="a" />
          {([0, 1] as const).map((a) => { const x = xs + a * L * ks, len = (kg: number) => 6 + (kg - 480) * 0.075; return <g key={a}><Vec className="a" from={[x - 7, gs + 6 + len(weigh(REF, a))]} to={[x - 7, gs + 4]} />{!same && <Vec className="b" from={[x + 7, gs + 6 + len(weigh(car, a))]} to={[x + 7, gs + 4]} />}</g>; })}
          <Mark s="Wf" at={[xs + 22, gs + 48]} /><Mark s="m" anchor="middle" at={[c, gs + 72]} after={` ${num(h.mass, 0, "kg")}`} />
        </Art></Cell>
        <Cell wide={0.48} tall={540}><Art w={420} h={560} label={`前杆调到最软，后杆调到最硬：${rows.map((r) => `${r.name} ${pts(r.v)}，参考车 ${pts(r.v0)}`).join("；")}`}>
          <text x={0} y={24} className="dim">前杆最软，后杆最硬以后</text><text x={Z - 8} y={62} textAnchor="end" className="dim">← 降低</text><text x={Z + 8} y={62} className="dim">升高 →</text>
          {rows.map((r, i) => { const y = 90 + i * 130 + (i > 1 ? 30 : 0); return <g key={r.name}><text x={0} y={y + 16}>{r.name}</text><text x={420} y={y + 16} textAnchor="end">{i < 2 ? pct(r.v) : `${pts(r.v)} 点`}</text>{!same && <rect className="more" x={Math.min(Z, X(r.v))} y={y + 32} width={Math.max(2, Math.abs(X(r.v) - Z))} height={34} />}<path className="line a" d={`${line([Z, y + 27], [X(r.v0), y + 27], [X(r.v0), y + 71], [Z, y + 71])}Z`} /></g>; })}
          <path className="even" d={line([Z, 76], [Z, 456])} /><text x={Z - 8} y={496} textAnchor="end" className="dim">← 往甩尾</text><text x={Z + 8} y={496} className="dim">往推头 →</text>
          <Mark s="dB" at={[0, 540]} after={` 是参考车的 ${(now.by / ref.by).toFixed(1)} 倍`} />
        </Art></Cell>
      </div>
      <p className="key"><i className="a" />参考车<i className="b" />现在这辆<span>两辆车动的是同样的两根杆，完整计算</span></p>
    </>
  );
}
export function StrangerReads() {
  const h = use((s) => s), car = carOfHands(h), now = swung(car), ref = swung(), x = (v: number) => `${v.toFixed(1)} 倍`;
  return <Reads><Read name="公式说">{x(worthTimes(car))}</Read><Read name="最早的小模型">{x(now.small / ref.small)}</Read><Read name="完整计算">{x(now.by / ref.by)}</Read></Reads>;
}

const groups = once(() => [grouped(REF), grouped(COUPE)] as const);
/** groups：同一个改动，九件事分三组打开，两辆车各走到哪里 */
export function Groups() {
  const [a, b] = groups(), X = (v: number) => 610 + v * 100 * 108, ra = [{ name: "九件全关", from: 0, to: a.from }, ...walk(a), { name: "完整计算", from: 0, to: a.to }], rb = [{ name: "", from: 0, to: b.from }, ...walk(b), { name: "", from: 0, to: b.to }];
  const NAME = ["九件全关", "分载荷和外倾的四件", "推车、斜着和差速器", "下压力和束角", "完整计算"];
  return (
    <Art label={`前杆调到最软，后杆调到最硬，平衡动几点。${NAME.map((n, i) => `${n}：参考车 ${pts(ra[i]!.to - ra[i]!.from)}，轿跑 ${pts(rb[i]!.to - rb[i]!.from)}`).join("；")}`}>
      <text x={X(0)} y={22} textAnchor="end" className="dim">← 平衡往甩尾动几点</text><path className="even" d={line([X(0), 34], [X(0), 584])} />
      {NAME.map((name, i) => { const y = 48 + i * 110, whole = i === 0 || i === 4; return <g key={name}><text className="clear" x={0} y={y + 14}>{name}</text>
        {[ra[i]!, rb[i]!].map((r, j) => { const Y = y + 26 + j * 34, lo = Math.min(X(r.from), X(r.to)); return <g key={j}><rect className={j ? (whole ? "more" : "more pale") : whole ? "blue" : "blue pale"} x={lo} y={Y} width={Math.max(3, Math.abs(X(r.to) - X(r.from)))} height={26} />{i < 4 && dash([X(r.to), Y + 26], [X(r.to), Y + 110])}<text x={X(0) + 12} y={Y + 22}>{pts(r.to - r.from)}</text></g>; })}</g>; })}
    </Art>
  );
}
const walk = (x: ReturnType<typeof grouped>) => { let at = x.from; return x.by.map((r) => { const from = at; at += r.by; return { name: r.name, from, to: at }; }); };

/* —— taller —— */
const HS = Array.from({ length: 21 }, (_, i) => Math.round((0.46 + i * 0.01) * 100) / 100), LIFT = 12;
const lifts = new Map<number, number>(), reached = (h: number) => { let x = lifts.get(h); if (x === undefined) lifts.set(h, (x = reach(h))); return x; };
export const TallerKnob = () => <Range name={<>轿跑的重心高 {m`\vh`}</>} of={of("h")} value={use((s) => s.cg)} from={start.cg} min={0.46} max={0.66} step={0.01} show={(x) => `${x.toFixed(2)} m`} onChange={(cg) => put({ cg })} />;
/** taller：同一根前轴，前杆最软和最硬；下面是前杆从头调到尾能动几点 */
export function Taller() {
  const cg = use((s) => s.cg), by = reached(cg), car = { ...COUPE, cgHeight: cg }, two = [1, STEPS.f].map((step) => ({ step, ...frontWheels(cg, step) })), c = 200, k = 128, g = 262, half = (COUPE.track / 2) * k, len = (N: number) => N * 0.0135;
  return (
    <>
      <div className="pair sheet axles">
        {two.map((r, i) => { const hy = g - cg * k; return <Cell key={r.step} wide={0.48} phone={0.48} tall={300}><Art w={400} h={426} label={`前杆 D${r.step}：内侧前轮${r.inner > 0 ? `压着 ${num(r.inner, 0, "N")}` : `离地 ${(r.gap * 1000).toFixed(0)} 毫米`}，外侧前轮压着 ${num(r.outer, 0, "N")}`}>
          <text x={0} y={22}>{i ? "前杆最硬" : "前杆最软"} D{r.step}</text><path className="ground" d={line([10, g], [390, g])} />
          <Rear x={c} y={g} k={k} car={car} lift={r.gap * LIFT} /><circle className="here" cx={c} cy={hy} r={6} />{i === 0 && <Mark s="h" at={[c + 14, g - 12]}><Span from={[c + 2, hy + 8]} to={[c + 2, g]} /></Mark>}
          {r.inner > 0 ? <Vec className="b" from={[c - half, g + 12 + Math.max(14, len(r.inner))]} to={[c - half, g + 4]} /> : <path className="gapmark" d={line([c - half - 34, g], [c - half + 34, g])} />}
          <Vec from={[c + half, g + 12 + len(r.outer)]} to={[c + half, g + 4]} />
          <text x={0} y={g + 74}>{r.inner > 0 ? "内侧前轮压着" : "内侧前轮离地"}</text><text x={0} y={g + 108}>{r.inner > 0 ? num(r.inner, 0, "N") : `${Math.max(1, Math.round(r.gap * 1000))} mm`}</text><text x={400} y={g + 156} textAnchor="end">外侧 {num(r.outer, 0, "N")}</text>
        </Art></Cell>; })}
      </div>
      <Curve cg={cg} by={by} />
      <p className="key"><i className="a" />原来的重心高<i className="b" />现在<span>离地的高度画大了 {LIFT} 倍；都是开到极限时，从车后面看前轴</span></p>
    </>
  );
}
/** 每次只算一个点，不卡住页面。没算到的地方先空着，正在看的那一点总是有的 */
function Curve({ cg, by }: { cg: number; by: number }) {
  const [n, setN] = useState(typeof document === "undefined" ? HS.length : 0), was = reached(start.cg);
  useEffect(() => { if (n >= HS.length) return; const t = setTimeout(() => { reached(HS[n]!); setN(n + 1); }, 12); return () => clearTimeout(t); }, [n]);
  return (
    <Plot label={`重心高 ${cg.toFixed(2)} 米时，前杆从最软到最硬能让平衡动 ${(by * 100).toFixed(1)} 点`} height={250} x={{ min: 0.45, max: 0.67, ticks: [0.46, 0.5, 0.54, 0.58, 0.62, 0.66], name: "重心高（m）", show: (x) => x.toFixed(2) }} y={{ min: 0, max: 4.5, ticks: [0, 1, 2, 3, 4], name: `前杆从 D1 到 D${STEPS.f}，平衡动几点` }}>
      {({ X, Y }) => <><path className="line" d={HS.slice(0, n).map((h, i) => `${i ? "L" : "M"}${X(h).toFixed(1)} ${Y(reached(h) * 100).toFixed(1)}`).join("")} /><path className="line a" d={`M${X(0.45)} ${Y(was * 100)}H${X(0.67)}`} /><circle className="was" cx={X(start.cg)} cy={Y(was * 100)} r={6} /><circle className="now" cx={X(cg)} cy={Y(by * 100)} r={6} /></>}
    </Plot>
  );
}
export function TallerReads() { const cg = use((s) => s.cg), hard = frontWheels(cg, STEPS.f); return <Reads><Read name="前杆能让平衡动" was={`原来 ${(reached(start.cg) * 100).toFixed(1)}`}>{(reached(cg) * 100).toFixed(1)} 点</Read><Read name={`D${STEPS.f} 时，内侧前轮`} was={`原来 ${frontWheels(start.cg, STEPS.f).inner.toFixed(0)} N`}>{hard.inner > 0 ? num(hard.inner, 0, "N") : `离地 ${Math.max(1, Math.round(hard.gap * 1000))} mm`}</Read></Reads>; }
