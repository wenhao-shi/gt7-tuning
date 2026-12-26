import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { ByStep } from "../../kit/Beside.tsx";
import { Letter } from "../../kit/draw.tsx";
import { num } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Cell } from "../../kit/room.tsx";
import { Rows } from "../../kit/Rows.tsx";
import type { Scrub } from "../../kit/scrub.ts";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { righting } from "./back.ts";
import { price } from "./lab.ts";
import { extra, rearLimit } from "./pair.ts";
import { ROD_VIEW, stepOf, strokes } from "./rod.ts";
import { start, STOCK } from "./start.ts";
import "./style.css";

export { Curve, Knock, Limit, Peak, Steer, Stop, Terms } from "./plots.tsx";
export { Fight, Lever, Price, Ruler } from "./wheels.tsx";

const { m, of } = kit("toe"), { use, put } = hands("toe"), Rod3d = live(() => import("./Rod.tsx"));
const signed = (x: number, unit = "N") => `${Math.round(x) > 0 ? "+" : ""}${num(x, 0, unit)}`;
export const nameOf = (toe: number) => (Math.abs(toe) < 0.005 ? "平行" : `${toe > 0 ? "内束" : "外束"} ${Math.abs(toe).toFixed(2)}°`);

/** rod：在哪里，缩短，伸长。字读到哪一屏，拉杆就拧到哪里 */
export const RodStage = ({ at }: { at: Scrub }) => <Rod3d className="stage3d" at={at} still={<ByStep>{(i) => { const { id, label } = stepOf(i); return <Sketch view={ROD_VIEW} label={label} strokes={strokes(id)} />; }}</ByStep>} />;

const ToeKnob = () => <Range name={<>后束角 {m`\vep`}</>} of={of("ep")} value={use((s) => s.toe)} from={start.toe} min={-0.5} max={0.5} step={0.01} show={nameOf} onChange={(toe) => put({ toe })} />;

/* ---------- pair ---------- */
export const PairKnobs = () => (
  <div className="sliders">
    <Range name={<>横向加速度 {m`\vn`}</>} of={of("n")} value={use((s) => s.n)} from={start.n} min={0} max={1.43} step={0.01} show={(x) => `${x.toFixed(2)} g`} onChange={(n) => put({ n })} />
    <ToeKnob />
  </div>
);
const LIMIT = rearLimit(), CURVE = 60;
/** pair：最大的一幅是合起来多出多少，随横向加速度；下面是两个轮子怎么凑出这个数 */
export function Pair() {
  const toe = use((s) => s.toe), n = use((s) => s.n), now = extra(n, toe), was = extra(n, STOCK.r), all = (toe: number) => (n: number) => extra(n, toe).all, left = n > 1.05, [low, high] = toe < 0 ? [-430, 180] : [-50, 250];
  return (
    <>
      <Plot label={`横向 ${n.toFixed(2)} 个 g，${nameOf(toe)}：后轴比两轮平行时多出 ${num(now.all)} 牛，原始束角多出 ${num(was.all)} 牛`} height={380} x={{ min: 0, max: 1.5, ticks: [0, 0.5, 1, 1.5], name: "横向加速度 n（g）", show: (x) => (x ? x.toFixed(1) : "0") }} y={{ min: low, max: high, ticks: toe < 0 ? [-400, -200, 0] : [0, 100, 200], name: "两个后轮合起来，比平行时多出（N）", show: (x) => num(x) }}>
        {({ X, Y, curve }) => <>
          <path className="line soft" d={`M${X(0)} ${Y(0)}H${X(1.5)}`} />
          <path className="mark" d={`M${X(LIMIT)} ${Y(low)}V${Y(high)}`} /><text x={X(LIMIT) - 7} y={Y(low) - 9} textAnchor="end" className="dim">后轴用满</text>
          <path className="line b" d={curve(all(toe), 0, LIMIT - 0.001, CURVE)} /><path className="line a" d={curve(all(STOCK.r), 0, LIMIT - 0.001, CURVE)} />
          <g className="def" data-s={of("Fe")}><path className="gap wide" d={`M${X(n)} ${Y(0)}V${Y(now.all)}`} /><circle className="now" cx={X(n)} cy={Y(now.all)} r={7} /><circle className="was" cx={X(n)} cy={Y(was.all)} r={5} />
            <text x={X(n) + (left ? -12 : 12)} y={now.all < 0 ? Y(now.all) + 20 : Y(Math.max(now.all, was.all)) - (n < 0.3 ? 44 : 14)} textAnchor={left ? "end" : "start"}><Letter s={of("Fe")} /> = {signed(now.all)}</text></g>
        </>}
      </Plot>
      <Rows label={`外侧轮 ${signed(now.out)}，内侧轮 ${signed(now.in)}，合起来 ${signed(now.all)}`} min={-1000} max={1000} joined aimed sides={["少出", "多出"]} rows={[
        { id: "o", name: "外侧轮", from: 0, to: now.out, say: signed(now.out) }, { id: "i", name: "内侧轮", from: now.out, to: now.all, say: signed(now.in) }, { id: "s", name: "合起来", from: 0, to: now.all, say: signed(now.all), tone: "b" },
      ]} />
      <p className="key"><i className="a" />原始 {nameOf(STOCK.r)}<i className="b" />现在 {nameOf(toe)}<span>零线是两轮平行{toe < 0 ? "，纵轴往下放宽了" : ""}</span></p>
    </>
  );
}
export function PairReads() {
  const toe = use((s) => s.toe), n = use((s) => s.n), now = extra(n, toe), was = extra(n, STOCK.r);
  return <Reads><Read name={<>后轴多出 {m`\vFe`}</>} was={`原始 ${num(was.all)}`}>{signed(now.all)}</Read><Read name="直道上多拖" was={`原始 ${num(price(0, STOCK.r), 1)}`}>{num(price(0, toe), 1, "N")}</Read><Read name={<>后轴用满 {m`\vnr`}</>}>{num(LIMIT, 2, "g")}</Read></Reads>;
}

/* ---------- back ---------- */
export const BackKnobs = () => (
  <div className="sliders"><ToeKnob />
    <Range name={<>前束角 {m`\vepf`}</>} of={of("epf")} value={use((s) => s.front)} from={start.front} min={-0.5} max={0.5} step={0.01} show={nameOf} onChange={(front) => put({ front })} />
  </div>
);
const LOW = -800, HIGH = 1400;
/** back：左边的车上画剩下的力矩把车头往哪边带、多有劲；右边两根柱子是刚歪过去和载荷搬完 */
export function Back() {
  const toe = use((s) => s.toe), front = use((s) => s.front);
  return (
    <>
      <div className="pair knocked"><Cell wide={0.5}><Nose /></Cell><Cell wide={0.46}><Moments /></Cell></div>
      <p className="key"><i className="a" />原始，后 {nameOf(STOCK.r)}<i className="b box" />现在<span>前 {nameOf(front)}，后 {nameOf(toe)}</span></p>
    </>
  );
}
const TALL = 430, rowsOf = (toe: number, front: number) => [false, true].map((over) => ({ over, was: righting(STOCK.r, STOCK.f, over), now: righting(toe, front, over) }));
function Nose() {
  const toe = use((s) => s.toe), front = use((s) => s.front), [ref, w] = useWidth(320), h = TALL, cx = w * 0.46, cy = 262, tilt = 12;
  const late = rowsOf(toe, front)[1]!, gone = late.now < 0;
  const wheel = (x: number, y: number, a: number) => <rect key={`${x}${y}`} className="tyre" x={x - 9} y={y - 21} width={18} height={42} rx={4} transform={`rotate(${a} ${x} ${y})`} />;
  /** 车头那里的箭头：回正朝左，越歪朝右，长短按比例 */
  const len = (M: number) => -M * Math.min(0.12, (w - cx - 30) / 900), nose = cy - 172;
  return (
        <div ref={ref}>
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从上面看，车头朝右歪了 1 度。载荷搬完以后，剩下的力矩 ${num(late.now)} 牛米，${gone ? "把车头推得更歪" : "把车头转回来"}`}>
            <text x={0} y={14} className="dim">载荷搬完以后，车头被带往哪边</text>
            <path className="mark" d={`M${cx} ${h - 12}V34`} /><text x={cx - 8} y={h - 6} textAnchor="end" className="dim">↑ 车还在往这边走</text>
            <g transform={`rotate(${tilt} ${cx} ${cy})`}>
              <path className="body solid" d={`M${cx - 48} ${cy - 118}Q${cx} ${cy - 150} ${cx + 48} ${cy - 118}V${cy + 122}H${cx - 48}Z`} />
              {[-1, 1].flatMap((s) => [wheel(cx + s * 45, cy - 82, front * -s * 30), wheel(cx + s * 45, cy + 80, toe * -s * 30)])}
              <circle className="dot" cx={cx} cy={cy} r={4} />
              <g className="def" data-s={of("Mz")}><Arrow className="b" x1={cx} y1={nose} x2={cx + len(late.now)} y2={nose} /><Arrow className="a" x1={cx} y1={nose + 14} x2={cx + len(late.was)} y2={nose + 14} /></g>
            </g>
            <text x={0} y={52}>{gone ? "" : "← 转回来"}</text><text x={w} y={52} textAnchor="end">{gone ? "越来越歪 →" : ""}</text>
          </svg>
        </div>
  );
}
function Moments() {
  const rows = rowsOf(use((s) => s.toe), use((s) => s.front)), h = TALL;
  return (
        <Plot label={rows.map((r) => `${r.over ? "载荷搬完" : "刚歪过去"}：${num(r.now)} 牛米，原始 ${num(r.was)}`).join("；")} height={h} x={{ min: 0, max: 2, ticks: [], name: "" }} y={{ min: LOW, max: HIGH, ticks: [-400, 0, 400, 800, 1200], name: "剩下的力矩（N·m）", show: (x) => num(x) }}>
          {({ X, Y }) => <>
            <path className="line soft" d={`M${X(0)} ${Y(0)}H${X(2)}`} /><text x={X(2)} y={Y(HIGH) + 14} textAnchor="end" className="dim">↑ 转回来</text><text x={X(2)} y={Y(LOW) - 6} textAnchor="end" className="dim">↓ 越来越歪</text>
            {rows.map((r, i) => { const x = X(i + 0.5), b = 30; return <g key={i}><rect className="total" x={x - b} width={2 * b} y={Math.min(Y(0), Y(r.now))} height={Math.max(1.5, Math.abs(Y(r.now) - Y(0)))} /><path className="line a" d={`M${x - b - 14} ${Y(r.was)}H${x + b + 14}`} />
              <text x={x} y={r.now < 0 ? Y(r.now) + 20 : Math.min(Y(r.now), Y(r.was)) - 10} textAnchor="middle">{num(r.now)}</text><text x={x} y={h - 14} textAnchor="middle">{r.over ? "载荷搬完" : "刚歪过去"}</text></g>; })}
          </>}
        </Plot>
  );
}
export function BackReads() {
  const toe = use((s) => s.toe), front = use((s) => s.front), M = (r: number, f: number, over: boolean) => righting(r, f, over);
  return <Reads><Read name="刚歪过去" was={`原始 ${num(M(STOCK.r, STOCK.f, false))}`}>{num(M(toe, front, false), 0, "N·m")}</Read><Read name={<>载荷搬完 {m`\vMz`}</>} was={`原始 ${num(M(STOCK.r, STOCK.f, true))}`}>{num(M(toe, front, true), 0, "N·m")}</Read><Read name="直道上多拖" was={`原始 ${num(price(STOCK.f, STOCK.r), 1)}`}>{num(price(front, toe), 1, "N")}</Read></Reads>;
}
