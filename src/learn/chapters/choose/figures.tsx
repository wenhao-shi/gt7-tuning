import { useEffect, useId, useMemo, useState } from "react";
import { DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { num, pct, pts } from "../../kit/format.ts";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Rows } from "../../kit/Rows.tsx";
import { hands, usePassed } from "../../state.ts";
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

const BIT = 6, shapes = new Map<readonly Piece[], ReturnType<typeof road>["at"]>();
const shapeOf = (track: readonly Piece[]) => { let r = shapes.get(track); if (!r) shapes.set(track, (r = road(track).at)); return r; };
/** 赛道的俯视图。带子的宽是每走一米省下几毫秒，前后 24 米取平均；数字是一个弯连同后面那条直道一共省几毫秒 */
export function Track({ track = TRACK, each, parts, label, tall = 400 }: { track?: readonly Piece[]; each: ArrayLike<number>; parts: { corner: number; straight: number }[]; label: string; tall?: number }) {
  const [ref, w] = useWidth(), at = shapeOf(track), n = at.length, wide = w > 520, pad = wide ? 62 : 34;
  const box = useMemo(() => { const xs = at.map((p) => p.x), ys = at.map((p) => p.y); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; }, [at]);
  const k = Math.min((w - 2 * pad) / box.w, (tall - 2 * 40) / box.h), H = box.h * k + 80, ox = (w - box.w * k) / 2, X = (x: number) => ox + (x - box.x) * k, Y = (y: number) => H - 40 - (y - box.y) * k;
  // 一小截一小截的圆头粗线。慢弯里带子比弯还宽，画成一整块会自己压出洞来
  const band = useMemo(() => Array.from({ length: Math.ceil(n / BIT) }, (_, i) => { let t = 0; for (let j = -12; j < 12; j++) t += each[(i * BIT + j + n) % n]!; const a = at[i * BIT]!, b = at[((i + 1) * BIT) % n]!; return { x1: X(a.x), y1: Y(a.y), x2: X(b.x), y2: Y(b.y), strokeWidth: Math.max(0, t / 24) * (wide ? 130 : 90) }; }), [at, each, w, H]);
  let s = 0;
  const tags = track.map((p, i) => {
    const c = cornerOf(p.corner), long = Math.round((c.angle * Math.PI * c.radius) / 180 + c.ease), mid = at[s + Math.floor(long / 2)]!, a = at[s]!, b = at[s + long]!; s += long + Math.round(p.after);
    // 数字写在弯的外侧：从两头连线的中点指向弯顶
    const dx = mid.x - (a.x + b.x) / 2, dy = mid.y - (a.y + b.y) / 2, l = Math.hypot(dx, dy) || 1, out = wide ? 30 : 24;
    return { x: X(mid.x) + (dx / l) * out, y: Y(mid.y) - (dy / l) * out + 5, left: dx < 0, name: SHORT[p.corner], ms: parts[i]!.corner + parts[i]!.straight };
  });
  const go = at[n - Math.round(track.at(-1)!.after * 0.55)]!, on = at[n - Math.round(track.at(-1)!.after * 0.55) + 1]!, ux = on.x - go.x, uy = on.y - go.y, ul = Math.hypot(ux, uy) || 1;
  return (
    <div ref={ref}>
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={`${label}：${tags.map((t) => `${t.name}弯 ${t.ms.toFixed(0)}`).join("，")}`}>
        <path className="road" d={`${path(at.filter((_, i) => i % 4 === 0).map((p) => [X(p.x), Y(p.y)] as const))}Z`} />
        <g className="band">{band.map((p, i) => <line key={i} {...p} />)}</g>
        <Arrow className="soft" x1={X(go.x)} y1={Y(go.y) + 22} x2={X(go.x) + (ux / ul) * 34} y2={Y(go.y) + 22 - (uy / ul) * 34} />
        {tags.map((t, i) => <text key={i} x={t.x} y={t.y} textAnchor={t.left ? "end" : "start"}>{wide && <tspan className="dim">{t.name} </tspan>}{t.ms.toFixed(0)}</text>)}
      </svg>
    </div>
  );
}

const WHAT: Record<Better, string> = { grip: "抓地", power: "功率", drag: "阻力" };
/** where：一样东西好 1%，省下的时间在赛道的哪里 */
export function Where() {
  const what = use((s) => s.what), { each, parts, all } = worth(carOf(), what), corners = parts.reduce((t, p) => t + p.corner, 0);
  return (
    <>
      <Track each={each} parts={parts} label={`${WHAT[what]}好 1%，每个弯连同后面的直道省几毫秒`} />
      <p className="key">带子越宽，那一段路省得越多。数字是一个弯连同后面的直道省几毫秒，箭头是行进方向</p>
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
/** plane：每个滑块动一步，车在两个抱怨的平面上往哪里走 */
export function Plane() {
  const family = use((s) => s.family), ready = useReady(MOVES.length, (i) => column(MOVES[i]!.id)), lit = FAMILY[family].ids, known = MOVES.slice(0, ready);
  return (
    <div className="play">
      <Plot label={`每个滑块动一步的方向。亮着的是${FAMILY[family].name}`} height={400} x={{ min: -2.6, max: 2.6, ticks: [-2, -1, 0, 1, 2], name: "低速弯入弯变几点", show: (b) => pts(b / 100, 0) }} y={{ min: -2.6, max: 2.6, ticks: [-2, -1, 0, 1, 2], name: "高速弯弯中变几点", show: (b) => pts(b / 100, 0) }}>
        {({ X, Y }) => <>
          <path className="line faint" d={`M${X(-2.4)} ${Y(-2.4)}L${X(2.4)} ${Y(2.4)}`} />
          <path className="mark" d={`M${X(0)} ${Y(-2.6)}V${Y(2.6)}`} /><path className="mark" d={`M${X(-2.6)} ${Y(0)}H${X(2.6)}`} />
          {[...known].sort((a, b) => Number(lit.includes(a.id)) - Number(lit.includes(b.id))).map(({ id, name, step, unit }) => {
            const c = column(id), x = c[SLOW_IN]!, y = c[FAST_MID]!, on = lit.includes(id), flat = Math.abs(y) < 0.1, second = id === "diff.brake";
            return <g key={id}><Arrow className={on ? "b" : "soft quiet"} x1={X(0)} y1={Y(0)} x2={X(x)} y2={Y(y)} />{on && <text x={flat ? (second ? X(0) + 8 : X(x)) : X(x) + (x > 0 ? 10 : -10)} y={Y(y) + (flat ? (second ? 24 : -12) : y > 0 ? 0 : 10)} textAnchor={flat ? (second ? "start" : "middle") : x > 0 ? "start" : "end"}>{name} +{step}{unit && (unit === "%" ? unit : ` ${unit}`)}</text>}</g>;
          })}
        </>}
      </Plot>
      <p className="key"><i className="b" />{FAMILY[family].name}<i style={{ borderColor: "#596172" }} />别的几家<i className="faint" />两种弯变得一样多</p>
      <div className="pick" role="group" aria-label="看哪一家">{(Object.keys(FAMILY) as Hands["family"][]).map((k) => <button key={k} type="button" aria-pressed={family === k} onClick={() => put({ family: k })}>{FAMILY[k].name}</button>)}</div>
    </div>
  );
}

/** pair：两个箭头首尾相接。过了检查，再放上完整计算的那一点 */
export function Pair() {
  const aero = use((s) => s.aero), bar = use((s) => s.bar), passed = usePassed("choose/pair"), b = cellsOf(carOf()), air = column("aero.r"), rod = column("arb.r");
  const x = (aero - 100) / moveOf("aero.r").step, y = bar - DEFAULT_SETUP["arb.r"], from = [b[SLOW_IN]!, b[FAST_MID]!] as const, mid = [from[0] + x * air[SLOW_IN]!, from[1] + x * air[FAST_MID]!] as const, to = [mid[0] + y * rod[SLOW_IN]!, mid[1] + y * rod[FAST_MID]!] as const;
  const real = passed ? cellsOf(carOf({ "aero.r": aero, "arb.r": bar })) : undefined, say = (v: number) => pct(v / 100);
  return (
    <>
      <Plot label={`照列相加：低速弯入弯 ${say(to[0])}，高速弯弯中 ${say(to[1])}`} height={360} x={{ min: 7, max: 14, ticks: [8, 9, 10, 11, 12, 13], name: "低速弯入弯的平衡", show: (v) => pct(v / 100, 0) }} y={{ min: -11.5, max: 4, ticks: [-10, -8, -6, -4, -2, 0, 2], name: "高速弯弯中的平衡", show: (v) => pct(v / 100, 0) }}>
        {({ X, Y }) => <>
          <path className="mark" d={`M${X(from[0])} ${Y(-11.5)}V${Y(4)}`} />
          <circle className="aim" cx={X(from[0])} cy={Y(GOAL)} r={13} /><text x={X(from[0]) - 20} y={Y(GOAL) + 5} textAnchor="end">走到这里</text>
          <Arrow className="b" x1={X(from[0])} y1={Y(from[1])} x2={X(mid[0])} y2={Y(mid[1])} /><Arrow x1={X(mid[0])} y1={Y(mid[1])} x2={X(to[0])} y2={Y(to[1])} />
          <circle className="was" cx={X(from[0])} cy={Y(from[1])} r={5} />
          {real && <circle className="now" cx={X(real[SLOW_IN]!)} cy={Y(real[FAST_MID]!)} r={5} />}
        </>}
      </Plot>
      <p className="key"><i className="a dot" />原始<i className="b" />后下压力<i />后防倾杆{real && <><i className="b dot" />完整计算</>}</p>
      <div className="sliders">
        <Range name="后下压力" value={aero} from={100} min={90} max={140} step={5} show={(v) => `${v}%`} onChange={(aero) => put({ aero })} />
        <Range name="后防倾杆" value={bar} from={DEFAULT_SETUP["arb.r"]} min={2} max={7} step={1} show={(v) => `D${v} / 7`} onChange={(bar) => put({ bar })} />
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
        {({ X, Y }) => <><path className="line faint" d={`M${X(-top)} ${Y(-top)}L${X(top)} ${Y(top)}`} /><text x={X(top - 3)} y={Y(top - 1)} textAnchor="end" className="dim">完全一样</text>{dots.map(([a, b], i) => <circle key={i} className="try" cx={X(cut(a))} cy={Y(cut(b))} r={3.5} />)}</>}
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
  return <table className="values"><caption>小跑车的数都是假设的</caption><thead><tr><td /><th scope="col">小跑车</th><th scope="col">参考车</th></tr></thead><tbody>{rows.map(([name, a, b]) => <tr key={name}><th scope="row">{name}</th><td><data value="light">{a}</data></td><td><data value="ref">{b}</data></td></tr>)}</tbody></table>;
}
/** 猜之前就要看的：这辆车的数据、赛道、这辆车在这里的抓地值多少、九格的平衡 */
export function Given() {
  const { each, parts } = worth(carOf({}, "light"), "grip", AWAY);
  return <><Body /><Track track={AWAY} each={each} parts={parts} tall={360} label="小跑车的抓地多 1%，每个弯连同后面的直道省几毫秒" /><p className="key">这辆小跑车的抓地多 1%：带子越宽，那一段路省得越多。数字是一个弯连同后面的直道省几毫秒</p></>;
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
      <div className="sliders">
        <Range name="前轴制动力" {...stock("brake.front")} min={60} max={80} step={1} show={(v) => `${v}%`} /><Range name="加速灵敏度" {...stock("diff.accel")} min={5} max={60} step={1} show={(v) => `${v} 级`} />
        <Range name="前防倾杆" {...stock("arb.f")} min={1} max={6} step={1} show={(v) => `D${v} / 6`} /><Range name="后防倾杆" {...stock("arb.r")} min={1} max={7} step={1} show={(v) => `D${v} / 7`} />
      </div>
      <Steps />
      <div className="bet"><label htmlFor={field}>高速弯入弯，我算是</label><input id={field} autoComplete="off" value={text} onChange={(e) => setText(e.currentTarget.value)} /><span>%</span>
        <button type="button" disabled={last ? same(last, set) : mine === null} onClick={() => { put({ tries: [...tries.filter((t) => !same(t, set)), set], bet: mine }); setText(""); }}>用完整计算跑一圈</button></div>
      <Reads><Read name="原来一圈">{lapOf(carOf({}, "light"), AWAY).time.toFixed(2)} 秒</Read><Read name="这一套">{won ? `${won.all >= 0 ? "快" : "慢"} ${Math.abs(won.all).toFixed(0)} 毫秒` : "还没有跑"}</Read>{last && bet !== null && <Read name="高速弯入弯" was={`你算的 ${pct(bet / 100)}`}>{pct(cellsOf(carOf(last, "light"))[FAST_IN]! / 100)}</Read>}</Reads>
      {won && <Rows label={PHASE.map((p, i) => `${p}省 ${by[i]!.toFixed(0)} 毫秒`).join("，")} min={-most * 1.25} max={most * 1.25} sides={["慢了", "快了"]} rows={["刹车和入弯", "弯中", "出弯和直道"].map((name, i) => ({ id: name, name, from: 0, to: by[i]!, say: `${say(by[i]!)} 毫秒` }))} />}
    </>
  );
}
