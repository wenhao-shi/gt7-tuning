import { Cell, Room } from "../../kit/room.tsx";
import { useContext, useEffect, useState } from "react";
import { useSeen } from "../../kit/controls.tsx";
import { Art, It, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { once, share } from "../../kit/format.ts";
import { Plot } from "../../kit/plot.tsx";
import { kit } from "../../kit/kit.tsx";
import { during, since } from "../../kit/scrub.ts";
import type { BumpId } from "../../../library/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import { dampingSweep } from "../../../engine/index.ts";
import { Corner, mid, REST, to, type F, type Spot } from "./corner.tsx";
import { caseOf, CASES, crossHz, endHz, FRONT, lab, lockHz, MEAN, setupOf, unbent, VALVE } from "./model.ts";
import { twoLines } from "./oil.ts";
import { alone, answer } from "./ride.ts";

const { Mark } = kit("damper"), it = (s: string) => <It>{s}</It>;
export const ROADS: Record<BumpId, string> = { kerb: "压上路肩", teeth: "锯齿路肩", hump: "单个颠簸", rough: "粗糙路面" };

/** band：路面每秒起伏几次，接地力变多少；车身动多少，从哪里开始加阻尼反而更颠，到哪里为止 */
export function Band() {
  const x0 = 96, x1 = 690, y0 = 490, y1 = 56, X = (f: number) => x0 + ((x1 - x0) * f) / 20, Xb = (f: number) => x0 + ((x1 - x0) * f) / 16, a: F = (t) => during(t, 0), b: F = (t) => since(t, 1), top = 850, Yf = (v: number) => y0 - ((y0 - y1) * Math.min(v, top)) / top, Yb = (v: number) => y0 - ((y0 - y1) * Math.min(v, 5)) / 5;
  const curve = (f: (hz: number) => number, X: (hz: number) => number, Y: (v: number) => number, max: number, upTo: number) => { let out = "", pen = false; for (let i = 0; i <= 400; i++) { const hz = 0.4 + ((upTo - 0.4) * i) / 400, v = f(hz); if (v > max) { pen = false; continue; } out += `${pen ? "L" : "M"}${X(hz).toFixed(1)} ${Y(v).toFixed(1)}`; pen = true; } return out; };
  const force = (r: number) => curve((hz) => answer(FRONT, r, hz).force / 1000, X, Yf, top, 20), body = (r: number, upTo = 16) => curve((hz) => answer(FRONT, r, hz).body, Xb, Yb, 5, upTo), cross = crossHz(FRONT), end = endHz(FRONT), lock = lockHz(FRONT), at5 = [0.35, 1.4].map((r) => answer(FRONT, r, 5).body) as [number, number];
  return (
    <Art h={640} label="横轴是路面每秒起伏几次。先看接地力变多少：阻尼太小有两个尖，太大时尖搬到锁死的频率。再看车身动多少：比分界慢，加阻尼更稳；比它快，加阻尼更颠，直到 13.8 赫兹">
      <path className="thin" d={`M${x0} ${y1 - 10}V${y0}H${x1}`} />{([[a, X, [5, 10, 15, 20]], [b, Xb, [5, 10, 15]]] as const).map(([on, X, ticks], i) => <Show key={i} on={on}>{ticks.map((f) => <text key={f} className="dim" x={X(f)} y={y0 + 28} textAnchor="middle">{f}</text>)}</Show>)}<text className="dim" x={x1} y={y0 + 62} textAnchor="end">路面每秒起伏几次（Hz）</text>
      <Show on={a}>{[200, 400, 600, 800].map((v) => <g key={v}><path className="grid" d={`M${x0} ${Yf(v)}H${x1}`} /><text className="dim" x={x0 - 10} y={Yf(v) + 6} textAnchor="end">{v}</text></g>)}<text x={x0} y={24}>路面每高 1 mm，接地力变多少牛</text>
        <path className="line soft" d={force(0.15)} /><path className="line" d={force(1.5)} /><path className="line a" d={force(MEAN / 100)} />
        <text className="dim" x={x1} y={Yf(660)} textAnchor="end">15%：车轮跳</text><text x={X(6)} y={Yf(770)}>150%：锁成一块</text><text className="blue" x={X(6.4)} y={Yf(answer(FRONT, MEAN / 100, 8).force / 1000) + 40}>原始 {MEAN}%</text><path className="span dash" d={line([X(lock), y0], [X(lock), y1])} /></Show>
      <Show on={b}>{[1, 2, 3, 4].map((v) => <g key={v}><path className="grid" d={`M${x0} ${Yb(v)}H${x1}`} /><text className="dim" x={x0 - 10} y={Yb(v) + 6} textAnchor="end">{v}</text></g>)}<text x={x0} y={24}>车身晃的幅度，是路面起伏的几倍</text>
        <path className="line faint" d={body(0, 9)} /><path className="line faint" d={body(50, 9)} /><text className="dim" x={Xb(2.5)} y={Yb(4.3)} textAnchor="end">无阻尼</text><text className="dim" x={Xb(5.9)} y={Yb(4.3)}>完全锁死</text>
        <path className="line soft" d={body(0.35)} /><path className="line" d={body(1.4)} /><circle className="here" cx={Xb(cross)} cy={Yb(answer(FRONT, 0, cross).body)} r={6} />
        <path className="span dash" d={line([Xb(end), y0], [Xb(end), y1 + 90])} /><text x={Xb(end)} y={y1 + 80} textAnchor="middle">{end.toFixed(1)}</text>
        <Span from={[Xb(5), Yb(at5[0])]} to={[Xb(5), Yb(at5[1])]} /><circle className="here" cx={Xb(5)} cy={Yb(at5[0])} r={5} /><circle className="here" cx={Xb(5)} cy={Yb(at5[1])} r={5} />
        <text x={Xb(7)} y={Yb(2.4)}>140%</text><text className="dim" x={Xb(2.15)} y={Yb(2.9)} textAnchor="end">35%</text>
        <Span from={[Xb(cross), 586]} to={[Xb(end), 586]} /><text x={(Xb(cross) + Xb(end)) / 2} y={620} textAnchor="middle">越硬，车身越颠</text></Show>
      <Mark s="omx" on={b} after="/2π" at={[Xb(cross) + 8, y0 - 12]}><path className="span dash" d={line([Xb(cross), y0], [Xb(cross), y1])} /></Mark>
    </Art>
  );
}

const SCALES = [0.15, 0.3, 0.5, 0.75, 1, 1.4, 2, 3];
const curves = once(() => { const car = buildCar(setupOf(VALVE)); return CASES.map((id) => ({ id, lab: dampingSweep(car, caseOf(id), SCALES).map((p) => p.variation[1]), own: SCALES.map((s) => alone(FRONT, "f", id, s)) })); });
/** ucurve：四种路面，整车和一个角。要算几十遍，等页面空下来、图快到了再算 */
export function Ucurve() {
  const room = useContext(Room);
  const [box, near] = useSeen<HTMLDivElement>("150% 0px"), [all, setAll] = useState<ReturnType<typeof curves> | null>(null);
  useEffect(() => { if (near && !all) { const t = setTimeout(() => setAll(curves()), 60); return () => clearTimeout(t); } }, [near, all]);
  const at = (s: number) => Math.log2(s);
  return (
    <div className="flat">
      <div ref={box} className="four"><Cell wide={0.48} phone={0.48}>{CASES.map((id, n) => { const c = all?.[n]; return (
        <Plot key={id} label={`${ROADS[id]}：右前轮接地力波动随阻尼的变化`} height={room?.phone || innerWide() < 720 ? 122 : innerWide() < 1080 ? 150 : 250} x={{ min: at(0.15), max: at(3), ticks: [0.25, 0.5, 1, 2].map(at), name: "阻尼是原来的几倍", show: (x) => String(+(2 ** x).toFixed(2)) }} y={{ min: 0, max: id === "kerb" ? 0.8 : 0.5, ticks: id === "kerb" ? [0, 0.4, 0.8] : [0, 0.2, 0.4], name: ROADS[id], show: (y) => `${Math.round(y * 100)}%` }}>
          {({ X, Y }) => { const path = (list: number[]) => list.map((v, i) => `${i ? "L" : "M"}${X(at(SCALES[i]!))} ${Y(v)}`).join(""); return c && <><path className="line faint" d={path(c.own)} /><path className="line" d={path(c.lab)} /><circle className="was" cx={X(0)} cy={Y(c.lab[4]!)} r={5} /></>; }}
        </Plot>); })}</Cell></div>
      <p className="key"><i />实验室的整车<i className="a dot" />原始阻尼<i className="faint" />只算一个角的小模型</p>
    </div>
  );
}
const innerWide = () => (typeof innerWidth === "undefined" ? 1600 : innerWidth);

/** sides：车轮抬起来、落回去，车身各挨什么力；然后看一直来回时，减振器平均把车身往哪边拉 */
export function Sides() {
  const a: F = (t) => during(t, 0), b: F = (t) => since(t, 1), one: Spot = { x: 160, y: 318, k: 0.82 }, two: Spot = { x: 514, y: 318, k: 0.82 }, up: F = () => 26, down: F = () => -20, FLIP = { bump: VALVE.rebound, rebound: VALVE.bump };
  const bars = CASES.map((id) => ({ id, was: lab(VALVE, id).jolt, now: lab(FLIP, id).jolt })), bx = 190, w = (v: number) => (v / 34) * 440;
  /** 车身底边受的力：start 在车身下沿 */
  const Push = ({ s, x, long, dir }: { s: Spot; x: number; long: number; dir: 1 | -1 }) => { const p = to(s, x, REST.body - 6); return dir > 0 ? <Vec from={[p[0], p[1] + long]} to={[p[0], p[1]]} /> : <Vec from={[p[0], p[1]]} to={[p[0], p[1] + long]} />; };
  const v = (u: number) => Math.sin(2 * Math.PI * u), x0 = 96, x1 = 690, X = (u: number) => x0 + ((x1 - x0) * u) / 2, area = (f: (u: number) => number, y: number, h: number) => `${line([x0, y], ...Array.from({ length: 121 }, (_, i): P2 => [X(i / 60), y - h * f(i / 60)]), [x1, y])}Z`, yv = 150, hv = 84, yf = 410, hf = 58, force = (u: number) => (v(u) > 0 ? 1 : 2) * v(u), mean = 1 / Math.PI;
  return (
    <Art label="车轮抬起来时，弹簧和减振器都往上推车身，两个力相加；车轮落回去时，弹簧往上推，减振器往下拉，两个力相减。一直来回时，回弹那一半的力更大，平均就是往下拉">
      <Show on={a}>
        <Corner spot={one} y={up} r={up} /><Corner spot={two} y={down} r={down} />
        <text x={one.x} y={34} textAnchor="middle">车轮抬起来，压缩</text><text x={two.x} y={34} textAnchor="middle">车轮落回去，回弹</text>
        <Push s={one} x={-84} long={78} dir={1} /><Push s={two} x={-84} long={44} dir={1} /><text className="dim" x={to(one, -96, 0)[0]} y={to(one, 0, 176)[1]} textAnchor="end">弹簧</text><text className="dim" x={to(two, -96, 0)[0]} y={to(two, 0, 176)[1]} textAnchor="end">弹簧</text>
        <text x={one.x} y={to(one, 0, mid.body)[1] + 6} textAnchor="middle" className="on">两个力相加</text><text x={two.x} y={to(two, 0, mid.body)[1] + 6} textAnchor="middle" className="on">两个力相减</text>
      </Show>
      <Mark s="cb" on={a} at={[to(one, 98, 0)[0], to(one, 0, 170)[1]]} after=" × 速度"><Push s={one} x={84} long={40} dir={1} /></Mark>
      <Mark s="cr" on={a} at={[to(two, 98, 0)[0], to(two, 0, 170)[1]]} after=" × 速度"><Push s={two} x={84} long={78} dir={-1} /></Mark>
      <Show on={a}><text x={30} y={386}>车身受的冲击</text>{bars.map(({ id, was, now }, i) => { const y = 402 + i * 44; return <g key={id}><text className="dim" x={30} y={y + 20}>{ROADS[id]}</text><rect className="front" x={bx} y={y + 5} width={w(was)} height={18} /><rect className="more" x={bx + w(was)} y={y + 5} width={w(now) - w(was)} height={18} /><path className="line a" d={`M${bx + w(was)} ${y}v28`} /></g>; })}</Show>
      <Show on={b}>
        <text x={x0} y={36}>车轮靠近车身的速度 {it("ẏ − ż")}</text><path className="loop flat" d={area(v, yv, hv)} /><path className="thin" d={`M${x0} ${yv}H${x1}`} /><text className="dim" x={X(0.25)} y={yv - 20} textAnchor="middle">压缩</text><text className="dim" x={X(0.75)} y={yv + 32} textAnchor="middle">回弹</text>
        <text x={x0} y={296}>减振器给车身的力，往上为正</text><path className="loop flat" d={area(force, yf, hf)} /><path className="thin" d={`M${x0} ${yf}H${x1}`} /><text className="dim" x={x1} y={584} textAnchor="end">时间 →</text>
      </Show>
      <Mark s="vm" on={b} before="平均 " at={[x1 - 6, yv - hv * 2 * mean - 34]} anchor="end"><path className="span dash" d={line([x0, yv - hv * 2 * mean], [x1, yv - hv * 2 * mean])} /><Span from={[X(1.5), yv]} to={[X(1.5), yv - hv * 2 * mean]} /></Mark>
      <Mark s="cb" on={b} at={[X(0.25) + 34, yf - hf + 2]} after=" × 速度"><Span from={[X(0.25), yf]} to={[X(0.25), yf - hf]} /></Mark><Mark s="cr" on={b} at={[X(0.75) + 50, yf + 2 * hf]} after=" × 速度"><Span from={[X(0.75), yf]} to={[X(0.75), yf + 2 * hf]} /></Mark>
      <Mark s="Fm" on={b} at={[X(1.25) + 14, yf + hf * mean + 40]} say="平均，往下拉"><path className="line" d={line([x0, yf + hf * mean], [x1, yf + hf * mean])} /><Vec from={[X(1.25), yf]} to={[X(1.25), yf + hf * mean + 28]} /></Mark>
    </Art>
  );
}

/** bent：走得快时，弯的曲线让开多少；假如一直是直的，路肩上会怎样 */
export function Bent() {
  const x0 = 104, x1 = 640, y0 = 400, y1 = 40, V = 1.3, top = 16500, at = 1.2, slope = twoLines(0.01) / 0.01, X = (s: number) => x0 + ((x1 - x0) * s) / V, Y = (f: number) => y0 - ((y0 - y1) * f) / top, was = lab(VALVE, "kerb").variation[1], now = unbent("kerb").variation[1], bar = (v: number) => v * 1150;
  return (
    <Art label={`活塞快到每秒 1.2 米时，实验室的减振器只出直线的 52%。假如阀门不打开，压上路肩时接地力波动从 ${share(was, 1)} 升到 ${share(now, 1)}`}>
      <path className="thin" d={`M${x0} ${y1}V${y0}H${x1}`} />{[5, 10, 15].map((f) => <g key={f}><path className="grid" d={`M${x0} ${Y(f * 1000)}H${x1}`} /><text className="dim" x={x0 - 10} y={Y(f * 1000) + 6} textAnchor="end">{f} kN</text></g>)}
      <path className="line b" d={line([x0, y0], [X(V), Y(slope * V)])} /><path className="line a" d={line([x0, y0], [X(0.04), Y(twoLines(0.04))], [X(V), Y(twoLines(V))])} />
      <text x={X(0.84)} y={Y(slope * 0.93)} textAnchor="end">阀门不打开</text><text x={X(0.98)} y={Y(twoLines(0.98)) + 38}>实验室的</text>
      <path className="span dash" d={line([X(at), y0], [X(at), Y(slope * at)])} /><Span from={[X(at) + 26, y0]} to={[X(at) + 26, Y(twoLines(at))]} /><text x={X(at) + 38} y={Y(twoLines(at) / 2) + 6}>{share(twoLines(at) / (slope * at))}</text>
      <Mark s="vd" before="活塞的速度 " at={[x1, y0 + 32]} anchor="end" after=" = 1.2 m/s" /><Mark s="Fd" at={[x0, 24]} anchor="middle" />
      <text x={x0} y={482}>压上路肩，右前轮的接地力波动</text><rect className="front" x={x0} y={500} width={bar(was)} height={20} /><rect className="more" x={x0 + bar(was)} y={500} width={bar(now - was)} height={20} /><path className="line a" d={`M${x0 + bar(was)} 494v32`} />
      <text className="dim" x={x0} y={560}>实验室的 {share(was, 1)}，不打开 {share(now, 1)}</text>
    </Art>
  );
}

/** map：横着是压缩，竖着是回弹。同一条斜线上总量一样。先看只改分法，路肩怎么变；再看每一种毛病往哪边走 */
export function ValveMap() {
  const x0 = 96, y0 = 520, S = 3.12, X = (p: number) => x0 + p * S, Y = (p: number) => y0 - p * S, P = (b: number, r: number): P2 => [X(b), Y(r)], o = P(VALVE.bump, VALVE.rebound), a: F = (t) => during(t, 0), b: F = (t) => since(t, 1);
  const swaps = [{ bump: VALVE.bump - 15, rebound: VALVE.rebound + 15 }, VALVE, { bump: VALVE.rebound, rebound: VALVE.bump }];
  return (
    <Art label="压缩和回弹两个滑块排成一张图。起点是 45、90，回弹是压缩的两倍。往右上总量变大，往左上是把压缩换给回弹">
      <path className="ground" d={line([x0, y0 - 150 * S + 6], [x0, y0], [x0 + 172 * S, y0])} />
      {[50, 100, 150].map((p) => <g key={p}><path className="grid" d={line(P(p, 0), P(p, 146))} /><path className="grid" d={line(P(0, p), P(166, p))} /><text className="dim" x={X(p)} y={y0 + 26} textAnchor="middle">{p}</text><text className="dim" x={x0 - 10} y={Y(p) + 6} textAnchor="end">{p}</text></g>)}
      <path className="span dash" d={line(P(0, 135), P(135, 0))} /><text className="dim" x={X(115)} y={Y(26)}>总量一样</text>
      <Mark s="cb" before="压缩 " after="（%）" at={[x0 + 172 * S, y0 + 54]} anchor="end" /><Mark s="cr" before="回弹 " after="（%）" at={[x0 - 60, 20]} />
      <Show on={a}>{swaps.map((v) => { const [x, y] = P(v.bump, v.rebound); return <g key={v.bump}><circle className="here" cx={x} cy={y} r={8} /><text x={x + 20} y={y - 6}>{v.bump}/{v.rebound}：路肩 {share(lab(v, "kerb").variation[1], 1)}</text></g>; })}</Show>
      <Show on={b}><path className="span dash" d={line(P(0, 0), P(74, 148))} /><text className="dim" x={X(79)} y={Y(139)}>回弹是压缩的两倍</text>
        <g className="move4">
          <Vec from={P(45, 98)} to={P(45, 128)} /><text x={X(45)} y={Y(133)} textAnchor="middle">① 还在晃</text>
          <Vec from={P(41, 84)} to={P(28, 55)} /><text x={X(33)} y={Y(47)}>② 太碎发虚</text>
          <Vec from={P(39, 95)} to={P(18, 117)} /><text x={X(3)} y={Y(89)}>③ 弹开</text>
          <Vec from={P(51, 85)} to={P(66, 71)} /><text x={X(70)} y={Y(71)}>④ 越坐越低</text>
        </g>
        <circle className="here" cx={o[0]} cy={o[1]} r={8} /><text x={o[0] + 22} y={o[1] + 6}>起点 45/90</text></Show>
    </Art>
  );
}
