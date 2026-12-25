import type { ReactNode } from "react";
import { DEG } from "../../../engine/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { num } from "../../kit/format.ts";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Story } from "../../kit/Story.tsx";
import { TYRE } from "../../model/reference.ts";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { back, KNOCK } from "./back.ts";
import { TOE } from "./checks.ts";
import { bite, each, most, rear, rearLimit, WEIGHT } from "./pair.ts";
import { ACTS, ROD_VIEW, strokes, type Act } from "./rod.ts";
import "./style.css";

const { use, put } = hands("toe"), Rod3d = live(() => import("./Rod.tsx"));
const N = (x: number) => num(x, 0, "N"), sum = (x: { out: number; in: number }) => x.out + x.in, angle = (x: number) => num(x, 2, "").trim() + "°", signed = (x: number) => `${Math.round(x) > 0 ? "+" : ""}${N(x)}`;
const nameOf = (toe: number) => (Math.abs(toe) < 0.005 ? "平行" : `${toe > 0 ? "内束" : "外束"} ${Math.abs(toe).toFixed(2)}°`);

/** rod：在哪里，缩短，伸长 */
export const RodStory = ({ children }: { children: Record<Act, ReactNode> }) => (
  <Story id="toe/rod" acts={ACTS} note={(act) => (act === "where" ? "从上往下看车尾，上方是车头。红色的是束角拉杆，盖在它上面的上摆臂画成半透明。" : "灰线是车走的方向，白线是车轮朝着的方向。车轮实际只转了半度，画大了十六倍。")}
    picture={(act) => { const { label } = ACTS.find((a) => a.id === act)!; return <Rod3d className="stage3d" act={act} still={<Sketch view={ROD_VIEW} label={label} strokes={strokes(act)} />} />; }}>{children}</Story>
);

/** fight：直着开，和整根轴歪过去。力按真实的比例，角度画大了 */
export function Fight() {
  const [ref, w] = useWidth(), wide = w > 600, c = wide ? w / 2 : w, h = 250, cx = c / 2, y = 128, half = Math.min(82, c * 0.2), scale = Math.min(86, c * 0.2) / 2300, m = most(WEIGHT.r, 0);
  const panel = (title: string, al: number, tilt: number) => {
    const f = each(m, al * DEG, TOE * DEG), F = [f.in, f.out], show = [tilt - 9, tilt + 9];
    return (
      <svg key={title} width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label={`${title}：左轮往右推 ${N(-f.in)}，右轮往左推 ${N(f.out)}，合计 ${N(sum(f))}`}>
        <text x={0} y={14}>{title}</text>
        {[-1, 1].map((s, i) => { const x = cx + s * half, a = show[i]!, len = -F[i]! * scale; return (
          <g key={s}>
            <path className="way" d={`M${x} ${y + 62}V${y - 82}`} />
            <g transform={`rotate(${-a} ${x} ${y})`}><rect className="patch" x={x - 11} y={y - 32} width={22} height={64} rx={5} /><path className="aim" d={`M${x} ${y - 32}V${y - 66}`} /></g>
            <Arrow x1={x} y1={y} x2={x + len} y2={y} />
            <text x={x} y={y + 82} textAnchor="middle">{N(Math.abs(F[i]!))}</text>
          </g>); })}
        <text x={cx} y={h - 8} textAnchor="middle" className="dim">合计 {N(sum(f))}{al ? `，两轮平行时 ${N(sum(each(m, al * DEG, 0)))}` : ""}</text>
      </svg>
    );
  };
  return <div ref={ref} className={wide ? "side" : "side stacked"}>{panel("直着开", 0, 0)}{panel("整根轴歪过去 1°", 1, 14)}</div>;
}

const LIMIT = rearLimit(), PEAK = 0.6 * LIMIT;
/** 横向 n 个 g 时，束角让后轴多出多少 N */
const more = (n: number, toe: number) => { const r = rear(n); return sum(each(r.most, r.al, toe * DEG)) - sum(each(r.most, r.al, 0)); };
/** pair：两条曲线上的四个点；右边是合起来多出多少 */
export function Pair() {
  const toe = use((s) => s.toe), n = use((s) => s.n), passed = usePassed("toe/pair"), r = rear(n), al = r.al / DEG, now = each(r.most, r.al, toe * DEG), was = each(r.most, r.al, 0);
  const wheels = [{ id: "out", cap: r.most.out, at: al + toe, F: now.out, was: was.out }, { id: "in", cap: r.most.in, at: al - toe, F: now.in, was: was.in }] as const;
  return (
    <>
      <div className="pair">
        <Plot label={`后轴斜 ${angle(al)}，${nameOf(toe)}：外侧轮出 ${N(now.out)}，内侧轮出 ${N(now.in)}`} height={310} x={{ min: 0, max: 9, ticks: [0, 2, 4, 6, 8], name: "轮子自己的侧偏角（°）" }} y={{ min: 0, max: 8000, ticks: [0, 2000, 4000, 6000, 8000], name: "一个后轮的侧向力（N）" }}>
          {({ X, Y, curve }) => <>
            {wheels.map((v) => <g key={v.id}><path className={v.id === "out" ? "line" : "line soft"} d={curve((x) => v.cap * bite(x * DEG))} /><text x={X(9)} y={Y(v.cap) + (v.id === "out" ? -9 : 19)} textAnchor="end" className={v.id === "out" ? "" : "dim"}>{v.id === "out" ? "外侧轮" : "内侧轮"}</text></g>)}
            <path className="mark" d={`M${X(al)} ${Y(0)}V${Y(was.out)}`} />
            {wheels.map((v) => <g key={v.id}><circle className="was" cx={X(al)} cy={Y(v.was)} r={5} />{Math.abs(toe) > 0.005 && <circle className="now" cx={X(Math.max(0, v.at))} cy={Y(Math.max(0, v.F))} r={5} />}</g>)}
          </>}
        </Plot>
        <Plot label={passed ? `后轴多出的侧向力，在 ${num(PEAK, 2)} g 附近最多，直着开和极限时都接近零` : "算出来以后，这里会画出后轴一共多出多少"} height={310} x={{ min: 0, max: 1.5, ticks: [0, 0.5, 1, 1.5], name: "横向加速度（g）", show: (x) => (x ? x.toFixed(1) : "0") }} y={{ min: -450, max: 250, ticks: [-400, -200, 0, 200], name: "两个后轮合起来多出（N）", show: (x) => num(x) }}>
          {({ X, Y, curve }) => <>
            <path className="line a" d={`M${X(0)} ${Y(0)}H${X(1.5)}`} />
            {passed ? <>{Math.abs(toe) > 0.005 && <path className="line b" d={curve((x) => more(x, toe), 0.02, LIMIT - 0.001, 70)} />}<path className="mark" d={`M${X(LIMIT)} ${Y(-450)}V${Y(250)}`} /><text x={X(LIMIT) - 6} y={Y(-420)} textAnchor="end" className="dim">后轴用满</text><circle className="now" cx={X(n)} cy={Y(more(n, toe))} r={5} /></>
              : <text x={X(0.75)} y={Y(-150)} textAnchor="middle" className="dim">过了检查再画出来</text>}
          </>}
        </Plot>
      </div>
      <p className="key"><i className="a dot" />两个后轮平行<i className="b dot" />现在，{nameOf(toe)}</p>
      <div className="sliders">
        <Range name="横向加速度" value={n} min={0.1} max={1.43} step={0.01} show={(x) => `${x.toFixed(2)} g`} onChange={(n) => put({ n })} />
        <Range name="后束角" value={toe} from={0} min={-0.5} max={0.5} step={0.01} show={nameOf} onChange={(toe) => put({ toe })} />
      </div>
      <Reads>
        <Read name="外侧轮多出">{signed(now.out - was.out)}</Read><Read name="内侧轮多出">{signed(now.in - was.in)}</Read><Read name="后轴在几个 g 用满">{num(LIMIT, 2)}</Read>
        {passed && <Read name="合起来">{signed(more(n, toe))}</Read>}
      </Reads>
    </>
  );
}

/** back 左：车头歪了，前后两个力；右：回正的力矩，载荷搬之前和搬完以后 */
export function Back() {
  const toe = use((s) => s.toe), front = use((s) => s.front), passed = usePassed("toe/back"), [ref, w] = useWidth(320), set = { f: front * DEG, r: toe * DEG }, base = back({ f: 0, r: 0 }, true), t = passed ? set : { f: 0, r: 0 }, seen = passed ? { f: front, r: toe } : { f: 0, r: 0 };
  const h = 330, cx = w * 0.47, cy = 172, tilt = 12, F = back(t, true).F, k = 74 / 6000;
  const rows = [false, true].map((over) => ({ over, was: back({ f: 0, r: 0 }, over).M, now: back(t, over).M })), gone = rows[1]!.now < 0;
  const wheel = (x: number, y: number, a: number) => <rect key={`${x}${y}`} className="patch" x={x - 7} y={y - 15} width={14} height={30} rx={3} transform={`rotate(${a} ${x} ${y})`} />;
  return (
    <>
      <div className="pair">
        <div ref={ref}>
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`俯视：车头朝右歪了 1 度，前轴往右推 ${N(F.f)}，后轴往右推 ${N(F.r)}`}>
            <text x={0} y={14}>从上往下看，车头歪向右边</text>
            <Arrow x1={cx} y1={cy + 118} x2={cx} y2={cy - 138} className="soft" /><text x={cx + 9} y={cy - 126} className="dim">车还在往这边走</text>
            <g transform={`rotate(${tilt} ${cx} ${cy})`}>
              <rect className="body" x={cx - 36} y={cy - 100} width={72} height={200} rx={20} />
              {[-1, 1].flatMap((s) => [wheel(cx + s * 33, cy - 65, seen.f * -s * 14), wheel(cx + s * 33, cy + 60, seen.r * -s * 14)])}
              <circle className="dot" cx={cx} cy={cy} r={3.5} />
              <Arrow x1={cx} y1={cy - 65} x2={cx + F.f * k} y2={cy - 65} /><Arrow x1={cx} y1={cy + 60} x2={cx + F.r * k} y2={cy + 60} />
            </g>
            <text x={w} y={cy - 76} textAnchor="end">前轴</text><text x={w} y={cy - 58} textAnchor="end" className="dim">把车头推得更歪</text>
            <text x={w} y={cy + 100} textAnchor="end">后轴</text><text x={w} y={cy + 118} textAnchor="end" className="dim">把车头转回来</text>
          </svg>
        </div>
        <Plot label={rows.map((r) => `${r.over ? "载荷搬完" : "载荷还没搬"}：${num(r.now)} 牛米，原来 ${num(r.was)}`).join("；")} height={h} x={{ min: 0, max: 2, ticks: [], name: "" }} y={{ min: -950, max: 1500, ticks: [-400, 0, 400, 800, 1200], name: "回正的力矩（N·m），小于零就回不来", show: (x) => num(x) }}>
          {({ X, Y }) => <>
            {rows.map((r, i) => { const x = X(i + 0.5), b = 30; return (
              <g key={i}>{passed && <rect className="now" x={x - b} width={2 * b} y={Math.min(Y(0), Y(r.now))} height={Math.max(1, Math.abs(Y(r.now) - Y(0)))} />}
                <path className="line a" d={`M${x - b - 12} ${Y(r.was)}H${x + b + 12}`} /><text x={x} y={h - 20} textAnchor="middle" className="dim">{r.over ? "载荷搬完以后" : "载荷还没搬"}</text>
                {passed && <text x={x} y={r.now < 0 ? Y(r.now) + 18 : Math.min(Y(r.now), Y(r.was)) - 9} textAnchor="middle">{num(r.now)}</text>}</g>); })}
            <path className="base" stroke="#98a1b3" d={`M${X(0)} ${Y(0)}H${X(2)}`} />
          </>}
        </Plot>
      </div>
      <p className="key"><i className="a" />四个车轮都平行{passed && <><i className="b box" />现在：前 {nameOf(front)}，后 {nameOf(toe)}</>}</p>
      {passed && <div className="sliders">
        <Range name="后束角" value={toe} from={0} min={-0.5} max={0.5} step={0.01} show={nameOf} onChange={(toe) => put({ toe })} />
        <Range name="前束角" value={front} from={0} min={-0.5} max={0.5} step={0.01} show={nameOf} onChange={(front) => put({ front })} />
      </div>}
      <Reads><Read name="外侧后轮最多能出">{N(base.most.r.out)}</Read><Read name="内侧后轮最多能出">{N(base.most.r.in)}</Read><Read name="后轴现在歪">{num(KNOCK / DEG)}°，全滑是 {num(TYRE.full / DEG)}°</Read></Reads>
      <p className="say" role="status">{passed ? (gone ? "载荷搬完以后，力矩反了过来，车头会越歪越多。" : "力矩把车头转回去。") : "填对以后，这里会多出前后束角两个滑块，力矩跟着变。"}</p>
    </>
  );
}
