import { useEffect } from "react";
import { Read, Reads } from "../../kit/controls.tsx";
import { Art, line, Show } from "../../kit/draw.tsx";
import { num, once, pct, pts } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { Plot } from "../../kit/plot.tsx";
import { Cell } from "../../kit/room.tsx";
import { during, since } from "../../kit/scrub.ts";
import { CAUSE, CAUSES, ladder, type CauseId } from "../../model/gap.ts";
import { hands, useLearn } from "../../state.ts";
import { EVERY, nameOf, sameBars, simple, STOCK, SWING, withBars, type Bars } from "../arb/index.ts";
import { Sliders } from "../arb/view.tsx";
import { dash, Mark, of } from "./car.tsx";
import { ends, full, grown, HARD } from "./model.ts";

/* 防倾杆：小模型错了一整段，动一下的方向和大小对不对 */
const { m } = kit("again"), { use, put } = hands("again"), arb = hands("arb");

/** 两根杆只有一对档位：进来时接着防倾杆那一章留下的，这里动了也写回去。画在这一章里的每个实验都读自己手上的 */
export function Carry() {
  useEffect(() => {
    const own = () => (useLearn.getState().hands.again as { bars: Bars }).bars, theirs = () => (useLearn.getState().hands.arb as { bars: Bars }).bars;
    if (!sameBars(own(), theirs())) put({ bars: theirs() });
    return useLearn.subscribe(() => { if (!sameBars(own(), theirs())) arb.put({ bars: own() }); });
  }, []);
  return null;
}
const all = once(() => EVERY.map((b) => ({ b, small: simple(b).balance, real: full(b).balance }))), zero = once(() => ({ small: simple(STOCK).balance, real: full(STOCK).balance }));
/** offset：每一种档位，小模型和完整计算各说平衡是多少 */
export function Offset() {
  const X = (i: number) => 90 + i * 14.6, Y = (b: number) => 330 - b * 100 * 27, list = [...all()].sort((a, b) => a.small - b.small);
  return (
    <Art label="四十二种档位按小模型的平衡从小到大排开。完整计算的每一个都比小模型低八到九个点，两排点差不多平行">
      <g className="axis">{[-4, 0, 4, 8].map((v) => <g key={v}><path d={line([76, Y(v / 100)], [704, Y(v / 100)])} /><text x={68} y={Y(v / 100) + 7} textAnchor="end">{pts(v / 100, 0)}</text></g>)}</g>
      <path className="even" d={line([76, Y(0)], [704, Y(0)])} />
      {list.map(({ b, small, real }, i) => <g key={nameOf(b)}><path className="faint" d={line([X(i), Y(small)], [X(i), Y(real)])} /><circle className="light" cx={X(i)} cy={Y(small)} r={5} /><circle className="now" cx={X(i)} cy={Y(real)} r={6} /></g>)}
      <text x={90} y={Y(0) - 12} className="dim clear">↑ 车头先滑</text><text x={90} y={Y(0) + 32} className="dim clear">↓ 车尾先滑</text><text x={90} y={Y(0.088)}>最早的小模型</text><text x={90} y={Y(-0.064)}>完整计算</text><Mark s="B" at={[76, 34]} say="平衡，单位是百分点" /><text x={704} y={576} textAnchor="end" className="dim">全部档位，按小模型从小到大排 →</text>
    </Art>
  );
}

export const RetryKnobs = () => <Sliders bars={use((s) => s.bars)} onChange={(bars) => put({ bars })} letters={{ f: { of: of("Kbf"), name: m`\vKbf` }, r: { of: of("Kbr"), name: m`\vKbr` } }} />;
/** retry：横轴是小模型说会变多少，纵轴是完整计算变了多少；下面是两根轴的极限 */
export function Retry() {
  const bars = use((s) => s.bars), z = zero(), now = { x: (simple(bars).balance - z.small) * 100, y: (full(bars).balance - z.real) * 100 }, want = -z.real * 100, e = ends(full(bars)), e0 = ends(full(STOCK)), W = (n: number) => 190 + (n - 1.42) * 4100, same = sameBars(bars, STOCK), low = now.y < 0;
  return (
    <>
      <Plot label={`${nameOf(bars)}：小模型说变 ${pts(now.x / 100)} 点，完整计算变 ${pts(now.y / 100)} 点`} height={390} x={{ min: -3.5, max: 4, ticks: [-3, -2, -1, 0, 1, 2, 3, 4], name: "小模型说平衡变几点", show: (x) => pts(x / 100, 0) }} y={{ min: -3.5, max: 4, ticks: [-3, -2, -1, 0, 1, 2, 3, 4], name: "完整计算里变几点", show: (x) => pts(x / 100, 0) }}>
        {({ X, Y }) => <>
          <rect className="goal" x={X(-3.5)} width={X(4) - X(-3.5)} y={Y(want + 0.25)} height={Y(want - 0.25) - Y(want + 0.25)} /><text x={X(-3.5) + 8} y={Y(want + 0.25) - 8}>到这一条，两头一起滑</text>
          <path className="line faint" d={`M${X(-3.5)} ${Y(-3.5)}L${X(4)} ${Y(4)}`} /><text x={X(3.35)} y={Y(3.6)} textAnchor="end" className="dim">如果完全一样</text>
          {all().map(({ b, small, real }) => <circle key={nameOf(b)} className="all" cx={X((small - z.small) * 100)} cy={Y((real - z.real) * 100)} r={3.5}><title>{nameOf(b)}</title></circle>)}
          {!same && <><path className="mark" d={`M${X(now.x)} ${Y(0)}V${Y(now.y)}H${X(0)}`} /></>}
          <circle className="was" cx={X(0)} cy={Y(0)} r={6} /><text x={X(0) + (low ? -10 : 12)} y={Y(0) + (low ? -12 : 22)} textAnchor={low ? "end" : "start"}>原始 {nameOf(STOCK)}</text>
          <circle className="now" cx={X(now.x)} cy={Y(now.y)} r={6} />{!same && <text x={X(now.x) + (now.x > 2 ? -14 : 14)} y={Y(now.y) + (now.x > 2 ? -10 : 24)} textAnchor={now.x > 2 ? "end" : "start"}>{nameOf(bars)}</text>}
        </>}
      </Plot>
      <div className="sheet strip"><Cell wide={1} tall={150}><Art h={176} label={`前轴 ${e.f.toFixed(3)} g 用满，后轴 ${e.r.toFixed(3)} g 用满`}>
        {([["前轴", e.f, e0.f, "nf"], ["后轴", e.r, e0.r, "nr"]] as const).map(([name, n, n0, s], i) => { const y = 40 + i * 58; return <g key={s}><Mark s={s} at={[0, y + 27]} before={`${name} `} /><rect className="track" x={120} y={y + 4} width={480} height={30} /><rect className={same ? (i ? "rear" : "front") : "more"} x={120} y={y + 8} width={W(n) - 120} height={22} /><path className="line a" d={line([W(n0), y - 2], [W(n0), y + 40])} /><text x={720} y={y + 27} textAnchor="end">{n.toFixed(3)} g</text></g>; })}
        <text x={120} y={24} className="dim">完整计算：几个 g 时用满，短的先滑</text>{dash([W(Math.min(e.f, e.r)), 36], [W(Math.min(e.f, e.r)), 150])}
      </Art></Cell></div>
      <p className="key"><i className="a" />原始<i className="b" />现在<i className="dot all" />全部 {EVERY.length} 种档位</p>
    </>
  );
}
export function RetryReads() {
  const bars = use((s) => s.bars), z = zero(), s = simple(bars).balance, r = full(bars);
  return <Reads><Read name="小模型说平衡变" was={`到 ${pct(s)}`}>{pts(s - z.small)} 点</Read><Read name="完整计算里变" was={`到 ${pct(r.balance, 2)}`}>{pts(r.balance - z.real)} 点</Read><Read name="整车的极限" was={`${full(STOCK).limit.toFixed(3)}`}>{num(r.limit, 3, "g")}</Read></Reads>;
}

const parts = once(() => {
  const hard = ladder(withBars(HARD)), soft = ladder(withBars(SWING)), by = (id: CauseId) => { const i = CAUSES.indexOf(id); return hard.steps[i]!.by - soft.steps[i]!.by; }, big: CauseId[] = ["squash", "camber", "diff"], rest = CAUSES.filter((c) => !big.includes(c));
  return { from: hard.from.balance - soft.from.balance, steps: [...big.map((c) => ({ name: CAUSE[c], by: by(c) })), { name: "另外五件加起来", by: rest.reduce((s, c) => s + by(c), 0) }], to: hard.steps.at(-1)!.balance - soft.steps.at(-1)!.balance };
});
/** 42 种档位各动几点，三种算法。换进八件事的那一种算得慢，只算一次 */
const swings = once(() => { const z = grown(STOCK); return all().map(({ b, small, real }) => ({ b, x: small - zero().small, g: grown(b) - z, y: real - zero().real })); });
/** swing：两根杆从一头调到另一头，平衡动几点，八件事各改掉多少；再看长大以后的小模型 */
export function Swing() {
  const p = parts(), X = (v: number) => 40 + v * 100 * 98, dots = swings();
  let at = p.from; const rows = p.steps.map((s) => { const a = at; at += s.by; return { ...s, a, b: at }; }), U = (v: number) => 330 + v * 100 * 72, V = (v: number) => 290 - v * 100 * 62;
  return (
    <Art label={`两根杆从一头调到另一头，小模型说平衡动 ${num(p.from * 100, 1)} 点；${p.steps.map((s) => `${s.name} ${pts(s.by)}`).join("，")}；完整计算 ${num(p.to * 100, 1)} 点。八件事都换进来以后的小模型，点几乎都落在斜线上`}>
      <Show on={(t) => during(t, 0)}>
        <text x={X(0)} y={24} className="dim">两根杆从 {nameOf(SWING)} 到 {nameOf(HARD)}，平衡动几点</text><path className="even" d={line([X(0), 40], [X(0), 580])} />
        <text x={X(0) + 12} y={70}>小模型</text><rect className="front" x={X(0)} y={82} width={X(p.from) - X(0)} height={30} /><text x={X(p.from) + 12} y={105}>{num(p.from * 100, 1)}</text>
        {rows.map((r, i) => { const y = 170 + i * 84; return <g key={r.name}>{dash([X(r.a), y - 58], [X(r.a), y + 30])}<text x={X(0) + 12} y={y + 23}>{r.name}</text><rect className="rear" x={Math.min(X(r.a), X(r.b))} y={y} width={Math.max(3, Math.abs(X(r.b) - X(r.a)))} height={30} /><text x={Math.max(X(r.a), X(r.b)) + 12} y={y + 23}>{pts(r.by)}</text></g>; })}
        {dash([X(p.to), 452], [X(p.to), 530])}<text x={X(0) + 12} y={518}>完整计算</text><rect className="more" x={X(0)} y={530} width={X(p.to) - X(0)} height={30} /><text x={X(p.to) + 12} y={553}>{num(p.to * 100, 1)}</text>
      </Show>
      <Show on={(t) => since(t, 1)}>
        <path className="even" d={line([U(0), 44], [U(0), 540])} /><path className="even" d={line([80, V(0)], [690, V(0)])} /><path className="line faint" d={line([U(-0.034), V(-0.034)], [U(0.04), V(0.04)])} />
        {dots.map(({ b, x, g, y }) => <g key={nameOf(b)}><circle className="all" cx={U(x)} cy={V(y)} r={5} /><circle className="grown" cx={U(g)} cy={V(y)} r={6} /></g>)}
        <text x={U(0) + 12} y={60}>完整计算变几点 ↑</text><text x={690} y={V(0) + 34} textAnchor="end">模型说变几点 →</text>
        <circle className="grown" cx={92} cy={96} r={7} /><text x={108} y={104}>八件都换进来</text><circle className="all" cx={92} cy={138} r={7} /><text x={108} y={146}>最早的小模型</text><text x={690} y={576} textAnchor="end" className="dim">斜线：说多少就是多少</text>
      </Show>
    </Art>
  );
}
/** 带着现在这一对档位去实验室 */
export function LabLink({ children }: { children: string }) { const { f, r } = arb.use((s) => s.bars); return <a href={`./#item=arb&arb.f=${f}&arb.r=${r}`}>{children}（<data value="bars">{nameOf({ f, r })}</data>）</a>; }
