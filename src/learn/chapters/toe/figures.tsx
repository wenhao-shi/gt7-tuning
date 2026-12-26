import { DEG } from "../../../engine/index.ts";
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
import { course, righting, SHOWN, type Moment } from "./back.ts";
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
            <text x={X(n) + (left ? -12 : 12)} y={now.all < 0 ? Y(now.all) + 20 : Y(Math.max(now.all, was.all)) - (n < 0.3 ? 84 : 14)} textAnchor={left ? "end" : "start"}><Letter s={of("Fe")} /> = {signed(now.all)}</text></g>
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
/** back：左边的车上画载荷搬完时，剩下的力矩把车头先往哪边转、多有劲；右边是后来，车头和车走的方向各朝哪里 */
export function Back() {
  const toe = use((s) => s.toe), front = use((s) => s.front);
  return (
    <>
      <div className="pair knocked"><Cell wide={0.5}><Nose /></Cell><Cell wide={0.46}><Paths /></Cell></div>
      <p className="key"><i className="a" />原始，后 {nameOf(STOCK.r)}<i className="b box" />现在<span>前 {nameOf(front)}，后 {nameOf(toe)}</span><span>粗线是车头，细线是车走的方向</span></p>
    </>
  );
}
const TALL = 430;
function Nose() {
  const toe = use((s) => s.toe), front = use((s) => s.front), [ref, w] = useWidth(320), h = TALL, cx = w * 0.46, cy = 262, tilt = 12;
  const late = { was: righting(STOCK.r, STOCK.f, true), now: righting(toe, front, true) }, gone = late.now < 0;
  const wheel = (x: number, y: number, a: number) => <rect key={`${x}${y}`} className="tyre" x={x - 9} y={y - 21} width={18} height={42} rx={4} transform={`rotate(${a} ${x} ${y})`} />;
  /** 车头那里的箭头：往回朝左，往外朝右，长短按比例 */
  const len = (M: number) => -M * Math.min(0.12, (w - cx - 30) / 900), nose = cy - 172;
  return (
        <div ref={ref}>
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从上面看，车头朝右歪了 1 度。载荷搬完时，剩下的力矩 ${num(late.now)} 牛米，车头先${gone ? "往外转" : "往回转"}`}>
            <text x={0} y={14} className="dim">载荷搬完时，车头先往哪边转</text>
            <path className="mark" d={`M${cx} ${h - 12}V34`} /><text x={cx - 8} y={h - 6} textAnchor="end" className="dim">↑ 车还在往这边走</text>
            <g transform={`rotate(${tilt} ${cx} ${cy})`}>
              <path className="body solid" d={`M${cx - 48} ${cy - 118}Q${cx} ${cy - 150} ${cx + 48} ${cy - 118}V${cy + 122}H${cx - 48}Z`} />
              {[-1, 1].flatMap((s) => [wheel(cx + s * 45, cy - 82, front * -s * 30), wheel(cx + s * 45, cy + 80, toe * -s * 30)])}
              <circle className="dot" cx={cx} cy={cy} r={4} />
              <g className="def" data-s={of("Mz")}><Arrow className="b" x1={cx} y1={nose} x2={cx + len(late.now)} y2={nose} /><Arrow className="a" x1={cx} y1={nose + 14} x2={cx + len(late.was)} y2={nose + 14} /></g>
            </g>
            <text x={0} y={52}>{gone ? "" : "← 往回转"}</text><text x={w} y={52} textAnchor="end">{gone ? "往外转 →" : ""}</text>
          </svg>
        </div>
  );
}
/** 两条线从 1° 和 0° 出发，合到一起；合到哪里，车就朝哪里 */
function Paths() {
  const toe = use((s) => s.toe), front = use((s) => s.front), now = course(toe, front), was = course(STOCK.r, STOCK.f), same = toe === STOCK.r && front === STOCK.f, deg = (rad: number) => rad / DEG;
  const shown = (run: Moment[]) => run.filter((m) => m.t < SHOWN + 1e-6), at = (run: Moment[], t: number) => run.find((m) => m.t > t - 1e-6)!, more = now.end >= was.end, high = more ? now : was, low = more ? was : now, name = (x: typeof now) => `${x === was ? "原始" : "现在"}最后 ${num(x.end, 2)}°`;
  return (
        <Plot label={`从 1 度开始，车头和车走的方向约 ${num(now.time, 1)} 秒对齐，停在离原来的方向 ${num(now.end, 2)} 度；原始停在 ${num(was.end, 2)} 度`} height={TALL} x={{ min: 0, max: SHOWN, ticks: [0, 0.5, 1, 1.5, 2], name: "被推歪以后（秒）", show: (x) => (x ? x.toFixed(1) : "0") }} y={{ min: 0, max: 2.2, ticks: [0, 0.5, 1, 1.5, 2], name: "离原来的方向（°）", show: (x) => (x % 1 ? x.toFixed(1) : `${x}`) }}>
          {({ X, Y }) => {
            const draw = (run: Moment[], of: (m: Moment) => number) => shown(run).map((m, i) => `${i ? "L" : "M"}${X(m.t).toFixed(1)} ${Y(deg(of(m))).toFixed(1)}`).join("");
            /** 字的底线放在 y。碰到刻度线就挪到线的上面或者下面 */
            const clear = (y: number, way: "up" | "down") => { const hit = [0.5, 1, 1.5, 2].map(Y).find((g) => g > y - 15 && g < y + 6); return hit === undefined ? y : way === "up" ? hit - 7 : hit + 17; };
            return <>
              <path className="line soft" d={`M${X(0)} ${Y(0)}H${X(SHOWN)}`} /><text x={X(SHOWN)} y={Y(0) - 9} textAnchor="end" className="dim">0° 是原来的方向</text>
              {([["b", now], ["a", was]] as const).map(([c, { run }]) => <g key={c}><path className={`line ${c} nose`} d={draw(run, (m) => m.nose)} /><path className={`line ${c} way`} d={draw(run, (m) => m.path)} /></g>)}
              <circle className="now" cx={X(SHOWN)} cy={Y(deg(at(now.run, SHOWN).nose))} r={6} /><circle className="was" cx={X(SHOWN)} cy={Y(deg(at(was.run, SHOWN).nose))} r={5} />
              <text x={X(0) + 6} y={clear(Y(Math.max(1, deg(at(now.run, 0.3).nose))) - 12, "up")}>车头</text><text x={X(0.12)} y={Y(0.3)}>车走的方向</text>
              {!same && <text x={X(SHOWN)} y={clear(Y(deg(at(high.run, SHOWN).nose)) - 14, "up")} textAnchor="end">{name(high)}</text>}<text x={X(SHOWN)} y={clear(Y(deg(at(low.run, 1.2).path)) + 24, "down")} textAnchor="end">{same ? `最后 ${num(was.end, 2)}°` : name(low)}</text>
            </>;
          }}
        </Plot>
  );
}
export function BackReads() {
  const toe = use((s) => s.toe), front = use((s) => s.front), M = (r: number, f: number) => righting(r, f, true), end = (r: number, f: number) => course(r, f).end;
  return <Reads><Read name={<>载荷搬完 {m`\vMz`}</>} was={`原始 ${num(M(STOCK.r, STOCK.f))}`}>{num(M(toe, front), 0, "N·m")}</Read><Read name="最后偏出去" was={`原始 ${num(end(STOCK.r, STOCK.f), 2)}°`}>{num(end(toe, front), 2)}°</Read><Read name="直道上多拖" was={`原始 ${num(price(STOCK.f, STOCK.r), 1)}`}>{num(price(front, toe), 1, "N")}</Read></Reads>;
}
