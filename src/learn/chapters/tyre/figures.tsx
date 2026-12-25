import "./style.css";
import { degree, num, once, pts, radian, share } from "../../kit/format.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { kit } from "../../kit/kit.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Rows } from "../../kit/Rows.tsx";
import { G, RADIUS } from "../../model/reference.ts";
import { hands, usePassed } from "../../state.ts";
import { both } from "./bristle.ts";
import { edge, wheels } from "./drive.ts";
import { why } from "./exit.ts";
import { sideLeft } from "./model.ts";
import { INNER, INNER_MOST, TENTH } from "./numbers.ts";

const { figName } = kit("tyre"), { use, put } = hands("tyre"), N = (x: number) => num(x, 0, "N"), deg = (rad: number) => `${degree(rad).toFixed(1)}°`;
/** 斜体字母和它的下标，图里用 */
const I = ({ children, sub }: { children: string; sub?: string }) => <><tspan fontStyle="italic">{children}</tspan>{sub && <><tspan dy={4} fontSize="10">{sub}</tspan><tspan dy={-4}>{"\u200b"}</tspan></>}</>;

/** circle 左：从上往下看接地面里的刷毛；右：摩擦圆 */
export function Circle() {
  const alpha = use((s) => s.alpha), push = use((s) => s.push), passed = usePassed("tyre/circle"), [ref, w] = useWidth(), wide = w > 560, half = wide ? (w - 28) / 2 : w, h = 320;
  const f = both(radian(alpha), push / INNER_MOST), Fy = f.y * INNER_MOST, all = f.use * INNER_MOST, left = sideLeft(INNER_MOST, push);
  const pw = 128, ph = 232, px = half / 2 - pw / 2 - 20, top = 44, long = 24, edgeY = top + ph * (1 - f.slide), size = Math.hypot(f.x, f.y) || 1;
  // 刷毛歪多少：粘住的越靠后越歪，在滑的由压力封顶
  const bend = (u: number) => Math.min(6 * f.slide * u, 6 * u * (1 - u)) * long, rows = Array.from({ length: 12 }, (_, i) => (i + 0.5) / 12);
  const R = Math.min(118, half * 0.34), cx = half / 2, cy = h / 2 + 8, at = (x: number, y: number) => [cx - (x / INNER_MOST) * R, cy - (y / INNER_MOST) * R] as const, [tx, ty] = at(Fy, push), [lx] = at(left, push);
  return (
    <>
      <div ref={ref} className={wide ? "side" : "side stacked"} style={wide ? { gap: 28 } : undefined}>
        <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label={`从上往下看接地面：侧偏角 ${alpha.toFixed(1)} 度，朝前推 ${N(push)}，后面 ${share(f.slide)} 在滑`}>
          <text x={0} y={14}>从上往下看接地面</text>
          <rect className="fill stick" x={px} y={top} width={pw} height={edgeY - top} />{f.slide > 0.002 && <rect className="fill slide" x={px} y={edgeY} width={pw} height={top + ph - edgeY} />}
          <rect className="tread" x={px} y={top} width={pw} height={ph} rx={8} />
          {rows.map((u) => [0.2, 0.5, 0.8].map((c) => { const x = px + pw * c + 8, y = top + ph * u, d = bend(u); return <g key={`${u}${c}`}><circle className="root" cx={x} cy={y} r={1.8} /><path className={u > 1 - f.slide ? "hair slip" : "hair"} d={`M${x} ${y}l${(-d * f.y) / size} ${(-d * f.x) / size}`} /></g>; }))}
          <text x={px + pw / 2} y={top - 9} textAnchor="middle" className="dim">前端</text><text x={px + pw / 2} y={top + ph + 19} textAnchor="middle" className="dim">后端</text>
          {f.slide < 0.9 && <text x={px + pw + 12} y={(top + edgeY) / 2 + 4}>粘住</text>}{f.slide > 0.08 && <text x={px + pw + 12} y={(edgeY + top + ph) / 2 + 4}>在滑</text>}
          <text x={0} y={h / 2} className="dim">← 弯心</text>
        </svg>
        <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label={`摩擦圆：朝前 ${N(push)}，朝弯心 ${N(Fy)}，合力是最大值的 ${share(f.use)}`}>
          <text x={0} y={14}>合起来的力</text>
          <circle className="ring" cx={cx} cy={cy} r={R} /><path className="cross" d={`M${cx - R} ${cy}H${cx + R}M${cx} ${cy - R}V${cy + R}`} />
          <text x={cx} y={cy - R - 10} textAnchor="middle" className="dim">朝前推</text><text x={cx - R - 10} y={cy + 4} textAnchor="end" className="dim">弯心</text>
          <path className="way" d={`M${cx} ${ty}H${lx}M${tx} ${ty}V${cy}`} />
          <Arrow x1={cx} y1={cy} x2={cx} y2={ty} className="soft" /><Arrow x1={cx} y1={cy} x2={tx} y2={cy} className="soft" /><Arrow x1={cx} y1={cy} x2={tx} y2={ty} />
          <circle className="was" cx={cx - R} cy={cy} r={5} /><circle className="now" cx={lx} cy={ty} r={5} />
        </svg>
      </div>
      <p className="key"><i className="a dot" />不推车时，侧面最多到这里<i className="b dot" />推着车，侧面最多到这里</p>
      <div className="sliders">
        <Range name="侧偏角" value={alpha} min={0} max={9} step={0.1} show={(x) => `${x.toFixed(1)}°`} onChange={(alpha) => put({ alpha })} />
        <Range name="朝前推" value={push} from={0} min={0} max={2800} step={1} show={N} onChange={(push) => put({ push })} />
      </div>
      <Reads><Read name="现在的侧向力">{N(Fy)}</Read><Read name="合力是最大值的">{share(all / INNER_MOST)}</Read><Read name="在滑的占">{share(f.slide)}</Read>{passed && <Read name="侧面最多还剩" was={`不推车时 ${N(INNER_MOST)}`}>{N(left)}</Read>}</Reads>
    </>
  );
}

/** scrub 左：一个前轮；右：整辆车往前、往后的力 */
export function Scrub() {
  const [ref, w] = useWidth(), wide = w > 560, half = wide ? w / 2 : w, h = 340, A = radian(24), c = half / 2 + 20, y0 = 190, L = 130, s = Math.sin(A), k = Math.cos(A);
  const X = half / 2 + 8, T = 104, front = 104, rear = 254, st = radian(20), wheel = (x: number, y: number, turn: number) => <rect className="patch" x={x - 8} y={y - 17} width={16} height={34} rx={3} transform={`rotate(${-turn} ${x} ${y})`} />;
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label="一个斜着滚的前轮：侧向力垂直于轮子，所以有一份朝后，大小是 F 乘 α 的正弦">
        <text x={0} y={14}>一个前轮</text>
        <rect className="patch" x={c - 13} y={y0 - 38} width={26} height={76} rx={5} transform={`rotate(-24 ${c} ${y0})`} />
        <path className="way" d={`M${c} ${y0}l${-s * 150} ${-k * 150}`} /><Arrow x1={c} y1={y0} x2={c} y2={y0 - 142} className="soft" />
        <text x={c + 10} y={y0 - 128} className="dim">真正走的方向</text><text x={c - s * 150 - 8} y={y0 - k * 150 + 6} textAnchor="end" className="dim">轮子朝着的方向</text><text x={c - 25} y={y0 - 92}><I>α</I></text>
        <path className="way" d={`M${c - L * k} ${y0 + L * s}V${y0}M${c - L * k} ${y0 + L * s}H${c}`} />
        <Arrow x1={c} y1={y0} x2={c} y2={y0 + L * s} /><Arrow x1={c} y1={y0} x2={c - L * k} y2={y0 + L * s} />
        <text x={c - L * k - 4} y={y0 + L * s + 20}><I>F</I></text><text x={c + 18} y={y0 + L * s + 14}>拖拽 <I sub="d">F</I> = <I>F</I> sin <I>α</I></text>
        <text x={0} y={y0 + 4} className="dim">← 弯心</text>
      </svg>
      <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label="整辆车：前轮的侧向力朝后歪，空气往后拖，两个后轮一共往前推 P">
        <text x={0} y={14}>整辆车</text>
        <rect className="body" x={X - T / 2} y={front - 36} width={T} height={rear - front + 72} rx={26} />
        {[-1, 1].map((i) => <g key={i}>{wheel(X + (i * T) / 2, front, 20)}{wheel(X + (i * T) / 2, rear, 0)}
          <Arrow x1={X + (i * T) / 2} y1={front} x2={X + (i * T) / 2 - 62 * Math.cos(st)} y2={front + 62 * Math.sin(st)} className="soft" /><Arrow x1={X + (i * T) / 2} y1={rear} x2={X + (i * T) / 2 - 66} y2={rear} className="soft" /><Arrow x1={X + (i * T) / 2} y1={rear} x2={X + (i * T) / 2} y2={rear - 58} /></g>)}
        <Arrow x1={X - 24} y1={front + 50} x2={X - 24} y2={front + 88} />
        <text x={X - 14} y={front + 72}>空气 <I sub="a">F</I></text><text x={X + T / 2 + 14} y={rear - 42}>每个后轮推 <I>P</I>/2</text>
        <text x={Math.max(67, X - T / 2 - 70)} y={front + 14} textAnchor="end">前轮的力</text><text x={Math.max(67, X - T / 2 - 70)} y={front + 32} textAnchor="end" className="dim">有一点朝后</text>
      </svg>
    </div>
  );
}

/** 滑块最多到这里，前轴差一点用满；曲线一直画到前轴用满 */
const LIMIT = 1.345, MOST = 8700;
/** 三条曲线上的点，只算一次。快到头时很陡，多取一些 */
const climb = once(() => { const end = edge(0, "f") - 1e-4; return [...Array.from({ length: 40 }, (_, i) => 0.4 + (0.9 * i) / 40), ...Array.from({ length: 41 }, (_, i) => 1.3 + ((end - 1.3) * i) / 40)].map((n) => wheels(n)); });
/** steady 左：四个轮子各自的圆；右：一共要推多少 */
export function Steady() {
  const n = use((s) => s.n), passed = usePassed("tyre/steady"), drawn = usePassed("tyre/circle"), [ref, w] = useWidth(320), now = wheels(n), { most } = now, H = 410;
  const R = Math.min(86, w * 0.235) / MOST, xs = [w * 0.25, w * 0.75] as const, ys = [96, 300] as const, used = [now.useF, now.use] as const;
  const four = [{ name: "内侧前轮", g: most.fi, x: xs[0], y: ys[0], a: 0 }, { name: "外侧前轮", g: most.fo, x: xs[1], y: ys[0], a: 0 }, { name: "内侧后轮", g: most.ri, x: xs[0], y: ys[1], a: 1 }, { name: "外侧后轮", g: most.ro, x: xs[1], y: ys[1], a: 1 }] as const;
  return (
    <>
      <div className="pair">
        <div ref={ref}>
          <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={`横向 ${n.toFixed(2)} g 匀速过弯：前轮用掉 ${share(Math.min(1, used[0]))}，后轮除了侧向力还要朝前推`}>
            {four.map(({ name, g, x, y, a }) => { const fx = a ? now.P / 2 : 0, fy = sideLeft(g, fx) * Math.min(1, used[a]); return (
              <g key={name}><circle className="ring" cx={x} cy={y} r={g * R} /><path className="cross" d={`M${x - g * R} ${y}H${x + g * R}M${x} ${y - g * R}V${y + g * R}`} />{a === 1 && <path className="chord" d={`M${x} ${y - fx * R}H${x - sideLeft(g, fx) * R}`} />}
                <Arrow x1={x} y1={y} x2={x - fy * R} y2={y - fx * R} /><text x={x} y={y + MOST * R * (g > 5000 ? 1 : 0.62) + 20} textAnchor="middle" className="dim">{name}</text></g>); })}
          </svg>
        </div>
        <Plot label={`匀速过弯，横向越大，后轮要推得越多，而且越来越陡`} height={H} x={{ min: 0.4, max: 1.4, ticks: [0.4, 0.6, 0.8, 1, 1.2, 1.4], name: "横向加速度（g）", show: (x) => x.toFixed(1) }} y={{ min: 0, max: 3200, ticks: [0, 1000, 2000, 3000], name: "往后拖的力（N）" }}>
          {({ X, Y }) => { const cap = (f: (x: ReturnType<typeof wheels>) => number) => climb().map((s, i) => `${i ? "L" : "M"}${X(s.n).toFixed(1)} ${Y(f(s)).toFixed(1)}`).join(""); return <>
            <path className="line faint" d={cap((s) => s.air)} /><path className="line soft" d={cap((s) => s.air + s.front)} /><path className="line" d={cap((s) => s.P)} />
            {drawn && <><path className="mark" d={`M${X(0.4)} ${Y(2 * TENTH)}H${X(1.4)}`} /><text x={X(0.42)} y={Y(2 * TENTH) - 8} className="dim">两个后轮都推 {figName("circle")} 里那么多</text></>}
            <text x={X(0.9)} y={Y(170)} className="dim">空气</text><text x={X(1.09)} y={Y(620)} className="dim">加上前轮的拖拽</text><text x={X(0.98)} y={Y(1330)} textAnchor="end">再加后轮自己的</text>
            <circle className="here" cx={X(n)} cy={Y(now.P)} r={5} />
          </>; }}
        </Plot>
      </div>
      <Range name="横向加速度" value={n} min={0.4} max={LIMIT} step={0.005} show={(x) => `${x.toFixed(3)} g，${(Math.sqrt(x * G * RADIUS) * 3.6).toFixed(0)} km/h`} onChange={(n) => put({ n })} />
      <Reads>
        <Read name="前轴的侧向力">{N(now.Ff)}</Read><Read name="前轮侧偏角">{deg(now.alf)}</Read><Read name="后轴的侧向力">{N(now.Fr)}</Read><Read name="后轮侧偏角">{deg(now.alr)}</Read><Read name="空气阻力">{N(now.air)}</Read>
        {passed && <><Read name="两个后轮一共推">{N(now.P)}</Read><Read name="发动机出力">{num((now.P * Math.sqrt(n * G * RADIUS)) / 1000, 0, "kW")}</Read></>}
      </Reads>
    </>
  );
}

/** throttle：加速和拐弯，两根轴各自最多做到哪里 */
export function Throttle() {
  const ax = use((s) => s.ax), nx = use((s) => s.nx), w = wheels(nx, ax), over = Math.max(w.useF, w.useR) > 1.0005, first = w.useR >= w.useF ? "后" : "前";
  return (
    <>
      <Plot label={`向前加速 ${ax.toFixed(3)} g，横向 ${nx.toFixed(3)} g，${over ? `${first}轴不够用` : "两根轴都够用"}`} height={330} x={{ min: 0, max: 0.5, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], name: "向前的加速度（g）", show: (x) => x.toFixed(1) }} y={{ min: 0.8, max: 1.5, ticks: [0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5], name: "横向加速度（g）", show: (x) => x.toFixed(1) }}>
        {({ X, Y, curve }) => <>
          <path className="line soft" d={curve((a) => edge(a, "f"), 0, 0.5, 30)} /><path className="line" d={curve((a) => edge(a, "r"), 0, 0.5, 30)} />
          <text x={X(0.4)} y={Y(edge(0.4, "f")) - 12} className="dim">前轴用满</text><text x={X(0.34)} y={Y(edge(0.34, "r")) + 26} textAnchor="end">后轴用满</text>
          <path className="mark" d={`M${X(0)} ${Y(nx)}H${X(ax)}V${Y(0.8)}`} /><circle className="here" cx={X(ax)} cy={Y(nx)} r={5} />
        </>}
      </Plot>
      <div className="sliders">
        <Range name="横向加速度" value={nx} min={0.8} max={1.4} step={0.005} show={(x) => `${x.toFixed(3)} g`} onChange={(nx) => put({ nx })} />
        <Range name="向前的加速度" value={ax} min={0} max={0.5} step={0.005} show={(x) => `${x.toFixed(3)} g`} onChange={(ax) => put({ ax })} />
      </div>
      <p className="say" role="status">{over ? `${first}轴不够用了：${first === "后" ? "油门踩多了，车尾往外甩" : "车头往外推"}。` : "两根轴都还够用。"}</p>
    </>
  );
}

const CAUSES = [["slipDrag", "轮胎斜着滚的拖拽"], ["pedal", "加速"], ["airDrag", "空气阻力"], ["yaw", "车头要停下转动"], ["diff", "差速器"], ["downforce", "下压力"]] as const;
/** exit：出弯那一格，每次关掉一件事 */
export const Exit = () => <Rows label="实验室的中速弯出弯，每件事让平衡变几个百分点" min={-0.14} max={0.05} sides={["转向过度", "转向不足"]} rows={CAUSES.map(([id, name], i) => ({ id, name, from: 0, to: why()[id], say: pts(why()[id]), gap: i === 3 }))} />;
