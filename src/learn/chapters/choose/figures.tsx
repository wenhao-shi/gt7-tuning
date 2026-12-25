import { useEffect, useId, useMemo, useState } from "react";
import { DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { num, pct, pts } from "../../kit/format.ts";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Rows } from "../../kit/Rows.tsx";
import { hands, useLearn, usePassed } from "../../state.ts";
import { AWAY, cornerOf, road, TRACK, type Piece } from "./lap.ts";
import { type Better, BETTER, carOf, cellsOf, change, column, ends, FAST_IN, FAST_MID, GOAL, LIGHT, lapOf, MOVES, predict, saved, type Set, SLOW_IN, trial, WAYS, worth } from "./model.ts";
import type { Hands } from "./start.ts";
import "./style.css";

const { use, put } = hands("choose");
const path = (p: (readonly [number, number])[]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const NAME = { slow: "低速弯", medium: "中速弯", fast: "高速弯" } as const, SHORT = { slow: "低速", medium: "中速", fast: "高速" } as const;
/** 每次只算一样，不卡住页面。返回已经算好几样 */
function useReady(count: number, make: (i: number) => void, key = "") {
  const [done, setDone] = useState({ key, n: 0 }), n = done.key === key ? done.n : 0;
  useEffect(() => { if (n >= count) return; const t = setTimeout(() => { make(n); setDone({ key, n: n + 1 }); }, 8); return () => clearTimeout(t); }, [n, count, key]);
  return n;
}

const shapes = new Map<readonly Piece[], ReturnType<typeof road>["at"]>();
const shapeOf = (track: readonly Piece[]) => { let r = shapes.get(track); if (!r) shapes.set(track, (r = road(track).at)); return r; };
/** 一段路：一个弯连同后面那条直道，从第 from 米到第 to 米。同一种弯不止一个时，按行进的先后编号 */
export function sections(track: readonly Piece[]) {
  let s = 0; const seen = { slow: 0, medium: 0, fast: 0 };
  return track.map(({ corner, after }) => {
    const c = cornerOf(corner), long = Math.round((c.angle * Math.PI * c.radius) / 180 + c.ease), from = s, no = ++seen[corner]; s += long + Math.round(after);
    return { name: track.filter((p) => p.corner === corner).length > 1 ? `${SHORT[corner]} ${no}` : SHORT[corner], from, long, to: s };
  });
}
/** 带子多宽，和写着的毫秒数成正比。最宽的一段是 most：比最急的弯在图上的半径窄一点，过弯时才不会压住自己 */
export const widths = (ms: readonly number[], most: number) => { const top = Math.max(...ms); return ms.map((x) => (Math.max(0, x) / top) * most); };
const TIGHT = Math.min(...(["slow", "medium", "fast"] as const).map((c) => cornerOf(c).radius));
/** 赛道的俯视图。一个弯连同后面的直道是一条带子，从头到尾一样宽。没有 ms 时只画路和弯的名字 */
export function Track({ track = TRACK, ms, label, tall = 400, mark }: { track?: readonly Piece[]; ms?: readonly number[]; label: string; tall?: number; /** 标出最长那条直道有多长 */ mark?: boolean }) {
  const [ref, w] = useWidth(), wide = w > 520, pad = wide ? 84 : 16, edge = wide ? 40 : 18;
  // 窄屏上把横着的赛道竖过来，图才够大
  const at = useMemo(() => { const at = shapeOf(track), size = (k: "x" | "y") => Math.max(...at.map((p) => p[k])) - Math.min(...at.map((p) => p[k])); return !wide && size("x") > 1.2 * size("y") ? at.map((p) => ({ x: p.y, y: -p.x })) : at; }, [track, wide]), n = at.length;
  const box = useMemo(() => { const xs = at.map((p) => p.x), ys = at.map((p) => p.y); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; }, [at]);
  const k = Math.min((w - 2 * pad) / box.w, ((wide ? tall : 560) - 2 * edge) / box.h), H = box.h * k + 2 * edge, ox = (w - box.w * k) / 2, X = (x: number) => ox + (x - box.x) * k, Y = (y: number) => H - edge - (y - box.y) * k, spot = (i: number) => { const p = at[(i + n) % n]!; return [X(p.x), Y(p.y)] as const; };
  const parts = sections(track), thick = ms && widths(ms, Math.min(14, 0.9 * TIGHT * k)), gap = 3 / k;
  const bands = parts.map(({ from, to }) => { const a = from + gap, b = to - gap, m = Math.ceil((b - a) / 3); return path(Array.from({ length: m + 1 }, (_, i) => spot(Math.round(a + ((b - a) * i) / m)))); });
  const tags = parts.map(({ name, from, long }, i) => {
    // 写在弯的外侧；窄屏上外侧放不下就写进里侧
    const [mx, my] = spot(from + Math.floor(long / 2)), [ax, ay] = spot(from), [bx, by] = spot(from + long), dx = mx - (ax + bx) / 2, dy = my - (ay + by) / 2, l = Math.hypot(dx, dy) || 1, inside = !wide && (dx < 0 ? mx < 80 : mx > w - 80), out = inside ? -26 : wide ? 26 : 22;
    return { name, x: mx + (dx / l) * out, y: my + (dy / l) * out + 5, left: (dx < 0) !== inside, ms: ms?.[i], up: inside ? (dy < 0 ? 0 : 18) : 9 };
  });
  const far = track.reduce((best, p, i) => (p.after > track[best]!.after ? i : best), 0), { to } = parts[far]!, half = to - Math.round(track[far]!.after / 2), [gx, gy] = spot(half), [hx, hy] = spot(half + 4), l = Math.hypot(hx - gx, hy - gy) || 1, ux = (hx - gx) / l, uy = (hy - gy) / l, nx = track[far]!.turn > 0 ? -uy : uy, ny = track[far]!.turn > 0 ? ux : -ux, off = wide ? 18 : -18;
  return (
    <div ref={ref}>
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={`${label}：${tags.map((t) => `${t.name}${t.ms === undefined ? "" : ` 省 ${t.ms.toFixed(0)} 毫秒`}`).join("，")}`}>
        <path className="road" d={`${path(Array.from({ length: Math.floor(n / 4) }, (_, i) => spot(i * 4)))}Z`} />
        {thick && <g className="band">{bands.map((d, i) => <path key={i} d={d} strokeWidth={thick[i]} />)}</g>}
        <Arrow className="soft" x1={gx + nx * off - ux * 17} y1={gy + ny * off - uy * 17} x2={gx + nx * off + ux * 17} y2={gy + ny * off + uy * 17} />
        {mark && <text x={gx + nx * off * 1.8} y={gy + ny * off * 1.8 + 5} textAnchor={Math.abs(nx) < 0.5 ? "middle" : nx * off > 0 ? "start" : "end"} className="dim">{track[far]!.after} m</text>}
        {tags.map((t, i) => <text key={i} y={t.ms === undefined ? t.y : t.y - t.up} textAnchor={t.left ? "end" : "start"}><tspan x={t.x} className="dim">{t.name}</tspan>{t.ms !== undefined && <tspan x={t.x} dy={18}>{t.ms.toFixed(0)} 毫秒</tspan>}</text>)}
      </svg>
    </div>
  );
}
const both = (parts: { corner: number; straight: number }[]) => parts.map((p) => p.corner + p.straight);

const WHAT: Record<Better, string> = { grip: "抓地", power: "功率", drag: "阻力" };
/** where：一样东西好 1%，省下的时间在赛道的哪里 */
export function Where() {
  const what = use((s) => s.what), open = useLearn((s) => s.guess["choose/where"] !== undefined), { parts, all } = worth(carOf(), what), corners = parts.reduce((t, p) => t + p.corner, 0);
  return (
    <>
      <Track mark ms={open ? both(parts) : undefined} label={open ? `${WHAT[what]}好 1%，每个弯连同后面的直道` : "赛道"} />
      <p className="key">{open ? "一条带子是一个弯连同后面的直道，旁边写着这一段一共省多少，省得越多带子越宽。三个按钮各有各的比例，宽窄只在同一张图里比" : "同一种弯按先后编号，箭头是行进方向"}</p>
      <div className="pick" role="group" aria-label="哪一样好 1%">{(Object.keys(BETTER) as Better[]).map((k) => <button key={k} type="button" aria-pressed={what === k} onClick={() => put({ what: k })}>{WHAT[k]}{k === "drag" ? "少" : "多"} 1%</button>)}</div>
      <Reads><Read name="一圈省">{all.toFixed(0)} 毫秒</Read><Read name="弯里省">{num(corners)} 毫秒</Read><Read name="直道上省">{(all - corners).toFixed(0)} 毫秒</Read></Reads>
    </>
  );
}

/** price：三种办法，平衡走到哪里，极限走到哪里 */
export function Price() {
  const all = Object.entries(WAYS).flatMap(([k, w]) => w.path.map((set, i) => ({ k, set, i }))), spot = (set: Set) => { const e = ends(carOf(set), "fast"); return [e.B, Math.min(e.f, e.r)] as const; };
  const ready = useReady(all.length, (i) => spot(all[i]!.set)), [b0, n0] = spot({}), line = { help: "line b", shift: "line", weaken: "line soft" } as const;
  return (
    <>
      <Plot label="高速弯。帮后轴，平衡每好一点极限高百分之一左右；挪，只高一半不到；削弱前轴，一点不高。过了零就不再涨" height={330} x={{ min: -7.5, max: 2.5, ticks: [-6, -4, -2, 0, 2], name: "高速弯弯中的平衡", show: (b) => pct(b / 100, 0) }} y={{ min: 1.56, max: 1.74, ticks: [1.6, 1.65, 1.7], name: "这个弯最多几个 g", show: (n) => n.toFixed(2) }}>
        {({ X, Y }) => <>
          <path className="mark" d={`M${X(0)} ${Y(1.56)}V${Y(1.73)}`} />
          {[1, 0.5].map((price) => <path key={price} className="line faint" d={`M${X(b0)} ${Y(n0)}L${X(0)} ${Y(n0 * (1 - (price * b0) / 100))}`} />)}
          {(Object.keys(WAYS) as (keyof typeof WAYS)[]).map((k) => { const p = all.slice(0, ready).filter((x) => x.k === k).map((x) => spot(x.set)); return <path key={k} className={line[k]} d={path(p.map(([b, n]) => [X(b), Y(n)] as const))} />; })}
          <text x={X(-2.9)} y={Y(1.688)} textAnchor="end">{WAYS.help.name}</text><text x={X(-3.71) + 9} y={Y(1.6226) + 9}>{WAYS.shift.name}</text><text x={X(-4.2)} y={Y(1.587)} className="dim">{WAYS.weaken.name}</text>
          <circle className="was" cx={X(b0)} cy={Y(n0)} r={5} />
        </>}
      </Plot>
      <p className="key"><i className="a dot" />原始设定<i className="b" />后下压力从 100% 加到 140%<i />防倾杆从 D3 / D4 拧到 D6 / D1<i style={{ borderColor: "#8791a5" }} />前下压力从 100% 减到 60%<span>两条虚的细线是照式子算的：每治好一点，极限高 1%，或者半个 1%。后一条只在两头各搬一半、只挪一点时才准</span></p>
    </>
  );
}

const FAMILY: Record<Hands["family"], { name: string; ids: (keyof Setup)[] }> = {
  bars: { name: "防倾杆", ids: ["arb.f", "arb.r"] }, springs: { name: "弹簧", ids: ["spring.f", "spring.r"] }, height: { name: "车高", ids: ["ride.f", "ride.r"] }, air: { name: "下压力", ids: ["aero.f", "aero.r"] }, brakes: { name: "刹车和松油门", ids: ["brake.front", "diff.brake"] },
};
const moveOf = (id: keyof Setup) => MOVES.find((m) => m.id === id)!;
const TALL = 2.6;
/** 两根轴一格一样长，“变得一样多”才正好是 45°。one 是一点多少像素，x 是横轴到几点为止 */
export const square = (w: number) => { const one = Math.min(w - 60, 334) / (2 * TALL); return { one, x: (w - 60) / 2 / one }; };
/** 名字写在哪里，才不压着斜线、轴和别的箭头。竖着走的几样写在纵轴的另一边 */
function tag(id: keyof Setup, x: number, y: number, x0: number) {
  switch (id) {
    case "arb.f": return { x: x + 12, y: y + 8 };
    case "spring.f": return { x: x + 10, y: y + 20 };
    case "arb.r": case "spring.r": return { x: x - 12, y: y - 6, textAnchor: "end" as const };
    case "brake.front": return { x, y: y - 12, textAnchor: "middle" as const };
    case "diff.brake": return { x: x0 + 8, y: y + 24 };
    default: return x > x0 ? { x: x0 - 8, y: y + 5, textAnchor: "end" as const } : { x: x0 + 8, y: y + 5 };
  }
}
/** plane：每个滑块动一步，车在两个抱怨的平面上往哪里走 */
export function Plane() {
  const [ref, w] = useWidth(), { one, x: side } = square(w), family = use((s) => s.family), ready = useReady(MOVES.length, (i) => column(MOVES[i]!.id)), lit = FAMILY[family].ids, known = MOVES.slice(0, ready);
  return (
    <div className="play" ref={ref}>
      <Plot label={`每个滑块动一步的方向。亮着的是${FAMILY[family].name}`} height={2 * TALL * one + 66} x={{ min: -side, max: side, ticks: Array.from({ length: 2 * Math.floor(side) + 1 }, (_, i) => i - Math.floor(side)), name: "低速弯入弯变几点", show: (b) => pts(b / 100, 0) }} y={{ min: -TALL, max: TALL, ticks: [-2, -1, 0, 1, 2], name: "高速弯弯中变几点", show: (b) => pts(b / 100, 0) }}>
        {({ X, Y }) => <>
          <path className="line faint" d={`M${X(-2.4)} ${Y(-2.4)}L${X(2.4)} ${Y(2.4)}`} />
          <path className="mark" d={`M${X(0)} ${Y(-TALL)}V${Y(TALL)}`} /><path className="mark" d={`M${X(-side)} ${Y(0)}H${X(side)}`} />
          {[...known].sort((a, b) => Number(lit.includes(a.id)) - Number(lit.includes(b.id))).map(({ id, name, step, unit }) => {
            const c = column(id), x = c[SLOW_IN]!, y = c[FAST_MID]!, on = lit.includes(id);
            return <g key={id}><Arrow className={on ? "b" : "soft quiet"} x1={X(0)} y1={Y(0)} x2={X(x)} y2={Y(y)} />{on && <text {...tag(id, X(x), Y(y), X(0))}>{name} +{step}{unit && (unit === "%" ? unit : ` ${unit}`)}</text>}</g>;
          })}
        </>}
      </Plot>
      <p className="key"><i className="b" />{FAMILY[family].name}<i style={{ borderColor: "#596172" }} />别的几家<i className="faint" />两种弯变得一样多</p>
      <div className="pick" role="group" aria-label="看哪一家">{(Object.keys(FAMILY) as Hands["family"][]).map((k) => <button key={k} type="button" aria-pressed={family === k} onClick={() => put({ family: k })}>{FAMILY[k].name}</button>)}</div>
    </div>
  );
}

/** pair 的两个滑块能走多远 */
export const AERO = { min: 90, max: 140, step: 5 }, BAR = { min: 2, max: 7, step: 1 };
/** 照列加，从头到尾能走到哪里。相加是直的，看四个角就够；往外凑到整格，完整计算的点也在里面 */
export function reach() {
  const b = cellsOf(carOf()), air = column("aero.r"), rod = column("arb.r"), at = (i: number, by: number) => {
    const all = [AERO.min, AERO.max].flatMap((a) => [BAR.min, BAR.max].map((r) => b[i]! + ((a - 100) / moveOf("aero.r").step) * air[i]! + (r - DEFAULT_SETUP["arb.r"]) * rod[i]!)), min = by * Math.floor(Math.min(...all) / by), max = by * Math.ceil(Math.max(...all) / by);
    return { min, max, ticks: Array.from({ length: Math.round((max - min) / by) + 1 }, (_, k) => min + k * by) };
  };
  return { x: at(SLOW_IN, 1), y: at(FAST_MID, 2) };
}
/** pair：两个箭头首尾相接。过了检查，再放上完整计算的那一点 */
export function Pair() {
  const aero = use((s) => s.aero), bar = use((s) => s.bar), passed = usePassed("choose/pair"), b = cellsOf(carOf()), air = column("aero.r"), rod = column("arb.r");
  const x = (aero - 100) / moveOf("aero.r").step, y = bar - DEFAULT_SETUP["arb.r"], from = [b[SLOW_IN]!, b[FAST_MID]!] as const, mid = [from[0] + x * air[SLOW_IN]!, from[1] + x * air[FAST_MID]!] as const, to = [mid[0] + y * rod[SLOW_IN]!, mid[1] + y * rod[FAST_MID]!] as const;
  const range = useMemo(reach, []), real = passed ? cellsOf(carOf({ "aero.r": aero, "arb.r": bar })) : undefined, say = (v: number) => pct(v / 100);
  return (
    <>
      <Plot label={`照列相加：低速弯入弯 ${say(to[0])}，高速弯弯中 ${say(to[1])}`} height={360} x={{ ...range.x, name: "低速弯入弯的平衡", show: (v) => pct(v / 100, 0) }} y={{ ...range.y, name: "高速弯弯中的平衡", show: (v) => pct(v / 100, 0) }}>
        {({ X, Y }) => <>
          <path className="mark" d={`M${X(from[0])} ${Y(range.y.min)}V${Y(range.y.max)}`} />
          <circle className="aim" cx={X(from[0])} cy={Y(GOAL)} r={13} /><text x={X(from[0]) - 20} y={Y(GOAL) + 5} textAnchor="end">走到这里</text>
          <Arrow className="b" x1={X(from[0])} y1={Y(from[1])} x2={X(mid[0])} y2={Y(mid[1])} /><Arrow x1={X(mid[0])} y1={Y(mid[1])} x2={X(to[0])} y2={Y(to[1])} />
          <circle className="was" cx={X(from[0])} cy={Y(from[1])} r={5} />
          {real && <circle className="now" cx={X(real[SLOW_IN]!)} cy={Y(real[FAST_MID]!)} r={5} />}
        </>}
      </Plot>
      <p className="key"><i className="a dot" />原始<i className="b" />后下压力<i />后防倾杆{real && <><i className="b dot" />完整计算</>}</p>
      <div className="sliders">
        <Range name="后下压力" value={aero} from={100} {...AERO} show={(v) => `${v}%`} onChange={(aero) => put({ aero })} />
        <Range name="后防倾杆" value={bar} from={DEFAULT_SETUP["arb.r"]} {...BAR} show={(v) => `D${v} / 7`} onChange={(bar) => put({ bar })} />
      </div>
      <Reads><Read name="低速弯入弯" was={real && `完整计算 ${say(real[SLOW_IN]!)}`}>{say(to[0])}</Read><Read name="高速弯弯中" was={real && `完整计算 ${say(real[FAST_MID]!)}`}>{say(to[1])}</Read></Reads>
    </>
  );
}

const MANY = 30, SIZES = [[0.1, "一成以内"], [0.2, "两成以内"], [0.4, "四成以内"]] as const;
/** trust：随手调三个滑块，照列加出来的和真正算出来的 */
export function Trust() {
  const size = use((s) => s.size), was = cellsOf(carOf()), spot = (no: number) => { const set = trial(no, size), guess = predict(set), now = cellsOf(carOf(set)); return [SLOW_IN, FAST_MID].map((i) => [guess[i]!, now[i]! - was[i]!] as const); };
  const ready = useReady(MANY, spot, String(size)), dots = useMemo(() => Array.from({ length: ready }, (_, i) => spot(i)).flat(), [ready, size]), off = dots.map(([a, b]) => Math.abs(a - b)).sort((a, b) => a - b), top = 16, cut = (v: number) => Math.max(-top, Math.min(top, v));
  return (
    <div className="play">
      <Plot label={`三个滑块各动全程的 ${size * 100}% 以内，照列相加和完整计算`} height={360} x={{ min: -top, max: top, ticks: [-15, -10, -5, 0, 5, 10, 15], name: "照列加出来变几点", show: (v) => pts(v / 100, 0) }} y={{ min: -top, max: top, ticks: [-15, -10, -5, 0, 5, 10, 15], name: "完整计算变几点", show: (v) => pts(v / 100, 0) }}>
        {({ X, Y }) => <><path className="line faint" d={`M${X(-top)} ${Y(-top)}L${X(top)} ${Y(top)}`} /><text x={X(12.5) - 30} y={Y(12.5) + 3} textAnchor="end" className="dim">完全一样</text>{dots.map(([a, b], i) => <circle key={i} className="try" cx={X(cut(a))} cy={Y(cut(b))} r={3.5} />)}</>}
      </Plot>
      <div className="pick" role="group" aria-label="每个滑块最多动全程的几成">{SIZES.map(([k, name]) => <button key={k} type="button" aria-pressed={size === k} onClick={() => put({ size: k })}>{name}</button>)}</div>
      <Reads><Read name="一半的点差不到">{off.length ? off[Math.floor(off.length / 2)]!.toFixed(2) : "…"} 点</Read><Read name="差得最多的">{off.length ? off.at(-1)!.toFixed(1) : "…"} 点</Read></Reads>
    </div>
  );
}

const PHASE = ["入弯", "弯中", "出弯"], CORNER = ["slow", "medium", "fast"] as const;
/** 小跑车的九格。算过一套以后，旁边写上现在是多少 */
function Nine({ now }: { now?: Set }) {
  const was = cellsOf(carOf({}, "light")), is = now && cellsOf(carOf(now, "light")), N = ({ v }: { v: number }) => <data value="cell">{pct(v / 100)}</data>;
  return (
    <table className="values nine"><thead><tr><th scope="col">平衡</th>{PHASE.map((p) => <th key={p} scope="col">{p}</th>)}</tr></thead>
      <tbody>{CORNER.map((c, r) => <tr key={c}><th scope="row">{NAME[c]}</th>{PHASE.map((p, i) => <td key={p}><N v={was[3 * r + i]!} />{is && <span> → <N v={is[3 * r + i]!} /></span>}</td>)}</tr>)}</tbody>
    </table>
  );
}
/** 小跑车的数据，和参考车并排 */
function Body() {
  const { body } = carOf(), rows: [string, string, string][] = [
    ["质量", `${LIGHT.mass} kg`, `${body.mass} kg`], ["前轴分到的重量", `${LIGHT.frontWeight * 100}%`, `${body.frontWeight * 100}%`], ["重心高", `${LIGHT.cgHeight} m`, `${body.cgHeight} m`], ["轴距，轮距", `${LIGHT.wheelbase}，${LIGHT.track} m`, `${body.wheelbase}，${body.track} m`],
    ["横摆惯量", `${LIGHT.yawInertia} kg·m²`, `${body.yawInertia} kg·m²`], ["发动机的力", `${LIGHT.power * 100}%`, "100%"], ["前、后下压力", `${LIGHT.down.f * 100}%，${LIGHT.down.r * 100}%`, "100%，100%"],
  ];
  return <details><summary>小跑车的数，都是假设的</summary><table className="values"><thead><tr><td /><th scope="col">小跑车</th><th scope="col">参考车</th></tr></thead><tbody>{rows.map(([name, a, b]) => <tr key={name}><th scope="row">{name}</th><td><data value="light">{a}</data></td><td><data value="ref">{b}</data></td></tr>)}</tbody></table></details>;
}
/** 猜之前就要看的：这辆车的数据、赛道、这辆车在这里的抓地值多少、九格的平衡 */
export function Given() {
  return <><Body /><Track track={AWAY} ms={both(worth(carOf({}, "light"), "grip", AWAY).parts)} tall={360} label="小跑车的抓地多 1%，每个弯连同后面的直道" /><p className="key">小跑车的抓地多 1%。一条带子是一个弯连同后面的直道，旁边写着这一段一共省多少，省得越多带子越宽</p></>;
}
const STEPS = [["前轴制动力", "brake.front", 3, "%"], ["前防倾杆", "arb.f", 1, " 档"], ["后防倾杆", "arb.r", 1, " 档"], ["加速灵敏度", "diff.accel", -6, " 级"]] as const;
/** 小跑车自己的列，只写高速弯入弯这一行 */
function Steps() {
  return (
    <table className="values"><thead><tr><th scope="col">小跑车，动一步</th><th scope="col">高速弯入弯</th></tr></thead>
      <tbody>{STEPS.map(([name, id, by, unit]) => <tr key={id}><th scope="row">{name} <data value="step">{pts(by / 100, 0)}{unit}</data></th><td><data value="column">{pts(change(id, by, "light")[FAST_IN]! / 100)}</data></td></tr>)}</tbody>
    </table>
  );
}
const same = (a: Set, b: Set) => JSON.stringify(a) === JSON.stringify(b);
/** stranger：四个滑块，先照列加出一格，再让完整计算跑一圈 */
export function Stranger() {
  const set = use((s) => s.set), tries = use((s) => s.tries), last = tries.at(-1), bet = use((s) => s.bet), [text, setText] = useState(""), field = useId(), typed = Number(text.replace(/[−－]/g, "-").replace(/[%\s+]/g, "")), mine = text.trim() && Number.isFinite(typed) ? typed : null, won = last && saved(carOf({}, "light"), carOf(last, "light"), AWAY), move = (id: keyof Setup) => (v: number) => put({ set: { ...set, [id]: v } }), stock = (id: keyof Setup) => ({ value: set[id]!, from: DEFAULT_SETUP[id], onChange: move(id) });
  const by = PHASE.map((_, i) => (won ? won.cells[i]! + won.cells[3 + i]! + won.cells[6 + i]! : 0)), say = (v: number) => pts(v / 100, 0), most = Math.max(60, ...by.map(Math.abs));
  return (
    <>
      <Nine now={last} />
      <Steps />
      <div className="sliders">
        <Range name="前轴制动力" {...stock("brake.front")} min={60} max={80} step={1} show={(v) => `${v}%`} /><Range name="加速灵敏度" {...stock("diff.accel")} min={5} max={60} step={1} show={(v) => `${v} 级`} />
        <Range name="前防倾杆" {...stock("arb.f")} min={1} max={6} step={1} show={(v) => `D${v} / 6`} /><Range name="后防倾杆" {...stock("arb.r")} min={1} max={7} step={1} show={(v) => `D${v} / 7`} />
      </div>
      <div className="bet"><label htmlFor={field}>高速弯入弯，我算是</label><input id={field} autoComplete="off" value={text} onChange={(e) => setText(e.currentTarget.value)} /><span>%</span>
        <button type="button" disabled={last ? same(last, set) : mine === null} onClick={() => { put({ tries: [...tries.filter((t) => !same(t, set)), set], bet: mine }); setText(""); }}>用完整计算跑一圈</button></div>
      <Reads><Read name="原来一圈">{lapOf(carOf({}, "light"), AWAY).time.toFixed(2)} 秒</Read><Read name="这一套">{won ? `${won.all >= 0 ? "快" : "慢"} ${Math.abs(won.all).toFixed(0)} 毫秒` : "还没有跑"}</Read>{last && bet !== null && <Read name="高速弯入弯" was={`你算的 ${pct(bet / 100)}`}>{pct(cellsOf(carOf(last, "light"))[FAST_IN]! / 100)}</Read>}</Reads>
      {won && <Rows label={PHASE.map((p, i) => `${p}省 ${by[i]!.toFixed(0)} 毫秒`).join("，")} min={-most * 1.25} max={most * 1.25} sides={["慢了", "快了"]} rows={["刹车和入弯", "弯中", "出弯和直道"].map((name, i) => ({ id: name, name, from: 0, to: by[i]!, say: `${say(by[i]!)} 毫秒` }))} />}
    </>
  );
}
