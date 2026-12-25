import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { BOOK } from "../../book.ts";
import { Range, Read, Reads, useSeen, useWidth } from "../../kit/controls.tsx";
import { num, once, pct, pts } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { Plot } from "../../kit/plot.tsx";
import { Rows } from "../../kit/Rows.tsx";
import { at, CAUSE, CAUSES, engine, ladder, type CauseId } from "../../model/gap.ts";
import { explained } from "../../model/grow.ts";
import { REF } from "../../model/reference.ts";
import { hands, usePassed } from "../../state.ts";
import { EVERY, nameOf, sameBars, simple, STEPS, STOCK, SWING, withBars, type Bars } from "../arb/index.ts";
import { Sliders } from "../arb/view.tsx";
import { COUPE, doubted, DOUBTS, full, grouped, grown, HARD, ledger, pull, SETS, span } from "./model.ts";
import "./style.css";

const { m } = kit("again"), { use, put } = hands("again"), arb = hands("arb");
const useBars = () => arb.use((s) => s.bars), setBars = (bars: Bars) => arb.put({ bars });

/** 一件一件地算，算一小段歇一下，页面不会卡住。start 为真才开始；返回算完了几件 */
function useSlices(start: boolean, count: number, work: (i: number) => void, each = 1) {
  const [done, setDone] = useState(0);
  useEffect(() => { if (!start || done >= count) return; const t = setTimeout(() => { const to = Math.min(done + each, count); for (let i = done; i < to; i++) work(i); setDone(to); }, 12); return () => clearTimeout(t); }, [start, done, count, work, each]);
  return done;
}

/** 八件事各碰了小模型五项里的哪一项 */
const TOUCH: Record<CauseId, string> = { links: "前轴分几成", squash: "前轴分几成", lean: "一共搬多少", camber: "能出多少", push: "能出多少", diff: "要出多少", air: "压着多少", toe: "要出多少" };
/** 极限变高、变低，或者几乎没动。两根轴往同一边走时，动得多的那根画两个。高的实心朝上，低的空心朝下，不用看清尖头也分得开 */
function Way({ x, other }: { x: number; other: number }) { const small = 0.0005; if (Math.abs(x) < small) return <>—</>; const more = x * other > 0 && Math.abs(other) > small && Math.abs(x) > Math.abs(other); return <span className="way" role="img" aria-label={(x > 0 ? "升" : "降") + (more ? "得更多" : "")}>{(x > 0 ? "▲" : "▽").repeat(more ? 2 : 1)}</span>; }
/** 一本账：每件事碰了哪一项，两根轴的极限各往哪边走。先只给方向，读者自己说出正负，再看数 */
export function Eight() {
  const [open, setOpen] = useState(false), rows = useMemo(() => ledger(), []), N = ({ children }: { children: string }) => <data value="ledger">{children}</data>;
  return (
    <>
      <table className="values eight"><caption>{open ? "两根轴的极限各变百分之几。后轴减前轴，差不多就是平衡动的点数：正的推头，负的甩尾。" : "▲ 是这根轴的极限升高，▽ 是降低，两个表示动得更多。平衡那一列由你来说：后轴减前轴，是正还是负？"}</caption>
        <thead><tr><th scope="col">多算的一件事</th><th scope="col">碰了<wbr />哪一项</th><th scope="col">前轴<wbr />极限</th><th scope="col">后轴<wbr />极限</th><th scope="col">平衡<wbr />动几点</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id}><th scope="row">{CAUSE[r.id]}<small><Owner causes={[r.id]}>还没有讲到</Owner></small></th><td>{TOUCH[r.id]}</td><td>{open ? <N>{pct(r.f)}</N> : <Way x={r.f} other={r.r} />}</td><td>{open ? <N>{pct(r.r)}</N> : <Way x={r.r} other={r.f} />}</td><td>{open ? <N>{pts(r.by)}</N> : "？"}</td></tr>)}</tbody>
      </table>
      <p className="turn"><button type="button" aria-pressed={open} onClick={() => setOpen(!open)}>{open ? "收起数，再说一遍" : "八个正负都说完了，看数"}</button></p>
    </>
  );
}

/** gap：从小模型出发，一件一件打开，平衡走到哪里 */
export function Gap({ terms = BOOK.terms }: { terms?: typeof BOOK.terms }) {
  const mine = useBars(), [own, setOwn] = useState(false), bars = own ? mine : STOCK;
  const { from, steps } = useMemo(() => ladder(withBars(bars)), [bars]), end = steps.at(-1)!.balance, spot = (id: string, name: string, b: number) => ({ id, name, from: b * 100, to: b * 100, say: pct(b), tone: "line" as const });
  return (
    <>
      {!sameBars(mine, STOCK) && <div className="play"><div className="pick" role="group" aria-label="看哪一对防倾杆"><button type="button" aria-pressed={!own} onClick={() => setOwn(false)}>原始 {nameOf(STOCK)}</button><button type="button" aria-pressed={own} onClick={() => setOwn(true)}>你留下的 {nameOf(mine)}</button></div></div>}
      <Rows label={`平衡从 ${pct(from.balance)} 走到 ${pct(end)}：${steps.map((s) => `${CAUSE[s.id]} ${pts(s.by)}`).join("，")}`} min={-8} max={11} sides={["后轴先滑", "前轴先滑"]} joined aimed tied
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

/** order：差速器总是最后打开，它前面先打开哪几件由读者挑 */
export function Order() {
  const on = use((s) => s.on), { from, steps } = useMemo(() => ladder(at(), [...CAUSES.filter((c) => on.includes(c)), "diff"]), [on]), last = steps.at(-1)!;
  const spot = (id: string, name: string, b: number) => ({ id, name, from: b * 100, to: b * 100, say: pct(b), tone: "line" as const });
  return (
    <>
      <div className="pick switch" role="group" aria-label="在差速器之前先打开哪几件"><span>先打开这几件，再看差速器：</span>{CAUSES.filter((c) => c !== "diff").map((c) => <button key={c} type="button" aria-pressed={on.includes(c)} onClick={() => put({ on: on.includes(c) ? on.filter((x) => x !== c) : [...on, c] })}>{CAUSE[c]}</button>)}</div>
      <Rows label={`先打开 ${on.length} 件，再打开差速器，平衡动 ${pts(last.by)} 点，走到 ${pct(last.balance)}`} min={-8} max={16} sides={["后轴先滑", "前轴先滑"]} joined aimed tied
        rows={[spot("from", "小模型", from.balance), ...steps.map((s) => ({ id: s.id, name: CAUSE[s.id], from: (s.balance - s.by) * 100, to: s.balance * 100, say: pts(s.by), tone: s.id === "diff" ? "b" as const : undefined })), spot("to", "走到", last.balance)]} />
      <Reads><Read name="先打开了">{on.length} 件</Read><Read name="差速器这一步">{pts(last.by)} 点</Read><Read name="往哪边">{last.by < 0 ? "转向过度" : "转向不足"}</Read></Reads>
    </>
  );
}

/** 互相牵得最紧的几对，和为什么 */
const PAIRS: [CauseId, CauseId][] = [["push", "diff"], ["links", "squash"], ["squash", "diff"], ["links", "diff"], ["lean", "camber"]];
/** 全部组合都算过以后，再从里面取最小、最大和平均 */
const orders = once(() => ({ spans: CAUSES.map((c) => span(c)), pairs: PAIRS.map(([x, y]) => pull(x, y)) })), openSet = (i: number) => { engine(at(), SETS[i]!); };
/** pairs：每一步在所有先后里最小、最大是多少；哪几对互相牵得最紧 */
export function Pairs() {
  const [ref, seen] = useSeen("300px"), done = useSlices(seen, SETS.length, openSet, 6) >= SETS.length, all = done ? orders() : undefined, N = ({ children }: { children: string }) => <data value="pairs">{children}</data>;
  return (
    <div ref={ref}>
      <Spans rows={ledger().map((r) => ({ id: r.id, now: r.by * 100, ...(all && { lo: all.spans.find((s) => s.id === r.id)!.lo * 100, hi: all.spans.find((s) => s.id === r.id)!.hi * 100 }) }))} />
      <table className="values"><caption>两件事都打开时动的，减去各自单独打开时动的，剩下的就是互相牵的。另外六件开或者关，每种情况算一次{!done && "（正在算）"}</caption>
        <thead><tr><th scope="col">哪一对</th><th scope="col">平均牵几点</th><th scope="col">最小到最大</th></tr></thead>
        <tbody>{PAIRS.map(([x, y], i) => { const p = all?.pairs[i]; return <tr key={x + y}><th scope="row">{CAUSE[x]}，<wbr />{CAUSE[y]}</th><td>{p ? <N>{pts(p.mean)}</N> : "…"}</td><td>{p ? <N>{`${pts(p.lo)} 到 ${pts(p.hi)}`}</N> : "…"}</td></tr>; })}</tbody>
      </table>
    </div>
  );
}
/** 每件事一条灰带，从最小到最大；竖线是按图里原来的次序打开时的数 */
function Spans({ rows }: { rows: { id: CauseId; now: number; lo?: number; hi?: number }[] }) {
  const [ref, w] = useWidth(), wide = w > 520, left = wide ? 152 : 0, right = wide ? 100 : 1, H = wide ? 30 : 46, top = 30, min = -10, max = 5, X = (v: number) => left + ((v - min) / (max - min)) * (w - left - right), h = top + rows.length * H + 4;
  return (
    <div ref={ref}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`八件事各自最小动几点、最大动几点：${rows.map((r) => (r.lo === undefined ? CAUSE[r.id] : `${CAUSE[r.id]} ${num(r.lo, 1)} 到 ${num(r.hi!, 1)}`)).join("，")}`}>
        <path className="mark" d={`M${X(0)} ${top - 6}V${h - 4}`} />
        <text x={X(0) - 10} y={12} textAnchor="end" className="dim">← 往后轴先滑</text><text x={X(0) + 10} y={12} className="dim">往前轴先滑 →</text>
        {rows.map((r, i) => { const y = top + i * H, bar = y + (wide ? 7 : 22); return (
          <g key={r.id}>
            {r.lo !== undefined && <rect className="move thinbar" x={X(r.lo)} y={bar} width={Math.max(2, X(r.hi!) - X(r.lo))} height={14} />}
            <path className="line" d={`M${X(r.now)} ${bar - 3}v20`} />
            <text x={0} y={wide ? y + 19 : y + 14} className="soft">{CAUSE[r.id]}</text>
            <text x={w} y={wide ? y + 19 : y + 14} textAnchor="end">{r.lo === undefined ? "正在算" : `${pts(r.lo / 100)} 到 ${pts(r.hi! / 100)}`}</text>
          </g>); })}
      </svg>
    </div>
  );
}

/** 两根杆从一头调到另一头，平衡动几点；八件事一件一件打开，这个数怎么变 */
export function Swing() {
  const rows = useMemo(() => {
    const hard = ladder(withBars(HARD)), soft = ladder(withBars(SWING)), by = (id: CauseId) => { const i = CAUSES.indexOf(id); return hard.steps[i]!.by - soft.steps[i]!.by; }, big: CauseId[] = ["squash", "camber", "diff"], rest = CAUSES.filter((c) => !big.includes(c));
    return [{ name: "小模型", say: num((hard.from.balance - soft.from.balance) * 100, 1) }, ...big.map((c) => ({ name: CAUSE[c], say: pts(by(c)) })), { name: "另外五件，加起来", say: pts(rest.reduce((s, c) => s + by(c), 0)) }, { name: "完整计算", say: num((hard.steps.at(-1)!.balance - soft.steps.at(-1)!.balance) * 100, 1) }];
  }, []);
  return <table className="values"><caption>两根杆从 <data value="bars">{nameOf(SWING)}</data> 调到 <data value="bars">{nameOf(HARD)}</data>，平衡动几点</caption><thead><tr><th scope="col">算到哪里</th><th scope="col">动几点</th></tr></thead><tbody>{rows.map((r) => <tr key={r.name}><th scope="row">{r.name}</th><td><data value="swing">{r.say}</data></td></tr>)}</tbody></table>;
}
/** 同一个改动放到两辆车上：小模型说多少，八件事分三组各改掉多少，最后剩多少 */
export function Groups() {
  const [a, b] = useMemo(() => [grouped(REF), grouped(COUPE)], []), rows = [{ name: "完整计算，八件全关", x: a.from, y: b.from }, ...a.by.map((r, i) => ({ name: r.name, x: r.by, y: b.by[i]!.by })), { name: "完整计算", x: a.to, y: b.to }];
  return <table className="values"><caption>前杆调到最软，后杆调到最硬，平衡动几点</caption><thead><tr><th scope="col">算到哪里</th><th scope="col">参考车</th><th scope="col">轿跑</th></tr></thead><tbody>{rows.map((r) => <tr key={r.name}><th scope="row">{r.name}</th><td><data value="groups">{pts(r.x)}</data></td><td><data value="groups">{pts(r.y)}</data></td></tr>)}</tbody></table>;
}
/** 没有实测的几个数换到合理范围的一头，两个结论各变成什么样 */
export function Doubts() {
  const rows = useMemo(() => DOUBTS.map((x) => ({ name: x.name, ...doubted(x) })), []);
  return <table className="values"><caption>每次只换一样，用完整计算重算中速弯。最后一列是两根杆从 <data value="bars">{nameOf(SWING)}</data> 调到 <data value="bars">{nameOf(HARD)}</data></caption><thead><tr><th scope="col">假设换成</th><th scope="col">现在的平衡</th><th scope="col">两根杆能动几点</th></tr></thead><tbody>{rows.map((r) => <tr key={r.name}><th scope="row"><data value="doubt">{r.name}</data></th><td><data value="doubt">{pct(r.balance)}</data></td><td><data value="doubt">{num(r.swing * 100, 1)}</data></td></tr>)}</tbody></table>;
}

const warm = (i: number) => { full(EVERY[i]!); grownAt(EVERY[i]!); }, kept = new Map<string, number>();
/** 长大以后的小模型，算过就记住 */
function grownAt(b: Bars) { const k = nameOf(b); let x = kept.get(k); if (x === undefined) kept.set(k, (x = grown(b))); return x; }
/** retry：横轴是小模型说会变多少，纵轴是完整计算真的变了多少 */
export function Retry() {
  const bars = useBars(), tries = use((s) => s.tries), passed = usePassed("again/retry");
  const zero = simple(STOCK).balance, real = full(STOCK).balance, now = simple(bars), dot = (b: Bars) => ({ x: (simple(b).balance - zero) * 100, y: (full(b).balance - real) * 100 }), last = tries.at(-1), want = -real * 100;
  const ready = useSlices(passed, EVERY.length, warm, 2), shown = EVERY.slice(0, ready);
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
          <text x={(now.balance - zero) * 100 < -1.5 && X((now.balance - zero) * 100) < X(-4) + 92 ? X((now.balance - zero) * 100) + 8 : X(-4) + 6} y={Y(want + 0.25) - 6} className="dim">要到这一条里</text>
          <path className="line faint" d={`M${X(-4)} ${Y(-4)}L${X(4)} ${Y(4)}`} /><text x={X(4)} y={Y(4) - 6} textAnchor="end" className="dim">如果完全一样</text>
          {passed && shown.map((b) => { const { x, y } = dot(b); return <circle key={nameOf(b)} className="all" cx={X(x)} cy={Y(y)} r={3}><title>{nameOf(b)}</title></circle>; })}
          {passed && shown.map((b) => <circle key={`g${nameOf(b)}`} className="grown" cx={X((grownAt(b) - grownAt(STOCK)) * 100)} cy={Y(dot(b).y)} r={3.5}><title>{nameOf(b)}</title></circle>)}
          <circle className="was" cx={X(0)} cy={Y(0)} r={5} />{(() => { const line = X((now.balance - zero) * 100) - X(0), left = line > -4 || line < -66; return <text x={X(0) + (left ? -10 : 10)} y={Y(0) + (left ? -10 : 18)} textAnchor={left ? "end" : "start"}>{nameOf(STOCK)}</text>; })()}
          {/* 点都挨着斜线，左上方和右下方是空的。名字放在那里，用一根细线连着；竖线挡在左边就放右边。只写最近一次的，试多了也不会叠在一起 */}
          {tries.map((b) => {
            const { x, y } = dot(b), cx = X(x), cy = Y(y), line = X((now.balance - zero) * 100), left = cx - 86 > X(-4) && !(line > cx - 86 && line < cx - 6), side = left ? -1 : 1;
            return <g key={nameOf(b)}>{b === last && !sameBars(b, STOCK) && <><path className="thin tied" d={`M${cx} ${cy}l${side * 20} ${side * 22}`} /><text x={cx + side * 24} y={cy + (left ? -24 : 30)} textAnchor={left ? "end" : "start"}>{nameOf(b)}</text></>}<circle className="now" cx={cx} cy={cy} r={5}><title>{nameOf(b)}</title></circle></g>;
          })}
        </>}
      </Plot>
      {passed && <p className="key"><i className="dot all" />最早的小模型<i className="dot grown" />八件事都换进来以后<span>每种颜色 {EVERY.length} 个点，一种档位一个</span></p>}
    </>
  );
}

const HS = Array.from({ length: 21 }, (_, i) => Math.round((0.46 + i * 0.01) * 100) / 100);
const reach = (h: number) => { const car = { ...COUPE, cgHeight: h }, soft = full({ f: 1, r: STOCK.r }, car), hard = full({ f: STEPS.f, r: STOCK.r }, car); return { by: (hard.balance - soft.balance) * 100, inner: hard.inner }; };
/** stranger 的后半：把重心一点点抬高，看前杆还能管多少 */
export function Taller() {
  const cg = use((s) => s.cg), [ready, setReady] = useState(0), now = reach(cg);
  // 每次只算一个点，不卡住页面
  useEffect(() => { if (ready >= HS.length) return; const t = setTimeout(() => { reach(HS[ready]!); setReady(ready + 1); }, 12); return () => clearTimeout(t); }, [ready]);
  return (
    <>
      <Plot label={`重心高 ${cg.toFixed(2)} 米时，前杆从最软到最硬能让平衡动 ${now.by.toFixed(1)} 点`} height={250} x={{ min: 0.45, max: 0.66, ticks: [0.46, 0.5, 0.54, 0.58, 0.62, 0.66], name: "轿跑的重心高（m）", show: (x) => x.toFixed(2) }} y={{ min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5], name: "前杆从 D1 到 D6，平衡动几点" }}>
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
    </>
  );
}

/** 带着现在这一对档位去实验室 */
export function LabLink({ children }: { children: string }) {
  const { f, r } = useBars();
  return <a href={`./#item=arb&arb.f=${f}&arb.r=${r}`}>{children}（<data value="bars">{nameOf({ f, r })}</data>）</a>;
}
