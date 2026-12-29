import type { ReactNode } from "react";
import { buildCar } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { useContext } from "react";
import { At } from "../../kit/Beside.tsx";
import { A, Art, It, line, Show, Span, Sub, Vec, type P2 } from "../../kit/draw.tsx";
import { degree, num, once } from "../../kit/format.ts";
import { InTime, Play } from "../../kit/Play.tsx";
import { since, until } from "../../kit/scrub.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import { slipUse } from "../../model/tyre.ts";
import { Bend, Car, chart, ends, go, Grid, Mark, Ray, Way, type F } from "./car.tsx";
import { EASY, growth } from "./lab.ts";
import { after, critical, grips, matrix, need, roots, speedAt, stiff, topOf, type Pair } from "./model.ts";
import { ASK, HELD } from "./start.ts";

/** 正文里举例的那辆车：λ 是 0.46，稳在 1.25 g */
const LAM = ASK.lam, STILL = need(LAM, HELD), J = stiff(LAM, HELD), C = grips((n) => need(LAM, n), HELD), FULL = degree(REF.tyre.full);
/** 图里的角度统一画大这么多倍 */
export const BIG = 6;
const J_ = ({ children }: { children: string }) => <><It>J</It><Sub>{children}</Sub></>;

/* nudge ———— 同一辆车，同样的 g，在两个弯里各碰歪 1° */
export const BENDS = [55, 130] as const;
export function Nudge() {
  const k = 78, T = 3, rear = (i: number): P2 => [i ? 598 : 240, 356], head0 = degree(STILL.r) * BIG;
  const One = ({ i }: { i: 0 | 1 }) => {
    const radius = BENDS[i], v = speedAt(HELD, radius), M = matrix(J, v), x = (t: number): Pair => after(M, { f: 1, r: 1 }, t), p = rear(i), steer = degree((WHEELBASE * G * HELD) / v ** 2 + STILL.f - STILL.r) * BIG;
    const head: F = (t) => head0 + x(t).r * BIG, f = (t: number) => ends(p, head(t), k, "r").f, wheel: F = (t) => head(t) + steer, path: F = (t) => wheel(t) - (degree(STILL.f) + x(t).f) * BIG, long = 262, c = chart([p[0] - 196, p[0] + 60], [560, 440], [0, T], [0, 3.2]);
    return (
      <>
        <text x={p[0] + 66} y={34} textAnchor="end">{radius} m 的弯，{num(v * 3.6, 0)} km/h</text>
        <InTime>
          <Car at={p} k={k} head={head0} steer={steer} pin="r" tone="ghost" /><Ray from={p} deg={head0} long={long} /><Car at={p} k={k} head={head} steer={steer} pin="r" /><Ray from={p} deg={head} long={long} className="line soft" />
          <Way from={p} deg={0} long={118} className="soft" /><Way from={f} deg={path} long={96} className="soft" /><Ray from={f} deg={wheel} long={104} className="line soft" /><Ray from={f} deg={(t) => path(t) + degree(STILL.f) * BIG} long={104} />
          <Mark s="xr" at={(t) => { const q = go(p, (head(t) + head0) / 2 - 3, long + 6); return [q[0] + 8, q[1] - 2]; }}><Bend at={p} r={long - 12} from={head0} to={head} /></Mark>
          <Mark s="xf" anchor="end" at={(t) => go(f(t), wheel(t) + 12, 96)}><Bend at={f} r={92} from={(t) => wheel(t) - x(t).f * BIG} to={wheel} /></Mark>
        </InTime>
        <text x={p[0] + 14} y={p[1] - 88} className="dim">走的方向</text>
        <path className="thin" d={line([c.x0, c.y1], [c.x0, c.y0], [c.x1, c.y0])} /><path className="line" d={c.curve((t) => x(t).r)} /><InTime><A as="circle" className="here" r={6} cx={(t: number) => c.X(t)} cy={(t: number) => c.Y(x(t).r)} /></InTime>
        <Mark s="xr" at={[c.x0 + 6, c.y1 - 8]} say="随时间变" /><text x={c.x0 - 8} y={c.Y(1) + 6} textAnchor="end" className="dim">1°</text><text x={c.x1 + 6} y={c.Y(x(T).r) + 6}>{num(x(T).r, 1)}°</text><text x={c.x1} y={c.y0 + 26} textAnchor="end" className="dim">3 秒</text>
      </>
    );
  };
  return (
    <Play name="碰歪 1° 以后" length={T} rest={2.4} slow={2}>
      <Art label="同一辆车，都稳在 1.25 g，各碰歪 1°。55 米的弯里，车慢慢转回原来的样子；130 米的弯里，车头越转越进去"><One i={0} /><One i={1} /></Art>
    </Play>
  );
}

/* soft ———— 倒着读轮胎曲线：要几个 g 就得斜多少；切线有多陡，就是还有多硬 */
export function Soft() {
  const c = chart([92, 680], [500, 80], [0, 9], [0, 1.12]), d = chart([92, 680], [500, 80], [0, 9], [0, 1.5]), a: F = (t) => until(t, 0), b: F = (t) => since(t, 1), al = { f: degree(STILL.f), r: degree(STILL.r) }, U = { f: slipUse(REF.tyre, STILL.f), r: slipUse(REF.tyre, STILL.r) }, top = topOf(LAM);
  const bend = (k: keyof Pair) => line(...Array.from({ length: 140 }, (_, i): P2 => { const n = 0.001 + (i / 139) * (top - 0.002); return [d.X(degree(need(LAM, n)[k])), d.Y(n)]; }));
  /** 在 n 个 g 那一点的切线，横着跨 w 度 */
  const tangent = (k: keyof Pair, n: number, w: number, both = true) => { const x = degree(need(LAM, n)[k]), s = (grips((q) => need(LAM, q), n)[k] * Math.PI) / 180 / G; return line([d.X(x - (both ? w : 0)), d.Y(n - (both ? w : 0) * s)], [d.X(x + w), d.Y(n + w * s)]); };
  const slope = (C.f * Math.PI) / 180 / G, w = 1.5;
  return (
    <Art label="先看一个轮子的曲线：知道用掉了几成抓地，就能倒着读出斜了多少。再看整根轴：横向加速度随侧偏角涨，越接近极限越平，切线的斜率就是这根轴还有多硬">
      <Show on={a}><Grid c={c} xs={[[0, "0"], [2, "2°"], [4, "4°"], [6, "6°"]]} ys={[[0.5, "一半"], [1, "用满"]]} side="用掉了几成抓地" name="侧偏角" /><path className="line" d={c.curve((x) => slipUse(REF.tyre, (x * Math.PI) / 180))} /></Show>
      <Mark s="as" on={a} anchor="middle" at={[c.X(FULL), c.y0 + 26]}><path className="span dash" d={line([c.X(FULL), c.Y(1)], [c.X(FULL), c.y0])} /></Mark>
      <Mark s="Uf" on={a} at={[c.X(0.2), c.Y(U.f) - 12]}><Vec from={[c.X(0), c.Y(U.f)]} to={[c.X(al.f), c.Y(U.f)]} className="soft" /></Mark>
      <Mark s="alf" on={a} anchor="end" at={[c.X(al.f) - 12, c.y0 - 20]}><Vec from={[c.X(al.f), c.Y(U.f)]} to={[c.X(al.f), c.y0]} className="soft" /><circle className="here" cx={c.X(al.f)} cy={c.Y(U.f)} r={6} /></Mark>
      <Show on={b}><Grid c={d} xs={[[0, "0"], [2, "2°"], [4, "4°"], [6, "6°"], [8, "8°"]]} ys={[[0.5, "0.5"], [1, "1"]]} side="能稳稳到几个 g" name="侧偏角" /><path className="line soft" d={bend("r")} /><path className="line" d={bend("f")} /><path className="span dash" d={tangent("f", 0.4, 0.62) + tangent("r", HELD, 1.7)} />
        <text x={d.X(1.7)} y={d.Y(0.4)}>开头陡：硬</text><text x={d.X(6.9)} y={d.Y(top) - 14} textAnchor="middle">快用满：几乎平了</text><text x={d.X(6.3)} y={d.Y(1.29)} className="dim">后轴，更平</text>
        <path className="span dash" d={line([d.X(0), d.Y(HELD)], [d.X(al.f), d.Y(HELD)])} /><text x={d.X(0) - 8} y={d.Y(HELD) + 5} textAnchor="end">{HELD}</text><circle className="here" cx={d.X(al.f)} cy={d.Y(HELD)} r={6} /></Show>
      <Mark s="cf" on={b} at={[d.X(al.f - w) - 14, d.Y(HELD - w * slope / 2) + 6]} anchor="end" before="斜率 "><path className="span" d={line([d.X(al.f - w), d.Y(HELD - w * slope)], [d.X(al.f), d.Y(HELD)])} /><Span from={[d.X(al.f - w), d.Y(HELD - w * slope)]} to={[d.X(al.f - w), d.Y(HELD)]} /><Span from={[d.X(al.f - w), d.Y(HELD - w * slope)]} to={[d.X(al.f), d.Y(HELD - w * slope)]} /></Mark>
      <Show on={b}><text x={d.X(al.f - w / 2)} y={d.Y(HELD - w * slope) + 26} textAnchor="middle">多斜</text></Show>
    </Art>
  );
}

/* joint ———— 只斜一头，另一头也跟着变 */
export function Joint() {
  const k = 88, y = 250, xs = [206, 556], one = 1.75, names = ["11", "12", "21", "22"];
  const Push = ({ x, y, by, name, say }: { x: number; y: number; by: number; name: string; say: ReactNode }) => { const from = x - 24; return <><Vec from={[by > 0 ? from : x + 24, y]} to={[by > 0 ? from - by * one : x + 24 - by * one, y]} /><text x={by > 0 ? from - by * one * 0.62 : x + 86} y={by > 0 ? y - 16 : y + 6} textAnchor={by > 0 ? "middle" : "start"}>{say}</text><text x={by > 0 ? from - by * one * 0.62 : x + 86} y={by > 0 ? y + 32 : y + 34} textAnchor={by > 0 ? "middle" : "start"} className="dim"><J_>{name}</J_></text></>; };
  return (
    <Art label={`左边只有前轴多斜 1 弧度：车头多 ${num(J[0]![0]!, 1)}，车尾反而少 ${num(-J[1]![0]!, 1)}。右边只有后轴多斜：车尾多 ${num(J[1]![1]!, 1)}，车头少 ${num(-J[0]![1]!, 1)}`}>
      {xs.map((x, i) => { const e = ends([x, y], 0, k), [f, r] = [J[0]![i]!, J[1]![i]!], hit = i ? e.r : e.f, say = (v: number) => `${v > 0 ? "多" : "少"} ${num(Math.abs(v), 1)}`; return (
        <g key={x}>
          <text x={x} y={34} textAnchor="middle">只有{i ? "后" : "前"}轴多斜</text><Car at={[x, y]} k={k} steer={0} masses={false} /><Ray from={hit} deg={0} long={84} /><Ray from={hit} deg={24} long={84} className="line soft" /><Bend at={hit} r={72} from={0} to={24} />
          <Push {...{ x, y: e.f[1], by: f, name: names[i]!, say: say(f) }} /><Push {...{ x, y: e.r[1], by: r, name: names[2 + i]!, say: say(r) }} />
        </g>); })}
      <Mark s="J" anchor="middle" at={[xs[0]!, 500]} after=" 的第一列" /><Mark s="J" anchor="middle" at={[xs[1]!, 500]} after=" 的第二列" />
      <text x={360} y={560} textAnchor="middle" className="dim">每多斜 1 弧度，横向加速度变多少，m/s²</text>
    </Art>
  );
}

/* tug ———— 同样的偏差，两种车速：车头多转进去的，和路线多弯回来的 */
/** 图里举例的偏差：前轴多斜 1°，后轴多斜 1.2° */
export const HELD_OFF: Pair = { f: 1, r: 1.2 };
/** 车尾那个角每秒张开多少度、合上多少度 */
export const pulls = (v: number) => ({ open: (v / WHEELBASE) * (HELD_OFF.r - HELD_OFF.f), shut: (J[1]![0]! * HELD_OFF.f + J[1]![1]! * HELD_OFF.r) / v });
export function Tug() {
  const k = 92, size = 11, head = 30;
  return (
    <Art label="同样的一点偏差。慢的时候，路线弯过来得比车头转进去得快，角在合上；快的时候反过来，角在张开">
      {BENDS.map((radius, i) => { const p: P2 = [i ? 622 : 262, 460], v = speedAt(HELD, radius), { open, shut } = pulls(v), by = open - shut; return (
        <g key={radius}>
          <text x={p[0] - 90} y={34} textAnchor="middle">{num(v * 3.6, 0)} km/h</text>
          <Car at={p} k={k} head={head} steer={8} pin="r" shell={false} /><Ray from={p} deg={head} long={330} className="line soft" /><Way from={p} deg={0} long={196} className="soft" />
          <Bend at={p} r={316} from={head} to={head + open * size} /><Bend at={p} r={180} from={0} to={shut * size} />
          <text x={go(p, head, 340)[0] + 14} y={go(p, head, 340)[1] - 4} textAnchor="middle">车头多转 {num(open, 1)}°</text><text x={p[0] + 78} y={p[1] - 214} textAnchor="end">路线多弯 {num(shut, 1)}°</text>
          <Mark s="xr" anchor="middle" at={[p[0] - 90, 540]} before={by > 0 ? "角在张开：" : "角在合上："} after={` 每秒${by > 0 ? "大" : "小"} ${num(Math.abs(by), 1)}°`} />
        </g>); })}
      <text x={360} y={584} textAnchor="middle" className="dim">都是每秒；偏差一样，前轴 {HELD_OFF.f}°，后轴 {HELD_OFF.r}°</text>
    </Art>
  );
}

/* modes ———— 两个特征值就是两条指数曲线 */
export function Modes() {
  const T = 3, rows = BENDS.map((radius, i) => ({ c: chart([84, 660], i ? [540, 340] : [240, 70], [0, T], i ? [0, 3.4] : [0, 1.08]), s: roots(matrix(J, speedAt(HELD, radius))).map((r) => r.re) as [number, number] })), word = ["两个都是负的：都在消失", "有一个是正的：它越长越快"], [{ c, s }] = rows as [(typeof rows)[number], (typeof rows)[number]], part = 1 / -s[1];
  return (
    <Art label="上面两条指数曲线都往零掉；下面一条掉到零，另一条越长越快">
      {rows.map(({ c, s }, i) => (
        <g key={i}>
          <text x={c.x0} y={c.y1 - 22}>{word[i]}</text><path className="thin" d={line([c.x0, c.y1], [c.x0, c.y0], [c.x1, c.y0])} /><text className="dim" x={c.x0 - 10} y={c.Y(1) + 6} textAnchor="end">1</text><text className="dim" x={c.x0 - 10} y={c.Y(0) + 6} textAnchor="end">0</text>
          <Mark s="So" at={[c.X(i ? 2.5 : 1.7) + (i ? -20 : 0), c.Y(Math.exp(s[0] * (i ? 2.5 : 1.7))) - 18]} anchor={i ? "end" : "start"} after={<> = {num(s[0], 1)}</>}><path className="line" d={c.curve((t) => Math.exp(s[0] * t))} /></Mark>
          <Mark s="St" at={[c.X(0.62), c.Y(i ? 0.42 : 0.17)]} after={<> = {num(s[1], 1)}</>}><path className="line soft" d={c.curve((t) => Math.exp(s[1] * t))} /></Mark>
        </g>))}
      <Mark s="S" anchor="middle" at={[c.X(part / 2) + 22, c.y0 + 38]} before="1/|" after="| 秒，剩三成多"><path className="span dash" d={line([c.X(part), c.Y(Math.exp(-1))], [c.X(part), c.y0 + 12])} /><Span from={[c.X(0), c.y0 + 12]} to={[c.X(part), c.y0 + 12]} /></Mark>
      <text className="dim" x={660} y={580} textAnchor="end">{T} 秒</text>
    </Art>
  );
}

/* bracket ———— 方括号是两段长度的差，一段随车速缩短，一段不动 */
const STIFF = 0.56, WALL = once(() => critical(C));
export function Bracket() {
  const c = chart([84, 690], [420, 60], [60, 180], [-0.0014, 0.0032]), kmh = (v: number) => v * 3.6, one: F = (v) => 1 / (v / 3.6) ** 2, soft = (1 / C.r - 1 / C.f) / WHEELBASE, D = grips((n) => need(STIFF, n), HELD), hard = (1 / D.r - 1 / D.f) / WHEELBASE, vc = kmh(WALL()), a: F = (t) => until(t, 0), b: F = (t) => since(t, 1), zero = c.Y(0);
  const Two = ({ v, good }: { v: number; good: boolean }) => { const y = c.Y(one(v)), z = c.Y(soft); return <><Span from={[c.X(v) - 8, zero]} to={[c.X(v) - 8, y]} /><Span from={[c.X(v) + 8, zero]} to={[c.X(v) + 8, z]} /><path className="stem" d={line([c.X(v) - 8, z], [c.X(v) - 8, y])} /><text x={c.X(v) + (good ? -20 : 22)} y={(y + z) / 2 + 6} textAnchor={good ? "end" : "start"}>{good ? "多出来：正" : "不够：负"}</text></>; };
  /** 三种车速下，碰歪以后车尾那个角怎么走 */
  const tries = [0.8, 1, 1.25].map((x) => ({ v: vc * x, M: matrix(J, (vc * x) / 3.6) })), say = ["消失", "停在那里", "越来越大"];
  return (
    <Art label="一段是车速平方的倒数，随车速缩短；另一段是后轴比前轴软多少，不随车速变。两段一样长的那个车速，就是临界车速">
      <path className="span" d={line([c.x0, zero], [c.x1, zero])} /><text className="dim" x={c.x0 - 10} y={zero + 6} textAnchor="end">0</text>
      {[80, 120, 160].map((v) => <text key={v} className="dim" x={c.X(v)} y={zero + 26} textAnchor="middle">{v}</text>)}<text className="dim" x={c.x1} y={zero + 52} textAnchor="end">车速（km/h）</text>
      <path className="line" d={c.curve(one, 63)} /><path className="line soft" d={line([c.x0, c.Y(soft)], [c.x1, c.Y(soft)])} />
      <Mark s="v" at={[c.X(66) + 26, c.Y(one(66)) + 4]} before="1/" after="²" />
      <Mark s="cr" anchor="end" at={[c.x1, c.Y(soft) - 14]} before="(1/" after={<> − 1/<It>c</It><Sub>f</Sub>)/<It>L</It></>} />
      <Show on={a}><Two v={84} good /><Two v={146} good={false} /></Show>
      <Show on={b}><path className="line faint" d={line([c.x0, c.Y(hard)], [c.x1, c.Y(hard)])} /><text x={c.x0} y={c.Y(hard) + 28} className="dim">后轴更硬的车：在零以下，永远碰不到</text></Show>
      <Mark s="vc" on={b} anchor="middle" at={[c.X(vc), c.Y(soft) - 44]} after={` = ${num(vc, 0)} km/h`}><path className="span dash" d={line([c.X(vc), zero], [c.X(vc), c.Y(soft) - 34])} /><circle className="here" cx={c.X(vc)} cy={c.Y(soft)} r={6} /></Mark>
      <Show on={b}>{tries.map(({ v, M }, i) => { const q = chart([100 + i * 212, 260 + i * 212], [560, 484], [0, 3], [0, 3]); return <g key={i}><path className="thin" d={line([q.x0, q.y1], [q.x0, q.y0], [q.x1, q.y0])} /><path className="line" d={q.curve((t) => Math.min(3, after(M, { f: 1, r: 1 }, t).r))} /><text x={(q.x0 + q.x1) / 2} y={q.y1 - 6} textAnchor="middle">{num(v, 0)}：{say[i]}</text></g>; })}<text className="dim" x={684} y={590} textAnchor="end">碰歪 1° 以后三秒</text></Show>
    </Art>
  );
}

/* wheel ———— 车速不动，要几个 g 就得打多少方向 */
export const STEADY = 100;
export const steerAt = (n: number, lam = LAM, v = STEADY / 3.6) => { const s = need(lam, n); return degree((WHEELBASE * G * n) / v ** 2 + s.f - s.r); };
/** 车速不动，方向不用再多打的那个 g */
export const turning = once(() => { let lo = 1, hi = topOf(LAM) - 0.002; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (critical(grips((n) => need(LAM, n), m)) * 3.6 > STEADY) lo = m; else hi = m; } return lo; });
export function Wheel() {
  const c = chart([84, 690], [490, 70], [0.6, 1.42], [0.8, 2.8]), top = topOf(LAM) - 0.001, own: F = (n) => degree((WHEELBASE * G * n) / (STEADY / 3.6) ** 2), n0 = turning(), at = 1.31;
  return (
    <Art label={`车速 ${STEADY} km/h 不变。要的 g 越多，方向打得越多；过了 ${num(n0, 2)} g，方向反而要往回收，那一刻临界车速正好是 ${STEADY} km/h`}>
      <Grid c={c} xs={[[0.6, "0.6"], [0.8, "0.8"], [1, "1"], [1.2, "1.2"], [1.4, "1.4"]]} ys={[[1, "1°"], [2, "2°"]]} name="横向加速度（g）" side={`方向打多少，车速一直是 ${STEADY} km/h`} />
      <path className="span dash" d={c.curve(own, 0.6, 1.4)} /><text className="dim" x={c.X(1.19)} y={c.Y(own(1.19)) - 14} textAnchor="end">弯自己要的，<It>Lgn</It>/<It>v</It>²</text>
      <path className="line" d={c.curve((n) => steerAt(n), 0.6, top, 200)} />
      <Mark s="de" at={[c.X(0.8) + 14, c.Y(1.02)]}><Span from={[c.X(0.8), c.y0]} to={[c.X(0.8), c.Y(steerAt(0.8))]} /></Mark>
      <Mark s="alr" at={[c.X(at) + 10, c.Y((own(at) + steerAt(at)) / 2) + 4]} anchor="start" after={<> − <It>α</It><Sub>f</Sub></>}><Span from={[c.X(at), c.Y(own(at))]} to={[c.X(at), c.Y(steerAt(at))]} /></Mark>
      <Mark s="vc" at={[c.X(n0) - 8, c.y0 - 52]} anchor="end" before="从这里起 " after={<> ≤ <It>v</It></>}><path className="span dash" d={line([c.X(n0), c.y0], [c.X(n0), c.Y(steerAt(n0))])} /><circle className="here" cx={c.X(n0)} cy={c.Y(steerAt(n0))} r={6} /></Mark>
      <Vec from={[c.X(0.94), c.Y(steerAt(0.94)) + 46]} to={[c.X(1.1), c.Y(steerAt(1.1)) + 46]} /><text x={c.X(1.03)} y={c.Y(steerAt(1.03)) + 84}>还要多打</text><text x={c.X(1.345)} y={c.Y(1.3)} textAnchor="end">往回收</text>
      <text className="dim" x={c.X(top) + 8} y={c.y0 - 14}>极限</text>
    </Art>
  );
}

/* fade ———— 先用满的那一头，先软到零 */
export function Fade() {
  const hi = 1.42;
  return (
    <Art label="两辆车。后轴先用满的，后轴的刚度先掉到零；前轴先用满的，前轴的先掉到零">
      {[LAM, STIFF].map((lam, i) => { const c = chart([i ? 418 : 66, i ? 706 : 354], [450, 110], [0.9, hi], [0, 160]), top = topOf(lam) - 0.0005, g = (k: keyof Pair): F => (n) => Math.max(0, grips((x) => need(lam, x), Math.min(n, top - 2e-4))[k]), last = i ? "f" : "r", kept = i ? "r" : "f"; return (
        <g key={lam}>
          <text x={c.x0} y={56}>{i ? "前轴先用满" : "后轴先用满"}</text><text x={c.x0} y={84} className="dim"><It>λ</It> = {lam}</text>
          <Grid c={c} xs={[[1, "1"], [1.2, "1.2"], [1.4, "1.4 g"]]} ys={i ? [] : [[50, "50"], [100, "100"], [150, "150"]]} />
          <Mark s="cf" at={[c.X(1.0) + (i ? -4 : 12), c.Y(g("f")(1.0)) + (i ? 34 : -10)]} anchor={i ? "end" : "start"} say=""><path className="line" d={c.curve(g("f"), 0.9, top, 160)} /></Mark>
          <Mark s="cr" at={[c.X(1.0) + (i ? 12 : -4), c.Y(g("r")(1.0)) + (i ? -8 : 34)]} anchor={i ? "start" : "end"} say=""><path className="line soft" d={c.curve(g("r"), 0.9, top, 160)} /></Mark>
          <circle className="here" cx={c.X(top)} cy={c.Y(g(last)(top))} r={6} /><text x={c.X(top) - 14} y={c.Y(0) - 14} textAnchor="end">先到零</text>
          <circle className="open" cx={c.X(top)} cy={c.Y(g(kept)(top))} r={5} />
          <text x={c.x0} y={532}>{i ? "小模型里没有临界车速" : "临界车速也掉到零"}</text>
        </g>); })}
      <text x={360} y={576} textAnchor="middle" className="dim">竖着是每根轴还有多硬，m/s² 每弧度；横着是几个 g</text>
    </Art>
  );
}

/* delay ———— 偏差翻一倍要多久，人动手要多久 */
/** 卡车模拟器试验里，用模型拟合出来的延迟 s */
export const HUMAN = [0.19, 0.34] as const;
export const grow = once(() => { const car = buildCar({ ...DEFAULT_SETUP, ...EASY }); return [0.95, 0.98].map((part) => growth(car, 130, part)) as [number, number]; });
export function Delay() {
  const c = chart([84, 660], [480, 80], [0, 0.6], [0, 3.6]), [slow, fast] = grow();
  return (
    <Art label="偏差随时间按指数变大，和人动手前的那段延迟画在一起。延迟那段时间里，偏差差不多大了一倍">
      <rect className="band" x={c.X(HUMAN[0])} width={c.X(HUMAN[1]) - c.X(HUMAN[0])} y={c.y1} height={c.y0 - c.y1} /><text x={c.X((HUMAN[0] + HUMAN[1]) / 2)} y={c.y1 - 14} textAnchor="middle">人动手前的延迟</text>
      <Grid c={c} xs={[[0, "0"], [0.2, "0.2"], [0.4, "0.4"], [0.6, "0.6"]]} ys={[[1, "1 倍"], [2, "2 倍"], [3, "3 倍"]]} name="开始歪以后（秒）" />
      <path className="line soft" d={c.curve((t) => Math.exp(slow * t))} /><path className="line" d={c.curve((t) => Math.exp(fast * t), 0, Math.log(3.6) / fast)} />
      {[fast, slow].map((s, i) => <g key={i}><circle className="here" cx={c.X(Math.LN2 / s)} cy={c.Y(2)} r={6} /><path className="span dash" d={line([c.X(Math.LN2 / s), c.Y(2)], [c.X(Math.LN2 / s), c.y0])} /><text x={c.X(Math.LN2 / s) + 8} y={c.y0 - (i ? 14 : 44)}>{num(Math.LN2 / s, 2)} 秒</text></g>)}
      <text x={c.X(Math.log(3.3) / fast) - 14} y={c.Y(3.3) + 6} textAnchor="end">极限的 98%</text><text x={c.X(0.6)} y={c.Y(Math.exp(slow * 0.56)) + 44} textAnchor="end" className="dim">95%</text>
    </Art>
  );
}
