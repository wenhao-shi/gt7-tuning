import type { ReactNode } from "react";
import { Cell } from "../../kit/room.tsx";
import { wireOf } from "../../../parts/index.ts";
import { ByStep } from "../../kit/Beside.tsx";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { A, Letter } from "../../kit/draw.tsx";
import { degree, pct } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { InTime, Play, useClock } from "../../kit/Play.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import type { Scrub } from "../../kit/scrub.ts";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { STEPS } from "../arb/index.ts";
import { benchStrokes, BENCH_VIEW, LAST, rest, SLOW } from "./bench.ts";
import { ACTS, SPEC, strokes, viewOf } from "./coil.ts";
import { bounce } from "./corner.tsx";
import { hertzOf, REACH, rollAngle, rollStiffness, shareOf, simple, STOCK, toSetup, wheelRateOf, type Pick } from "./model.ts";
import { drift } from "./trials.ts";
import "./style.css";

export { Cars, Corner, Sag } from "./corner.tsx";
export { Turns, Wheel, Wire } from "./steel.tsx";
export { Lean, Split, Tyre } from "./axle.tsx";
export { Agree, Jobs, Use } from "./whole.tsx";

const { m, of } = kit("spring"), { use, put } = hands("spring");
const Coil3d = live(() => import("./Coil.tsx")), BenchView = live(() => import("./Bench.tsx"));

/** coil：整根，取一圈，拉直。拿到的 at 说读到了哪里 */
export const Coil = ({ at }: { at: Scrub }) => (
  <Coil3d className="stage3d" at={at} label="前弹簧整根套在减振器外面，取出一圈，再把这一圈拉直" still={<ByStep>{(i) => { const { id, label } = ACTS[i]!; return <Sketch view={viewOf(id)} label={label} strokes={strokes(id)} />; }}</ByStep>} />
);

/** hertz 的滑块 */
export const HertzKnob = () => <Range name={<>前弹簧 {m`\vks`}</>} of={of("ks")} value={use((s) => s.front)} from={STOCK.f} min={REACH.f[0]} max={REACH.f[1]} step={REACH.step} show={(x) => `${x} N/mm`} onChange={(front) => put({ front })} />;
const Rigs = (p: { rate: number; still: ReactNode }) => <BenchView className="bench3d" clock={useClock()} {...p} />;
/** hertz：上面是零件，下面左边是一秒里怎么晃，右边是频率跟着刚度怎么走 */
export function Hertz() {
  const front = use((s) => s.front), hz = hertzOf("f", { "spring.f": front }), was = hertzOf("f"), at = (k: number) => hertzOf("f", { "spring.f": k });
  return (
    <Play name="压一下再放开" length={LAST} rest={0.56} slow={SLOW} hold={0.7}>
      <Rigs rate={front} still={<Sketch view={BENCH_VIEW} label="两根前弹簧压着同样重的一角车身" strokes={benchStrokes(front)} />} />
      <p className="key"><i className="a" />原始 {STOCK.f} N/mm<i className="b" />现在 {front} N/mm<span>压着同样重的一角车身，再压下去同样多；压缩量画大三倍</span></p>
      <div className="pair">
        <Cell wide={0.48}>
        <Plot label={`压一下再放开，一秒里原始晃 ${was.toFixed(2)} 次，现在 ${hz.toFixed(2)} 次`} height={200} x={{ min: 0, max: LAST, ticks: [0, 0.5, 1], name: "时间（s）" }} y={{ min: -1.15, max: 1.15, ticks: [-1, 0, 1], name: "压一下再放开，车身在哪里", show: (y) => (y ? (y > 0 ? "最高" : "最低") : "停着") }}>
          {({ X, Y, curve }) => <><path className="line b" d={curve(bounce(hz), 0, LAST, 160)} /><path className="line a" d={curve(bounce(was), 0, LAST, 160)} />
            <InTime><A className="span" d={(t: number) => `M${X(t)} ${Y(-1.15)}V${Y(1.15)}`} /><A as="circle" className="was" r={5} cx={(t: number) => X(t)} cy={(t: number) => Y(bounce(was)(t))} /><A as="circle" className="now" r={6} cx={(t: number) => X(t)} cy={(t: number) => Y(bounce(hz)(t))} /></InTime></>}
        </Plot>
        <Plot label={`弹簧 ${front} 牛每毫米时，频率 ${hz.toFixed(2)} 赫兹；原始 ${STOCK.f} 时 ${was.toFixed(2)}`} height={200} x={{ min: 0, max: 400, ticks: [0, 200, 400], name: "前弹簧（N/mm）" }} y={{ min: 0, max: 5, ticks: [0, 2, 4], name: "每秒晃几次（Hz）" }}>
          {({ X, Y, curve }) => <><path className="line faint" d={`M${X(0)} ${Y(0)}L${X(400)} ${Y((was * 400) / STOCK.f)}`} /><path className="line soft" d={curve(at, 0.01)} /><path className="line a" d={`M${X(STOCK.f)} ${Y(0)}V${Y(was)}H${X(0)}`} /><path className="line b" d={`M${X(front)} ${Y(0)}V${Y(hz)}H${X(0)}`} /><circle className="was" cx={X(STOCK.f)} cy={Y(was)} r={5} /><circle className="now" cx={X(front)} cy={Y(hz)} r={6} /></>}
        </Plot>
        </Cell>
      </div>
      <p className="key"><i />频率跟着刚度的平方根走<i className="faint" />如果按同样的比例走</p>
    </Play>
  );
}
export function HertzReads() {
  const front = use((s) => s.front), hz = hertzOf("f", { "spring.f": front }), wire = (k: number) => (wireOf(SPEC, k * 1000) * 1000).toFixed(1), wheel = (k: number) => Math.round(wheelRateOf("f", { "spring.f": k }) / 1000);
  return (
    <Reads>
      <Read name={<>自然频率 {m`\vff`}</>} was={`原始 ${hertzOf("f").toFixed(2)}`}>{hz.toFixed(2)} Hz</Read><Read name="停着时弹簧压短" was={`原始 ${(rest(STOCK.f) * 1000).toFixed(1)}`}>{(rest(front) * 1000).toFixed(1)} mm</Read>
      <Read name={<>折算到车轮处 {m`\vkw`}</>} was={`原始 ${wheel(STOCK.f)}`}>{wheel(front)} N/mm</Read><Read name={<>钢丝直径 {m`\vdw`}</>} was={`原始 ${wire(STOCK.f)}`}>{wire(front)} mm</Read>
    </Reads>
  );
}

/** pair 的四个滑块 */
export function PairKnobs() {
  const pick = use((s) => s.pick), set = (x: Partial<Pick>) => put({ pick: { ...pick, ...x } });
  return (
    <div className="sliders">
      <Range name={<>前弹簧 {m`\vks`}</>} of={of("ks")} value={pick.f} from={STOCK.f} min={REACH.f[0]} max={REACH.f[1]} step={REACH.step} show={(x) => `${x} N/mm，${hertzOf("f", { "spring.f": x }).toFixed(2)} Hz`} onChange={(f) => set({ f })} />
      <Range name={<>后弹簧 {m`\vks`}</>} of={of("ks")} value={pick.r} from={STOCK.r} min={REACH.r[0]} max={REACH.r[1]} step={REACH.step} show={(x) => `${x} N/mm，${hertzOf("r", { "spring.r": x }).toFixed(2)} Hz`} onChange={(r) => set({ r })} />
      <Range name={<>前防倾杆 {m`\vKbf`}</>} of={of("Kbf")} value={pick.barF} from={STOCK.barF} min={1} max={STEPS.f} step={1} show={(x) => `D${x} / ${STEPS.f}`} onChange={(barF) => set({ barF })} />
      <Range name={<>后防倾杆 {m`\vKbr`}</>} of={of("Kbr")} value={pick.barR} from={STOCK.barR} min={1} max={STEPS.r} step={1} show={(x) => `D${x} / ${STEPS.r}`} onChange={(barR) => set({ barR })} />
    </div>
  );
}
const VERDICT = (by: number, still: boolean) => (still ? (by === 0 ? "" : "，几乎不动") : by > 0 ? "，往推头走" : "，往甩尾走");
/** pair：两根弹簧和两根杆给出的侧倾刚度，串上轮胎以后剩多少，载荷怎么分，平衡在哪里 */
export function Pair() {
  const pick = use((s) => s.pick), [ref, w] = useWidth(), setup = toSetup(pick), now = simple(setup).balance * 100, was = simple().balance * 100, { by, still } = drift(pick);
  const L = 44, end = w - L - 46, scale = end / 480, X = (b: number) => L + ((b + 6) / 15) * (w - L - 16), S = (x: number) => L + x * (w - L - 8), lam = shareOf(setup), old = shareOf(), kn = (x: number) => (x / 1000).toFixed(0);
  const rows = (["f", "r"] as const).map((a) => ({ a, name: a === "f" ? "前轴" : "后轴", k: rollStiffness(a, setup), was: rollStiffness(a) })), change = (x1: number, x2: number, y: number) => (Math.abs(x2 - x1) < 7 ? null : <Arrow className="b" x1={x1} y1={y} x2={x2} y2={y} />);
  return (
    <>
      <div ref={ref} className="side stacked">
        <svg width={w} height={228} viewBox={`0 0 ${w} 228`} role="img" aria-label={rows.map((r) => `${r.name}：弹簧 ${kn(r.k.spring)}，防倾杆 ${kn(r.k.bar)}，串上轮胎剩 ${kn(r.k.real)}`).join("；")}>
          <text x={0} y={12} className="dim">每根轴抵抗侧倾有多硬（kN·m/rad）</text>
          {rows.map(({ a, name, k, was }, i) => { const y = 28 + i * 104, x = (v: number) => L + (v / 1000) * scale, mid = x(k.spring), to = x(k.both), blue = x(was.both), f = a === "f"; return (
            <g key={a}><text x={0} y={y + 20}>{name}</text>
              <g className="def" data-s={of(f ? "Ksf" : "Ksr")}><rect className="spring" x={L} y={y} width={mid - L - 1} height={30} /><text x={L + 8} y={y + 20} className="in">{mid - L > 100 && "弹簧 "}<Letter s={of(f ? "Ksf" : "Ksr")} /> {kn(k.spring)}</text></g>
              <g className="def" data-s={of(f ? "Kbf" : "Kbr")}><rect className="rod" x={mid + 1} y={y} width={Math.max(0, to - mid - 1)} height={30} /><text x={mid + 7} y={y + 20} className="in">{to - mid > 44 ? `杆 ${kn(k.bar)}` : kn(k.bar)}</text></g>
              {to > blue + 0.5 && <rect className="more" x={blue} y={y + 26} width={to - blue} height={4} />}<path className="line a" d={`M${blue} ${y - 5}v44`} />{change(blue, to, y + 38)}
              <g className="def" data-s={of(f ? "Kxf" : "Kxr")}><rect className="rear" x={L} y={y + 50} width={x(k.real) - L} height={12} /><path className="line a" d={`M${x(was.real)} ${y + 46}v20`} /><text x={Math.max(x(k.real), x(was.real)) + 9} y={y + 61} className="dim">串上轮胎剩 <Letter s={of(f ? "Kxf" : "Kxr")} /> {kn(k.real)}</text></g></g>); })}
        </svg>
        <svg width={w} height={76} viewBox={`0 0 ${w} 76`} role="img" aria-label={`载荷转移前轴搬 ${lam.toFixed(3)}，原始 ${old.toFixed(3)}`}>
          <text x={0} y={12} className="dim">一共要搬的载荷，前后怎么分</text>
          <rect className="front" x={S(0)} y={26} width={S(Math.min(lam, old)) - S(0)} height={30} /><rect className="rear" x={S(Math.max(lam, old))} y={26} width={S(1) - S(Math.max(lam, old))} height={30} /><rect className="more" x={S(Math.min(lam, old))} y={26} width={Math.abs(S(lam) - S(old))} height={30} />
          <path className="line a" d={`M${S(old)} 20v42`} />{change(S(old), S(lam), 68)}<g className="def" data-s={of("lam")}><text x={S(0) + 8} y={46} className="in"><Letter s={of("lam")} />：前轴搬 {(lam * 100).toFixed(1)}%</text></g><text x={S(1) - 8} y={46} textAnchor="end" className="in">后轴 {((1 - lam) * 100).toFixed(1)}%</text>
        </svg>
        <svg width={w} height={98} viewBox={`0 0 ${w} 98`} role="img" aria-label={`小模型的平衡 ${pct(now / 100)}，原始 ${pct(was / 100)}`}>
          <text x={X(0) - 10} y={14} textAnchor="end">← 车尾先滑</text><text x={X(0) + 10} y={14}>车头先滑 →</text>
          <path className="base thin" d={`M${X(-6)} 50H${X(9)}`} /><path className="even" d={`M${X(0)} 24V70`} /><path className="line a" d={`M${X(was)} 32v36`} />{Math.abs(X(now) - X(was)) > 14 && <Arrow className="b" x1={X(was)} y1={50} x2={X(now) - Math.sign(now - was) * 7} y2={50} />}<circle className="now" cx={X(now)} cy={50} r={6} /><text x={Math.max(X(-6) + 40, Math.min(X(now), w - 70))} y={90} textAnchor="middle">{pct(now / 100)}{VERDICT(by, still)}</text>
          <text x={0} y={90} className="dim">平衡</text>
        </svg>
      </div>
      <p className="key"><i className="a" />原始 {STOCK.f} / {STOCK.r} N/mm，D{STOCK.barF} / D{STOCK.barR}<i className="b" />从那里变到现在</p>
    </>
  );
}
export function PairReads() {
  const setup = toSetup(use((s) => s.pick));
  return (
    <Reads>
      <Read name={<>前轴分走几成 {m`\vlam`}</>} was={`原始 ${shareOf().toFixed(3)}`}>{shareOf(setup).toFixed(3)}</Read><Read name={<>每 1 g 车身歪 {m`\vph`}</>} was={`原始 ${degree(rollAngle(1)).toFixed(2)}°`}>{degree(rollAngle(1, setup)).toFixed(2)}°</Read><Read name="平衡，小模型" was={`原始 ${pct(simple().balance)}`}>{pct(simple(setup).balance)}</Read>
    </Reads>
  );
}
