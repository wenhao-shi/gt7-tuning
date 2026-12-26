import { arbState, bladeAngle } from "../../../parts/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { degree, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { ByStep } from "../../kit/Beside.tsx";
import { arc, Letter } from "../../kit/draw.tsx";
import type { Scrub } from "../../kit/scrub.ts";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { benchStrokes, BENCH_VIEW, give, TIMES } from "./bench.ts";
import { ACTS, SPEC as spec, strokes, viewOf, type Act } from "./mechanism.ts";
import { barK, barRate, drift, even, lean, nameOf, shareOf, springK, STEPS, STOCK } from "./model.ts";
import { Sliders } from "./view.tsx";
import "./style.css";

export { Balance, Lever, Roll, Springs } from "./axle.tsx";
export { Arm, Ends, Sizes, Tube } from "./steel.tsx";

const { m, of, P } = kit("arb"), { use, put } = hands("arb");
const Mechanism = live(() => import("./Mechanism.tsx")), BenchView = live(() => import("./Bench.tsx"));

/** 两端相差的那部分转动，管子和胳膊各担多少 */
function Split({ act }: { act: Act }) {
  const bent = act === "roll" || act === "blade", tube = bent ? arbState(spec, act === "blade" ? STEPS.f : 1, 1e-3).tubeShare : 0;
  return <p className="split" data-bent={bent || undefined}><span>管子拧</span><i style={{ width: `${tube * 100}%` }} /><output>{bent ? `${Math.round(tube * 100)}%` : "0"}</output><span>胳膊弯</span><i style={{ width: `${bent ? (1 - tube) * 100 : 0}%` }} /><output>{bent ? `${Math.round((1 - tube) * 100)}%` : "0"}</output></p>;
}
/** mechanism：四个动作，字读到哪一屏，画面就做到哪一步。拿到的 at 说读到了哪里 */
export const Mechanics = ({ at }: { at: Scrub }) => (
  <><Mechanism className="stage3d" at={at} label="一根防倾杆装在车上：停着、两轮一起抬、一高一低、转胳膊" still={<ByStep>{(i) => { const { id, label } = ACTS[i]!; return <Sketch view={viewOf(id)} label={label} strokes={strokes(id)} />; }}</ByStep>} /><ByStep>{(i) => <Split act={ACTS[i]!.id} />}</ByStep></>
);

/** 试验台和它的图一样高 */
const HEIGHT = 270;
/** bench 的滑块 */
export const BenchKnob = () => <Range name={<>前防倾杆的档位，转的是 {m`\vth`}</>} of={of("th")} value={use((s) => s.step)} from={STOCK.f} min={1} max={STEPS.f} step={1} show={(x) => `D${x}，胳膊转到 ${Math.round(degree(bladeAngle(spec, x)))}°`} onChange={(step) => put({ step })} />;
/** 蓝线到红边的一段，画成箭头：往哪边变、变了多少。太短就不画，免得只剩一个尖 */
const Change = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) => (Math.hypot(x2 - x1, y2 - y1) < 7 ? null : <Arrow className="b" {...{ x1, y1, x2, y2 }} />);

/** bench：同样的力，管子和胳膊各让多少。左边是零件，右边是每一档的数，灰和红是同一个意思 */
export function Bench() {
  const step = use((s) => s.step), was = give(STOCK.f), all = was.tube + was.blade, now = give(step);
  return (
    <>
        <div>
          <BenchView className="bench3d" step={step} still={<Sketch view={BENCH_VIEW} label="防倾杆装在试验台上，两端受一样大的力" strokes={benchStrokes(step)} />} />
          <p className="key"><i className="a" />原始 D{STOCK.f} 的胳膊<i className="b" />现在的胳膊<span>两端的力都是 1 kN，变形画成 {TIMES} 倍</span></p>
        </div>
        <div>
          <Plot label={`每 1 kN，管子让 ${now.tube.toFixed(1)} 毫米，胳膊让 ${now.blade.toFixed(1)} 毫米；原始档位胳膊让 ${was.blade.toFixed(1)} 毫米`} height={HEIGHT} x={{ min: 0.4, max: STEPS.f + 0.6, ticks: Array.from({ length: STEPS.f }, (_, i) => i + 1), name: "", show: (x) => `D${x}` }} y={{ min: 0, max: 12, ticks: [0, 4, 8, 12], name: "每 1 kN 杆端退多少（mm）" }}>
            {({ X, Y, w }) => { const half = Math.min(24, (X(2) - X(1)) * 0.32); return (
              <>
                {Array.from({ length: STEPS.f }, (_, i) => { const s = i + 1, { tube, blade } = give(s); return (
                  <g key={s} className={s === step ? "stack on" : "stack"}><rect className="tube" x={X(s) - half} width={half * 2} y={Y(tube)} height={Y(0) - Y(tube)} /><rect className="blade" x={X(s) - half} width={half * 2} y={Y(tube + blade)} height={Math.max(1, Y(tube) - Y(tube + blade) - 2)} />
                    {s === 1 && <><text x={X(s)} y={Y(tube / 2) + 4} textAnchor="middle" className="in">管子</text><text x={X(s)} y={Y(tube + blade / 2) + 4} textAnchor="middle" className="in">胳膊</text></>}</g>); })}
                <path className="line a" d={`M${X(0.4)} ${Y(all)}H${w - 14}`} />
                {/* 箭头在柱子旁边：变高的时候柱子也是红的，画在里面看不见 */}
                <Change x1={X(step) + half + 8} y1={Y(all)} x2={X(step) + half + 8} y2={Y(now.tube + now.blade)} />
              </>); }}
          </Plot>
          <p className="key"><i className="a" />原始 D{STOCK.f} 一共退这么多<i className="b box" />现在的胳膊<i className="box tube" />管子</p>
        </div>
    </>
  );
}
export function BenchReads() {
  const step = use((s) => s.step), was = give(STOCK.f), rate = (s: number) => Math.round(barRate("f", s) / 1000), now = give(step);
  return (
      <Reads>
        <Read name="胳膊让杆端退" was={`原始 ${was.blade.toFixed(2)}`}>{now.blade.toFixed(2)} mm</Read><Read name="管子让杆端退" was={`原始 ${was.tube.toFixed(2)}`}>{now.tube.toFixed(2)} mm</Read>
        <Read name={<>整根杆：杆端刚度 {m`\vkb`}</>} was={`原始 ${rate(STOCK.f)}`}>{rate(step)} N/mm</Read>
      </Reads>
  );
}

/** share 的滑块 */
export const ShareKnobs = () => <Sliders letters={{ f: { of: of("Kbf"), name: m`\vKbf` }, r: { of: of("Kbr"), name: m`\vKbr` } }} bars={use((s) => s.bars)} onChange={(bars) => put({ bars })} />;
/** 分法变了，对车意味着什么 */
const VERDICT = { same: "", still: "平衡几乎不动", more: "转向不足更重 →", less: "← 转向不足变轻" };
/** share：哪根轴更硬，载荷因此怎么分，哪一头先滑，车身歪多少 */
export function Share() {
  const bars = use((s) => s.bars), balanced = even(), [ref, c] = useWidth();
  const L = 40, R = 8, span = c - L - R, scale = span / 420, lam = shareOf(bars), was = shareOf(STOCK), X = (l: number) => L + l * span, low = shareOf({ f: 1, r: STEPS.r }), high = shareOf({ f: STEPS.f, r: 1 });
  const rows = (["f", "r"] as const).map((a) => ({ a, name: a === "f" ? "前轴" : "后轴", spring: springK(a) / 1000, bar: barK(a, bars[a]) / 1000, was: barK(a, STOCK[a]) / 1000 }));
  return (
    <>
      <div ref={ref} className="side stacked">
        <div>
          <svg width={c} height={142} viewBox={`0 0 ${c} 142`} role="img" aria-label={rows.map((r) => `${r.name}：弹簧 ${r.spring.toFixed(0)}，防倾杆 ${r.bar.toFixed(0)}，原始 ${r.was.toFixed(0)}`).join("；")}>
            <text x={0} y={12} className="dim">每根轴抵抗侧倾有多硬 K（kN·m/rad）</text>
            {rows.map(({ a, name, spring, bar, was }, i) => {
              const y = 26 + i * 60, from = L + spring * scale, end = from + bar * scale, blue = from + was * scale;
              return (
              <g key={a}><text x={0} y={y + 20}>{name}</text>
                <g className="def" data-s={of(a === "f" ? "Ksf" : "Ksr")}><rect className="spring" x={L} y={y} width={spring * scale - 2} height={30} /><text x={L + 8} y={y + 20} className="in">弹簧 <Letter s={of(a === "f" ? "Ksf" : "Ksr")} /> {spring.toFixed(0)}</text></g>
                <g className="def" data-s={of(a === "f" ? "Kbf" : "Kbr")}><rect className="rod" x={from} y={y} width={Math.min(bar, was) * scale} height={30} />{bar > was && <rect className="more" x={blue} y={y} width={end - blue} height={30} />}{/* 条够长，字母写在里面：最硬的那一档，外面放不下 */}{bar * scale > 84 ? <text x={from + 6} y={y + 20} className="in">{Math.min(bar, was) * scale > 84 && "杆 "}<Letter s={of(a === "f" ? "Kbf" : "Kbr")} /> {bar.toFixed(0)}</text> : <><text x={from + 6} y={y + 20} className="in">杆 {bar.toFixed(0)}</text><text x={Math.max(end, blue) + 9} y={y + 20}><Letter s={of(a === "f" ? "Kbf" : "Kbr")} /></text></>}</g>
                <path className="line a" d={`M${blue} ${y - 5}v50`} /><Change x1={blue} y1={y + 39} x2={end} y2={y + 39} /></g>); })}
          </svg>
          <svg width={c} height={142} viewBox={`0 0 ${c} 142`} role="img" aria-label={`载荷转移前轴搬 ${share(lam)}，原始 ${share(was)}。平衡点是 ${balanced.toFixed(2)}，比它大车头先滑，比它小车尾先滑。两根杆能调到 ${low.toFixed(3)} 到 ${high.toFixed(3)}，都是车头先滑`}>
            <text x={0} y={12} className="dim">一共要搬的载荷不变，前后怎么分</text>
            <rect className="front" x={X(0)} y={42} width={X(Math.min(lam, was)) - X(0)} height={34} /><rect className="rear" x={X(Math.max(lam, was))} y={42} width={X(1) - X(Math.max(lam, was))} height={34} />
            <rect className="more" x={X(Math.min(lam, was))} y={42} width={Math.abs(X(lam) - X(was))} height={34} />
            <g className="def" data-s={of("lam")}><text x={X(0) + 8} y={64} className="in"><Letter s={of("lam")} />：前轴搬 {share(lam)}</text></g><text x={X(1) - 8} y={64} textAnchor="end" className="in">后轴 {share(1 - lam)}</text>
            {/* 平衡点把整条分成两边：往右车头先滑，往左车尾先滑 */}
            <path className="even edge" d={`M${X(balanced)} 38V138`} /><path className="even" d={`M${X(balanced)} 38V138`} /><text x={X(balanced) + 6} y={31} textAnchor="end">平衡点 {balanced.toFixed(2)}</text>
            <text x={X(balanced) + 22} y={31}>{VERDICT[drift(bars)]}</text>
            <path className="reach" d={`M${X(low)} 90H${X(high)}`} /><text x={X(high) + 10} y={94} className="dim">能调到的范围</text>
            <path className="line a" d={`M${X(was)} 38v60`} /><path className="line b" d={`M${X(lam)} 38v52`} /><circle className="now" cx={X(lam)} cy={90} r={6} />
            <text x={X(balanced) - 10} y={118} textAnchor="end">← 车尾先滑</text><text x={X(balanced) - 10} y={136} textAnchor="end" className="dim">转向过度</text>
            <text x={X(balanced) + 10} y={118}>车头先滑 →</text><text x={X(balanced) + 10} y={136} className="dim">转向不足</text>
          </svg>
        </div>
        <Lean by={lean(bars)} w={c} />
      </div>
      <p className="key"><i className="a" />原始 {nameOf(STOCK)}<i className="b box" />现在 {nameOf(bars)}<span>红的是变了的部分，箭头指着往哪边变</span></p>
      <p className="caveat">先滑的是哪一头，是这一页的小模型算的。原始档位下，实验室的完整计算在弯中得到的正相反，是车尾先滑；差在哪里，<P id="again" />讲。</p>
    </>
  );
}
export function ShareReads() {
  const bars = use((s) => s.bars), lam = shareOf(bars), was = shareOf(STOCK), rows = (["f", "r"] as const).map((a) => ({ a, name: a === "f" ? "前轴" : "后轴", now: (springK(a) + barK(a, bars[a])) / 1000, was: (springK(a) + barK(a, STOCK[a])) / 1000 }));
  return (
      <Reads>
        {rows.map((r) => <Read key={r.a} name={<>{r.name}一共 {r.a === "f" ? m`\vKf` : m`\vKr`}</>} was={`原始 ${r.was.toFixed(0)}`}>{r.now.toFixed(0)}</Read>)}
        <Read name={<>前轴分走几成 {m`\vlam`}</>} was={`原始 ${was.toFixed(3)}`}>{lam.toFixed(3)}</Read>
      </Reads>
  );
}

/** 从车后面看，车身歪多少。歪的角度整个放大了，只比多少；旁边的条再比一次，小的变化也看得见。宽的时候车画大一点，条在车的右边；窄的时候条在车下面 */
function Lean({ by, w }: { by: number; w: number }) {
  const near = w > 300, wide = w > 560, k = wide ? Math.min(1.75, w / 420) : 1, L = near ? 40 : 8, cx = L + 100 * k, floor = 20 + 152 * k, h = wide ? floor + 6 : 246, A = 16;
  const from = wide ? L + 232 * k : L, top = wide ? floor - 74 * k : 190, X = (x: number) => from + x * (wide ? (w - from - 8) / 1.12 : 168), end = X(by), blue = X(1), at = (turn: number) => `translate(${cx} ${floor}) scale(${k}) rotate(${turn})`;
  const shell = "M-86 -32V-62Q-84 -70 -74 -72L-52 -78L-38 -110Q-35 -116 -28 -116H28Q35 -116 38 -110L52 -78L74 -72Q84 -70 86 -62V-32Z";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从车后面看，车身歪的角度是原始的 ${share(by)}`}>
      <text x={near ? 0 : L} y={12} className="dim">车身歪多少（从车后看，放大了）</text>
      {[-1, 1].map((s) => <rect key={s} className="patch" x={cx + (s * 86 - 13) * k} y={floor - 48 * k} width={26 * k} height={48 * k} rx={3} />)}<path className="base thin" d={`M${L} ${floor}H${cx + 100 * k}`} />
      <g className="def" data-s={of("ph")}><path className="span dash" d={`M${cx} ${floor - 60 * k}V${floor - 138 * k}`} /><path className="span" transform={at(A * by)} d="M0 -118V-138" vectorEffect="non-scaling-stroke" /><path className="span" d={arc([cx, floor], 132 * k, Math.PI / 2, Math.PI / 2 - (A * by * Math.PI) / 180)} /><text x={cx + 46 * by * k} y={floor - 126 * k}><Letter s={of("ph")} /></text></g>
      <path className="line b" transform={at(A * by)} d={shell} vectorEffect="non-scaling-stroke" /><path className="line a" transform={at(A)} d={shell} vectorEffect="non-scaling-stroke" />
      <rect className="rod" x={from} y={top} width={Math.min(end, blue) - from} height={26} />{by > 1 && <rect className="more" x={blue} y={top} width={end - blue} height={26} />}<text x={from + 8} y={top + 17} className="in">原始的 {share(by)}</text>
      <path className="line a" d={`M${blue} ${top - 5}v46`} /><Change x1={blue} y1={top + 35} x2={end} y2={top + 35} />
    </svg>
  );
}
