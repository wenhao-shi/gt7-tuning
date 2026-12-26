import { Art, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { num, once, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { during } from "../../kit/scrub.ts";
import { hookAt, OMEGA, REDLINE, WHEEL } from "../power/index.ts";
import { Axes, FEW, map, ROAD, Tacho } from "./axes.tsx";
import { between, labCar } from "./lab.ts";
import { best, ceiling, drag, hole, push, STEP } from "./lines.ts";
import { boxOf, FREE, pick, pull, REAL, spread, sprint, STOCK_BOX, TOP, type Box } from "./model.ts";

/* 真车多付的，和手感对不上的，坐进游戏里怎么看，最后把一条直道排开 */
const { Mark } = kit("gearbox"), step = (i: number) => (t: number) => during(t, i), k0 = (x: number) => `${x / 1e3}`;

const COUNTS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], TIMES = once(() => { const t = (n: number, real = FREE) => sprint(spread(1, undefined, undefined, n), 75, 250, real); return { free: COUNTS.map((n): P2 => [n, t(n) - t(6)]), real: COUNTS.map((n): P2 => [n, t(n, REAL) - t(6, REAL)]) }; });
/** toll：换一次挡的那一小会儿；几个挡最划算 */
export function Toll() {
  const a = step(0), b = step(1), n1 = hole(STOCK_BOX, 1).rpm, n2 = n1 / STEP, g = map([-0.2, 0.3], [5000, 7800], 250, 60), f = map([-0.2, 0.3], [0, 1.2], 440, 330), tau = REAL.pause, up = (t: number) => n1 + t * 2300, after = (t: number) => n2 + (t - tau) * 1800, spin = (REAL.inertia * ((n1 * OMEGA) ** 2 - (n2 * OMEGA) ** 2)) / (2 * WHEEL), c = map([3, 12], [-0.2, 0.8], 470, 80), all = TIMES(), unit = 4000;
  return (
    <Art label={`二挡换三挡：转速从 ${n1.toFixed(0)} 掉到 ${n2.toFixed(0)}，推力断开 ${tau} 秒，多花的时间是断开的加上转起发动机的。挡数从 3 到 12，算上换挡的损失，六个左右最快`}>
      <Show on={a}><Axes g={g} ys={[6000, 7000]} side="发动机转速（转/分）" /><path className="line" d={g.at([[-0.2, up(-0.2)], [0, n1], [tau, n2], [0.3, after(0.3)]])} />
        <Axes g={f} side="后轮推力" /><path className="line" d={f.at([[-0.2, 1], [0, 0.97], [0, 0], [tau, 0], [tau, 0.97], [0.3, 0.93]])} /><path className="span dash" d={[0, tau].map((t) => line([g.X(t), g.Y(t ? n2 : n1)], [g.X(t), 440])).join("")} /><text className="dim" x={696} y={470} textAnchor="end">时间 →</text></Show>
      <Mark s="omA" on={a} at={[g.X(0) + 12, g.Y(n1) - 4]}><circle className="here" cx={g.X(0)} cy={g.Y(n1)} r={6} /></Mark><Mark s="omB" on={a} at={[g.X(tau) + 14, g.Y(n2) + 26]}><circle className="here" cx={g.X(tau)} cy={g.Y(n2)} r={6} /></Mark>
      <Mark s="ta" on={a} at={[g.X(tau) + 14, 406]} say="断开这么久"><Span from={[g.X(0), 400]} to={[g.X(tau), 400]} /></Mark>
      <Mark s="Je" on={a} at={[640, 88]} anchor="middle"><circle className="face" cx={640} cy={82} r={34} /><Turn at={[640, 82]} r={48} from={2.4} to={0.7} /></Mark>
      <Show on={a}><text x={84} y={536}>断开</text><rect className="front" x={150} y={514} width={tau * unit} height={28} /><rect className="more" x={150 + tau * unit} y={514} width={spin * unit} height={28} /><text x={160 + (tau + spin) * unit} y={536}>再转起发动机</text></Show>
      <Mark s="dt" on={a} anchor="middle" at={[150 + ((tau + spin) * unit) / 2, 590]}><Span from={[150, 556]} to={[150 + (tau + spin) * unit, 556]} /></Mark>
      <Show on={b}><Axes g={c} xs={COUNTS} ys={[0, 0.2, 0.4, 0.6]} name="几个挡" side="75 → 250 km/h，比六个挡多花几秒" sayY={(y) => y.toFixed(1)} /><path className="line soft" d={c.at(all.free)} /><path className="line b" d={c.at(all.real)} />{all.real.map(([n, t]) => <circle key={n} className="now" cx={c.X(n)} cy={c.Y(t)} r={5} />)}
        <text x={c.X(12)} y={c.Y(all.real.at(-1)![1]) - 22} textAnchor="end">算上换挡的损失</text><text className="dim" x={c.X(12)} y={c.Y(0.03)} textAnchor="end">换挡不花时间</text></Show>
    </Art>
  );
}

const TOPS4 = [220, 250, 290, 340], LOSS = once(() => TOPS4.map((top) => { const b = boxOf(top), free = sprint(b, 100, 200), pause = sprint(b, 100, 200, { pause: REAL.pause, inertia: 0 }); return { top, free, pause, all: sprint(b, 100, 200, REAL) }; }));
const FIRSTS = once(() => [2.6, 3.15, 3.7].map((r) => ({ r, tip: boxOf(TOP, [r])[0]!, t: between(labCar({ "gear.1": r }), 50, 100) })));
/** feel：同一个挡和同一个车速；加上真的损失；1 挡为什么不一样 */
export function Feel() {
  const a = step(0), b = step(1), c = step(2), g = map([40, 160], [0, 1.4], 470, 80), G = (tip: number) => (v: number) => pull(tip, v) / 9.81, short = boxOf(220), long = boxOf(340), pts = [{ y: G(short[1]!)(90), s: "220 的 2 挡" }, { y: G(long[0]!)(90), s: "340 的 1 挡" }, { y: G(long[1]!)(90), s: "340 的 2 挡" }], h = map([40, 120], [0, 20e3], 470, 80), hook = hookAt(0, 0), B = (t: number) => 128 + (t / 7) * 470;
  return (
    <Art label={`车速 90 时，${pts.map((p) => `${p.s}加速 ${p.y.toFixed(2)} g`).join("，")}。算上换挡的损失，四种最高速度的加速时间都差不多。一挡的推力大半被后轮的上限截住`}>
      <Show on={a}><Axes g={g} xs={[50, 100, 150]} ys={[0, 0.5, 1]} name={ROAD} side="加速有多猛（g）" /><path className="line soft" d={g.draw(G(long[0]!), 40, long[0]! * 0.9999, 120)} /><path className="line soft" d={g.draw(G(long[1]!), 40, 160 * 0.9999, 120)} /><path className="line b" d={g.draw(G(short[1]!), 40, short[1]! * 0.9999, 120)} />
        <path className="span dash" d={line([g.X(90), 470], [g.X(90), g.Y(1.15)])} />{pts.map((p) => <circle key={p.s} className={p === pts[0] ? "now" : "here"} cx={g.X(90)} cy={g.Y(p.y)} r={6} />)}
        <text x={g.X(94)} y={g.Y(1.05)}>{pts[0]!.s}，{num(pts[0]!.y, 2)} g</text><text className="dim" x={g.X(86)} y={g.Y(1.2)} textAnchor="middle">{pts[1]!.s}，{num(pts[1]!.y, 2)} g</text><text className="dim" x={g.X(94)} y={g.Y(0.4)}>{pts[2]!.s}，{num(pts[2]!.y, 2)} g</text></Show>
      <Show on={b}><text className="dim" x={44} y={50}>100 → 200 km/h 要几秒</text>{LOSS().map((x, i) => { const y = 92 + i * 108; return <g key={x.top}><text x={112} y={y + 26} textAnchor="end">{x.top}</text><rect className="front" x={B(0)} y={y} width={B(x.free) - B(0)} height={38} /><rect className="rear" x={B(x.free)} y={y} width={B(x.pause) - B(x.free)} height={38} /><rect className="more" x={B(x.pause)} y={y} width={B(x.all) - B(x.pause)} height={38} /><text x={B(x.all) + 12} y={y + 26}>{num(x.all, 2)}</text></g>; })}
        {[["front", "实验室算的"], ["rear", "停顿"], ["more", "惯量"]].map(([cls, s], i) => <g key={s}><rect className={cls} x={128 + [0, 220, 350][i]!} y={544} width={18} height={18} /><text x={156 + [0, 220, 350][i]!} y={560}>{s}</text></g>)}</Show>
      <Show on={c}><Axes g={h} xs={[50, 75, 100]} ys={[0, 5e3, 10e3, 15e3]} name={ROAD} side="后轮推力（kN）" sayY={k0} /><rect className="cut" x={h.X(40)} y={h.Y(20e3)} width={h.X(120) - h.X(40)} height={h.Y(hook) - h.Y(20e3)} />
        {FIRSTS().map(({ r, tip, t }, i) => <g key={r}><path className={i === 1 ? "line" : "line soft"} d={h.draw((v) => push(tip, v), 40, tip * 0.9999)} /><path className="span dash" d={line([h.X(tip), h.Y(push(tip, tip * 0.9999))], [h.X(tip), 400 - i * 62])} /><text x={h.X(tip) - 8} y={422 - i * 62} textAnchor="end">{r.toFixed(2)}：{t.toFixed(2)} 秒</text></g>)}
        <path className="line" d={line([h.X(40), h.Y(hook)], [h.X(120), h.Y(hook)])} /><text x={h.X(120)} y={h.Y(hook) - 14} textAnchor="end">后轮最多接住这么多</text></Show>
    </Art>
  );
}

const MOVED = once(() => { const b: Box = STOCK_BOX.map((x, i) => (i === 2 ? 192 : x)); const at = Array.from({ length: 420 }, (_, i) => 76 + i * 0.5), same = (v: number) => Math.abs(pick(b, v).share - pick(STOCK_BOX, v).share) < 1e-9, from = at.findIndex((v) => !same(v)), to = at.findLastIndex((v) => !same(v)); return { b, h: hole(b, 1), was: hole(STOCK_BOX, 1), rest: [at.slice(0, from + 1), at.slice(to)], part: at.slice(from - 1, to + 2) }; });
/** use：直道末端看转速表；单独挪一个挡，旁边的缺口跟着变深 */
export function Use() {
  const a = step(0), b = step(1), rows = [{ rpm: REDLINE, gear: "6 挡", say: "贴着红线，车速不涨了", do: "定低了，马上调高" }, { rpm: hole(STOCK_BOX, 1).rpm, gear: "6 挡", say: "刚到该换挡的地方", do: "正好" }, { rpm: 5900, gear: "6 挡", say: "没过功率最高点", do: "定高了，不急" }], g = map([0, 300], [0.86, 1], 440, 120), { b: box, h, was, rest, part } = MOVED(), shape = (x: Box, at: number[]) => g.at(at.map((v): P2 => [v, Math.max(0.86, pick(x, v).share)]));
  return (
    <Art label="直道末端的三种转速表：贴着红线是定低了，七千转上下正好，没过功率最高点是定高了。单独把三挡调长，二挡换三挡的缺口变深">
      <Show on={a}>{rows.map((r, i) => <g key={i}><Tacho x={140} y={100 + i * 192} r={76} rpm={r.rpm} gear={r.gear} /><text x={262} y={90 + i * 192}>{r.say}</text><text className="dim" x={262} y={126 + i * 192}>{r.do}</text></g>)}</Show>
      <Show on={b}><Axes g={g} xs={FEW} ys={[0.9, 0.95, 1]} name={ROAD} side="送出最大功率的几成" sayY={(y) => share(y)} />{rest.map((at, i) => <path key={i} className="line soft" d={shape(box, at)} />)}<path className="line b" d={shape(box, part)} /><path className="line a" d={shape(STOCK_BOX, part)} />
        <Vec className="b" from={[g.X(STOCK_BOX[2]! * 0.86), 84]} to={[g.X(192 * 0.9), 84]} /><text x={g.X(192 * 0.9) + 12} y={91}>3 挡调长</text>
        <Span from={[g.X(h.v), g.Y(1)]} to={[g.X(h.v), g.Y(1 - h.short)]} /><text x={g.X(h.v)} y={g.Y(1 - h.short) + 32} textAnchor="middle">缺 {share(h.short)}，原来 {share(was.short)}</text>
        <path className="key-a" d={line([84, 540], [120, 540])} /><text x={132} y={547}>原来</text><path className="key-b" d={line([380, 540], [416, 540])} /><text x={428} y={547}>3 挡调长以后</text></Show>
    </Art>
  );
}

/** who：先看末端的转速，再把整条直道排开，每一段是谁说了算 */
export function Who() {
  const a = step(0), b = step(1), g = map([0, 300], [0, 16e3], 470, 90), hook = hookAt(0, 0), edge = 89, short = boxOf(250), shift = hole(STOCK_BOX, 1).rpm, top = 281, area = (from: number, to: number, f: (v: number) => number, cls: string) => <path className={cls} d={`${g.draw(f, from, to, 40)}${line([g.X(to), g.Y(0)], [g.X(from), g.Y(0)]).replace("M", "L")}Z`} />;
  return (
    <Art label="一只转速表标着该换挡的转速和红线；另一张图把直道从慢到快排开：先是后轮说了算，再是功率，最后是空气，六挡定得太短时才轮到红线">
      <Show on={a}><Tacho x={350} y={290} r={190} rpm={shift} gear="末端，最高挡" marks={[{ rpm: shift, say: "该换挡" }, { rpm: REDLINE, say: "红线" }]} /></Show>
      <Mark s="omr" on={a} at={[350, 520]} anchor="middle" before="红线 " after={` ÷ 该换挡的转速 ≈ ${(REDLINE / shift).toFixed(1)}`} />
      <Show on={b}>{area(20, edge, () => hook, "zone one")}{area(edge, 215, (v) => best(STOCK_BOX, v), "zone two")}{area(215, top - 0.5, (v) => Math.min(ceiling(v), push(boxOf(330)[5]!, v)), "zone three")}
        <Axes g={g} xs={FEW} ys={[0, 5e3, 10e3]} name={ROAD} side="后轮推力（kN）" sayY={k0} /><path className="line" d={line([g.X(20), g.Y(hook)], [g.X(edge), g.Y(hook)])} /><path className="line" d={g.draw((v) => best(STOCK_BOX, v), edge, 280, 160)} /><path className="line soft" d={g.draw(drag, 0, 300)} />
        <text x={g.X(54)} y={g.Y(6e3)} textAnchor="middle">后轮</text><text x={g.X(140)} y={g.Y(3.6e3)} textAnchor="middle">功率</text><text x={g.X(232)} y={g.Y(1.1e3)} textAnchor="middle">空气</text><text className="dim" x={g.X(145)} y={g.Y(1.8e3)} textAnchor="end">空气阻力</text>
        <path className="limit" d={line([g.X(short[5]!), g.Y(0)], [g.X(short[5]!), g.Y(9.5e3)])} /><text x={g.X(short[5]!)} y={g.Y(10e3)} textAnchor="middle">定太低：红线</text></Show>
    </Art>
  );
}
