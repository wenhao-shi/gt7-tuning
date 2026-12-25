import type { ReactNode } from "react";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { degree } from "../../kit/format.ts";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Story } from "../../kit/Story.tsx";
import { G, REF } from "../../model/reference.ts";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { STEPS, SWING } from "../arb/index.ts";
import { shareOf as withoutArms } from "../spring/index.ts";
import { PIVOT, pivotCentre, pivotHeight, splitOf, STEP, STOCK, weight, withPivot, type Heights } from "./model.ts";
import { ACTS, strokes, viewOf, type Act } from "./view3d.ts";
import "./style.css";

const { use, put } = hands("links"), Arms3d = live(() => import("./Arms.tsx")), HALF = REF.track / 2;
const I = ({ children }: { children: string }) => <tspan fontStyle="italic">{children}</tspan>;
/** 带下标的字母 */
const Sub = ({ of, sub }: { of: string; sub: string }) => <><I>{of}</I><tspan dy={4} fontSize="10">{sub}</tspan><tspan dy={-4}>{"\u200b"}</tspan></>;

/** arms：两根摆臂长什么样，车轮抬起时怎么动，从上面看为什么是 A 字 */
export const Arms = ({ children }: { children: Record<Act, ReactNode> }) => (
  <Story id="links/arms" acts={ACTS} note={(act) => (act === "up" ? "坐在车身上看。白线是两个球头走的圆弧。车轮抬得比真的高。" : "红色的是两根摆臂，别的零件都是灰的。")}
    picture={(act) => { const { label } = ACTS.find((a) => a.id === act)!; return <Arms3d className="stage3d" act={act} label={label} still={<Sketch view={viewOf(act)} label={label} strokes={strokes(act)} />} />; }}>{children}</Story>
);

/** point：左，车轮此刻绕着 O 转；右，地面的力对 O 的力矩 */
export function Point() {
  const [ref, w] = useWidth(), wide = w > 640, c = wide ? w / 2 : w, h = 290, foot = { x: c - 74, y: 226 }, O = { x: 46, y: foot.y - 62 }, low = { x: foot.x - 20, y: O.y }, high = { x: foot.x - 28, y: foot.y - 146 };
  const on = (p: typeof low, t: number) => ({ x: p.x + (O.x - p.x) * t, y: p.y + (O.y - p.y) * t }), inner = [on(low, 0.42), on(high, 0.4)] as const;
  /** 绕 O 转一点点，p 这一点往哪边走 */
  const go = (p: typeof low, k: number) => ({ x: p.x - (O.y - p.y) * k, y: p.y - (p.x - O.x) * k });
  const Bones = () => (
    <>
      <path className="thin" d={`M8 ${foot.y}H${c - 8}`} /><rect className="tyre" x={foot.x - 20} y={foot.y - 168} width={40} height={168} rx={10} />
      <path className="reach" d={`M${low.x} ${low.y}L${O.x} ${O.y}L${high.x} ${high.y}`} /><path className="line soft" d={`M${foot.x} ${foot.y}L${O.x} ${O.y}`} />
      <path className="arm" d={`M${low.x} ${low.y}L${inner[0].x} ${inner[0].y}M${high.x} ${high.y}L${inner[1].x} ${inner[1].y}`} />
      <circle className="here" cx={O.x} cy={O.y} r={5} /><text x={O.x - 8} y={O.y - 12}><I>O</I></text>
    </>
  );
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="从车后面看右侧车轮。两根摆臂的延长线交于 O，车轮抬起时，接地点垂直于它到 O 的连线，往上也往外走">
        <text x={8} y={18}>怎么动</text><Bones />
        {[[low, 0.17], [high, 0.17], [foot, 0.17]].map(([p, k], i) => { const a = p as typeof low, b = go(a, k as number); return <Arrow key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />; })}
        <path className="size" d={`M${O.x} ${foot.y + 18}H${foot.x}M${O.x} ${O.y + 8}V${foot.y}`} /><text x={(O.x + foot.x) / 2} y={foot.y + 36} textAnchor="middle"><Sub of="x" sub="O" /></text><text x={O.x - 24} y={O.y + 38}><Sub of="y" sub="O" /></text>
        <text x={8} y={h - 6} className="dim">每一点都垂直于它到 O 的连线走</text>
      </svg>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="地面给外侧车轮往上的力 N 和指向弯心的力 F。N 对 O 的力臂是 x_O，F 的力臂是 y_O，两个力矩方向相反">
        <text x={8} y={18}>怎么受力（外侧车轮）</text><Bones />
        <Arrow x1={foot.x} y1={foot.y} x2={foot.x} y2={foot.y - 104} /><text x={foot.x + 26} y={foot.y - 92}><I>N</I></text>
        <Arrow x1={foot.x} y1={foot.y} x2={foot.x - 116} y2={foot.y} /><text x={foot.x - 132} y={foot.y - 4}><I>F</I></text>
        <path className="size" d={`M${O.x} ${foot.y + 18}H${foot.x}M${O.x} ${O.y + 8}V${foot.y}`} /><text x={(O.x + foot.x) / 2} y={foot.y + 36} textAnchor="middle"><I>N</I> 的力臂 <Sub of="x" sub="O" /></text><text x={O.x + 8} y={O.y + 44}><I>F</I> 的力臂 <Sub of="y" sub="O" /></text>
        <text x={8} y={h - 6} className="dim">弹簧只感觉到两个力矩之差</text>
      </svg>
    </div>
  );
}

/** 把 a、b 两点连成的直线从 a 延长到横坐标 to */
const reach = (a: { across: number; up: number }, slope: number, to: number) => ({ across: to, up: a.up + slope * (to - a.across) });
/** pivot：挪上摆臂的车身端，看 O 和侧倾中心去哪里 */
export function Pivot() {
  const mm = use((s) => s.pivot), passed = usePassed("links/pivot"), [ref, w] = useWidth(), moved = mm !== PIVOT, FAR = 3.42, h = 252, base = 208;
  const sx = (w - 30) / (FAR + 0.24), sy = 262, X = (a: number) => w - 8 - (a + 0.2) * sx, Y = (u: number) => base - u * sy, at = (p: { across: number; up: number }) => `${X(p.across).toFixed(1)} ${Y(p.up).toFixed(1)}`;
  const { lower, upper } = withPivot(mm), was = withPivot(PIVOT).upper, O = pivotCentre(mm), far = 1 / O.tilt, seen = O.tilt > 0 && far < FAR, hc = pivotHeight(mm), end = seen ? far : FAR, down = (a: typeof lower) => (a.pivot.up - a.ball.up) / (a.pivot.across - a.ball.across);
  const tyre = (a: number) => <rect className="tyre" x={X(a + 0.14)} y={Y(0.66)} width={0.28 * sx} height={0.66 * sy} rx={Math.min(10, 0.1 * sx)} />, was0 = pivotHeight(PIVOT), tall = sy / sx;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从车后面看，上摆臂的车身端离地 ${mm} 毫米。${seen ? "两根摆臂的延长线交在车内侧" : "两根摆臂的延长线在画面里不相交"}`}>
          <path className="thin" d={`M0 ${base}H${w}`} />{tyre(0)}{tyre(REF.track)}
          <path className="mark" d={`M${X(HALF)} ${Y(0.7)}V${base + 16}`} /><text x={X(HALF)} y={base + 34} textAnchor="middle" className="dim">车的中线</text>
          <path className="reach" d={`M${at(lower.pivot)}L${at(reach(lower.pivot, down(lower), end))}M${at(upper.pivot)}L${at(reach(upper.pivot, down(upper), end))}`} />
          <path className="line soft" d={`M${at({ across: 0, up: 0 })}L${at({ across: end, up: O.push * end })}`} /><path className="line faint" d={`M${at({ across: REF.track, up: 0 })}L${at({ across: HALF, up: hc })}`} />
          {moved && <path className="line a" d={`M${at(was.ball)}L${at(was.pivot)}`} />}
          <path className="arm" d={`M${at(lower.ball)}L${at(lower.pivot)}M${at(upper.ball)}L${at(upper.pivot)}`} />
          {[lower.ball, upper.ball, lower.pivot, upper.pivot].map((p, i) => <circle key={i} className="joint" cx={X(p.across)} cy={Y(p.up)} r={3.5} />)}
          {seen ? <><circle className="here" cx={X(far)} cy={Y(O.push * far)} r={5} /><text x={X(far)} y={Y(O.push * far) - 12} textAnchor={X(far) < 20 ? "start" : "middle"}><I>O</I></text></> : <text x={4} y={16} className="dim">{Math.abs(O.tilt) < 1e-6 ? "两根平行，O 在无穷远" : O.tilt > 0 ? "O 在左边更远的地方" : "O 跑到了车轮外侧，在画面右边"}</text>}
          {moved && <circle className="was" cx={X(HALF)} cy={Y(was0)} r={5} />}<circle className="now" cx={X(HALF)} cy={Y(hc)} r={6} /><text x={X(HALF) + 12} y={Y(hc) + (hc < 0.02 ? -12 : 20)}>侧倾中心</text>
          {tall > 1.3 && <text x={w} y={16} textAnchor="end" className="dim">竖着画高了 {tall.toFixed(1)} 倍</text>}
        </svg>
      </div>
      <p className="key">{moved && <><i className="a" />原来的上摆臂</>}<i className="b" />现在的两根摆臂</p>
      <table className="values"><thead><tr><th scope="col">右侧（mm）</th><th scope="col">离接地点多远</th><th scope="col">离地多高</th></tr></thead><tbody>
        {([["下摆臂，球头", lower.ball], ["下摆臂，车身端", lower.pivot], ["上摆臂，球头", upper.ball], ["上摆臂，车身端", upper.pivot]] as const).map(([name, p]) => <tr key={name}><th scope="row">{name}</th><td><data>{Math.round(p.across * 1000)}</data></td><td><data>{Math.round(p.up * 1000)}</data></td></tr>)}
      </tbody></table>
      <Range name="上摆臂的车身端离地" value={mm} from={PIVOT} min={420} max={520} step={5} show={(x) => `${x} mm`} onChange={(pivot) => put({ pivot })} />
      <Reads>
        <Read name="侧倾中心离地" was={passed ? `原来 ${(was0 * 1000).toFixed(0)}` : undefined}>{passed ? `${(hc * 1000).toFixed(0).replace("-", "−")} mm` : "过了检查再显示"}</Read>
        {passed && <Read name="车轮每抬 10 mm，倒多少" was={`原来 ${degree(pivotCentre(PIVOT).tilt * 0.01).toFixed(2)}°`}>{degree(O.tilt * 0.01).toFixed(2).replace("-", "−")}°</Read>}
      </Reads>
    </>
  );
}

const AXLE = { f: "前轴", r: "后轴" };
/** height：两个侧倾中心放多高，各传走多少，车身还歪多少 */
export function Height() {
  const hc = use((s) => s.hc), passed = usePassed("links/height"), [ref, w] = useWidth(), now = splitOf(hc), was = splitOf(STOCK), set = (x: Partial<Heights>) => put({ hc: { ...hc, ...x } }), moved = hc.f !== STOCK.f || hc.r !== STOCK.r;
  const wide = w > 640, tall = wide ? 300 : 190, base = wide ? 208 : 150, h = base + 46, L = wide ? 104 : 66, Xa = { f: L, r: w - L }, Y = (u: number) => base - u * tall, cg = { x: Xa.f + (Xa.r - Xa.f) * (1 - REF.frontWeight), y: Y(REF.cgHeight) }, axis = hc.f * REF.frontWeight + hc.r * (1 - REF.frontWeight);
  // 零线和两头留的地方，装得下滑块能拖到的每一个数
  const left = 44, scale = (w - left - 60) / 2850, zero = left + 8 + 220 * scale, lam = (l: number) => left + ((l - 0.34) / 0.4) * (w - left - 16), none = withoutArms(), lone = weight("f") / (REF.mass * G);
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从侧面看，前轴的侧倾中心离地 ${(hc.f * 1000).toFixed(0)} 毫米，后轴 ${(hc.r * 1000).toFixed(0)} 毫米，重心离地 ${REF.cgHeight * 1000} 毫米`}>
          <path className="thin" d={`M0 ${base}H${w}`} />{(["f", "r"] as const).map((a) => <ellipse key={a} className="tyre" cx={Xa[a]} cy={Y(0.33)} rx={0.33 * tall} ry={0.33 * tall} />)}
          <path className="line a" d={`M${Xa.f} ${Y(STOCK.f)}L${Xa.r} ${Y(STOCK.r)}`} /><path className="line b" d={`M${Xa.f} ${Y(hc.f)}L${Xa.r} ${Y(hc.r)}`} />
          {cg.y < Y(axis) - 14 && <><path className="size" d={`M${cg.x} ${cg.y + 8}V${Y(axis)}`} /><text x={cg.x + 10} y={(cg.y + Y(axis)) / 2 + 5}>力臂 {((REF.cgHeight - axis) * 1000).toFixed(0)} mm</text></>}
          <circle className="here" cx={cg.x} cy={cg.y} r={6} /><text x={cg.x + 12} y={cg.y - 6}>重心</text>
          {(["f", "r"] as const).map((a) => <g key={a}><circle className="was" cx={Xa[a]} cy={Y(STOCK[a])} r={5} /><circle className="now" cx={Xa[a]} cy={Y(hc[a])} r={6} /><text x={Xa[a] + (a === "f" ? -13 : 13)} y={Y(hc[a]) + 5} textAnchor={a === "f" ? "end" : "start"}>{(hc[a] * 1000).toFixed(0).replace("-", "−")}</text><text x={Xa[a]} y={h - 2} textAnchor="middle" className="dim">{AXLE[a]}</text></g>)}
        </svg>
        <svg className="below" width={w} height={138} viewBox={`0 0 ${w} 138`} role="img" aria-label={(["f", "r"] as const).map((a) => `${AXLE[a]}：摆臂传走 ${now.arms[a].toFixed(0)} N，弹簧和杆 ${(now.moved[a] - now.arms[a]).toFixed(0)} N`).join("；")}>
          <text x={left} y={12} className="dim">1 g 时，每根轴的载荷转移（N）</text>
          {(["f", "r"] as const).map((a, i) => { const y = 28 + i * 56, arm = zero + now.arms[a] * scale, end = zero + now.moved[a] * scale, blue = zero + was.moved[a] * scale, held = now.moved[a] - now.arms[a]; return (
            <g key={a}><text x={0} y={y + 22}>{AXLE[a]}</text><path className="mark" d={`M${zero} ${y - 4}v42`} />
              <rect className="passed" x={Math.min(zero, arm)} y={y} width={Math.max(1, Math.abs(arm - zero))} height={14} /><rect className="held" x={Math.min(arm, end)} y={y + 18} width={Math.abs(end - arm)} height={14} />
              <path className="line a" d={`M${blue} ${y - 3}v40`} /><text x={Math.max(zero, arm) + 8} y={y + 12}>摆臂 {now.arms[a].toFixed(0).replace("-", "−")}</text><text x={Math.max(arm, end, blue, zero) + 8} y={y + 30}>{held.toFixed(0).replace("-", "−")}</text></g>); })}
        </svg>
        <svg width={w} height={92} viewBox={`0 0 ${w} 92`} role="img" aria-label={`前轴分走的比例${passed ? ` ${now.share.toFixed(3)}` : "，过了检查再显示"}，摆臂不传时是 ${none.toFixed(3)}`}>
        <text x={left} y={12} className="dim">前轴分走几成 λ{passed ? "" : "：现在是多少，过了检查再显示"}</text><path className="base thin" d={`M${lam(0.34)} 52H${lam(0.74)}`} />
        <path className="line soft" d={`M${lam(none)} 42v20`} /><text x={lam(none) - 4} y={82} className="dim">只按刚度 {none.toFixed(3)}</text><path className="line soft" d={`M${lam(lone)} 42v20`} /><text x={lam(lone) + 4} y={82} textAnchor="end" className="dim">只按重量 {lone.toFixed(2)}</text>
        <path className="line a" d={`M${lam(was.share)} 38v28`} />{passed && <><circle className="now" cx={lam(now.share)} cy={52} r={6} /><text x={lam(now.share)} y={34} textAnchor="middle">{now.share.toFixed(3)}</text></>}
      </svg>
      </div>
      <p className="key"><i className="a" />原始：前 {STOCK.f * 1000}，后 {STOCK.r * 1000} mm<i className="b box" />{moved ? "侧倾中心，和摆臂直接传走的" : "摆臂直接传走的"}<i className="held box" />弹簧和防倾杆{!wide && <span>侧面图里，前后轮画近了</span>}</p>
      <div className="sliders">
        {(["f", "r"] as const).map((a) => <Range key={a} name={`${AXLE[a]}的侧倾中心`} value={Math.round(hc[a] * 1000)} from={STOCK[a] * 1000} min={-50} max={430} step={STEP} show={(x) => `${String(x).replace("-", "−")} mm`} onChange={(x) => set({ [a]: x / 1000 })} />)}
      </div>
      <Reads><Read name="每 1 g 车身歪" was={`原来 ${degree(was.roll).toFixed(2)}°`}>{degree(now.roll).toFixed(2)}°</Read></Reads>
    </>
  );
}

/** high：前后一起抬高，三种防倾杆的 λ 走到一起 */
export function High() {
  const lone = REF.frontWeight, of = (bars: { f: number; r: number }) => (x: number) => splitOf({ f: x / 1000, r: x / 1000 }, { "arb.f": bars.f, "arb.r": bars.r }).share, hard = of({ f: STEPS.f, r: 1 }), soft = of(SWING), stock = (x: number) => splitOf({ f: x / 1000, r: x / 1000 }).share, top = REF.cgHeight * 1000;
  return (
    <>
      <Plot label="前后侧倾中心一起抬高，防倾杆能调出的 λ 范围越来越窄，到重心高度时只剩一个点" height={270} x={{ min: 0, max: top, ticks: [0, 100, 200, 300, top], name: "前后侧倾中心的高度（mm），最右边是重心" }} y={{ min: 0.46, max: 0.64, ticks: [0.48, 0.52, 0.56, 0.6, 0.64], name: "前轴分走几成 λ", show: (y) => y.toFixed(2) }}>
        {({ X, Y, curve }) => (
          <>
            <path className="can" d={`${curve(hard, 0, top)}${curve((x) => soft(top - x), 0, top).replaceAll(/([ML])([\d.]+)/g, (_, _k, x) => `L${(X(0) + X(top) - Number(x)).toFixed(1)}`)}Z`} />
            <path className="mark" d={`M${X(0)} ${Y(lone)}H${X(top)}`} /><text x={X(0) + 8} y={Y(lone) + 18} className="dim">前轴压着的重量占 {lone.toFixed(2)}</text>
            <path className="line soft" d={curve(hard)} /><path className="line soft" d={curve(soft)} /><path className="line" d={curve(stock)} />
            <text x={X(0) + 12} y={Y(hard(20)) - 10}>前杆最硬，后杆最软</text><text x={X(0) + 12} y={Y(soft(20)) + 24}>前杆最软，后杆最硬</text>
          </>
        )}
      </Plot>
      <p className="key"><i />原来的防倾杆<i className="soft" />两根杆调到两头</p>
    </>
  );
}
