import { radian as rad } from "../../kit/format.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { kit } from "../../kit/kit.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { limits, plain, used } from "../../model/car.ts";
import { G, RADIUS, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { axleGrip, grip, slipUse } from "../../model/tyre.ts";
import { hands, usePassed } from "../../state.ts";
import { shareNow } from "./start.ts";

const { figName } = kit("whole"), { use, put } = hands("whole"), moved = plain(REF, 0).moved;
const W = REF.mass * G, Wf = W * REF.frontWeight, Wr = W - Wf;
const round = (x: number, d = 0) => x.toFixed(d).replace("-", "−"), pc = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
/** 斜体字母，图里用 */
const I = ({ children }: { children: string }) => <tspan fontStyle="italic">{children}</tspan>;

/** turning 俯视：四块接地面上的力加起来，把车往弯心拉 */
export function Turning() {
  const speed = use((s) => s.speed), [ref, w] = useWidth(), v = speed / 3.6, n = v ** 2 / RADIUS / G;
  const h = Math.min(330, w * 0.72), cx = w * 0.62, cy = h * 0.55, L = Math.min(190, w * 0.36), T = L * 0.62, long = (n / 4) * L * 1.1;
  const wheels = [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`俯视图：车以每小时 ${speed} 公里过弯，四块接地面上的侧向力都指向弯心`}>
          <path className="thin" d={`M${cx - L * 0.5} ${h}A${w * 1.1} ${w * 1.1} 0 0 0 ${cx - w * 0.16} 0`} style={{ transform: `translateX(${L * 0.5}px)` }} />
          <rect className="body" x={cx - T * 0.5} y={cy - L * 0.78} width={T} height={L * 1.5} rx={T * 0.28} />
          {wheels.map(([x, y], i) => <g key={i}><rect className="patch" x={cx + x * T * 0.5 - 8} y={cy + y * L * 0.5 - 13} width={16} height={26} rx={3} /><Arrow x1={cx + x * T * 0.5} y1={cy + y * L * 0.5} x2={cx + x * T * 0.5 - long} y2={cy + y * L * 0.5} /></g>)}
          <circle className="dot" cx={cx} cy={cy} r={4} />
          <Arrow x1={cx} y1={cy} x2={cx} y2={cy - L * (0.25 + v / 60)} /><text x={cx + 9} y={cy - L * (0.2 + v / 60)}><I>v</I></text>
          <text x={12} y={cy + 4}>← 弯心</text><text x={cx + T * 0.5 + 18} y={cy + L * 0.5 + 5}>接地面</text>
        </svg>
      </div>
      <Range name="车速" value={speed} min={40} max={110} step={1} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed, n: Math.min(1.6, Math.round((speed / 3.6) ** 2 / RADIUS / G * 100) / 100) })} />
      <Reads><Read name="横向加速度">{round(n, 2)} g</Read><Read name="四块接地面一共要出">{round((n * W) / 1000, 1)} kN</Read></Reads>
    </>
  );
}

/** slip 左：接地面里每一处想要多少力、最多能有多少；右：合起来的侧向力 */
export function Slip() {
  const alpha = use((s) => s.alpha), load = use((s) => s.load), passed = usePassed("whole/slip");
  const t = Math.min(rad(alpha) / TYRE.full, 1), u = slipUse(TYRE, rad(alpha)), peak = grip(TYRE, load), F = u * peak, edge = 1 - t;
  const limit = (x: number) => 6 * x * (1 - x), want = (x: number) => 6 * t * x;
  return (
    <>
      <div className="pair">
        <Plot label={`接地面里从前到后每一处的侧向力。后面 ${pc(t)} 在滑`} height={270} x={{ min: 0, max: 1, ticks: [0, 1], name: "在接地面里的位置", show: (v) => (v ? "后端" : "前端") }} y={{ min: 0, max: 1.8, ticks: [], name: "每米胎面的侧向力" }}>
          {({ X, Y, curve, w }) => <>
            <path className="fill stick" d={`${curve((x) => Math.min(want(x), limit(x)), 0, edge)}L${X(edge)} ${Y(0)}L${X(0)} ${Y(0)}Z`} />
            {t > 0.005 && <path className="fill slide" d={`M${X(edge)} ${Y(0)}${curve(limit, edge, 1).replace("M", "L")}Z`} />}
            <path className="line soft" d={curve(limit)} /><path className="line" d={curve(want, 0, Math.min(1, 1.75 / (6 * t || 1e-6)))} />
            <text x={w - 14} y={Y(1.36)} textAnchor="end" className="dim">摩擦的上限 μp</text>
            {edge > 0.25 && <text x={X(edge / 2)} y={Y(0) - 9} textAnchor="middle" className="on">粘住</text>}
            {t > 0.16 && <text x={X(1 - t / 2)} y={Y(0) - 9} textAnchor="middle" className="on">在滑</text>}
            <text x={w - 14} y={14} textAnchor="end" className="dim">直线：刷毛想出的力 q</text>
          </>}
        </Plot>
        <Plot label={`侧偏角 ${alpha.toFixed(1)} 度时，侧向力 ${round(F)} 牛`} height={270} x={{ min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], name: "侧偏角 α（度）" }} y={{ min: 0, max: 9, ticks: [0, 2, 4, 6, 8], name: "侧向力（kN）" }}>
          {({ X, Y, curve }) => { const f = (N: number) => (x: number) => (slipUse(TYRE, rad(x)) * grip(TYRE, N)) / 1000; return <>
            <path className="line a" d={curve(f(TYRE.N0))} /><path className="line b" d={curve(f(load))} />
            {passed && <path className="mark" d={`M${X(0)} ${Y((0.9 * peak) / 1000)}H${X(8 * (1 - 0.1 ** (1 / 3)))}V${Y(0)}`} />}
            <circle className="now" cx={X(alpha)} cy={Y(F / 1000)} r={5} />
            <text x={X(10)} y={Y(grip(TYRE, load) / 1000) - 8} textAnchor="end">现在压着 {round(load)} N</text>
          </>; }}
        </Plot>
      </div>
      <p className="key"><i className="a" />压着参考载荷 {round(TYRE.N0)} N<i className="b" />压着现在的载荷</p>
      <div className="sliders">
        <Range name="侧偏角" value={alpha} min={0} max={10} step={0.1} show={(x) => `${x.toFixed(1)}°`} onChange={(alpha) => put({ alpha })} />
        <Range name="这个轮子压着" value={load} from={3500} min={500} max={7500} step={100} show={(x) => `${round(x)} N`} onChange={(load) => put({ load })} />
      </div>
      <Reads><Read name="侧向力">{round(F)} N</Read><Read name="用掉了最大侧向力的">{pc(u, 1)}</Read><Read name="在滑的占">{pc(t)}</Read></Reads>
    </>
  );
}

/** load：抓地曲线是弯的，两点连线的中点总在曲线下面 */
export function Load() {
  const delta = use((s) => s.delta), passed = usePassed("whole/load"), mine = use((s) => s.load), half = Wf / 2, even = axleGrip(TYRE, Wf, 0), now = axleGrip(TYRE, Wf, delta);
  const f = (N: number) => grip(TYRE, N) / 1000, mid = now / 2000;
  return (
    <>
      <Plot label={`内侧轮压着 ${round(half - delta)} 牛，外侧轮压着 ${round(half + delta)} 牛，两个轮子合起来最多出 ${round(now)} 牛`} height={330} x={{ min: 0, max: 7500, ticks: [0, 2000, 4000, 6000], name: "一个轮子的载荷 N（N）" }} y={{ min: 0, max: 12, ticks: [0, 3, 6, 9, 12], name: "最多能出的侧向力（kN）" }}>
        {({ X, Y, curve }) => <>
          <path className="line faint" d={curve((N) => (TYRE.mu0 * (1 + TYRE.s) * N) / 1000, 0, 7000)} /><text x={X(6900)} y={Y(11.4)} textAnchor="end" className="dim">如果 μ 不随载荷下降</text>
          <path className="line soft" d={curve(f)} />
          <path className="line b" d={`M${X(half - delta)} ${Y(f(half - delta))}L${X(half + delta)} ${Y(f(half + delta))}`} />
          <path className="gap" d={`M${X(half)} ${Y(f(half))}V${Y(mid)}`} />
          <circle className="was" cx={X(half)} cy={Y(f(half))} r={5} />
          {[-1, 1].map((s) => <g key={s}><circle className="now" cx={X(half + s * delta)} cy={Y(f(half + s * delta))} r={5} /><text x={X(half + s * delta)} y={Y(f(half + s * delta)) + (s < 0 ? -12 : 22)} textAnchor={s < 0 ? "end" : "start"}>{s < 0 ? "内侧轮" : "外侧轮"}</text></g>)}
          {delta > 900 && <text x={X(half) + 10} y={Y(mid) + 20}>每个轮子平均少 bΔ²</text>}
          {mine !== 3500 && <g className="seen"><circle cx={X(mine)} cy={Y(f(mine))} r={3} /><text x={X(mine) - 8} y={Y(f(mine)) - 9} textAnchor="end">{figName("slip")} 里那个轮子</text></g>}
        </>}
      </Plot>
      <p className="key"><i className="a dot" />两边压得一样<i className="b dot" />外侧多压、内侧少压</p>
      <Range name="载荷转移 Δ" value={delta} from={0} min={0} max={3390} step={10} show={(x) => `${round(x)} N`} onChange={(delta) => put({ delta, lam: null })} />
      <Reads><Read name="前轴最多能出" was={`两边一样时 ${round(even)} N`}>{round(now)} N</Read><Read name="亏了">{passed ? pc(1 - now / even, 1) : `${round(even - now)} N`}</Read></Reads>
    </>
  );
}

/** bodies：两次力矩平衡。左边从车后面看，右边从上面看 */
export function Bodies() {
  const [ref, w] = useWidth(), wide = w > 560, half = wide ? w / 2 : w, h = 290;
  const c = half / 2, T = Math.min(190, half * 0.5), ground = 226, up = 104, L = 176, top = 52, cg = top + L * (1 - REF.frontWeight);
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label="从车后面看：侧向力作用在地面，离重心的高度是 h；外侧轮多压 Δ，内侧轮少压 Δ，左右相隔 T">
        <text x={12} y={18}>从车后面看</text>
        <path className="thin" d={`M${c - half * 0.42} ${ground}H${c + half * 0.42}`} />
        <rect className="body" x={c - T * 0.5} y={up - 34} width={T} height={86} rx={16} />
        {[-1, 1].map((s) => <rect key={s} className="patch" x={c + s * T * 0.5 - 9} y={ground - 58} width={18} height={58} rx={5} />)}
        <circle className="dot" cx={c} cy={up} r={4} /><text x={c + 9} y={up - 8}>重心</text>
        <path className="size" d={`M${c} ${up + 6}V${ground - 2}`} /><text x={c + 7} y={up + 70}><I>h</I></text>
        <path className="size" d={`M${c - T * 0.5} ${ground + 46}H${c + T * 0.5}`} /><text x={c} y={ground + 40} textAnchor="middle"><I>T</I></text>
        <Arrow x1={c + T * 0.5 + 14} y1={ground - 5} x2={c + T * 0.5 - 46} y2={ground - 5} /><Arrow x1={c - T * 0.5 + 14} y1={ground - 5} x2={c - T * 0.5 - 22} y2={ground - 5} />
        <text x={c - T * 0.5 - 24} y={ground - 12} textAnchor="end"><I>F</I></text>
        <Arrow x1={c - T * 0.5} y1={ground + 34} x2={c - T * 0.5} y2={ground + 8} /><Arrow x1={c + T * 0.5} y1={ground + 62} x2={c + T * 0.5} y2={ground + 8} />
        <text x={c - T * 0.5 - 8} y={ground + 32} textAnchor="end"><I>W</I>/2 − <I>Δ</I></text><text x={c + T * 0.5 + 8} y={ground + 32}><I>W</I>/2 + <I>Δ</I></text>
        <text x={12} y={ground - 100} className="dim">← 弯心</text>
      </svg>
      <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label="从上面看：前轴的侧向力离重心 l_f，后轴的侧向力离重心 l_r">
        <text x={12} y={18}>从上面看</text>
        <rect className="body" x={c - 44} y={top - 26} width={88} height={L + 52} rx={22} />
        {[top, top + L].map((y) => [-1, 1].map((s) => <rect key={`${y}${s}`} className="patch" x={c + s * 44 - 8} y={y - 14} width={16} height={28} rx={3} />))}
        <circle className="dot" cx={c} cy={cg} r={4} /><text x={c - 10} y={cg + 5} textAnchor="end">重心</text>
        <Arrow x1={c - 52} y1={top} x2={c - 112} y2={top} /><text x={c - 100} y={top - 10}><I>F</I><tspan dy={4} fontSize="10">f</tspan></text>
        <Arrow x1={c - 52} y1={top + L} x2={c - 116} y2={top + L} /><text x={c - 104} y={top + L - 10}><I>F</I><tspan dy={4} fontSize="10">r</tspan></text>
        <path className="size" d={`M${c + 70} ${top}V${cg - 3}`} /><path className="size" d={`M${c + 70} ${cg + 3}V${top + L}`} /><path className="thin" d={`M${c} ${cg}H${c + 78}`} />
        <text x={c + 78} y={(top + cg) / 2 + 4}><I>l</I><tspan dy={4} fontSize="10">f</tspan><tspan dy={-4}> = {(WHEELBASE * (1 - REF.frontWeight)).toFixed(2)} m</tspan></text>
        <text x={c + 78} y={(top + L + cg) / 2 + 4}><I>l</I><tspan dy={4} fontSize="10">r</tspan><tspan dy={-4}> = {(WHEELBASE * REF.frontWeight).toFixed(2)} m</tspan></text>
      </svg>
    </div>
  );
}

const LAMS: [number, number] = [0.3, 0.8];
/** ends：λ 和 n 两个滑块，两根轴各用掉几成 */
export function Ends() {
  const lam = use(shareNow), n = use((s) => s.n), passed = usePassed("whole/ends"), [ref, w] = useWidth();
  const u = used(plain(REF, lam), n), all = moved(n), rows = [{ name: "前轴", use: u.f, W: Wf, D: lam * all }, { name: "后轴", use: u.r, W: Wr, D: (1 - lam) * all }];
  const over = Math.max(u.f, u.r) > 1.0005, L = 48, full = (w - L - 60) / 1.15;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={150} viewBox={`0 0 ${w} 150`} role="img" aria-label={`前轴用掉 ${pc(u.f, 1)}，后轴用掉 ${pc(u.r, 1)}`}>
          <path className="mark" d={`M${L + full} 18V146`} /><text x={L + full} y={12} textAnchor="middle" className="dim">用满</text>
          {rows.map(({ name, use, W, D }, i) => { const y = 34 + i * 62; return (
            <g key={name}>
              <text x={0} y={y + 16}>{name}</text>
              <rect className="track" x={L} y={y} width={full} height={24} rx={3} /><rect className={use > 1.0005 ? "bar over" : "bar"} x={L} y={y} width={full * Math.min(use, 1.15)} height={24} rx={3} />
              <text x={L + full * Math.min(use, 1.15) + 8} y={y + 17}>{pc(use, 1)}</text>
              <text x={L} y={y + 40} className="dim">内侧轮 {round(Math.max(0, W / 2 - D))} N　外侧轮 {round(Math.min(W, W / 2 + D))} N</text>
            </g>
          ); })}
        </svg>
      </div>
      {passed && <Plot label="前后轴各自的极限随 λ 怎么变。两条线相交的地方，整车的极限最高" height={250} x={{ min: LAMS[0], max: LAMS[1], ticks: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8], name: "前轴分走几成 λ" }} y={{ min: 1.1, max: 1.6, ticks: [1.1, 1.2, 1.3, 1.4, 1.5, 1.6], name: "用满时是几个 g" }}>
        {({ X, Y, curve }) => <>
          <path className="line" d={curve((x) => limits(plain(REF, x)).f, ...LAMS, 40)} /><path className="line soft" d={curve((x) => limits(plain(REF, x)).r, ...LAMS, 40)} />
          <text x={X(0.33)} y={Y(limits(plain(REF, 0.33)).f) - 10}>前轴</text><text x={X(0.33)} y={Y(limits(plain(REF, 0.33)).r) + 22}>后轴</text>
          <circle className="here" cx={X(lam)} cy={Y(Math.max(1.1, n))} r={5} />
        </>}
      </Plot>}
      <div className="sliders">
        <Range name="前轴分走几成 λ" value={lam} min={LAMS[0]} max={LAMS[1]} step={0.005} show={(x) => x.toFixed(3)} onChange={(lam) => put({ lam })} />
        <Range name="横向加速度" value={n} min={0} max={1.6} step={0.005} show={(x) => `${x.toFixed(3)} g`} onChange={(n) => put({ n })} />
      </div>
      <p className="say" role="status">{over ? `${u.f > u.r ? "前轴" : "后轴"}不够用了：这个弯开这么快，${u.f > u.r ? "车头往外推，是转向不足" : "车尾往外甩，是转向过度"}。` : "两根轴都还够用。"}</p>
    </>
  );
}
