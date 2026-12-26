import { Range, Read, Reads } from "../../kit/controls.tsx";
import { Art, line, Span, Vec } from "../../kit/draw.tsx";
import { num, pct } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { Play } from "../../kit/Play.tsx";
import { Cell } from "../../kit/room.tsx";
import { REF, WHEELBASE as L } from "../../model/reference.ts";
import { hands } from "../../state.ts";
import { at, Bar, CG, Mark, of, Rear, Side, Steel, Top, type Spot } from "./car.tsx";
import { backOf, extra, moved, put as place, small, split, YAW } from "./lab.ts";
import { laden, turnForce } from "./model.ts";
import { start } from "./start.ts";
import { KG, LEVEL } from "./trials.ts";
import { Apart, Bend, FROM, LONG, spinAt } from "./yaw.tsx";
import "./style.css";

export { Back, Cost, Even, FourNumbers, Loss } from "./places.tsx";
export { Bends, Forces, Rest, Slope } from "./axles.tsx";
export { Ease, Lumps, Spin } from "./yaw.tsx";
export { Entry, Plates, Use } from "./use.tsx";

const { m } = kit("ballast"), { use, put } = hands("ballast");

/* —— low —— */
export const LowKnob = () => <Range name={<>配重离地多高 {m`\vhb`}</>} of={of("hb")} value={use((s) => s.height)} from={start.height} min={0.05} max={1.2} step={0.01} show={(x) => `${x.toFixed(2)} m`} onChange={(height) => put({ height })} />;
export function LowReads() {
  const height = use((s) => s.height), car = laden(REF, { kg: KG, back: 0, height });
  return <Reads><Read name={<>重心高 {m`\vhn`}</>} was={`不加时 ${REF.cgHeight}`}>{num(car.cgHeight, 3, "m")}</Read><Read name={<>前轴的极限 {m`\vnl`}</>} was={`不加时 ${small(REF).f.toFixed(3)}`}>{num(extra(height).n, 3, "g")}</Read></Reads>;
}
/** low：100 kg 放在不同的高度；两份各比不加时多扣、少扣多少 */
export function Low() {
  const height = use((s) => s.height), now = extra(height), car = laden(REF, { kg: KG, back: 0, height }), k = 180, g = 262, c = 360, Y = (h: number) => g - k * h, X = (v: number) => 170 + v * 6000, side = c + 200, was = start.height;
  const rows = [{ name: "自己太重", v: now.own }, { name: "左右不匀", v: now.uneven }, { name: "两份合起来", v: now.all }];
  return (
    <>
      <div className="sheet low"><Cell wide={1} tall={560}><Art h={590} label={`从车后面看，配重离地 ${height.toFixed(2)} 米。比不加时，自己太重多扣 ${now.own.toFixed(3)}，左右不匀变 ${now.uneven.toFixed(3)}，合起来多扣 ${now.all.toFixed(3)} g`}>
        <Rear x={c} y={g} k={k} />
        <rect className="steel was" x={c - 34} y={Y(was) - 8} width={68} height={16} rx={2} /><Steel x={c} y={Y(height)} w={68} /><circle className="was" cx={c - 60} cy={Y(REF.cgHeight)} r={6} /><circle className="now" cx={c - 60} cy={Y(height === was ? REF.cgHeight : car.cgHeight)} r={6} />
        <text x={c - 74} y={Y(REF.cgHeight) + 6} textAnchor="end">重心</text>
        <Mark s="hb" at={[side + 12, (Y(height) + g) / 2 + 6]}><path className="span dash" d={line([c + 34, Y(height)], [side, Y(height)])} /><Span from={[side, Y(height)]} to={[side, g]} /></Mark>
        <text className="dim" x={X(0) - 10} y={314} textAnchor="end">← 少扣</text><text className="dim" x={X(0) + 10} y={314}>同样快，比不加时多扣几个 g →</text>
        {rows.map(({ name, v }, i) => { const y = 366 + i * 82; return <g key={name}><text x={X(0) + 12} y={y - 12}>{name}</text><Bar a={X(0)} b={X(v)} y={y} h={36} c={i < 2 ? "more pale" : "more"} /><text x={Math.max(X(0), X(v)) + 12} y={y + 25}>{Math.abs(v) < LEVEL ? "一样" : `${v < 0 ? "少" : "多"} ${Math.abs(v).toFixed(3)}`}</text></g>; })}
        <path className="line a" d={line([X(0), 328], [X(0), 580])} />
      </Art></Cell></div>
      <p className="key"><i className="a" />不加配重<i className="b box" />加了 100 kg<span>蓝虚框是放在重心的高度</span></p>
    </>
  );
}

/* —— move —— */
export const where = (p: number) => (p ? `${p < 0 ? "前" : "后"} ${Math.abs(p)}` : "正中");
export const MoveKnob = () => <Range name={<>配重的前后位置 {m`\vxb`}</>} of={of("xb")} value={use((s) => s.position)} from={0} min={-50} max={50} step={5} show={(p) => (p ? `${p < 0 ? "−" : ""}${Math.abs(p)}，在${p < 0 ? "前" : "后"}面` : "0，正中")} onChange={(position) => put({ position })} />;
export function MoveReads() {
  const position = use((s) => s.position), car = place(position), mid = place(0);
  return <Reads><Read name="前轴占" was={`正中 ${(mid.frontWeight * 100).toFixed(1)}%`}>{(car.frontWeight * 100).toFixed(1)}%</Read><Read name={<>小模型的平衡 {m`\vB`}</>} was={`正中 ${pct(small(mid).balance)}`}>{pct(small(car).balance)}</Read><Read name={<>离重心 {m`\vxb`}</>}>{num(backOf(position), 2, "m")}</Read></Reads>;
}
/** move：侧面、上面同一块钢板；两根轴的极限各往哪边走 */
export function Move() {
  const position = use((s) => s.position), now = moved(position), car = place(position), mid = place(0), s: Spot = { x: 206, k: 104, side: 134, top: 334 }, b = at(s, CG + backOf(position)), b0 = at(s, CG + backOf(0)), g = at(s, CG), r = at(s, L), kg = (c: typeof car) => [c.mass * c.frontWeight, c.mass * (1 - c.frontWeight)] as const, [f, a] = kg(car), [f0, a0] = kg(mid), len = (x: number) => 46 + (x - 740) * 0.32;
  const X = (v: number) => 360 + v * 28000, rows = [{ name: "前轴的极限", v: now.f }, { name: "后轴的极限", v: now.r }];
  return (
    <>
      <div className="sheet move"><Cell wide={1} tall={590}><Art h={628} label={`车头朝左。100 公斤放在${where(position)}，前轴压着 ${f.toFixed(0)} 公斤，后轴 ${a.toFixed(0)} 公斤。前轴的极限变 ${now.f.toFixed(4)}，后轴变 ${now.r.toFixed(4)}`}>
        <Side s={s} /><Top s={s} />
        <Steel was x={b0} y={s.side - 22} /><Steel was x={b0} y={s.top} h={46} /><Steel x={b} y={s.side - 22} /><Steel x={b} y={s.top} h={46} />
        <circle className="dot" cx={g} cy={s.top - 44} r={5} />
        {([[s.x, f, f0], [r, a, a0]] as const).map(([x, v, w]) => <g key={x}><Vec className="a" from={[x - 7, 140 + len(w)]} to={[x - 7, 138]} />{position !== 0 && <Vec className="b" from={[x + 7, 140 + len(v)]} to={[x + 7, 138]} />}</g>)}
        <text x={s.x - 26} y={186} textAnchor="end">前轴 {f.toFixed(0)} kg</text><text x={r + 26} y={186}>后轴 {a.toFixed(0)} kg</text>
        {Math.abs(b - g) > 14 && <Mark s="xb" anchor={b < g ? "start" : "end"} at={[g + (b < g ? 12 : -12), s.top - 38]}><Span from={[g, s.top - 44]} to={[b, s.top - 44]} /></Mark>}
        <path className="span" d={line([at(s, L / 2 + backOf(-50) - backOf(0)), s.top + 34], [at(s, L / 2 + backOf(50) - backOf(0)), s.top + 34])} />{[-50, 0, 50].map((p) => <g key={p}><path className="span" d={line([at(s, CG + backOf(p)), s.top + 28], [at(s, CG + backOf(p)), s.top + 40])} /><text className="dim" x={at(s, CG + backOf(p))} y={s.top + 60} textAnchor="middle">{p < 0 ? "−50" : p}</text></g>)}
        <text className="dim" x={350} y={466} textAnchor="end">← 更早滑</text><text className="dim" x={370} y={466}>更晚滑 →</text>
        {rows.map(({ name, v }, i) => { const y = 480 + i * 48, d = Math.round(v * 1000), left = v < 0; return <g key={name}><text x={left ? 372 : 348} y={y + 27} textAnchor={left ? "start" : "end"}>{name}{d ? ` ${left ? "低" : "高"} ${(Math.abs(v)).toFixed(3)} g` : " 几乎没变"}</text><Bar a={360} b={X(v)} y={y} h={38} c="more" /></g>; })}
        <path className="line a" d={line([360, 474], [360, 572])} />
        <text x={360} y={608} textAnchor="middle">{Math.abs(now.balance) < 0.0005 ? "平衡和放在正中一样" : now.balance > 0 ? `前轴吃亏：往转向不足挪 ${(now.balance * 100).toFixed(1)} 点` : `后轴吃亏：往转向过度挪 ${(-now.balance * 100).toFixed(1)} 点`}</text>
      </Art></Cell></div>
      <p className="key"><i className="a" />放在正中<i className="b" />现在<span>上面从侧面看，下面从上往下看。箭头是地面托住每根轴的力</span></p>
    </>
  );
}

/* —— turn —— */
export const TurnKnob = () => <Range name={<>两块各 50 kg，各离重心多远 {m`|\vxb|`}</>} of={of("xb")} value={use((s) => s.apart)} from={0} min={0} max={1.8} step={0.05} show={(x) => `${x.toFixed(2)} m`} onChange={(apart) => put({ apart })} />;
const peak = (yaw: number) => Math.max(...Array.from({ length: 151 }, (_, i) => turnForce(yaw, spinAt(FROM + i))));
export function TurnReads() {
  const now = split(use((s) => s.apart));
  return <Reads><Read name={<>横摆惯量 {m`\vIz`}</>} was={`原始 ${YAW}`}>{num(now, 0, "kg·m²")}</Read><Read name="前轴最多要多出" was={`原始 ${peak(YAW).toFixed(0)}`}>{num(peak(now), 0, "N")}</Read></Reads>;
}
/** turn：分开多远，惯量多多少；同一段弯里前轴要多出多少力 */
export function TurnLab() {
  const apart = use((s) => s.apart);
  return (
    <>
      <div className="sheet apart"><Cell wide={1} tall={420}><Apart apart={apart} /></Cell></div>
      <Play name="沿着弯开过去" length={LONG} rest={1.15} slow={1}><div className="sheet bend"><Cell wide={1} tall={210}><Bend apart={apart} /></Cell></div></Play>
      <p className="key"><i className="a" />两块都在重心下面<i className="b" />现在<span>车画得比路大几倍；车上的白线是前轴多出、后轴少出的力</span></p>
    </>
  );
}
