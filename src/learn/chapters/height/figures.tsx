import type { ReactNode } from "react";
import { ByStep } from "../../kit/Beside.tsx";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { Letter, line } from "../../kit/draw.tsx";
import { pct } from "../../kit/format.ts";
import { Holds } from "../../kit/Holds.tsx";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow } from "../../kit/plot.tsx";
import type { Scrub } from "../../kit/scrub.ts";
import { hands } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { floorLine, SmallCar, up, type Place } from "./floor.tsx";
import { BEST, change, CORNERS, FAST, full, handed, lab, LOW, pressed, RANGE, running, shareAtHeight, STOCK, type Ride } from "./model.ts";
import { floorAt, NEAR, stands } from "./trials.ts";
import { ACTS, strokes, viewOf } from "./view3d.ts";
import "./style.css";

export { Heights, Rake, Run, Share, Sink } from "./floor.tsx";
export { Arms, Flat, Ledger, Low, Phases, Sure, Tip, Turn, Use, Weight, Where } from "./parts.tsx";

const { m, of, R } = kit("height"), { use, put } = hands("height"), View = live(() => import("./Corner.tsx"));
const mm = (x: number) => `${x.toFixed(0)} mm`;

/** part：座圈往下拧，车身跟着下来；再看缓冲块 */
export const Part = ({ at }: { at: Scrub }) => <View className="stage3d" at={at} label="右前轮的悬挂：座圈拧下去，车身降低；再看活塞杆上的缓冲块" still={<ByStep>{(i) => { const { id, label } = ACTS[i]!; return <Sketch view={viewOf(id)} label={label} strokes={strokes(id)} />; }}</ByStep>} />;

/** 一条地面线，两套底板：蓝虚线是原来，红线是现在 */
const Dims = ({ p, s, x, from, h, out, children }: { p: Place; s: string; /** 尺寸线画在哪里 */ x: number; /** 量的那根轴 */ from: number; h: number; out: -1 | 1; children?: ReactNode }) => (
  <g className="def" data-s={s}><path className="span dash" d={line([x, up(p, h)], [from, up(p, h)])} /><path className="span" d={`M${x - 5} ${p.ground}h10M${x} ${p.ground}V${up(p, h)}m-5 0h10`} /><text x={x + out * 9} y={p.ground - 10} textAnchor={out < 0 ? "end" : "start"}><Letter s={s} /></text>{children}</g>
);

export function LevelKnobs() {
  const park = use((s) => s.park), ride = use((s) => s.ride);
  return (
    <div className="sliders">
      <Range name={<>前车高，停着时 {m`\vHfo`}</>} of={of("Hfo")} value={park} from={STOCK.f} min={LOW} max={70} step={1} show={mm} onChange={(park) => put({ park, ride: { ...ride, f: handed(park) } })} />
      <Range name={<>车速 {m`\vv`}</>} of={of("v")} value={use((s) => s.speed)} min={0} max={250} step={10} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed })} />
    </div>
  );
}
export function LevelReads() {
  const park = use((s) => s.park), speed = use((s) => s.speed), { H, Z } = running({ f: park, r: STOCK.r }, speed), was = running(STOCK, speed);
  return (
    <Reads>
      <Read name={<>前面离地 {m`\vHf`}</>} was={`原始 ${was.H.f.toFixed(1)}`}>{H.f.toFixed(1)} mm</Read><Read name="车尾比车头高" was={`停着 ${(STOCK.r - park).toFixed(0)}`}>{mm(H.r - H.f)}</Read>
      <Read name={<>前轴多压 {m`\vZf`}</>} was={`原始 ${was.Z.f.toFixed(0)}`}>{Z.f.toFixed(0)} N</Read><Read name={<>后轴多压 {m`\vZr`}</>} was={`原始 ${was.Z.r.toFixed(0)}`}>{Z.r.toFixed(0)} N</Read>
      <Read name={<>前轴占几成 {m`\vet`}</>} was={`原始 ${(shareAtHeight(was.H) * 100).toFixed(1)}%`}>{(shareAtHeight(H) * 100).toFixed(1)}%</Read>
    </Reads>
  );
}
/** level：停着放多高，跑起来剩多高，在最好的高度的哪一边；一共因此少压几成 */
export function Level() {
  const park = use((s) => s.park), speed = use((s) => s.speed), [ref, w] = useWidth(), wide = w > 560, h = { f: park, r: STOCK.r }, { H } = running(h, speed), was = running(STOCK, speed).H, { sunk } = floorAt(park, speed);
  const F = wide ? w * 0.3 : 104, p: Place = { F, R: wide ? w * 0.76 : w - 62, ground: wide ? 404 : 286, k: wide ? 2.75 : 2 }, road = wide ? 130 : 70, tall = p.ground + 26, y = (v: number) => up(p, v);
  const T = 34, B = wide ? 156 : 150, X = (v: number) => 44 + ((v - 5) / 67) * (w - 58), Y = (x: number) => T + ((1 - x) / 0.06) * (B - T), share = (f: number) => { const { all, most } = pressed(f, speed); return all / most; }, fs = Array.from({ length: 51 }, (_, i) => 30 + i).filter((f) => { const x = running({ f, r: STOCK.r }, speed).H.f; return x >= 5 && x <= 72 && share(f) > 0.94; });
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={tall} viewBox={`0 0 ${w} ${tall}`} role="img" aria-label={`时速 ${speed} 公里，停着时前面离地 ${park} 毫米，现在 ${H.f.toFixed(0)} 毫米，最好的是 ${BEST.f} 毫米`}>
          <SmallCar p={p} road={road} h={h} down={y(Math.max(park, STOCK.f))} /><path className="base" d={`M0 ${p.ground}H${w}`} /><text x={(p.F + p.R) / 2} y={p.ground + 19} textAnchor="middle" className="dim">地面是 0，高低放大了</text>
          <path className="line soft" d={floorLine(p, h)} /><path className="line b" d={floorLine(p, H)} /><path className="line a" d={floorLine(p, was)} />
          <text x={p.R - 24} y={y(h.f + (h.r - h.f) * 0.93) - 14} textAnchor="end" className="dim">停着</text>
          <Dims p={p} s={of("Hfo")} x={F - (wide ? 112 : 66)} from={F} h={park} out={-1} /><Dims p={p} s={of("Hf")} x={F - (wide ? 56 : 26)} from={F} h={H.f} out={-1} />
          <Arrow className="b" x1={F} y1={y(park)} x2={F} y2={y(H.f)} /><path className="best" d={`M${F - 12} ${y(BEST.f)}h${wide ? 44 : 36}`} /><text x={F + (wide ? 96 : 62)} y={y(BEST.f) + (wide ? 24 : 24)}>最好 {BEST.f}</text>
          <path className="best" d={`M${p.R - 12} ${y(BEST.r)}h24`} /><circle className="now" cx={F} cy={y(H.f)} r={6} />
        </svg>
        <svg width={w} height={B + 44} viewBox={`0 0 ${w} ${B + 44}`} role="img" aria-label={speed ? `一共的下压力是这个车速下最多的 ${(share(park) * 100).toFixed(1)}%` : "车停着，没有下压力"}>
          <text x={0} y={12} className="dim">一共压多少，和这个车速下最多的比（%）</text>
          <g className="axis">{[1, 0.98, 0.96, 0.94].map((v) => <g key={v}><path d={`M44 ${Y(v)}H${w - 14}`} /><text x={36} y={Y(v) + 4} textAnchor="end">{Math.round(v * 100)}</text></g>)}{[10, 20, 30, 40, 50, 60, 70].map((v) => <text key={v} x={X(v)} y={B + 18} textAnchor="middle">{v}</text>)}<text x={w - 14} y={B + 38} textAnchor="end">跑起来以后，前面离地 <Letter s={of("Hf")} />（mm）</text></g>
          <path className="mark" d={`M${X(BEST.f)} ${T - 6}V${B}`} /><text x={X(BEST.f) - 10} y={B - 10} textAnchor="end">← 太低</text><text x={X(BEST.f) + 10} y={B - 10}>还能更低 →</text>
          {speed ? <><path className="line soft" d={fs.map((f, i) => `${i ? "L" : "M"}${X(running({ f, r: STOCK.r }, speed).H.f).toFixed(1)} ${Y(share(f)).toFixed(1)}`).join("")} /><circle className="now" cx={X(H.f)} cy={Y(share(park))} r={7} /><circle className="was" cx={X(was.f)} cy={Y(share(STOCK.f))} r={4.5} /></> : <text x={X(BEST.f)} y={T + 40} textAnchor="middle">没有风，还没有下压力</text>}
        </svg>
      </div>
      <p className="key"><i className="a" />原始，同样的车速<i className="b" />现在{Math.abs(sunk) >= NEAR && <span>红箭头是空气压下去的那一截</span>}</p>
    </>
  );
}

const AXES = ["f", "r"] as const, NAMES = ["慢弯", "中速弯", "快弯"] as const;
export function PairKnobs() {
  const ride = use((s) => s.ride);
  return (
    <>
      <div className="sliders">{AXES.map((a) => <Range key={a} name={<>{a === "f" ? "前" : "后"}车高，停着时 {a === "f" ? m`\vHfo` : m`\vHro`}</>} of={of(a === "f" ? "Hfo" : "Hro")} value={ride[a]} from={STOCK[a]} min={RANGE[a][0]} max={RANGE[a][1]} step={1} show={mm} onChange={(x) => put({ ride: { ...ride, [a]: x } })} />)}</div>
      <Holds label="三个弯现在各比原始快不快" items={stands(ride).map(({ name, ok, by }) => ({ name: `${name}更快`, ok, now: pct(by) }))} />
    </>
  );
}
export function PairReads() {
  const ride = use((s) => s.ride), cells = lab(ride).table[2]!.cells, was = lab(STOCK).table[2]!.cells;
  return <Reads>{([["entry", "快弯入弯的平衡"], ["mid", "弯中"], ["exit", "出弯"]] as const).map(([k, name]) => <Read key={k} name={name} was={`原始 ${pct(was[k].balance)}`}>{pct(cells[k].balance)}</Read>)}</Reads>;
}
/** 前车高是哪里来的 */
function Source({ ride }: { ride: Ride }) {
  const park = use((s) => s.park), now = <data>{mm(ride.f)}</data>;
  if (park !== STOCK.f && ride.f === handed(park)) return <p className="caveat">前车高现在用 {now}，{handed(park) === park ? <>是<R fig="level" />里放的。</> : <><R fig="level" />里放得更低，这里最低只到这一档。</>}</p>;
  return <p className="caveat">前车高现在用 {now}，{ride.f === STOCK.f ? "是原始的。" : "是这里的滑块放的。"}在<R fig="level" />里挪前车高，这里会跟着换。</p>;
}
/** pair：前后各放多高，三个弯的极限变多少，快弯里哪一头先滑 */
export function Pair() {
  const ride = use((s) => s.ride), [ref, w] = useWidth(), wide = w > 560, p: Place = { F: wide ? w * 0.26 : 84, R: wide ? w * 0.74 : w - 84, ground: wide ? 162 : 142, k: wide ? 1.2 : 1.05 }, tall = p.ground + 22;
  const L = wide ? 84 : 0, zero = L + ((w - L - 66) * 5.4) / 8.2, S = (w - L - 66) / 8.2, row = wide ? 58 : 60, top = 30, bar = wide ? 34 : 26, B = (b: number) => 8 + ((b * 100 + 24) / 41) * (w - 16), now = full(ride, FAST).balance, old = full(STOCK, FAST).balance;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={tall} viewBox={`0 0 ${w} ${tall}`} role="img" aria-label={`停着时前车高 ${ride.f} 毫米，后车高 ${ride.r} 毫米`}>
          <path className="base" d={`M0 ${p.ground}H${w}`} /><text x={w / 2} y={p.ground + 18} textAnchor="middle" className="dim">地面是 0，车头在左边，停着</text>
          <path className="line b" d={floorLine(p, ride)} /><path className="line a" d={floorLine(p, STOCK)} />
          <Dims p={p} s={of("Hfo")} x={p.F - 40} from={p.F} h={ride.f} out={-1} /><Dims p={p} s={of("Hro")} x={p.R + 40} from={p.R} h={ride.r} out={1} />
        </svg>
        <svg width={w} height={top + row * 3} viewBox={`0 0 ${w} ${top + row * 3}`} role="img" aria-label={CORNERS.map((r, i) => `${NAMES[i]}的极限变了 ${pct(change(ride, r).limit)}`).join("，")}>
          <text x={0} y={12} className="dim">极限比原始变了多少</text>{wide && <text x={zero - 10} y={12} textAnchor="end" className="dim">← 更慢</text>}<text x={zero + 10} y={12} className="dim">更快 →</text>
          {CORNERS.map((r, i) => { const v = change(ride, r).limit * 100, y = top + i * row, x = zero + v * S, by = wide ? y : y + 22; return <g key={r}><text x={0} y={wide ? y + 23 : y + 15}>{NAMES[i]}</text><rect className="more" x={Math.min(zero, x)} y={by} width={Math.abs(x - zero)} height={bar} /><text x={v < 0 ? zero + 9 : x + 9} y={by + bar / 2 + 5}>{pct(v / 100)}</text></g>; })}
          <path className="line a" d={`M${zero} ${top - 8}V${top + row * 3 - 8}`} />
        </svg>
        <svg width={w} height={62} viewBox={`0 0 ${w} 62`} role="img" aria-label={`快弯弯中的平衡 ${pct(now)}，原始 ${pct(old)}`}>
          <text x={B(0) - 10} y={12} textAnchor="end">快弯：← 车尾先滑</text><text x={B(0) + 10} y={12}>车头先滑 →</text><path className="thin" d={`M8 40H${w - 8}`} /><path className="line soft" d={`M${B(0)} 22V56`} />
          {Math.abs(B(now) - B(old)) > 14 && <Arrow className="b" x1={B(old)} y1={40} x2={B(now) - Math.sign(now - old) * 7} y2={40} />}<circle className="now" cx={B(now)} cy={40} r={7} /><path className="line a" d={`M${B(old)} 26v28`} />
        </svg>
      </div>
      <p className="key"><i className="a" />原始 {STOCK.f} / {STOCK.r}<i className="b" />现在 {ride.f} / {ride.r}</p>
      <Source ride={ride} />
    </>
  );
}
