import { buildPath } from "../../../engine/index.ts";
import { CORNERS } from "../../../library/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { num, once, pct, pts } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Rows } from "../../kit/Rows.tsx";
import { REF, WHEELBASE } from "../../model/reference.ts";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { backOf, full, KG, LAM, put as place, small, steps, YAW } from "./lab.ts";
import { ARM, laden, loss, turnForce } from "./model.ts";
import { scaleStrokes, SCALES_VIEW } from "./scales.ts";
import "./style.css";

const { m } = kit("ballast"), { use, put } = hands("ballast");
const ScalesView = live(() => import("./Scales.tsx"));
const I = ({ children }: { children: string }) => <tspan fontStyle="italic">{children}</tspan>;
const Sub = ({ children }: { children: string }) => <tspan dy={4} fontSize="10">{children}</tspan>;

/* —— low —— */
const TOP = 1.2, stock = small(REF), under = (height: number) => laden(REF, { kg: KG, back: 0, height });
/** 前轴在极限时亏掉多少，分成两份 */
const lost = (height: number) => { const car = under(height), n = small(car).limit; return { n, ...loss(car, "f", LAM, n) }; };
const bare = loss(REF, "f", LAM, stock.limit);
/** low：从车后面看，100 kg 放在不同的高度 */
export function Low() {
  const height = use((s) => s.height), passed = usePassed("ballast/low"), [ref, w] = useWidth(), car = under(height), now = lost(height);
  const h = 262, c = w / 2, scale = 164, ground = 232, Y = (y: number) => ground - y * scale, half = (REF.track / 2) * scale * 0.94;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从车后面看，配重离地 ${height.toFixed(2)} 米，整车重心离地 ${car.cgHeight.toFixed(3)} 米`}>
          <path className="thin" d={`M${c - half - 60} ${ground}H${c + half + 60}`} />
          <path className="body" d={`M${c - half} ${Y(0.12)}V${Y(0.72)}Q${c - half} ${Y(0.84)} ${c - half * 0.8} ${Y(0.86)}L${c - half * 0.58} ${Y(1.18)}Q${c} ${Y(1.26)} ${c + half * 0.58} ${Y(1.18)}L${c + half * 0.8} ${Y(0.86)}Q${c + half} ${Y(0.84)} ${c + half} ${Y(0.72)}V${Y(0.12)}Z`} />
          {[-1, 1].map((s) => <rect key={s} className="patch" x={c + s * half * 0.93 - 20} y={Y(0.68)} width={40} height={0.68 * scale} rx={7} />)}
          <rect className="block" x={c - 34} y={Y(height) - 6} width={68} height={12} rx={2} /><text x={c + 44} y={Y(height) + 5}>100 kg</text>
          <circle className="was" cx={c} cy={Y(REF.cgHeight)} r={5} /><circle className="now" cx={c} cy={Y(car.cgHeight)} r={5} />
          <text x={c - 42} y={Y(REF.cgHeight) + 4} textAnchor="end" className="dim">原来的重心</text>
        </svg>
      </div>
      <p className="key"><i className="a dot" />原来的重心<i className="b dot" />装上配重以后<i className="b box" />100 kg 配重</p>
      <Range name="配重离地多高" value={height} from={REF.cgHeight} min={0.05} max={TOP} step={0.01} show={(x) => `${x.toFixed(2)} m`} onChange={(height) => put({ height })} />
      <Reads><Read name="重心高" was={`原来 ${REF.cgHeight}`}>{num(car.cgHeight, 3, "m")}</Read><Read name="前轴的极限" was={`不加时 ${stock.limit.toFixed(3)}`}>{num(now.n, 3, "g")}</Read></Reads>
      {passed && <Plot label="前轴亏掉的抓地随配重高度变。左右不匀的那一份和不加时在 0.21 米处相交，总共的那一条始终更高" height={270} x={{ min: 0, max: TOP, ticks: [0, 0.3, 0.6, 0.9, 1.2], name: "配重离地多高（m）" }} y={{ min: 0.1, max: 0.45, ticks: [0.1, 0.2, 0.3, 0.4], name: "从 a 里扣掉几个 g" }}>
        {({ X, Y, curve }) => <>
          <path className="line a" d={curve(() => bare.own + bare.uneven, 0, TOP, 1)} /><path className="line a" d={curve(() => bare.uneven, 0, TOP, 1)} />
          <path className="line b" d={curve((x) => { const l = lost(x); return l.own + l.uneven; }, 0, TOP, 24)} /><path className="line b" d={curve((x) => lost(x).uneven, 0, TOP, 24)} />
          <text x={X(0.02)} y={Y(0.395)}>两份合起来</text><text x={X(0.02)} y={Y(0.185)}>左右不匀的那一份</text>
          {[now.own + now.uneven, now.uneven].map((y, i) => <circle key={i} className="now" cx={X(height)} cy={Y(y)} r={5} />)}
        </>}
      </Plot>}
      {passed && <p className="key"><i className="a" />不加配重<i className="b" />加了 100 kg</p>}
    </>
  );
}

/* —— move —— */
const SPOTS = Array.from({ length: 11 }, (_, i) => -50 + i * 10), RADII = [{ r: 20, name: "慢弯" }, { r: 55, name: "中速弯" }, { r: 130, name: "快弯" }];
/** 每个位置比放在正中多了多少平衡。算一次就记住 */
const swings = once(() => { const mid = small(place(0)).balance; return { small: SPOTS.map((p) => small(place(p)).balance - mid), full: RADII.map(({ r, name }) => { const mid = full(place(0), r).balance; return { name, by: SPOTS.map((p) => full(place(p), r).balance - mid) }; }) }; });
export const where = (p: number) => (p ? `${p < 0 ? "前" : "后"} ${Math.abs(p)}` : "正中");
/** move：整车停在两个秤上，配重前后挪 */
export function Move() {
  const position = use((s) => s.position), passed = usePassed("ballast/move"), car = place(position), mid = place(0), front = car.mass * car.frontWeight, kg = (c: typeof car, f: boolean) => c.mass * (f ? c.frontWeight : 1 - c.frontWeight);
  return (
    <>
      <ScalesView className="scales3d" position={position} still={<Sketch view={SCALES_VIEW} label="整车停在前后两个秤上，左边是车头" strokes={scaleStrokes(position)} />} />
      <p className="weights"><span>前轴压着 <output>{front.toFixed(0)} kg</output></span><span>后轴压着 <output>{(car.mass - front).toFixed(0)} kg</output></span></p>
      <p className="key"><i className="b box" />100 kg 配重，画面上一块是 20 kg<span>箭头是秤把车托住的力，左边是车头</span></p>
      <Range name="配重位置" value={position} from={0} min={-50} max={50} step={5} show={where} onChange={(position) => put({ position })} />
      <Reads><Read name="前轴占" was={`正中时 ${(mid.frontWeight * 100).toFixed(1)}%`}>{(car.frontWeight * 100).toFixed(1)}%</Read><Read name="前轴比正中时多压">{num((kg(car, true) - kg(mid, true)) * 9.81, 0, "N")}</Read>
        <Read name="平衡">{passed ? pct(small(car).balance) : "过了检查再显示"}</Read></Reads>
      {passed && <Plot label="配重从最前到最后，平衡比放在正中变了多少。小模型一条，完整计算慢弯、中速弯、快弯各一条，快弯最陡" height={300} x={{ min: -50, max: 50, ticks: [-50, -25, 0, 25, 50], name: "配重位置", show: where }} y={{ min: -4, max: 4, ticks: [-4, -2, 0, 2, 4], name: "平衡比放在正中变了几点（正：更偏转向不足）", show: (x) => num(x) }}>
        {({ X, Y }) => { const line = (ys: number[]) => ys.map((y, i) => `${i ? "L" : "M"}${X(SPOTS[i]!).toFixed(1)} ${Y(y * 100).toFixed(1)}`).join(""), all = swings(); return <>
          <path className="line" d={line(all.small)} />{all.full.map((f) => <path key={f.name} className="line soft" d={line(f.by)} />)}
          <text x={X(-28)} y={Y(all.full[2]!.by[2]! * 100) - 12}>快弯</text><text x={X(48)} y={Y(0.4)} textAnchor="end">小模型、慢弯、中速弯</text>
          <circle className="now" cx={X(position)} cy={Y((small(car).balance - small(mid).balance) * 100)} r={5} />
        </>; }}
      </Plot>}
      {passed && <p className="key"><i />小模型<i className="grey" />完整计算，三个弯</p>}
    </>
  );
}

/* —— rest —— */
/** rest：从小模型到完整计算，一组一组加上去 */
export function Rest() {
  const medium = steps(55), quick = steps(130), say = (x: number) => pts(x);
  const rows = (tag: string, s: typeof medium, gap?: boolean) => [
    { id: `${tag}0`, name: `${tag}：小模型`, from: 0, to: s.from, say: say(s.from), gap }, ...s.rows.map((r) => ({ id: tag + r.name, name: r.name, from: r.from, to: r.to, say: say(r.to - r.from) })), { id: `${tag}1`, name: "完整计算", from: 0, to: s.to, say: say(s.to), tone: "quiet" as const },
  ];
  return <Rows label="配重从最后推到最前，平衡变化由哪几组事组成" min={-0.002} max={0.06} rows={[...rows("中速弯", medium), ...rows("快弯", quick, true)]} />;
}

/* —— lumps —— */
export function Lumps() {
  const [ref, w] = useWidth(), wide = w > 640, c = wide ? w / 2 : w, h = 210, y = 96, L = Math.min(270, c - 90), x0 = (c - L) / 2, x1 = x0 + L, cg = x0 + (L * ARM.f) / WHEELBASE, bx = x0 + 16, cn = cg - 26;
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="整车换成两团质量，一团在前轴，一团在后轴，绕重心转">
        <text x={12} y={18}>换成两团质量</text>
        <path className="body" d={`M${x0} ${y}H${x1}`} /><circle className="mass" cx={x0} cy={y} r={20} /><circle className="mass" cx={x1} cy={y} r={21} /><circle className="dot" cx={cg} cy={y} r={4} />
        <text x={x0} y={y - 32} textAnchor="middle"><I>W</I><Sub>f</Sub><tspan dy={-4}>/</tspan><I>g</I></text><text x={x1} y={y - 32} textAnchor="middle"><I>W</I><Sub>r</Sub><tspan dy={-4}>/</tspan><I>g</I></text><text x={cg} y={y - 14} textAnchor="middle">重心</text>
        <path className="size" d={`M${x0} ${y + 44}H${cg - 3}`} /><path className="size" d={`M${cg + 3} ${y + 44}H${x1}`} /><text x={(x0 + cg) / 2} y={y + 64} textAnchor="middle"><I>l</I><Sub>f</Sub></text><text x={(x1 + cg) / 2} y={y + 64} textAnchor="middle"><I>l</I><Sub>r</Sub></text>
        <text x={12} y={h - 8} className="dim">左边是车头</text>
      </svg>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="配重装在前面，新的重心落在原来的重心和配重之间，两边都绕它转">
        <text x={12} y={18}>装上配重</text>
        <path className="body" d={`M${x0} ${y}H${x1}`} /><circle className="body" cx={cg} cy={y} r={34} /><circle className="was" cx={cg} cy={y} r={5} /><rect className="block" x={bx - 11} y={y - 11} width={22} height={22} rx={2} /><circle className="now" cx={cn} cy={y} r={5} />
        <text x={bx} y={y - 24} textAnchor="middle"><I>m</I><Sub>b</Sub></text><text x={cg + 4} y={y - 44} textAnchor="middle">原来的车 <I>m</I></text>
        <path className="size" d={`M${bx} ${y + 44}H${cg}`} /><text x={(bx + cg) / 2} y={y + 64} textAnchor="middle">|<I>x</I><Sub>b</Sub><tspan dy={-4}>|</tspan></text>
        <text x={12} y={h - 8} className="dim">蓝圈：原来的重心　红点：新的重心</text>
      </svg>
    </div>
  );
}

/* —— turn —— */
const corner = CORNERS[1]!, path = buildPath(corner), SPEED = 100 / 3.6;
const spinAt = (s: number) => SPEED ** 2 * path.curvatureRate[Math.min(Math.round(s / path.step), path.curvatureRate.length - 1)]!;
const split = (apart: number) => YAW + KG * apart ** 2, FROM = 45, TO = 195;
/** turn：一段弯，车开到哪里，前后轴各要多出多少力 */
export function Turn() {
  const s = use((h) => h.s), apart = use((h) => h.apart), passed = usePassed("ballast/turn"), [ref, w] = useWidth(), force = turnForce(split(apart), spinAt(s));
  const i = Math.round(s / path.step), a = Math.round(FROM / path.step), b = Math.round(TO / path.step), h = 300;
  // 路放进画面：先量范围，再等比例缩放。车画得比路大几倍，才看得见箭头
  const xs = Array.from(path.x.subarray(a, b)), ys = Array.from(path.y.subarray(a, b)), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min((w - 130) / (x1 - x0), (h - 90) / (y1 - y0));
  const ox = (w - k * (x1 - x0)) / 2, X = (x: number) => ox + (x - x0) * k, Y = (y: number) => h - 45 - (y - y0) * k, road = xs.filter((_, n) => n % 4 === 0).map((x, n) => `${n ? "L" : "M"}${X(x).toFixed(1)} ${Y(ys[n * 4]!).toFixed(1)}`).join("");
  const turned = (-path.heading[i]! * 180) / Math.PI, len = force * 0.11, d = 13 + apart * 12;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`车开到 ${s} 米处，前轴要多出 ${force.toFixed(0)} 牛，后轴少出同样多`}>
          <path className="road" strokeWidth={30} d={road} />
          <g transform={`translate(${X(path.x[i]!)} ${Y(path.y[i]!)}) rotate(${turned})`}>
            <rect x={-42} y={-17} width={84} height={34} rx={10} className="body" />{[-28, 28].flatMap((x) => [-17, 17].map((y) => <rect key={`${x}${y}`} className="patch" x={x - 7} y={y - 4} width={14} height={8} rx={2} />))}
            {[-1, 1].map((n) => <rect key={n} className="block" x={n * (apart ? d : 5) - 4} y={-5} width={8} height={10} rx={1} />)}
            <Arrow x1={28} y1={len > 0 ? -22 : 22} x2={28} y2={(len > 0 ? -22 : 22) - len} /><Arrow x1={-28} y1={len > 0 ? 22 : -22} x2={-28} y2={(len > 0 ? 22 : -22) + len} />
          </g>
        </svg>
      </div>
      <Plot label="前轴为了让车头转动要多出的侧向力：入弯为正，弯中是零，出弯为负" height={230} x={{ min: FROM, max: TO, ticks: [], name: "沿路走了多远" }} y={{ min: -600, max: 600, ticks: [-400, 0, 400], name: "前轴要多出的侧向力（N）", show: (x) => num(x) }}>
        {({ X, Y, curve }) => <>
          <path className="line a" d={curve((x) => turnForce(YAW, spinAt(x)), FROM, TO, 160)} /><path className="line b" d={curve((x) => turnForce(split(apart), spinAt(x)), FROM, TO, 160)} />
          {([["入弯", path.marks.turnIn, path.marks.mid], ["弯中", path.marks.mid, path.marks.exit], ["出弯", path.marks.exit, path.marks.end]] as const).map(([name, p, q]) => <text key={name} x={X((p + q) / 2)} y={Y(name === "出弯" ? 130 : -130)} textAnchor="middle" className="dim">{name}</text>)}
          <circle className="now" cx={X(s)} cy={Y(force)} r={5} />
        </>}
      </Plot>
      <p className="key"><i className="a" />两块都在重心下面<i className="b" />现在<span>车画得比路大几倍，箭头是另外多出的那一份力</span></p>
      <div className="sliders">
        <Range name="车开到哪里" value={s} min={FROM} max={TO} step={1} show={(x) => `${x - FROM} m`} onChange={(s) => put({ s })} />
        <Range name="两块各 50 kg，各离重心多远" value={apart} from={0} min={0} max={1.8} step={0.05} show={(x) => `${x.toFixed(2)} m`} onChange={(apart) => put({ apart })} />
      </div>
      <Reads><Read name={<>横摆惯量 {m`\vIz`}</>} was={`原来 ${YAW}`}>{passed ? num(split(apart), 0, "kg·m²") : "过了检查再显示"}</Read><Read name="前轴多出、后轴少出">{num(force, 0, "N")}</Read></Reads>
    </>
  );
}
