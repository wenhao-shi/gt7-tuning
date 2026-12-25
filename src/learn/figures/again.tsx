import { useEffect, useMemo, useState } from "react";
import { REF, simple, STEPS, STOCK, type Bars } from "../car.ts";
import { level } from "../checks.ts";
import { full, ladder, type CauseId } from "../gap.ts";
import { Range, Read, Reads, useWidth } from "../kit/controls.tsx";
import { m } from "../kit/math.tsx";
import { Plot } from "../kit/plot.tsx";
import { COUPE, EVERY, pct, pts, SWING } from "../numbers.ts";
import { put, useLearn } from "../state.ts";
import { Sliders } from "./arb.tsx";

const same = (x: Bars, y: Bars) => x.f === y.f && x.r === y.r, name = (b: Bars) => `D${b.f} / D${b.r}`;
export const CAUSE: Record<CauseId, string> = { links: "摆臂直接传走一份", squash: "轮胎也会被压扁", lean: "重心跟着歪出去", camber: "轮子立不直", push: "后轮还要推车", diff: "差速器", air: "下压力", toe: "束角" };

/** 图 3.1：从小模型出发，一件一件打开，平衡走到哪里 */
export function Gap() {
  const mine = useLearn((s) => s.bars), [own, setOwn] = useState(false), bars = own ? mine : STOCK, [ref, w] = useWidth();
  const { from, steps } = useMemo(() => ladder(bars), [bars]), lo = -8, hi = 11, wide = w > 520, L = wide ? 152 : 0, R = 62, X = (b: number) => L + ((b * 100 - lo) / (hi - lo)) * (w - L - R), H = wide ? 30 : 42, top = 30, h = top + (steps.length + 2) * H + 8;
  const rows = [{ id: "from", name: "小模型", b: from.balance, was: from.balance }, ...steps.map((s) => ({ id: s.id, name: CAUSE[s.id], b: s.balance, was: s.balance - s.by })), { id: "to", name: "完整计算", b: steps.at(-1)!.balance, was: steps.at(-1)!.balance }];
  return (
    <>
      {!same(mine, STOCK) && <div className="play"><div className="pick" role="group" aria-label="看哪一对防倾杆"><button type="button" aria-pressed={!own} onClick={() => setOwn(false)}>原始 {name(STOCK)}</button><button type="button" aria-pressed={own} onClick={() => setOwn(true)}>你在第二页留下的 {name(mine)}</button></div></div>}
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`平衡从 ${pct(from.balance)} 走到 ${pct(steps.at(-1)!.balance)}：${steps.map((s) => `${CAUSE[s.id]} ${pts(s.by)}`).join("，")}`}>
          <path className="mark" d={`M${X(0)} ${top - 8}V${h}`} /><text x={X(0) - 10} y={12} textAnchor="end" className="dim">← 后轴先滑</text><text x={X(0) + 10} y={12} className="dim">前轴先滑 →</text>
          {rows.map((r, i) => { const y = top + i * H + (wide ? 0 : 14), end = r.id === "from" || r.id === "to", a = Math.min(X(r.was), X(r.b)), b = Math.max(X(r.was), X(r.b)); return (
            <g key={r.id}>
              <text x={0} y={wide ? y + 17 : y - 3} className={end ? "" : "soft"}>{r.name}</text>
              {end ? <><path className="line" d={`M${X(r.b)} ${y + 2}v20`} /><text x={X(r.b) + 9} y={y + 17}>{pct(r.b)}</text></> : <><rect className="move" x={a} y={y + 5} width={Math.max(2, b - a)} height={14} /><text x={(r.b < r.was ? b : b) + 9} y={y + 17}>{pts(r.b - r.was)}</text></>}
              {i < rows.length - 1 && <path className="thin" d={`M${X(r.b)} ${y + (end ? 22 : 19)}V${y + H + 5}`} />}
            </g>); })}
        </svg>
      </div>
    </>
  );
}

/** 实验 3.2：横轴是小模型说会变多少，纵轴是完整计算真的变了多少 */
export function Retry() {
  const bars = useLearn((s) => s.bars), tries = useLearn((s) => s.tries), passed = useLearn((s) => s.passed.retry);
  const zero = simple(STOCK).balance, real = full(STOCK).balance, now = simple(bars), dot = (b: Bars) => ({ x: (simple(b).balance - zero) * 100, y: (full(b).balance - real) * 100 }), last = tries.at(-1), want = -real * 100;
  return (
    <>
      <Sliders bars={bars} onChange={(bars) => put({ bars })} />
      <Reads>
        <Read name="小模型：平衡" was={`${name(STOCK)} 是 ${pct(zero)}`}>{pct(now.balance)}</Read><Read name="小模型：变化">{pts(now.balance - zero)} 点</Read>
        <Read name="完整计算：平衡" was={last ? `算的是 ${name(last)}` : name(STOCK)}>{pct(last ? full(last).balance : real, 2)}</Read>
      </Reads>
      <button type="button" disabled={!!last && same(last, bars)} onClick={() => put({ tries: [...tries.filter((t) => !same(t, bars)), bars] })}>用完整计算算一次 {name(bars)}</button>
      <Plot label={`横轴是小模型说的变化，纵轴是完整计算的变化。已经算过 ${tries.length} 种`} height={330} x={{ min: -4, max: 4, ticks: [-4, -2, 0, 2, 4], name: "小模型说会变多少（点）", show: (x) => pts(x / 100, 0) }} y={{ min: -4, max: 4, ticks: [-4, -2, 0, 2, 4], name: "完整计算变了多少（点）", show: (x) => pts(x / 100, 0) }}>
        {({ X, Y }) => <>
          <rect className="goal" x={X(-4)} width={X(4) - X(-4)} y={Y(want + 0.25)} height={Y(want - 0.25) - Y(want + 0.25)} /><text x={X(-4) + 6} y={Y(want + 0.25) - 6} className="dim">要到这一条里</text>
          <path className="line faint" d={`M${X(-4)} ${Y(-4)}L${X(4)} ${Y(4)}`} /><text x={X(-3.3)} y={Y(-3.7)} className="dim">如果完全一样</text>
          {passed && EVERY.map((b) => { const { x, y } = dot(b); return <circle key={name(b)} className="all" cx={X(x)} cy={Y(y)} r={3}><title>{name(b)}</title></circle>; })}
          <circle className="was" cx={X(0)} cy={Y(0)} r={5} /><text x={X(0) + 10} y={Y(0) + 16}>{name(STOCK)}</text>
          {tries.map((b) => { const { x, y } = dot(b); return <g key={name(b)}><circle className="now" cx={X(x)} cy={Y(y)} r={5} /><text x={X(x) + (x > 2.4 ? -9 : 9)} y={Y(y) - 7} textAnchor={x > 2.4 ? "end" : "start"}>{name(b)}</text></g>; })}
          <path className="mark" d={`M${X((now.balance - zero) * 100)} ${Y(-4)}V${Y(4)}`} />
        </>}
      </Plot>
    </>
  );
}

const HS = Array.from({ length: 21 }, (_, i) => Math.round((0.46 + i * 0.01) * 100) / 100);
const reach = (h: number) => { const car = { ...COUPE, cgHeight: h }, soft = full({ f: 1, r: STOCK.r }, car), hard = full({ f: STEPS.f, r: STOCK.r }, car); return { by: (hard.balance - soft.balance) * 100, inner: hard.inner }; };
/** 实验 3.3 的后半：把重心一点点抬高，看前杆还能管多少 */
function Taller() {
  const cg = useLearn((s) => s.cg), [ready, setReady] = useState(0), now = reach(cg);
  // 每次只算一个点，不卡住页面
  useEffect(() => { if (ready >= HS.length) return; const t = setTimeout(() => { reach(HS[ready]!); setReady(ready + 1); }, 12); return () => clearTimeout(t); }, [ready]);
  return (
    <>
      <Plot label={`重心高 ${cg.toFixed(2)} 米时，前杆从最软到最硬能让平衡动 ${now.by.toFixed(1)} 点`} height={250} x={{ min: 0.46, max: 0.66, ticks: [0.46, 0.5, 0.54, 0.58, 0.62, 0.66], name: "轿跑的重心高（m）", show: (x) => x.toFixed(2) }} y={{ min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5], name: "前杆从 D1 到 D6，平衡动几点" }}>
        {({ X, Y }) => <><path className="line" d={HS.slice(0, ready).map((h, i) => `${i ? "L" : "M"}${X(h)} ${Y(reach(h).by)}`).join("")} /><circle className="now" cx={X(cg)} cy={Y(now.by)} r={6} /></>}
      </Plot>
      <Range name="把重心抬高" value={cg} from={COUPE.cgHeight} min={0.46} max={0.66} step={0.01} show={(x) => `${x.toFixed(2)} m`} onChange={(cg) => put({ cg })} />
      <Reads><Read name="前杆能让平衡动">{now.by.toFixed(1)} 点</Read><Read name="D6 时，内侧前轮还压着">{now.inner < 1 ? "离地了" : `${now.inner.toFixed(0)} N`}</Read></Reads>
    </>
  );
}
/** 两辆车的尺寸，猜之前就要看 */
export function Cars() {
  const cars = [{ name: "参考车", car: REF }, { name: "轿跑", car: COUPE }], cell = (f: (c: typeof REF) => string) => cars.map((c) => <td key={c.name}>{f(c.car)}</td>);
  return (
    <table className="cars"><thead><tr><td />{cars.map((c) => <th key={c.name} scope="col">{c.name}</th>)}</tr></thead><tbody>
      <tr><th scope="row">质量 {m`\vm`}</th>{cell((c) => `${c.mass} kg`)}</tr><tr><th scope="row">重心高 {m`\vh`}</th>{cell((c) => `${c.cgHeight.toFixed(2)} m`)}</tr>
      <tr><th scope="row">轮距 {m`\vT`}</th>{cell((c) => `${c.track.toFixed(2)} m`)}</tr><tr><th scope="row">前轴占的重量</th>{cell((c) => `${(c.frontWeight * 100).toFixed(0)}%`)}</tr>
    </tbody></table>
  );
}
/** 实验 3.3：同样的改动放到一辆没见过的车上 */
export function Stranger() {
  const passed = useLearn((s) => s.passed.stranger), [ref, w] = useWidth(), cars = [{ name: "参考车", car: REF, shown: true }, { name: "轿跑", car: COUPE, shown: !!passed }];
  const wide = w > 520, L = wide ? 150 : 0, X = (b: number) => L + ((b * 100 + 5) / 5.6) * (w - L - 12);
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={wide ? 170 : 220} viewBox={`0 0 ${w} ${wide ? 170 : 220}`} role="img" aria-label="同样的改动，两辆车的平衡各变多少">
          <text x={w - 12} y={12} textAnchor="end" className="dim">前杆 D{STOCK.f} → D{SWING.f}，后杆 D{STOCK.r} → D{SWING.r}，平衡变几点</text><path className="mark" d={`M${X(0)} 22V${wide ? 166 : 216}`} />
          {cars.flatMap(({ name, car, shown }, i) => [simple, full].map((f, j) => { const by = f(SWING, car).balance - f(STOCK, car).balance, y = (wide ? 32 : 46) + i * (wide ? 70 : 88) + j * (wide ? 28 : 38); return (
            <g key={name + j}><text x={0} y={wide ? y + 14 : y - 4} className={j ? "" : "soft"}>{name}：{j ? "完整计算" : "小模型"}</text>
              {shown ? <><rect className={j ? "move" : "move thinbar"} x={X(by)} y={y + 2} width={X(0) - X(by)} height={16} /><text x={X(by) - 8} y={y + 15} textAnchor="end">{pts(by)}</text></> : <text x={X(0) - 14} y={y + 15} textAnchor="end" className="dim">？</text>}</g>); }))}
        </svg>
      </div>
      {passed && <Taller />}
    </>
  );
}

/** 带着现在这一对档位去实验室 */
export function LabLink({ children }: { children: string }) {
  const { f, r } = useLearn((s) => s.bars);
  return <a href={`./#item=arb&arb.f=${f}&arb.r=${r}`}>{children}（{name({ f, r })}）</a>;
}
export const levels = () => EVERY.filter(level);
