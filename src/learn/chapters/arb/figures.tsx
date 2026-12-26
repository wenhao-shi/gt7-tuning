import type { ReactNode } from "react";
import { arbState, bladeAngle } from "../../../parts/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { degree, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Story } from "../../kit/Story.tsx";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { benchStrokes, BENCH_VIEW, give, TIMES } from "./bench.ts";
import { ACTS, SPEC as spec, strokes, viewOf, type Act } from "./mechanism.ts";
import { barK, barRate, drift, even, lean, nameOf, shareOf, springK, STEPS, STOCK } from "./model.ts";
import { Sliders } from "./view.tsx";
import "./style.css";

const { m } = kit("arb"), { use, put } = hands("arb");
const Mechanism = live(() => import("./Mechanism.tsx")), BenchView = live(() => import("./Bench.tsx"));
const I = ({ children }: { children: string }) => <tspan fontStyle="italic">{children}</tspan>;

/** 两端相差的那部分转动，管子和胳膊各担多少 */
function Split({ act }: { act: Act }) {
  const bent = act === "roll" || act === "blade", tube = bent ? arbState(spec, act === "blade" ? STEPS.f : 1, 1e-3).tubeShare : 0;
  return <p className="split" data-bent={bent || undefined}><span>管子拧</span><i style={{ width: `${tube * 100}%` }} /><output>{bent ? `${Math.round(tube * 100)}%` : "0"}</output><span>胳膊弯</span><i style={{ width: `${bent ? (1 - tube) * 100 : 0}%` }} /><output>{bent ? `${Math.round((1 - tube) * 100)}%` : "0"}</output></p>;
}
/** mechanism：四个动作，字读到哪一段，画面就做到哪一步 */
export const Mechanics = ({ children }: { children: Record<Act, ReactNode> }) => (
  <Story id="arb/mechanism" acts={ACTS} note={(act) => <>车轮上下的行程画得比真的大几倍。坐在车身上看，所以车身不动。{act === "blade" && "为了看清胳膊，弹簧先拿掉了。"}</>}
    picture={(act) => { const { label } = ACTS.find((a) => a.id === act)!; return <><Mechanism className="stage3d" act={act} label={label} still={<Sketch view={viewOf(act)} label={label} strokes={strokes(act)} />} /><Split act={act} /></>; }}>{children}</Story>
);

/** twist：左，管子上一条直线被拧斜；中，胳膊尖端弯下去；右，斜着的截面把力分成两份 */
export function Twist() {
  const [ref, w] = useWidth(), wide = w > 640, c = wide ? w / 3 : w, h = 230;
  const x0 = 34, x1 = c - 56, y = 104, r = 44, e = 14, skew = 26;
  const bx = 34, by = 92, len = c - 100, sag = (u: number) => 46 * (1.5 * u * u - 0.5 * u ** 3), arc = (off: number) => Array.from({ length: 21 }, (_, i) => `${i ? "L" : "M"}${bx + (len * i) / 20} ${by + off + sag(i / 20)}`).join("");
  const cx = c / 2 - 6, cy = 116, th = (40 * Math.PI) / 180, F = 74;
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="一根管子左端不动，右端转过 ψ。原来平行于轴线的一条线歪了 γ">
        <text x={12} y={18}>拧管子</text>
        <path className="body" d={`M${x0} ${y - r}H${x1}A${e} ${r} 0 0 1 ${x1} ${y + r}H${x0}A${e} ${r} 0 0 1 ${x0} ${y - r}Z`} /><ellipse className="body" cx={x1} cy={y} rx={e} ry={r} />
        <path className="line a" d={`M${x0 - e} ${y}H${x1 - e}`} /><path className="line b" d={`M${x0 - e} ${y}L${x1 - e + 2} ${y + skew}`} />
        <path className="size" d={`M${x1} ${y}L${x1 - e} ${y}M${x1} ${y}L${x1 - e + 2} ${y + skew}`} />
        <text x={x0 + 34} y={y + 26}><I>γ</I></text><text x={x1 + 4} y={y + 14}><I>ψ</I></text>
        <path className="size" d={`M${x1} ${y}V${y - r}`} /><text x={x1 + 4} y={y - 18}><I>ρ</I></text>
        <path className="size" d={`M${x0} ${y + r + 22}H${x1}`} /><text x={(x0 + x1) / 2} y={y + r + 40} textAnchor="middle"><I>L</I><tspan dy={4} fontSize="10">t</tspan></text>
        <text x={12} y={h - 8} className="dim">外端错开 ρψ，摊在整根管长上</text>
      </svg>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="胳膊左端夹死，右端受力 F，尖端下移 δ">
        <text x={12} y={18}>弯胳膊</text>
        <path className="patch" d={`M${bx - 16} ${by - 34}h16v82h-16z`} />
        <path className="line a" d={`M${bx} ${by}H${bx + len}`} /><path className="body" d={`${arc(-6)}L${bx + len} ${by + sag(1) + 6}${arc(6).replace("M", "M")}`} /><path className="line b" d={arc(0)} />
        <Arrow x1={bx + len} y1={by + sag(1) + 62} x2={bx + len} y2={by + sag(1) + 14} className="up" /><path className="size" d={`M${bx + len + 14} ${by}V${by + sag(1)}`} /><text x={bx + len + 20} y={by + sag(1) / 2 + 5}><I>δ</I></text>
        <text x={bx + len + 8} y={by + sag(1) + 56}><I>F</I><tspan dy={4} fontSize="10">b</tspan></text>
        <path className="size" d={`M${bx} ${by - 24}H${bx + len}`} /><text x={bx + len / 2} y={by - 30} textAnchor="middle"><I>c</I></text>
        <text x={12} y={h - 8} className="dim">离根部越近，力臂越长，弯得越厉害</text>
      </svg>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="从尖端看胳膊的截面，转过 θ，力分成沿薄边和沿宽边两份">
        <text x={12} y={18}>转胳膊（从尖端看截面）</text>
        <g transform={`rotate(${(-th * 180) / Math.PI} ${cx} ${cy})`}><rect className="body" x={cx - 48} y={cy - 14} width={96} height={28} rx={3} /><path className="thin" d={`M${cx - 74} ${cy}H${cx + 74}`} /></g>
        <path className="thin" d={`M${cx} ${cy}H${cx + 82}`} /><text x={cx + 60} y={cy - 16}><I>θ</I></text>
        <Arrow x1={cx} y1={cy} x2={cx} y2={cy - F} /><text x={cx + 7} y={cy - F + 2}><I>F</I><tspan dy={4} fontSize="10">b</tspan></text>
        <Arrow className="soft" x1={cx} y1={cy} x2={cx - F * Math.cos(th) * Math.sin(th)} y2={cy - F * Math.cos(th) ** 2} /><Arrow className="soft" x1={cx} y1={cy} x2={cx + F * Math.sin(th) * Math.cos(th)} y2={cy - F * Math.sin(th) ** 2} />
        <text x={cx - 44} y={cy - 52} textAnchor="end"><I>F</I><tspan dy={4} fontSize="10">b</tspan><tspan dy={-4}> cos </tspan><I>θ</I></text><text x={cx + 48} y={cy - 38}><I>F</I><tspan dy={4} fontSize="10">b</tspan><tspan dy={-4}> sin </tspan><I>θ</I></text>
        <text x={12} y={h - 8} className="dim">沿薄边容易弯，沿宽边很难弯</text>
      </svg>
    </div>
  );
}

/** 试验台和它的图一样高 */
const HEIGHT = 290;
/** bench 的滑块 */
export const BenchKnob = () => <Range name="前防倾杆的档位" value={use((s) => s.step)} from={STOCK.f} min={1} max={STEPS.f} step={1} show={(x) => `D${x}，胳膊转到 ${Math.round(degree(bladeAngle(spec, x)))}°`} onChange={(step) => put({ step })} />;
/** 蓝线到红边的一段，画成箭头：往哪边变、变了多少。太短就不画，免得只剩一个尖 */
const Change = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) => (Math.hypot(x2 - x1, y2 - y1) < 7 ? null : <Arrow className="b" {...{ x1, y1, x2, y2 }} />);

/** bench：同样的力，管子和胳膊各让多少。左边是零件，右边是每一档的数，灰和红是同一个意思 */
export function Bench() {
  const step = use((s) => s.step), was = give(STOCK.f), all = was.tube + was.blade, rate = (s: number) => Math.round(barRate("f", s) / 1000), now = give(step);
  return (
    <>
      <div className="twin">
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
      </div>
      <Reads>
        <Read name="胳膊让杆端退" was={`原始 ${was.blade.toFixed(2)}`}>{now.blade.toFixed(2)} mm</Read><Read name="管子让杆端退" was={`原始 ${was.tube.toFixed(2)}`}>{now.tube.toFixed(2)} mm</Read>
        <Read name={<>整根杆：杆端刚度 {m`\vkb`}</>} was={`原始 ${rate(STOCK.f)}`}>{rate(step)} N/mm</Read>
      </Reads>
    </>
  );
}

/** share 的滑块 */
export const ShareKnobs = () => <Sliders bars={use((s) => s.bars)} onChange={(bars) => put({ bars })} />;
/** 分法变了，对车意味着什么 */
const VERDICT = { same: "", still: "平衡几乎不动", more: "转向不足更重 →", less: "← 转向不足变轻" };
/** share：哪根轴更硬，载荷因此怎么分，哪一头先滑，车身歪多少 */
export function Share() {
  const bars = use((s) => s.bars), balanced = even(), [ref, w] = useWidth(), wide = w > 720, c = wide ? w - 270 : w;
  const L = 40, R = 8, span = c - L - R, scale = span / 420, lam = shareOf(bars), was = shareOf(STOCK), X = (l: number) => L + l * span, low = shareOf({ f: 1, r: STEPS.r }), high = shareOf({ f: STEPS.f, r: 1 });
  const rows = (["f", "r"] as const).map((a) => ({ a, name: a === "f" ? "前轴" : "后轴", spring: springK(a) / 1000, bar: barK(a, bars[a]) / 1000, was: barK(a, STOCK[a]) / 1000 }));
  return (
    <>
      <div ref={ref} className={wide ? "side" : "side stacked"}>
        <div>
          <svg width={c} height={142} viewBox={`0 0 ${c} 142`} role="img" aria-label={rows.map((r) => `${r.name}：弹簧 ${r.spring.toFixed(0)}，防倾杆 ${r.bar.toFixed(0)}，原始 ${r.was.toFixed(0)}`).join("；")}>
            <text x={0} y={12} className="dim">每根轴抵抗侧倾有多硬 K（kN·m/rad）</text>
            {rows.map(({ a, name, spring, bar, was }, i) => {
              const y = 26 + i * 60, from = L + spring * scale, end = from + bar * scale, blue = from + was * scale;
              return (
              <g key={a}><text x={0} y={y + 20}>{name}</text>
                <rect className="spring" x={L} y={y} width={spring * scale - 2} height={30} /><rect className="rod" x={from} y={y} width={Math.min(bar, was) * scale} height={30} />{bar > was && <rect className="more" x={blue} y={y} width={end - blue} height={30} />}
                <path className="line a" d={`M${blue} ${y - 5}v50`} /><Change x1={blue} y1={y + 39} x2={end} y2={y + 39} />
                <text x={L + 8} y={y + 20} className="in">弹簧 {spring.toFixed(0)}</text><text x={from + 6} y={y + 20} className="in">杆 {bar.toFixed(0)}</text></g>); })}
          </svg>
          <svg width={c} height={142} viewBox={`0 0 ${c} 142`} role="img" aria-label={`载荷转移前轴搬 ${share(lam)}，原始 ${share(was)}。平衡点是 ${balanced.toFixed(2)}，比它大车头先滑，比它小车尾先滑。两根杆能调到 ${low.toFixed(3)} 到 ${high.toFixed(3)}，都是车头先滑`}>
            <text x={0} y={12} className="dim">一共要搬的载荷不变，前后怎么分</text>
            <rect className="front" x={X(0)} y={42} width={X(Math.min(lam, was)) - X(0)} height={34} /><rect className="rear" x={X(Math.max(lam, was))} y={42} width={X(1) - X(Math.max(lam, was))} height={34} />
            <rect className="more" x={X(Math.min(lam, was))} y={42} width={Math.abs(X(lam) - X(was))} height={34} />
            <text x={X(0) + 8} y={64} className="in">前轴搬 {share(lam)}</text><text x={X(1) - 8} y={64} textAnchor="end" className="in">后轴 {share(1 - lam)}</text>
            {/* 平衡点把整条分成两边：往右车头先滑，往左车尾先滑 */}
            <path className="even edge" d={`M${X(balanced)} 38V138`} /><path className="even" d={`M${X(balanced)} 38V138`} /><text x={X(balanced) + 6} y={31} textAnchor="end">平衡点 {balanced.toFixed(2)}</text>
            <text x={X(balanced) + 22} y={31}>{VERDICT[drift(bars)]}</text>
            <path className="reach" d={`M${X(low)} 90H${X(high)}`} /><text x={X(high) + 10} y={94} className="dim">能调到的范围</text>
            <path className="line a" d={`M${X(was)} 38v60`} /><path className="line b" d={`M${X(lam)} 38v52`} /><circle className="now" cx={X(lam)} cy={90} r={6} />
            <text x={X(balanced) - 10} y={118} textAnchor="end">← 车尾先滑</text><text x={X(balanced) - 10} y={136} textAnchor="end" className="dim">转向过度</text>
            <text x={X(balanced) + 10} y={118}>车头先滑 →</text><text x={X(balanced) + 10} y={136} className="dim">转向不足</text>
          </svg>
        </div>
        <Lean by={lean(bars)} w={wide ? 220 : w} />
      </div>
      <p className="key"><i className="a" />原始 {nameOf(STOCK)}<i className="b box" />现在 {nameOf(bars)}<span>红的是变了的部分，箭头指着往哪边变</span></p>
      <Reads>
        {rows.map((r) => <Read key={r.a} name={<>{r.name}一共 {r.a === "f" ? m`\vKf` : m`\vKr`}</>} was={`原始 ${(r.spring + r.was).toFixed(0)}`}>{(r.spring + r.bar).toFixed(0)}</Read>)}
        <Read name={<>前轴分走几成 {m`\vlam`}</>} was={`原始 ${was.toFixed(3)}`}>{lam.toFixed(3)}</Read>
      </Reads>
    </>
  );
}

/** 从车后面看，车身歪多少。歪的角度整个放大了，只比多少；下面的条再比一次，小的变化也看得见 */
function Lean({ by, w }: { by: number; w: number }) {
  const h = 246, near = w > 300, L = near ? 40 : 8, cx = L + 100, floor = 172, A = 16, X = (x: number) => L + x * 168, end = X(by), blue = X(1), at = (turn: number) => `translate(${cx} ${floor}) rotate(${turn})`;
  const shell = "M-86 -32V-62Q-84 -70 -74 -72L-52 -78L-38 -110Q-35 -116 -28 -116H28Q35 -116 38 -110L52 -78L74 -72Q84 -70 86 -62V-32Z";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从车后面看，车身歪的角度是原始的 ${share(by)}`}>
      <text x={near ? 0 : L} y={12} className="dim">车身歪多少（从车后看，放大了）</text>
      {[-1, 1].map((s) => <rect key={s} className="patch" x={cx + s * 86 - 13} y={floor - 48} width={26} height={48} rx={3} />)}<path className="base thin" d={`M${L} ${floor}H${cx + 100}`} />
      <path className="line b" transform={at(A * by)} d={shell} /><path className="line a" transform={at(A)} d={shell} />
      <rect className="rod" x={L} y={190} width={Math.min(end, blue) - L} height={26} />{by > 1 && <rect className="more" x={blue} y={190} width={end - blue} height={26} />}<text x={L + 8} y={207} className="in">原始的 {share(by)}</text>
      <path className="line a" d={`M${blue} 185v46`} /><Change x1={blue} y1={225} x2={end} y2={225} />
    </svg>
  );
}
