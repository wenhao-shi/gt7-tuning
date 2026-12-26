import type { ReactNode } from "react";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { Art, Letter, line, Span, type P2 } from "../../kit/draw.tsx";
import { num, pct } from "../../kit/format.ts";
import { Holds } from "../../kit/Holds.tsx";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Plot } from "../../kit/plot.tsx";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { benchStrokes, benchView, PUSH } from "./bench.ts";
import { GRID, lines } from "./entry.ts";
import { peaksNow, RainArt } from "./map.tsx";
import { entry, MAX, MIN, STOCK, WET } from "./model.ts";
import { needs, START } from "./need.ts";
import { CrossArt } from "./side.tsx";
import { hardest, loadAt } from "./straight.ts";
import { turnNow } from "./start.ts";
import { standing } from "./trials.ts";
import { BendsArt } from "./turn.tsx";
import { Go, Mark, of } from "./car.tsx";
import "./style.css";

export { Disc, Pedal } from "./foot.tsx";
export { Heat } from "./heat.tsx";
export { Lab, Law, Lines, Road } from "./map.tsx";
export { Side } from "./side.tsx";
export { Lock, Spin, Yaw } from "./slip.tsx";
export { Gap, Turning } from "./turn.tsx";
export { Dial, Engine } from "./use.tsx";

const { m } = kit("brake"), { use, put } = hands("brake"), Rigs = live(() => import("./Bench.tsx"));
const kn = (x: number) => `${(x / 1000).toFixed(1)} kN`, split = (f: number) => `前 ${f}，后 ${100 - f}`, percent = (x: number) => `${x}%`;
/** 一张画布，高度跟着宽度走 */
const Sheet = ({ h, children }: { h: number; children: ReactNode }) => <div className="sheet" style={{ aspectRatio: `720 / ${h}` }}>{children}</div>;

/* ---------- bench ---------- */
export const BenchKnob = () => <Range name={<>踏板推在杆的哪里，改的是 {m`\vxf`}</>} of={of("xf")} value={use((s) => s.bench)} from={STOCK} min={MIN} max={MAX} step={1} show={split} onChange={(bench) => put({ bench })} />;
export const BenchReads = () => { const f = use((s) => s.bench); return <Reads><Read name="前轴" was={`原始 ${kn((PUSH * STOCK) / 100)}`}>{kn((PUSH * f) / 100)}</Read><Read name="后轴" was={`原始 ${kn((PUSH * (100 - STOCK)) / 100)}`}>{kn((PUSH * (100 - f)) / 100)}</Read><Read name="合计">{kn(PUSH)}</Read></Reads>; };
/** 同一根杆，推的地方和两头的力，原来的和现在的叠在一起 */
function Bar({ f }: { f: number }) {
  const L = 110, R = 610, y = 104, X = (p: number) => R - (R - L) * p, long = 150, ends: [string, number, "Sf" | "Sr", (p: number) => number][] = [["前", L, "Sf", (p) => p], ["后", R, "Sr", (p) => 1 - p]], x = X(f / 100), x0 = X(STOCK / 100);
  const push = (at: number, tone: string): [P2, P2, string] => [[at, y - 76], [at, y - 10], tone];
  return (
    <Art h={250} label={`踏板推在杆上：离前主缸 ${100 - f} 份，离后主缸 ${f} 份；前主缸受力占 ${f}%`}>
      <path className="beam" d={line([L, y], [R, y])} />{[L, R].map((at) => <circle key={at} className="tipdot" cx={at} cy={y} r={7} />)}
      {[push(x, "b"), push(x0, "a")].map(([a, b, tone]) => <Go key={tone} from={a} to={b} tone={tone} />)}<text x={x + (f < STOCK ? 14 : -14)} y={34} textAnchor={f < STOCK ? "start" : "end"}>踏板</text>
      <Mark s="xf" anchor="middle" at={[(L + x) / 2, y + 60]}><Span from={[L, y + 30]} to={[x, y + 30]} /></Mark><Mark s="xr" anchor="middle" at={[(R + x) / 2, y + 60]}><Span from={[x, y + 30]} to={[R, y + 30]} /></Mark>
      {ends.map(([name, at, s, of]) => { const out = at === L ? -1 : 1; return <g key={s}>{f !== STOCK && <Go tone="b" from={[at + out * 8, y + 12]} to={[at + out * 8, y + 12 + long * of(f / 100)]} />}<Go tone="a" from={[at + out * 22, y + 12]} to={[at + out * 22, y + 12 + long * of(STOCK / 100)]} /><Mark s={s} anchor={out < 0 ? "end" : "start"} at={[at + out * 40, y + 60]} /><text x={at + out * 34} y={y + 6} textAnchor={out < 0 ? "end" : "start"}>{name}</text></g>; })}
    </Art>
  );
}
/** bench：踏板推在杆的哪一处。上面是真的零件，下面是同一根杆上的力 */
export function Bench() {
  const front = use((s) => s.bench), [ref, w] = useWidth(), wide = w > 560;
  return (
    <>
      <div ref={ref} data-tall={!wide || undefined} className="rigs"><Rigs key={String(wide)} className="fillbox" front={front} wide={wide} still={<Sketch view={benchView(wide)} label="踏板推平衡杆，两头各顶一个主缸" strokes={benchStrokes(front, wide)} />} /></div>
      <p className="key"><i className="a" />{split(STOCK)}<i className="b" />{split(front)}<span>每一套左边是前轮，右边是后轮。横着的箭头是制动力</span></p>
      <Sheet h={250}><Bar f={front} /></Sheet>
    </>
  );
}

/* ---------- cross ---------- */
export const CrossKnob = () => <Range name={<>减速度 {m`\vd`}</>} of={of("d")} value={use((s) => s.d)} from={START} min={0.1} max={1.55} step={0.01} show={(x) => `${x.toFixed(2)} g`} onChange={(d) => put({ d })} />;
export const Cross = () => <><Sheet h={560}><CrossArt d={use((s) => s.d)} /></Sheet><p className="key"><i className="a" />轻刹 {START} g<i className="b" />现在<span>朝上的箭头是压着的重量，横着的是制动力</span></p></>;
export function CrossReads() {
  const d = use((s) => s.d), N = loadAt(d), was = loadAt(START), now = needs(d);
  return <Reads><Read name={<>前轴压着 {m`\vNf`}</>} was={`轻刹 ${num(was.f)}`}>{num(N.f)} N</Read><Read name={<>后轴压着 {m`\vNr`}</>} was={`轻刹 ${num(was.r)}`}>{num(N.r)} N</Read><Read name="前轴吃力是后轴的">{(now.f / now.r).toFixed(2)} 倍</Read></Reads>;
}

/* ---------- rain ---------- */
export const RainKnob = () => <Range name={<>前轴出几成 {m`\vbe`}</>} of={of("be")} value={use((s) => s.rain)} from={STOCK} min={MIN} max={MAX} step={1} show={percent} onChange={(rain) => put({ rain, turn: null })} />;
export const RainReads = () => { const b = use((s) => s.rain); return <Reads>{[["干地", 1], ["雨天", WET]].map(([name, wet]) => <Read key={name} name={`${name}最多减速`} was={`原始 ${hardest(STOCK / 100, +wet!).d.toFixed(2)}`}>{hardest(b / 100, +wet!).d.toFixed(2)} g</Read>)}</Reads>; };
/** rain：两种路面，各刹到有一头锁死；下面是每个比例最多能减速多少 */
export function Rain() {
  const b = use((s) => s.rain), [dry, wet] = peaksNow() as [number[], number[]];
  return (
    <>
      <Sheet h={430}><RainArt share={b} /></Sheet>
      <p className="key"><i className="a" />原始 {STOCK}%<i className="b" />现在 {b}%<span>条是用掉几成抓地，琥珀色打叉的轮子锁死</span></p>
      <Plot label="最大减速度随前轴比例变化，干地的尖在 69% 附近，雨天的尖在 61% 附近" height={190} x={{ min: MIN, max: MAX, ticks: [50, 60, 70, 80], name: "前轴出几成", show: percent }} y={{ min: 0.4, max: 1.6, ticks: [0.4, 0.8, 1.2, 1.6], name: "最多减速几个 g", show: (x) => x.toFixed(1) }}>
        {({ X, Y }) => <>{[dry, wet].map((all, i) => { const top = all.indexOf(Math.max(...all)), y = all[b - MIN]!, w = all[STOCK - MIN]!; return (
          <g key={i}><path className={i ? "line soft" : "line"} d={all.map((v, j) => `${j ? "L" : "M"}${X(MIN + j).toFixed(1)} ${Y(v).toFixed(1)}`).join("")} /><path className="mark" d={`M${X(MIN + top)} ${Y(all[top]!)}V${Y(0.4)}`} /><text x={X(MIN + top) - 14} y={Y(all[top]!) - 4} textAnchor="end">{i ? "雨天" : "干地"}</text>
            <circle className="now" cx={X(b)} cy={Y(y)} r={6} /><circle className="was open" cx={X(STOCK)} cy={Y(w)} r={6} /></g>); })}</>}
      </Plot>
    </>
  );
}

/* ---------- corner ---------- */
const NAMES = ["低速弯", "中速弯", "高速弯"];
export function CornerKnobs() {
  const front = use(turnNow), kept = use((s) => s.turn === null), { e, tail, front: enough, spare } = standing(front);
  return (
    <>
      <Range name={<>前轴出几成 {m`\vbe`}</>} of={of("be")} value={front} from={STOCK} min={MIN} max={MAX} step={1} show={(x) => (kept ? `${x}%，雨天那里留下的` : `${x}%`)} onChange={(turn) => put({ turn })} />
      <Holds label="入弯要同时成立的" items={[...NAMES.map((name, i) => ({ name: `${name}的车尾守得住`, ok: tail[i]!, now: pct(e[i]!) })), { name: "前轴没有多给", ok: enough, now: spare > 1 ? `多 ${spare} 个点` : spare >= 0 ? "刚好" : "还不够" }]} />
    </>
  );
}
export const CornerReads = () => { const front = use(turnNow), now = entry(front), was = entry(STOCK); return <Reads>{NAMES.map((n, i) => <Read key={n} name={n} was={`原始 ${pct(was[i]!)}`}>{pct(now[i]!)}</Read>)}</Reads>; };
/** corner：三个弯入弯的平衡，和它们随比例怎么走 */
export function Corner() {
  const front = use(turnNow), now = entry(front), was = entry(STOCK), { lab, mine } = lines();
  return (
    <>
      <Sheet h={372}><BendsArt front={front} /></Sheet>
      <p className="key"><i className="a dot" />原始 {STOCK}%<i className="b dot" />现在 {front}%<span>浅色的一条是 ±2%，算中性。琥珀色的是先滑的那一头</span></p>
      <Plot label="前轴比例越大，三个弯入弯都越偏向转向不足；高速弯的线整条低一截" height={190} x={{ min: MIN, max: MAX, ticks: [50, 60, 70, 80], name: "前轴出几成", show: percent }} y={{ min: -0.25, max: 0.25, ticks: [-0.2, 0, 0.2], name: "入弯的平衡", show: (x) => pct(x, 0) }}>
        {({ X, Y }) => { const path = (v: number[]) => v.map((y, j) => `${j ? "L" : "M"}${X(GRID[j]!)} ${Y(y)}`).join(""); return <>
          <path className="mark" d={`M${X(MIN)} ${Y(0)}H${X(MAX)}`} /><path className="line faint" d={path(mine)} /><text x={X(84)} y={Y(mine[7]!) + 2} textAnchor="end" className="dim">小模型，中速弯</text>
          {lab.map((v, i) => <g key={i}><path className={i === 1 ? "line soft" : "line"} d={path(v)} /><circle className="now" cx={X(front)} cy={Y(now[i]!)} r={5} /><circle className="was open" cx={X(STOCK)} cy={Y(was[i]!)} r={5} /></g>)}
          <text x={X(51)} y={Y(lab[0]![0]!) - 10}>低速弯</text><text x={X(84)} y={Y(lab[2]![7]!) + 24} textAnchor="end">高速弯</text>
        </>; }}
      </Plot>
    </>
  );
}
export { Letter };
