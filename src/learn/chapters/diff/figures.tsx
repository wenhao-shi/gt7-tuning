import "./style.css";
import type { ReactNode } from "react";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { degree, num, once, pts, radian } from "../../kit/format.ts";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Story } from "../../kit/Story.tsx";
import { at, carOf } from "../../model/gap.ts";
import { RADIUS, REF } from "../../model/reference.ts";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { ACTS, strokes, viewOf, type Act } from "./inside.ts";
import { halves, holdOf, state, WELDED } from "./model.ts";
import { PER_STEP } from "./numbers.ts";
import { effect, engineEffect } from "./sweep.ts";

const { use, put } = hands("diff"), N = (x: number) => num(x, 0, "N"), g = (x: number) => `${x.toFixed(2)} g`;
/** 斜体字母和它的下标，图里用 */
const I = ({ children, sub }: { children: string; sub?: string }) => <><tspan fontStyle="italic">{children}</tspan>{sub && <><tspan dy={4} fontSize="10">{sub}</tspan><tspan dy={-4}>{"\u200b"}</tspan></>}</>;

/** paths 左：两条圆弧；右：焊在一起时两边的毛根 */
export function Paths() {
  const [ref, w] = useWidth(), wide = w > 560, half = wide ? w / 2 : w, h = 284, cx = 26, cy = 246, r1 = 128, r2 = 196, far = radian(64), end = (r: number, a = far) => [cx + r * Math.cos(a), cy - r * Math.sin(a)] as const;
  const arc = (r: number) => { const [x, y] = end(r); return `M${cx + r} ${cy}A${r} ${r} 0 0 0 ${x} ${y}`; }, wheel = (r: number, a: number) => { const [x, y] = end(r, a); return <rect key={`${r}${a}`} className="patch" x={x - 8} y={y - 17} width={16} height={34} rx={3} transform={`rotate(${(-a * 180) / Math.PI} ${x} ${y})`} />; };
  const X = [half * 0.28, half * 0.72] as const, y0 = 152;
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label="俯视一个左弯：外侧后轮的圆弧比内侧的长，长出来的是轮距乘上转过的角度">
        <text x={0} y={14}>俯视，向左拐</text><path className="way" d={`M${cx} ${cy}H${cx + r2}M${cx} ${cy}L${end(r2).join(" ")}`} />
        <path className="line soft" d={arc(r1)} /><path className="line" d={arc(r2)} />{[0, far].flatMap((a) => [wheel(r1, a), wheel(r2, a)])}
        <text x={end(r1, 0.6)[0] - 12} y={end(r1, 0.6)[1] + 6} textAnchor="end" className="dim">内侧</text><text x={end(r2, 0.6)[0] + 14} y={end(r2, 0.6)[1]}>外侧</text>
        <text x={cx + (r1 + r2) / 2} y={cy + 16} textAnchor="middle"><I>T</I></text><text x={0} y={cy + 16} className="dim">弯心</text>
      </svg>
      <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label="两个后轮转得一样快：内侧轮的毛根往后歪，力朝前；外侧轮的毛根往前歪，力朝后">
        <text x={0} y={14}>焊在一起，没有给油</text><path className="road" d={`M${X[0]} ${y0}H${X[1]}`} />
        {X.map((x, i) => <g key={i}><rect className="patch" x={x - 19} y={y0 - 52} width={38} height={104} rx={8} /><Arrow x1={x} y1={y0} x2={x} y2={y0 + (i ? 78 : -78)} /><text x={x} y={y0 + (i ? 100 : -88)} textAnchor="middle">{i ? "地面往后拖" : "地面往前推"}</text><text x={x} y={y0 + (i ? -66 : 72)} textAnchor="middle" className="dim">{i ? "外侧：转得不够" : "内侧：转得太多"}</text></g>)}
      </svg>
    </div>
  );
}

/** gears：小齿轮和它两边的半轴齿轮，从小齿轮的轴向看 */
export function Gears() {
  const [ref, w] = useWidth(), wide = w > 560, half = wide ? w / 2 : w, h = 250, cx = half / 2, cy = 126, r = 44;
  const racks = [-1, 1].map((s) => <rect key={s} className="gear" x={cx + s * (r + 11) - 11} y={cy - 78} width={22} height={156} rx={3} />), wheel = <><circle className="gear" cx={cx} cy={cy} r={r} /><circle className="hub" cx={cx} cy={cy} r={6} /></>;
  const pane = (name: string, label: string, body: ReactNode) => <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label={label}><text x={0} y={14}>{name}</text>{racks}{wheel}{body}<text x={cx - r - 30} y={h - 10} textAnchor="middle" className="dim">内侧半轴的齿</text><text x={cx + r + 30} y={h - 10} textAnchor="middle" className="dim">外侧半轴的齿</text></svg>;
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      {pane("小齿轮受的力", "壳体从中间推小齿轮，两边的半轴齿轮各顶回来一半", <><Arrow x1={cx} y1={cy} x2={cx} y2={cy - 88} />{[-1, 1].map((s) => <Arrow key={s} x1={cx + s * r} y1={cy} x2={cx + s * r} y2={cy + 46} />)}<text x={cx + 10} y={cy - 84}>壳体推它</text><text x={cx - r - 30} y={cy + 32} textAnchor="end">一半</text><text x={cx + r + 30} y={cy + 32}>一半</text></>)}
      {pane("各处走得多快", "小齿轮中间走得和壳体一样快，它自己再转，一边就慢，另一边就快同样多", <><Arrow x1={cx} y1={cy} x2={cx} y2={cy - 56} className="soft" /><Arrow x1={cx - r} y1={cy} x2={cx - r} y2={cy - 30} className="soft" /><Arrow x1={cx + r} y1={cy} x2={cx + r} y2={cy - 82} className="soft" /><path className="way" d={`M${cx - r - 34} ${cy - 30 + (26 * 34) / r}L${cx + r + 34} ${cy - 82 - (26 * 34) / r}`} /><text x={cx - r - 30} y={cy - 14} textAnchor="end"><I sub="i">ω</I></text><text x={cx + 8} y={cy - 22}><I>ω</I></text><text x={cx + r + 30} y={cy - 48}><I sub="o">ω</I></text></>)}
    </div>
  );
}

const TOP = 7700, LIMIT = 1.33, RADII = { min: 20, max: 150 };
/** 一个半径上，三条线的点。换了半径才重算 */
const known = new Map<number, ReturnType<typeof line>>();
/** 到极限前弯得最厉害，那里取得密 */
const STOPS = Array.from({ length: 41 }, (_, i) => LIMIT - (LIMIT - 0.4) * (1 - i / 40) ** 2), near = (n: number) => STOPS.findIndex((x) => x >= n);
const line = (R: number) => STOPS.map((n) => { const s = state({ n, R }, WELDED); return { n, P: s.P, Pd: s.Pd, ...halves(s, R) }; });
const lineAt = (R: number) => { let l = known.get(R); if (!l) known.set(R, (l = line(R))); return l; };

/** apart 左：两个后轮的圆；右：两项和它们的和 */
export function Apart() {
  const n = use((s) => s.n), R = use((s) => s.R), passed = usePassed("diff/apart"), [ref, w] = useWidth(320), H = 330, s = state({ n, R }, WELDED), F = { in: (s.P + s.Pd) / 2, out: (s.P - s.Pd) / 2 }, big = Math.min(120, w * 0.27) / TOP;
  const all = lineAt(R), way = (X: (x: number) => number, Y: (y: number) => number, f: (p: (typeof all)[number]) => number) => all.map((p, i) => `${i ? "L" : "M"}${X(p.n).toFixed(1)} ${Y(f(p)).toFixed(1)}`).join("");
  return (
    <>
      <div className="pair">
        <div ref={ref}>
          <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={`两个后轮各自的摩擦圆。半径 ${R} m、横向 ${g(n)}，内侧朝前 ${N(F.in)}，外侧朝前 ${N(F.out)}`}>
            <text x={0} y={14}>两个后轮的力，上面是车头</text>
            {(["in", "out"] as const).map((k, i) => { const x = w * (i ? 0.7 : 0.24), y = H / 2 + 4, r = s.most[k] * big; return <g key={k}><circle className="ring" cx={x} cy={y} r={r} /><path className="cross" d={`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`} /><Arrow x1={x} y1={y} x2={x} y2={y - F[k] * big} className="soft" /><Arrow x1={x} y1={y} x2={x - s.side[k] * big} y2={y - F[k] * big} /><text x={x} y={y + TOP * big + 24} textAnchor="middle" className="dim">{i ? "外侧后轮" : "内侧后轮"}</text></g>; })}
          </svg>
        </div>
        <Plot label={`弯半径 ${R} m，焊死的后轴，内侧比外侧多推的力随横向加速度怎么变`} height={H} x={{ min: 0.4, max: 1.4, ticks: [0.4, 0.6, 0.8, 1, 1.2, 1.4], name: "横向加速度（g）", show: (x) => x.toFixed(1) }} y={{ min: -2000, max: 8000, ticks: [-2000, 0, 2000, 4000, 6000, 8000], name: "内侧比外侧多推（N）", show: (y) => num(y) }}>
          {({ X, Y }) => <>
            <path className="mark" d={`M${X(0.4)} ${Y(0)}H${X(1.4)}`} /><path className="line faint" d={way(X, Y, (p) => p.path)} /><path className="line faint" d={way(X, Y, (p) => p.weight)} /><path className="line" d={way(X, Y, (p) => p.Pd)} />
            <text x={X(0.98)} y={Y(all[near(0.98)]!.path) - 14} className="dim">路不一样长</text><text x={X(0.72)} y={Y(-1000)} className="dim">压得不一样重</text><text x={X(0.42)} y={Y(all[near(0.44)]!.Pd) + 24}>合起来</text>
            <circle className="here" cx={X(n)} cy={Y(s.Pd)} r={5} />
          </>}
        </Plot>
      </div>
      <div className="sliders">
        <Range name="弯的半径" value={R} {...RADII} step={5} show={(x) => `${x} m`} onChange={(R) => put({ R })} />
        <Range name="横向加速度" value={n} min={0.4} max={LIMIT} step={0.01} show={g} onChange={(n) => put({ n })} />
      </div>
      <Reads>
        <Read name="两个后轮一共推">{N(s.P)}</Read><Read name="内侧的侧向力">{N(s.side.in)}</Read><Read name="外侧的侧向力">{N(s.side.out)}</Read><Read name="后轮侧偏角">{degree(s.al).toFixed(2)}°</Read>
        {passed && <Read name="内侧比外侧多推">{N(s.Pd)}</Read>}
      </Reads>
    </>
  );
}

/** yaw 两种情形的俯视图 */
export function Yaw() {
  const [ref, w] = useWidth(), wide = w > 560, half = wide ? w / 2 : w, h = 320, X = half / 2, T = 100, front = 96, rear = 236;
  const car = (name: string, say: string, turn: string, push: readonly [number, number], f: number, r: number, dir: 1 | -1) => (
    <svg width={half} height={h} viewBox={`0 0 ${half} ${h}`} role="img" aria-label={`${name}：${say}`}>
      <text x={0} y={14}>{name}</text><rect className="body" x={X - T / 2} y={front - 34} width={T} height={rear - front + 68} rx={26} />
      {[-1, 1].flatMap((s, i) => [<rect key={`f${s}`} className="patch" x={X + (s * T) / 2 - 8} y={front - 17} width={16} height={34} rx={3} transform={`rotate(-12 ${X + (s * T) / 2} ${front})`} />, <rect key={`r${s}`} className="patch" x={X + (s * T) / 2 - 8} y={rear - 17} width={16} height={34} rx={3} />, <Arrow key={`p${s}`} x1={X + (s * T) / 2} y1={rear} x2={X + (s * T) / 2} y2={rear - push[i]!} />])}
      <Arrow x1={X - T / 2 - 12} y1={front} x2={X - T / 2 - 12 - f} y2={front} className="soft" /><Arrow x1={X - T / 2 - 12} y1={rear} x2={X - T / 2 - 12 - r} y2={rear} className="soft" />
      <path className="line" d={`M${X - dir * 24} 176A26 26 0 0 ${dir > 0 ? 1 : 0} ${X + dir * 22} 164`} /><Arrow x1={X + dir * 21} y1={162} x2={X + dir * 26} y2={176} /><text x={X} y={204} textAnchor="middle" fontSize="12">{turn}</text>
      <text x={X} y={h - 24} textAnchor="middle" className="dim">{say}</text>
    </svg>);
  return <div ref={ref} className={wide ? "side" : "side stacked"}>{car("内侧推得多", "前轴要多出力，后轴省一点", "往弯外拧", [74, 22], 62, 40, 1)}{car("外侧推得多", "前轴省一点，后轴要多出力", "往弯里拧", [22, 74], 40, 62, -1)}</div>;
}

const Inside3d = live(() => import("./Inside.tsx"));
/** inside：坐在壳体上看 */
export const Inside = ({ children, note }: { children: Record<Act, ReactNode>; note: Record<Act, ReactNode> }) => (
  <Story id="diff/inside" acts={ACTS} note={(act) => note[act]}
    picture={(act) => { const { label } = ACTS.find((a) => a.id === act)!; return <Inside3d className="stage3d" act={act} label={label} still={<Sketch view={viewOf(act)} label={label} strokes={strokes(act)} />} />; }}>{children}</Story>
);

const FROM = { accel: DEFAULT_SETUP["diff.accel"], initial: DEFAULT_SETUP["diff.initial"] };
/** hold：要扛住的，和扛得住的 */
export function Hold() {
  const accel = use((s) => s.accel), initial = use((s) => s.initial), n = use((s) => s.at), passed = usePassed("diff/hold"), all = lineAt(RADIUS), { wheelRadius, diff } = carOf(at({ "diff.accel": accel, "diff.initial": initial })).drive;
  const hold = holdOf(at({ "diff.accel": accel, "diff.initial": initial })), was = holdOf(at()), s = state({ n, R: RADIUS }, WELDED), locked = hold(s.P) >= s.Pd;
  return (
    <>
      <Plot label={`中速弯，横向 ${g(n)}：锁住要扛 ${N(s.Pd)}，离合片${locked ? "扛得住" : "扛不住"}`} height={320} x={{ min: 0.4, max: 1.4, ticks: [0.4, 0.6, 0.8, 1, 1.2, 1.4], name: "横向加速度（g）", show: (x) => x.toFixed(1) }} y={{ min: 0, max: 4500, ticks: [0, 1000, 2000, 3000, 4000], name: "左右差多少力（N）" }}>
        {({ X, Y }) => { const way = (f: (p: (typeof all)[number]) => number) => all.map((p, i) => `${i ? "L" : "M"}${X(p.n).toFixed(1)} ${Y(Math.min(f(p), 4500)).toFixed(1)}`).join(""); return <>
          <path className="line" d={way((p) => p.Pd)} /><path className="line a" d={way((p) => was(p.P))} /><path className="line b" d={way((p) => hold(p.P))} />
          <text x={X(0.62)} y={Y(all[near(0.62)]!.Pd) - 12}>锁住要扛这么多</text><path className="mark" d={`M${X(n)} ${Y(0)}V${Y(4300)}`} /><circle className="here" cx={X(n)} cy={Y(s.Pd)} r={5} /><circle className="now" cx={X(n)} cy={Y(Math.min(hold(s.P), 4500))} r={5} />
        </>; }}
      </Plot>
      <p className="key"><i className="a" />原始：离合片扛得住的<i className="b" />现在扛得住的<span>红线高过白线的地方，两个后轮锁在一起</span></p>
      <div className="sliders">
        <Range name="加速灵敏度" value={accel} from={FROM.accel} min={5} max={60} step={1} show={(x) => `${x} 级`} onChange={(accel) => put({ accel })} />
        <Range name="初始扭矩" value={initial} from={FROM.initial} min={5} max={60} step={1} show={(x) => `${x} 级`} onChange={(initial) => put({ initial })} />
        <Range name="横向加速度" value={n} min={0.4} max={LIMIT} step={0.01} show={g} onChange={(at) => put({ at })} />
      </div>
      <Reads><Read name="两个后轮一共推">{N(s.P)}</Read><Read name="预紧">{num(diff.preload, 0, "N·m")}</Read><Read name="加速灵敏度每一级，β 多">{num(PER_STEP, 4)}</Read><Read name="车轮半径">{num(wheelRadius, 2, "m")}</Read>{passed && <><Read name="离合片扛得住">{N(hold(s.P))}</Read><Read name="这一刻">{locked ? "锁住" : "在打滑"}</Read></>}</Reads>
    </>
  );
}

const SPOTS = [20, 30, 40, RADIUS, 70, 90, 130], effects = once(() => ({ line: Array.from({ length: 23 }, (_, i) => { const R = 20 + i * 5; return [R, effect(R)] as const; }), dots: SPOTS.map((R) => [R, engineEffect(R)] as const) }));
/** where：装上离合片以后，平衡在不同的弯里变多少 */
export const Where = () => (
  <Plot label={`车宽 ${REF.track} m。急弯往转向不足走，快弯往转向过度走`} height={280} x={{ min: 15, max: 135, ticks: [20, 40, 60, 80, 100, 120], name: "弯的半径（m）" }} y={{ min: -0.04, max: 0.06, ticks: [-0.04, -0.02, 0, 0.02, 0.04, 0.06], name: "平衡变多少个百分点", show: (y) => pts(y, 0) }}>
    {({ X, Y }) => <><path className="mark" d={`M${X(15)} ${Y(0)}H${X(135)}`} /><path className="line" d={effects().line.map(([R, b], i) => `${i ? "L" : "M"}${X(R).toFixed(1)} ${Y(b).toFixed(1)}`).join("")} />{effects().dots.map(([R, b]) => <circle key={R} className="here" cx={X(R)} cy={Y(b)} r={4.5} />)}
      <text x={X(133)} y={Y(0.052)} textAnchor="end" className="dim">往转向不足 ↑</text><text x={X(17)} y={Y(-0.034)} className="dim">往转向过度 ↓</text></>}
  </Plot>
);
