import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { BOOK } from "../../book.ts";
import { Range, Read, Reads } from "../../kit/controls.tsx";
import { pct, pts } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { Plot } from "../../kit/plot.tsx";
import { Rows } from "../../kit/Rows.tsx";
import { CAUSE, ladder, type CauseId } from "../../model/gap.ts";
import { explained } from "../../model/grow.ts";
import { REF } from "../../model/reference.ts";
import { hands, usePassed } from "../../state.ts";
import { EVERY, nameOf, sameBars, simple, STEPS, STOCK, SWING, withBars, type Bars } from "../arb/index.ts";
import { Sliders } from "../arb/view.tsx";
import { COUPE, full } from "./model.ts";
import "./style.css";

const { m, pageName } = kit("again"), { use, put } = hands("again"), arb = hands("arb");
const useBars = () => arb.use((s) => s.bars), setBars = (bars: Bars) => arb.put({ bars });

/** gap：从小模型出发，一件一件打开，平衡走到哪里 */
export function Gap({ terms = BOOK.terms }: { terms?: typeof BOOK.terms }) {
  const mine = useBars(), [own, setOwn] = useState(false), bars = own ? mine : STOCK;
  const { from, steps } = useMemo(() => ladder(withBars(bars)), [bars]), end = steps.at(-1)!.balance, spot = (id: string, name: string, b: number) => ({ id, name, from: b * 100, to: b * 100, say: pct(b), tone: "line" as const });
  return (
    <>
      {!sameBars(mine, STOCK) && <div className="play"><div className="pick" role="group" aria-label="看哪一对防倾杆"><button type="button" aria-pressed={!own} onClick={() => setOwn(false)}>原始 {nameOf(STOCK)}</button><button type="button" aria-pressed={own} onClick={() => setOwn(true)}>你在{pageName("arb")}留下的 {nameOf(mine)}</button></div></div>}
      <Rows label={`平衡从 ${pct(from.balance)} 走到 ${pct(end)}：${steps.map((s) => `${CAUSE[s.id]} ${pts(s.by)}`).join("，")}`} min={-8} max={11} sides={["后轴先滑", "前轴先滑"]} joined
        rows={[spot("from", "小模型", from.balance), ...steps.map((s) => ({ id: s.id, name: CAUSE[s.id], from: (s.balance - s.by) * 100, to: s.balance * 100, say: pts(s.by) })), spot("to", "完整计算", end)]} />
      <Told terms={terms} bars={bars} />
    </>
  );
}
/** 哪几章已经替小模型补上了什么：它自己算出多少，完整计算是多少。一章也没有时不出现 */
function Told({ terms, bars }: { terms: typeof BOOK.terms; bars: Bars }) {
  const { from, rows, left } = useMemo(() => explained(terms, withBars(bars)), [terms, bars]);
  if (!rows.length) return null;
  const N = ({ children }: { children: string }) => <data value="told">{children}</data>;
  return (
    <table className="values"><caption>有一章专门讲的零件，换进小模型以后自己算出来的。先打开讲过的，再打开没讲的，所以和上图里的同一格不一定一样大。</caption>
      <thead><tr><th scope="col">讲它的一章</th><th scope="col">小模型<wbr />变几点</th><th scope="col">完整计算<wbr />变几点</th><th scope="col">小模型<wbr />走到</th></tr></thead>
      <tbody>
        <tr><th scope="row">小模型</th><td /><td /><td><N>{pct(from)}</N></td></tr>
        {rows.map((r) => <tr key={r.id}><th scope="row">{BOOK.has(r.id) ? <a href={`#${r.id}`}>{BOOK.page(r.id).short}</a> : r.id}</th><td><N>{pts(r.smallBy)}</N></td><td><N>{pts(r.realBy)}</N></td><td><N>{pct(r.small)}</N></td></tr>)}
        <tr><th scope="row">还没有<wbr />哪一章讲到的</th><td /><td><N>{pts(left)}</N></td><td /></tr>
      </tbody>
    </table>
  );
}
/** 这几件事由哪一章来讲：讲过了就给链接，还没有就写零件的名字 */
export function Owner({ causes, children, terms = BOOK.terms }: { causes: CauseId[]; children: ReactNode; terms?: typeof BOOK.terms }) {
  const by = terms.filter((t) => t.covers.some((c) => causes.includes(c)));
  return by.length ? <>{by.map((t, i) => <Fragment key={t.id}>{i > 0 && "，"}<a href={`#${t.id}`}>{BOOK.page(t.id).short}</a></Fragment>)}</> : <>{children}</>;
}

/** retry：横轴是小模型说会变多少，纵轴是完整计算真的变了多少 */
export function Retry() {
  const bars = useBars(), tries = use((s) => s.tries), passed = usePassed("again/retry");
  const zero = simple(STOCK).balance, real = full(STOCK).balance, now = simple(bars), dot = (b: Bars) => ({ x: (simple(b).balance - zero) * 100, y: (full(b).balance - real) * 100 }), last = tries.at(-1), want = -real * 100;
  return (
    <>
      <Sliders bars={bars} onChange={setBars} />
      <Reads>
        <Read name="小模型：平衡" was={`${nameOf(STOCK)} 是 ${pct(zero)}`}>{pct(now.balance)}</Read><Read name="小模型：变化">{pts(now.balance - zero)} 点</Read>
        <Read name="完整计算：平衡" was={last ? `算的是 ${nameOf(last)}` : nameOf(STOCK)}>{pct(last ? full(last).balance : real, 2)}</Read>
      </Reads>
      <button type="button" disabled={!!last && sameBars(last, bars)} onClick={() => put({ tries: [...tries.filter((t) => !sameBars(t, bars)), bars] })}>用完整计算算一次 {nameOf(bars)}</button>
      <Plot label={`横轴是小模型说的变化，纵轴是完整计算的变化。已经算过 ${tries.length} 种`} height={330} x={{ min: -4, max: 4, ticks: [-4, -2, 0, 2, 4], name: "小模型说会变多少（点）", show: (x) => pts(x / 100, 0) }} y={{ min: -4, max: 4, ticks: [-4, -2, 0, 2, 4], name: "完整计算变了多少（点）", show: (x) => pts(x / 100, 0) }}>
        {({ X, Y }) => <>
          <rect className="goal" x={X(-4)} width={X(4) - X(-4)} y={Y(want + 0.25)} height={Y(want - 0.25) - Y(want + 0.25)} />
          <path className="mark" d={`M${X((now.balance - zero) * 100)} ${Y(-4)}V${Y(4)}`} />
          <text x={X(-4) + 6} y={Y(want + 0.25) - 6} className="dim">要到这一条里</text>
          <path className="line faint" d={`M${X(-4)} ${Y(-4)}L${X(4)} ${Y(4)}`} /><text x={X(-3.3)} y={Y(-3.7)} className="dim">如果完全一样</text>
          {passed && EVERY.map((b) => { const { x, y } = dot(b); return <circle key={nameOf(b)} className="all" cx={X(x)} cy={Y(y)} r={3}><title>{nameOf(b)}</title></circle>; })}
          <circle className="was" cx={X(0)} cy={Y(0)} r={5} /><text x={X(0) + 10} y={Y(0) + 16}>{nameOf(STOCK)}</text>
          {/* 点都挨着斜线，左上方是空的。只写最近一次的名字，试多了也不会叠在一起 */}
          {tries.map((b) => { const { x, y } = dot(b), left = x < -2.4; return <g key={nameOf(b)}><circle className="now" cx={X(x)} cy={Y(y)} r={5}><title>{nameOf(b)}</title></circle>{b === last && !sameBars(b, STOCK) && <text x={X(x) + (left ? 9 : -9)} y={Y(y) + (left ? 18 : -9)} textAnchor={left ? "start" : "end"}>{nameOf(b)}</text>}</g>; })}
        </>}
      </Plot>
    </>
  );
}

const HS = Array.from({ length: 21 }, (_, i) => Math.round((0.46 + i * 0.01) * 100) / 100);
const reach = (h: number) => { const car = { ...COUPE, cgHeight: h }, soft = full({ f: 1, r: STOCK.r }, car), hard = full({ f: STEPS.f, r: STOCK.r }, car); return { by: (hard.balance - soft.balance) * 100, inner: hard.inner }; };
/** stranger 的后半：把重心一点点抬高，看前杆还能管多少 */
function Taller() {
  const cg = use((s) => s.cg), [ready, setReady] = useState(0), now = reach(cg);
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
/** stranger：同样的改动放到一辆没见过的车上 */
export function Stranger() {
  const passed = usePassed("again/stranger"), cars = [{ name: "参考车", car: REF, shown: true }, { name: "轿跑", car: COUPE, shown: passed }];
  const rows = cars.flatMap(({ name, car, shown }, i) => [simple, full].map((f, j) => {
    const by = (f(SWING, car).balance - f(STOCK, car).balance) * 100;
    return { id: `${i}${j}`, name: `${name}：${j ? "完整计算" : "小模型"}`, from: 0, to: shown ? by : 0, say: shown ? pts(by / 100) : "？", tone: j ? undefined : "quiet" as const, gap: i > 0 && !j };
  }));
  return (
    <>
      <p className="key">前杆 D{STOCK.f} → D{SWING.f}，后杆 D{STOCK.r} → D{SWING.r}，平衡变几点。{rows.some((r) => r.say === "？") && "轿跑的两条，算出来再显示"}</p>
      <Rows label="同样的改动，两辆车的平衡各变多少" min={-5} max={0} rows={rows} />
      {passed && <Taller />}
    </>
  );
}

/** 带着现在这一对档位去实验室 */
export function LabLink({ children }: { children: string }) {
  const { f, r } = useBars();
  return <a href={`./#item=arb&arb.f=${f}&arb.r=${r}`}>{children}（<data value="bars">{nameOf({ f, r })}</data>）</a>;
}
