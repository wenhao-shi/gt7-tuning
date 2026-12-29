import { Art, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { during, since, until } from "../../kit/scrub.ts";
import { tiltAt } from "../links/index.ts";
import { cancel, DEG, design, found, ROWS, SET, short, topOf, axleMost, type LawId } from "./model.ts";

/* 放回整车以后的几张：假设换一换、摆臂换一换、只动一头 */
const { quote } = kit("camber");
type Num = (t: number) => number;
/** 图里写的数，用到才算 */
const SAID = {
  pMid: () => quote("pMid"), pLow: () => quote("pLow"), pHigh: () => quote("pHigh"), pFlat: () => quote("pFlat"), pSteep: () => quote("pSteep"), pWorst: () => quote("pWorst"),
  zMid: () => quote("zMid"), zLow: () => quote("zLow"), zHigh: () => quote("zHigh"), zFlat: () => quote("zFlat"), zSteep: () => quote("zSteep"), zWorst: () => quote("zWorst"),
  sMid: () => quote("sMid"), sLow: () => quote("sLow"), sHigh: () => quote("sHigh"), sFlat: () => quote("sFlat"), sSteep: () => quote("sSteep"), sWorst: () => quote("sWorst"),
  l0: () => quote("l0"), lNow: () => quote("lNow"), lHalf: () => quote("lHalf"), lNone: () => quote("lNone"),
  j0: () => quote("j0"), jNow: () => quote("jNow"), jHalf: () => quote("jHalf"), jNone: () => quote("jNone"),
  h0: () => quote("h0"), hNow: () => quote("hNow"), hHalf: () => quote("hHalf"), hNone: () => quote("hNone"),
  a1: () => quote("a1"), a2: () => quote("a2"), a3: () => quote("a3"), aL: () => quote("aL"),
  b1: () => quote("b1"), b2: () => quote("b2"), b3: () => quote("b3"), bL: () => quote("bL"),
  c1: () => quote("c1"), c2: () => quote("c2"), c3: () => quote("c3"), cL: () => quote("cL"),
  d1: () => quote("d1"), d2: () => quote("d2"), d3: () => quote("d3"), dL: () => quote("dL"),
  e1: () => quote("e1"), e2: () => quote("e2"), e3: () => quote("e3"), eL: () => quote("eL"),
};

const LIST: [LawId, string, "Mid" | "Low" | "High" | "Flat" | "Steep" | "Worst"][] = [["mid", "3°，3%", "Mid"], ["low", "1.5°，3%", "Low"], ["high", "5°，3%", "High"], ["flat", "3°，几乎 0", "Flat"], ["steep", "3°，10%", "Steep"], ["worst", "1.5°，10%", "Worst"]];
/** laws：六种假设的轮胎。最好的一对外倾在哪里，不装和装原始设定各少多少 */
export function Laws() {
  const x0 = 176, unit = 38, X = (d: number) => x0 + d * unit, L = 486, w = (v: number) => (v / 0.2) * 150;
  return (
    <Art label={`六种假设下，中速弯里开得最快的一对外倾：前轮跟着假设走，后轮有五行都比前轮多。都不装，最多少 ${quote("zWorst")}；装原始设定，最多少 ${quote("sLow")}`}>
      <text x={0} y={24} className="dim">轮胎</text><text x={x0} y={24} className="dim">最好的 前 / 后</text><text x={L} y={24} className="dim">比最好的少</text>
      {LIST.map(([id, name, key], i) => { const y = 88 + i * 88, { f, r } = found[id](); return (
        <g key={id}><text x={0} y={y + 8}>{name}</text><path className="thin" d={line([X(0), y + 12], [X(6), y + 12])} /><path className="span" d={line([X(r), y + 12], [X(f), y + 12])} /><circle className="here" cx={X(f)} cy={y + 12} r={8} /><circle className="ring" cx={X(r)} cy={y + 12} r={7} /><text x={X(0)} y={y - 10}>{SAID[`p${key}`]()}</text>
          <rect className="move b" x={L} y={y - 20} width={Math.max(2, w(short(id, 0, 0)))} height={16} /><text x={L + w(short(id, 0, 0)) + 10} y={y - 4}>{SAID[`z${key}`]()}</text>
          <rect className="was0" x={L} y={y + 10} width={Math.max(2, w(short(id, SET.f, SET.r)))} height={16} /><text x={L + w(short(id, SET.f, SET.r)) + 10} y={y + 26}>{SAID[`s${key}`]()}</text></g>); })}
    </Art>
  );
}

/** design：1/x_O 从零变大。侧倾带走的变少，跳动时倒的变多 */
export function Design() {
  const none = cancel(), x0 = 90, x1 = 680, y0 = 320, y1 = 50, X = (k: number) => x0 + (k / none) * (x1 - x0 - 20), Y = (d: number) => y0 - (d / 3.8) * (y0 - y1), now = tiltAt(), lost = (k: number) => Math.abs(design(k).lost / DEG), bump = (k: number) => design(k).bump / DEG;
  const cols = [{ k: 0, far: "无穷远", l: SAID.l0(), j: SAID.j0(), h: SAID.h0() }, { k: now, far: quote("xO"), l: SAID.lNow(), j: SAID.jNow(), h: SAID.hNow() }, { k: 2 * now, far: quote("xHalf"), l: SAID.lHalf(), j: SAID.jHalf(), h: SAID.hHalf() }, { k: none, far: quote("xNone"), l: SAID.lNone(), j: SAID.jNone(), h: SAID.hNone() }], at = [262, 402, 548, 700];
  return (
    <Art label={`横轴往右，瞬心离接地点越近。侧倾带走的从 ${quote("l0")} 降到 0，车轮跳 30 毫米时倾斜的变化从 0 升到 ${quote("jNone")}，侧倾中心从 0 升到 ${quote("hNone")}。这辆车只扳回一小部分`}>
      <text x={20} y={26}>倾斜变多少（°）</text><path className="thin" d={`M${x0} ${y1 - 10}V${y0}H${x1}`} />{[1, 2, 3].map((d) => <text key={d} className="dim" x={x0 - 12} y={Y(d) + 8} textAnchor="end">{d}</text>)}
      <path className="span dash" d={line([X(now), y0], [X(now), Y(2.2)])} /><text x={X(now) + 4} y={Y(2.35)} textAnchor="middle">这辆车</text>
      <path className="line" d={line([X(0), Y(lost(0))], [X(none), Y(0)])} /><path className="line soft" d={line([X(0), Y(0)], [X(none), Y(bump(none))])} />
      {cols.map(({ k }) => <g key={k}><circle className="here" cx={X(k)} cy={Y(lost(k))} r={6} /><circle className="ring" cx={X(k)} cy={Y(bump(k))} r={6} /><path className="thin" d={line([X(k), y0], [X(k), y0 + 8])} /></g>)}
      <text x={X(1.12)} y={Y(lost(1.12)) - 12}>侧倾带走</text><text x={X(1.4)} y={Y(bump(1.4)) - 20} textAnchor="end">跳一下，来回倒</text><text x={x1} y={y0 + 34} textAnchor="end" className="dim">瞬心越来越近 →</text>
      {(["瞬心离", "侧倾带走", "跳一下倒", "侧倾中心"] as const).map((name, row) => { const y = 418 + row * 46; return <g key={name}><path className="thin" d={line([0, y + 14], [706, y + 14])} /><text x={0} y={y} className="dim">{name}</text>{cols.map((c, i) => <text key={i} x={at[i]} y={y} textAnchor="end" className={i === 1 ? undefined : "dim"}>{[c.far, c.l, c.j, c.h][row]}</text>)}</g>; })}
    </Art>
  );
}

const PHASES = [["entry", "入弯", 1], ["mid", "弯中", 2], ["exit", "出弯", 3]] as const;
/** laps：只动一头。每一行从原始的平衡量起，往右更推头，往左更甩尾；最后一屏是山顶往哪边挪 */
export function Laps() {
  const c: Num = (t) => since(t, 2), Z = 400, unit = 44, on = [(t: number) => until(t, 0), (t: number) => during(t, 1)], base = ROWS.a(), top = topOf(), A = (d: number) => 90 + d * 95, Y = (d: number) => 60 + ((axleMost("f", top) - axleMost("f", d)) / axleMost("f", top)) * 5200;
  const curve: P2[] = Array.from({ length: 61 }, (_, i) => [A(i / 10), Y(i / 10)]);
  return (
    <Art label="中速弯里只动一头。前轮装零，弯中更推头，出弯少甩一点；装五度，入弯多推得最厉害。后轮装五度，三个阶段都往甩尾那边走，出弯本来就甩，变得更甩。最后一屏：车身歪得多、内侧轮快离地，最好的外倾变大；时间丢在直道上，就少装">
      <Show on={(t) => until(t, 1)}><text x={Z - 100} y={24} textAnchor="end">← 更甩尾</text><text x={Z + 100} y={24}>更推头 →</text><path className="line a" d={line([Z, 40], [Z, 500])} /></Show>
      {([["b", "c"], ["d", "e"]] as const).map((pair, k) => (
        <Show key={k} on={on[k]!}>{PHASES.map(([id, name, no], p) => { const y = 62 + p * 150; return (
          <g key={id}><text x={0} y={y + 34}>{name}</text><text x={0} y={y + 70} className="dim">{SAID[`a${no}`]()}</text>
            {pair.map((row, i) => { const by = (ROWS[row]()[id] - base[id]) * 100, end = Z + by * unit, yy = y + i * 56, right = by >= 0; return <g key={row}><rect className="move b" x={Math.min(Z, end)} y={yy} width={Math.max(2, Math.abs(by * unit))} height={26} /><text x={right ? Z - 12 : Z + 12} y={yy + 21} textAnchor={right ? "end" : "start"}>{i ? "5°" : "0°"}</text><text x={right ? end + 10 : end - 10} y={yy + 21} textAnchor={right ? "start" : "end"}>{SAID[`${row}${no}`]()}</text></g>; })}
          </g>); })}
          <text x={0} y={560} className="dim">最多几个 g</text><text x={226} y={560} className="blue">{SAID.aL()}</text><text x={400} y={560}>0° {SAID[`${pair[0]}L`]()}</text><text x={570} y={560}>5° {SAID[`${pair[1]}L`]()}</text></Show>))}
      <Show on={c}><text x={20} y={24}>整根前轴最多能抓多少</text><path className="line" d={line(...curve)} /><path className="thin" d={line([90, 262], [670, 262])} />{[0, 1, 2, 3, 4, 5, 6].map((d) => <text key={d} className="dim" x={A(d)} y={294} textAnchor="middle">{d}°</text>)}
        {[2.5, 3, 3.5, 4].map((d) => <circle key={d} className="here" cx={A(d)} cy={Y(d)} r={6} />)}<Span from={[A(2.5), 122]} to={[A(4), 122]} /><text x={A(3.25)} y={164} textAnchor="middle">半度半度地试</text>
        {([["车身歪得多", 1], ["内侧轮快离地", 1], ["时间丢在直道上", -1]] as const).map(([name, way], i) => { const y = 370 + i * 76; return <g key={name}><text x={300} y={y + 8} textAnchor="end">{name}</text><Vec from={[way > 0 ? 340 : 480, y]} to={[way > 0 ? 480 : 340, y]} /><text x={510} y={y + 8}>{way > 0 ? "多装" : "少装"}</text></g>; })}</Show>
    </Art>
  );
}
