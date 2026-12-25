import type { ReactNode } from "react";
import { Range, Read, Reads } from "../../kit/controls.tsx";
import { pct } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Plot } from "../../kit/plot.tsx";
import { Rows } from "../../kit/Rows.tsx";
import { Story } from "../../kit/Story.tsx";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { BEST, better, change, CORNERS, FAST, lab, part, RANGE, running, STOCK, TIMES } from "./model.ts";
import { ACTS, strokes, viewOf, type Act } from "./view3d.ts";
import "./style.css";

const { m } = kit("height"), { use, put } = hands("height");
const View = live(() => import("./Corner.tsx"));
const mm = (x: number) => `${x.toFixed(0)} mm`;

const NOTE: Record<Act, string> = { collar: "右前轮的悬挂，从车里往外看。红色的是座圈。", low: "车身降了十五毫米，按真实比例。看摆臂的斜度，还有车轮上面的空隙。", stop: "活塞杆上那一节深色的是缓冲块，下面是减振器筒的上口。" };
/** part：座圈往下拧，车身跟着下来 */
export const Collar = ({ children }: { children: Record<Act, ReactNode> }) => (
  <Story id="height/part" acts={ACTS} note={(act) => NOTE[act]} picture={(act) => { const { label } = ACTS.find((a) => a.id === act)!; return <View className="stage3d" act={act} label={label} still={<Sketch view={viewOf(act)} label={label} strokes={strokes(act)} />} />; }}>{children}</Story>
);

/** level：底板前后两头离地多高，停着和跑起来 */
export function Level() {
  const park = use((s) => s.park), speed = use((s) => s.speed), passed = usePassed("height/level"), h = { f: park, r: STOCK.r }, { H, Z } = running(h, speed), was = running(STOCK, speed).H;
  return (
    <>
      <Plot label={`时速 ${speed} 公里：底板前面离地 ${H.f.toFixed(0)} 毫米，后面 ${H.r.toFixed(0)} 毫米`} height={300} x={{ min: -0.12, max: 1.12, ticks: [0, 1], name: "", show: (x) => (x ? "后轴" : "前轴") }} y={{ min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100], name: "底板离地（mm）" }}>
        {({ X, Y }) => { const line = (f: number, r: number) => { const at = (x: number) => Y(f + (r - f) * x); return `M${X(-0.08)} ${at(-0.08)}L${X(1.08)} ${at(1.08)}`; }; return <>
          <path className="line soft" d={line(h.f, h.r)} /><text x={X(0.3)} y={Y(h.f + (h.r - h.f) * 0.3) - 12} className="dim">停着</text>
          {park !== STOCK.f && <path className="line a" d={line(was.f, was.r)} />}
          <path className="line b" d={line(H.f, H.r)} />
          {([[0, BEST.f], [1, BEST.r]] as const).map(([x, y]) => <g key={x}><path className="best" d={`M${X(x) - 9} ${Y(y)}h18`} /><text x={X(x) + (x ? -14 : 14)} y={Y(y) + 20} textAnchor={x ? "end" : "start"}>最好 {y.toFixed(0)}</text></g>)}
        </>; }}
      </Plot>
      <p className="key"><i className="b" />跑起来以后的底板{park !== STOCK.f && <><i className="a" />原来停在 {STOCK.f} 时，同样的车速</>}<span>上下画得比前后大得多</span></p>
      <Range name="车速" value={speed} min={0} max={250} step={10} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed })} />
      {passed && <Range name="前车高（停着时）" value={park} from={STOCK.f} min={40} max={70} step={1} show={mm} onChange={(park) => put({ park })} />}
      <Reads>
        <Read name={<>前轴多压 {m`\vZf`}</>}>{Z.f.toFixed(0)} N</Read><Read name={<>后轴多压 {m`\vZr`}</>}>{Z.r.toFixed(0)} N</Read>
        <Read name="车尾比车头高" was={`停着 ${(h.r - h.f).toFixed(0)}`}>{mm(H.r - H.f)}</Read>{passed && <Read name="前面离地">{H.f.toFixed(1)} mm</Read>}
      </Reads>
    </>
  );
}

const XS = Array.from({ length: 21 }, (_, i) => 40 + 2 * i);
/** flat：快弯的极限随前车高变。只换总量，和只换分配 */
export function Flat() {
  const of = (on: "amount" | "split") => (f: number) => part({ f, r: STOCK.r }, [on], FAST).limit * 100;
  return (
    <Plot label="只看总量，极限几乎不随前车高变；只看分配，前面每降一点极限就少一点" height={280} x={{ min: 40, max: 80, ticks: [40, 50, 60, 70, 80], name: "前车高，停着时（mm）" }} y={{ min: -4, max: 2, ticks: [-4, -3, -2, -1, 0, 1, 2], name: "快弯的极限变了（%）", show: (x) => String(x).replace("-", "−") }}>
      {({ X, Y }) => { const line = (f: (x: number) => number) => XS.map((x, i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`).join(""), all = of("amount"), split = of("split"); return <>
        <path className="line soft" d={line(all)} /><text x={X(43)} y={Y(all(43)) - 12} className="dim">只有总量变</text>
        <path className="line" d={line(split)} /><text x={X(46)} y={Y(split(46)) + 20}>只有分配变</text>
        <circle className="here" cx={X(STOCK.f)} cy={Y(0)} r={5} />
      </>; }}
    </Plot>
  );
}

const NAME = { 20: "慢弯", 55: "中速弯", 130: "快弯" } as Record<number, string>;
const GRID = Array.from({ length: 11 }, (_, i) => RANGE.f[0] + 5 * i).flatMap((f) => Array.from({ length: 13 }, (_, i) => ({ f, r: RANGE.r[0] + 5 * i })));
/** pair：前后车高，和三个弯的极限 */
export function Pair() {
  const ride = use((s) => s.ride), passed = usePassed("height/pair"), clip = (x: number) => Math.min(3.8, Math.max(-3.8, x * 100)), cells = lab(ride).table[2]!.cells, was = lab(STOCK).table[2]!.cells;
  return (
    <>
      <Plot label={`前车高 ${ride.f}，后车高 ${ride.r}`} height={310} x={{ min: 38, max: 92, ticks: [40, 50, 60, 70, 80, 90], name: "前车高（mm）" }} y={{ min: 57, max: 123, ticks: [60, 75, 90, 105, 120], name: "后车高（mm）" }}>
        {({ X, Y }) => <>
          <path className="mark" d={`M${X(40)} ${Y(70)}L${X(90)} ${Y(120)}`} /><text x={X(77)} y={Y(107) + 20} className="dim">前后降得一样多</text>
          {passed && <>{GRID.filter(better).map(({ f, r }) => <circle key={`${f} ${r}`} className="good" cx={X(f)} cy={Y(r)} r={3.5} />)}<path className="line soft" d={`M${X(STOCK.f - 30 / TIMES)} ${Y(60)}L${X(STOCK.f + 30 / TIMES)} ${Y(120)}`} /><text x={X(68)} y={Y(115)} textAnchor="end">分配不变</text></>}
          <circle className="was" cx={X(STOCK.f)} cy={Y(STOCK.r)} r={6} /><circle className="now" cx={X(ride.f)} cy={Y(ride.r)} r={6} />
        </>}
      </Plot>
      <p className="key"><i className="a dot" />原始<i className="b dot" />现在{passed && <><i className="good dot" />三个弯都比原始快的地方</>}</p>
      <Rows label={CORNERS.map((R) => `${NAME[R]}的极限变了 ${pct(change(ride, R).limit)}`).join("，")} min={-4} max={4} sides={["变慢", "变快"]} rows={CORNERS.map((R) => { const x = change(ride, R).limit; return { id: String(R), name: `${NAME[R]} ${R} m`, from: 0, to: clip(x), say: pct(x) }; })} />
      <div className="sliders">{(["f", "r"] as const).map((a) => <Range key={a} name={a === "f" ? "前车高" : "后车高"} value={ride[a]} from={STOCK[a]} min={RANGE[a][0]} max={RANGE[a][1]} step={1} show={mm} onChange={(x) => put({ ride: { ...ride, [a]: x } })} />)}</div>
      <Reads>{([["entry", "快弯入弯的平衡"], ["mid", "弯中"], ["exit", "出弯"]] as const).map(([k, name]) => <Read key={k} name={name} was={pct(was[k].balance)}>{pct(cells[k].balance)}</Read>)}</Reads>
    </>
  );
}
