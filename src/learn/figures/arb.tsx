import { lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { GT3 } from "../../library/index.ts";
import { arbState } from "../../parts/index.ts";
import { barK, barRate, shareOf, springK, STEPS, STOCK, type Bars } from "../car.ts";
import { Range, Read, Reads, useWidth } from "../kit/controls.tsx";
import { FIGURES } from "../equations.ts";
import { Live } from "../kit/Live.tsx";
import { m } from "../kit/math.tsx";
import { Arrow, Plot } from "../kit/plot.tsx";
import { angleOf } from "../numbers.ts";
import { target } from "../reader.ts";
import { put, useLearn } from "../state.ts";
import { ACTS, type Act } from "./acts.ts";

const Mechanism = lazy(() => import("../three/Mechanism.tsx")), BenchView = lazy(() => import("../three/Bench.tsx"));
const spec = GT3.arb.f.value;
const I = ({ children }: { children: string }) => <tspan fontStyle="italic">{children}</tspan>;

/** 两端相差的那部分转动，管子和胳膊各担多少 */
function Split({ act }: { act: Act }) {
  const bent = act === "roll" || act === "blade", tube = bent ? arbState(spec, act === "blade" ? STEPS.f : 1, 1e-3).tubeShare : 0;
  return <p className="split" data-bent={bent || undefined}><span>管子拧</span><i style={{ width: `${tube * 100}%` }} /><output>{bent ? `${Math.round(tube * 100)}%` : "0"}</output><span>胳膊弯</span><i style={{ width: `${bent ? (1 - tube) * 100 : 0}%` }} /><output>{bent ? `${Math.round((1 - tube) * 100)}%` : "0"}</output></p>;
}
/** 图 2.1：画面钉在上面，下面的字读到哪一段，画面就做到哪一步 */
export function Story({ children }: { children: Record<Act, ReactNode> }) {
  const [act, setAct] = useState<Act>("rest"), text = useRef<HTMLDivElement>(null), { page, no } = FIGURES.mechanism;
  useEffect(() => {
    const o = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) setAct((e.target as HTMLElement).dataset.act as Act); }, { rootMargin: "-62% 0px -30% 0px" });
    for (const el of text.current!.children) o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <div className="story" id={`${page}/fig-mechanism`}>
      <div className="pin fig">
        <Live className="stage3d"><Mechanism act={act} label={ACTS.find((a) => a.id === act)!.label} /></Live>
        <Split act={act} />
        <div className="acts"><p><b>图 {no}</b>车轮上下的行程画得比真的大几倍。坐在车身上看，所以车身不动。{act === "blade" && "为了看清胳膊，弹簧先拿掉了。"}</p><div role="group" aria-label="让画面做哪个动作">{ACTS.map(({ id, name }) => <button key={id} type="button" aria-pressed={act === id} onClick={() => setAct(id)}>{name}</button>)}</div></div>
      </div>
      <div ref={text} className="lines">{ACTS.map(({ id }) => <div key={id} data-act={id} data-now={act === id || undefined}>{children[id]}</div>)}</div>
    </div>
  );
}

/** 图 2.2：左，管子上一条直线被拧斜；中，胳膊尖端弯下去；右，斜着的截面把力分成两份 */
export function Twist() {
  const [ref, w] = useWidth(), wide = w > 640, c = wide ? w / 3 : w, h = 230;
  const x0 = 34, x1 = c - 56, y = 104, r = 44, e = 14, skew = 26;
  const bx = 34, by = 92, len = c - 100, sag = (u: number) => 46 * (1.5 * u * u - 0.5 * u ** 3), arc = (off: number) => Array.from({ length: 21 }, (_, i) => `${i ? "L" : "M"}${bx + (len * i) / 20} ${by + off + sag(i / 20)}`).join("");
  const cx = c / 2 - 6, cy = 116, th = (40 * Math.PI) / 180, F = 74;
  return (
    <div ref={ref} className={wide ? "side" : ""}>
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
        <Arrow className="b" x1={cx} y1={cy} x2={cx - F * Math.cos(th) * Math.sin(th)} y2={cy - F * Math.cos(th) ** 2} /><Arrow className="b" x1={cx} y1={cy} x2={cx + F * Math.sin(th) * Math.cos(th)} y2={cy - F * Math.sin(th) ** 2} />
        <text x={cx - 44} y={cy - 52} textAnchor="end"><I>F</I><tspan dy={4} fontSize="10">b</tspan><tspan dy={-4}> cos </tspan><I>θ</I></text><text x={cx + 48} y={cy - 38}><I>F</I><tspan dy={4} fontSize="10">b</tspan><tspan dy={-4}> sin </tspan><I>θ</I></text>
        <text x={12} y={h - 8} className="dim">沿薄边容易弯，沿宽边很难弯</text>
      </svg>
    </div>
  );
}

/** 每 1 kN 让这一段退多少 mm */
const give = (step: number) => { const { force, tubeShare } = arbState(spec, step, 1), all = 1e6 / force; return { tube: all * tubeShare, blade: all * (1 - tubeShare) }; };
/** 实验 2.3：两根一样的杆，只差胳膊转了多少 */
export function Bench() {
  const step = useLearn((s) => s.step), passed = useLearn((s) => s.passed.bench), g = give(step), was = give(1);
  return (
    <>
      <Live className="bench3d"><BenchView step={step} /></Live>
      <p className="key"><i className="a" />D1，胳膊平放<i className="b" />现在的档位<span>两端都走同样远，箭头是要用的力</span></p>
      <Range name="前防倾杆的档位" value={step} from={1} min={1} max={STEPS.f} step={1} show={(x) => `D${x}，胳膊转到 ${Math.round(angleOf("f", x))}°`} onChange={(step) => put({ step })} />
      <Reads>
        <Read name="每 1 kN，管子这一段让杆端退" was={`D1 时 ${was.tube.toFixed(2)}`}>{g.tube.toFixed(2)} mm</Read><Read name="每 1 kN，胳膊这一段让杆端退" was={`D1 时 ${was.blade.toFixed(2)}`}>{g.blade.toFixed(2)} mm</Read>
        <Read name={<>杆端刚度 {m`\vkb`}</>}>{passed ? `${Math.round(barRate("f", step) / 1000)} N/mm` : "过了检查再显示"}</Read>
      </Reads>
      {passed && <Plot label="六个档位的柔度：管子一直不变，胳膊越来越小" height={230} x={{ min: 0.4, max: STEPS.f + 0.6, ticks: Array.from({ length: STEPS.f }, (_, i) => i + 1), name: "", show: (x) => `D${x}` }} y={{ min: 0, max: 12, ticks: [0, 4, 8, 12], name: "每 1 kN 杆端退多少（mm）" }}>
        {({ X, Y }) => Array.from({ length: STEPS.f }, (_, i) => { const s = i + 1, { tube, blade } = give(s), half = Math.min(24, (X(2) - X(1)) * 0.32); return (
          <g key={s} className={s === step ? "stack on" : "stack"}><rect className="tube" x={X(s) - half} width={half * 2} y={Y(tube)} height={Y(0) - Y(tube)} /><rect className="blade" x={X(s) - half} width={half * 2} y={Y(tube + blade)} height={Math.max(0, Y(tube) - Y(tube + blade) - 2)} />
            <text x={X(s)} y={Y(tube + blade) - 7} textAnchor="middle">{Math.round(barRate("f", s) / 1000)}</text>{s === 1 && <><text x={X(s)} y={Y(tube / 2) + 4} textAnchor="middle" className="in">管子</text><text x={X(s)} y={Y(tube + blade / 2) + 4} textAnchor="middle" className="in">胳膊</text></>}</g>); })}
      </Plot>}
    </>
  );
}

/** 两根杆的滑块。第二页、第三页都用它，改的是同一对数 */
export function Sliders({ bars, onChange }: { bars: Bars; onChange: (b: Bars) => void }) {
  const one = (a: "f" | "r", name: string) => <Range name={name} value={bars[a]} from={STOCK[a]} min={1} max={STEPS[a]} step={1} show={(x) => `D${x} / ${STEPS[a]}`} onChange={(x) => onChange({ ...bars, [a]: x })} />;
  return <div className="sliders">{one("f", "前防倾杆")}{one("r", "后防倾杆")}</div>;
}
/** 实验 2.4：四个侧倾刚度，和它们决定的 λ */
export function Share() {
  const bars = useLearn((s) => s.bars), passed = useLearn((s) => s.passed.share), want = useLearn(target), [ref, w] = useWidth();
  const L = 44, scale = (w - L - 8) / 420, rows = (["f", "r"] as const).map((a) => ({ a, name: a === "f" ? "前轴" : "后轴", spring: springK(a) / 1000, bar: barK(a, bars[a]) / 1000, was: (springK(a) + barK(a, STOCK[a])) / 1000 }));
  const lam = shareOf(bars), X = (l: number) => L + ((l - 0.48) / 0.24) * (w - L - 8), low = shareOf({ f: 1, r: STEPS.r }), high = shareOf({ f: STEPS.f, r: 1 }), bare = springK("f") / (springK("f") + springK("r"));
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={132} viewBox={`0 0 ${w} 132`} role="img" aria-label={rows.map((r) => `${r.name}：弹簧 ${r.spring.toFixed(0)}，防倾杆 ${r.bar.toFixed(0)}`).join("；")}>
          <text x={L} y={12} className="dim">侧倾刚度 K（kN·m/rad）</text>
          {rows.map(({ a, name, spring, bar, was }, i) => { const y = 26 + i * 54; return (
            <g key={a}><text x={0} y={y + 20}>{name}</text>
              <rect className="spring" x={L} y={y} width={spring * scale} height={30} /><rect className="rod" x={L + spring * scale + 2} y={y} width={bar * scale - 2} height={30} />
              <path className="line a" d={`M${L + was * scale} ${y - 5}v40`} />
              <text x={L + 8} y={y + 20} className="in">弹簧 {spring.toFixed(0)}</text><text x={L + spring * scale + 10} y={y + 20}>杆 {bar.toFixed(0)}</text></g>); })}
        </svg>
        {passed && <svg width={w} height={104} viewBox={`0 0 ${w} 104`} role="img" aria-label={`前轴分走的比例 ${lam.toFixed(3)}，两根杆能调到的范围是 ${low.toFixed(3)} 到 ${high.toFixed(3)}`}>
          <text x={L} y={12} className="dim">前轴分走几成 λ</text><path className="base thin" d={`M${X(0.48)} 56H${X(0.72)}`} />
          <path className="reach" d={`M${X(low)} 56H${X(high)}`} /><text x={X(low)} y={78} textAnchor="middle" className="dim">{low.toFixed(3)}</text><text x={X(high)} y={78} textAnchor="middle" className="dim">{high.toFixed(3)}</text>
          <path className="line soft" d={`M${X(want)} 44v24`} /><text x={X(want)} y={36} textAnchor="middle">你想要的 {want.toFixed(3)}</text>
          <path className="line soft" d={`M${X(bare)} 50v12`} /><text x={X(bare)} y={98} textAnchor="middle" className="dim">不装杆 {bare.toFixed(3)}</text>
          <path className="line a" d={`M${X(shareOf(STOCK))} 44v24`} /><circle className="now" cx={X(lam)} cy={56} r={6} /><text x={X(lam)} y={36} textAnchor={lam < 0.6 ? "start" : "middle"}>{lam.toFixed(3)}</text>
        </svg>}
      </div>
      <Sliders bars={bars} onChange={(bars) => put({ bars })} />
      {!passed && <p className="say">图里只给四个 K。{m`\vlam`} 过了检查再显示。</p>}
    </>
  );
}
