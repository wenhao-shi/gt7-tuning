import type { ReactNode } from "react";
import { DEG } from "../../../engine/index.ts";
import { A, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { num, once, pct } from "../../kit/format.ts";
import { during, path, since, until } from "../../kit/scrub.ts";
import { TYRE } from "../../model/reference.ts";
import { back, course, KNOCK, steerFor, turnIn } from "./back.ts";
import { limitOf, price, rears, table } from "./lab.ts";
import { arm } from "./model.ts";
import { bite, carLimit, each, gain, lf, lr, rear, rearLimit } from "./pair.ts";
import { PEAK, STOCK } from "./start.ts";
import { go, Mark, Tyre, type Num } from "./wheels.tsx";

/* 画在画布里的坐标图，和被推歪的车 */
const N = (x: number) => num(x, 0, "N"), up = Math.PI / 2;
const plot = (f: (x: number) => P2, from: number, to: number, points = 60) => line(...Array.from({ length: points + 1 }, (_, i) => f(from + ((to - from) * i) / points)));
interface Scale { from: number; to: number; at: P2 }
const on = ({ from, to, at: [a, b] }: Scale) => (v: number) => a + ((v - from) / (to - from)) * (b - a);
/** 坐标轴。side 是纵轴的名字，name 是横轴的 */
function Axes({ x, y, xs, ys, name, side }: { x: Scale; y: Scale; xs: [number, string][]; ys: [number, string][]; name: string; side: string }) {
  const X = on(x), Y = on(y);
  return <g className="axis">
    {ys.map(([v, t]) => <g key={v}><path d={line([x.at[0], Y(v)], [x.at[1], Y(v)])} /><text x={x.at[0] - 10} y={Y(v) + 6} textAnchor="end">{t}</text></g>)}
    {xs.map(([v, t]) => <g key={v}><path className="base" d={line([X(v), y.at[0]], [X(v), y.at[0] + 7])} /><text x={X(v)} y={y.at[0] + 30} textAnchor="middle">{t}</text></g>)}
    <path className="base" d={line([x.at[0], y.at[0]], [x.at[1], y.at[0]])} /><text x={x.at[0] - 40} y={y.at[1] - 20}>{side}</text><text x={x.at[1]} y={y.at[0] + 58} textAnchor="end">{name}</text>
  </g>;
}

/* curve ———— 弯里的两个后轮。为了看得清，这张图用内束 0.5° */
export const SHOWN = 0.5;
const top = once(() => rear(PEAK));
/** 三屏：各多出多少，两项加起来，到极限 */
export const curveAt = once(() => [top().al, top().al, TYRE.full].map((al) => { const m = top().most, now = each(m, al, SHOWN * DEG), was = each(m, al, 0), g = gain(m, al, SHOWN * DEG); return { al, now, was, out: now.out - was.out, in: now.in - was.in, all: now.out + now.in - was.out - was.in, load: g.load, bend: g.bend }; }));
export function Curve() {
  const m = top().most, s = curveAt(), x: Scale = { from: 0, to: 9, at: [66, 476] }, y: Scale = { from: 0, to: 8000, at: [500, 80] }, X = on(x), Y = on(y), al: Num = (t) => path(t, s.map((v) => v.al / DEG)), one = (t: number) => until(t, 1), last = (t: number) => since(t, 2);
  const F = (side: "out" | "in", a: number) => m[side] * bite(a * DEG), zero = 330, k = 0.24, bars: [string, string, Num, number][] = [["外侧", "front", (t) => path(t, s.map((v) => v.out)), 0], ["内侧", "rear", (t) => path(t, s.map((v) => v.in)), 0], ["赚", "front", (t) => path(t, s.map((v) => v.load)), 1], ["扣", "rear", (t) => path(t, s.map((v) => v.bend)), 1]];
  const col = (i: number) => 540 + (i % 2) * 62, seen = [(t: number) => during(t, 0), (t: number) => during(t, 1), last];
  return (
    <Art label="外侧和内侧后轮的侧向力曲线。束角让外侧轮往前走 ε，内侧轮往后退 ε；旁边是各多出多少，加起来是 F_ε">
      <Axes x={x} y={y} xs={[0, 2, 4, 6, 8].map((v) => [v, `${v}`])} ys={[2000, 4000, 6000, 8000].map((v) => [v, `${v / 1000}`])} side="一个后轮的侧向力（kN）" name="轮子自己的侧偏角（°）" />
      <Mark s="Fo" anchor="end" at={[468, Y(m.out) - 12]} before="外侧轮最多 "><path className="line" d={plot((a) => [X(a), Y(F("out", a))], 0, 9)} /></Mark>
      <Mark s="Fi" anchor="end" at={[468, Y(m.in) + 30]} before="内侧轮最多 "><path className="line soft" d={plot((a) => [X(a), Y(F("in", a))], 0, 9)} /></Mark>
      <Mark s="as" anchor="end" at={[X(8) - 8, Y(500)]} say=""><path className="mark" d={line([X(8), Y(0)], [X(8), Y(m.out)])} /></Mark>
      <Mark s="al" on={one} at={[X(s[0]!.al / DEG) - 22, Y(300)]} anchor="end"><path className="mark" d={line([X(s[0]!.al / DEG), Y(0)], [X(s[0]!.al / DEG), Y(F("out", s[0]!.al / DEG))])} /></Mark>
      <Mark s="ep" on={one} at={[X(s[0]!.al / DEG + SHOWN) + 10, Y(F("out", s[0]!.al / DEG)) + 6]}><path className="span" d={line([X(s[0]!.al / DEG), Y(F("out", s[0]!.al / DEG))], [X(s[0]!.al / DEG + SHOWN), Y(F("out", s[0]!.al / DEG))])} /><path className="gap" d={line([X(s[0]!.al / DEG + SHOWN), Y(F("out", s[0]!.al / DEG))], [X(s[0]!.al / DEG + SHOWN), Y(F("out", s[0]!.al / DEG + SHOWN))])} /></Mark>
      <Mark s="ep" on={one} anchor="end" at={[X(s[0]!.al / DEG - SHOWN) - 10, Y(F("in", s[0]!.al / DEG)) + 2]}><path className="span" d={line([X(s[0]!.al / DEG), Y(F("in", s[0]!.al / DEG))], [X(s[0]!.al / DEG - SHOWN), Y(F("in", s[0]!.al / DEG))])} /><path className="gap" d={line([X(s[0]!.al / DEG - SHOWN), Y(F("in", s[0]!.al / DEG))], [X(s[0]!.al / DEG - SHOWN), Y(F("in", s[0]!.al / DEG - SHOWN))])} /></Mark>
      {(["out", "in"] as const).map((side) => <g key={side}><A as="circle" className="here" r={6} cx={(t: number) => X(al(t))} cy={(t: number) => Y(F(side, al(t)))} /><A as="circle" className="now" r={7} cx={(t: number) => X(al(t) + (side === "out" ? SHOWN : -SHOWN))} cy={(t: number) => Y(F(side, al(t) + (side === "out" ? SHOWN : -SHOWN)))} /></g>)}
      <path className="span" d={line([522, zero], [712, zero])} /><text x={712} y={60} textAnchor="end">多出多少</text>
      {seen.map((show, step) => <Show key={step} on={show}>
        {bars.filter(([, , , at]) => at === (step === 1 ? 1 : 0)).map(([name, tone, f], i) => { const v = f(step), h = v * k; return <g key={name}><rect className={tone} x={col(i) - 14} y={h > 0 ? zero - h : zero} width={34} height={Math.max(1.5, Math.abs(h))} /><text x={col(i) + 3} y={h > 0 ? zero - h - 12 : zero - h + 28} textAnchor="middle">{num(v)}</text>{step < 2 && <text x={col(i) + 3} y={h > 0 ? zero + 32 : zero - 14} textAnchor="middle" className="dim">{name}</text>}</g>; })}
        <Mark s="Fe" anchor="middle" at={[684, zero + 32]}><rect className="total" x={667} y={zero - Math.max(1.5, s[step]!.all * k)} width={34} height={Math.max(1.5, s[step]!.all * k)} /></Mark><text x={684} y={zero - Math.max(0, s[step]!.all * k) - 12} textAnchor="middle">{num(s[step]!.all)}</text>
      </Show>)}
    </Art>
  );
}

/* peak ———— 载荷转移，乘剩下的坡度 */
export function Peak() {
  const x: Scale = { from: 0, to: 1, at: [70, 650] }, y: Scale = { from: 0, to: 1, at: [500, 80] }, X = on(x), Y = on(y), slope = (u: number) => (1 - u) ** (2 / 3), hump = (u: number) => u * slope(u);
  const area = `${plot((u) => [X(u), Y(hump(u) * 2)], 0, 1, 100)}Z`, full = carLimit() / rearLimit();
  return (
    <Art label="横轴是横向加速度占后轴极限的几成。载荷转移直线上升，曲线剩下的坡度下降，乘起来在六成处最大">
      <Axes x={x} y={y} xs={[[0, "0"], [0.2, "0.2"], [0.4, "0.4"], [0.6, "0.6"], [0.8, "0.8"], [1, "1"]]} ys={[]} side="各自占最大值的几成" name="横向加速度占后轴极限的几成" />
      <path className="hump" d={area} /><path className="line b" d={plot((u) => [X(u), Y(hump(u) * 2)], 0, 1, 100)} />
      <path className="line" d={line([X(0), Y(0)], [X(1), Y(1)])} /><path className="line soft" d={plot((u) => [X(u), Y(slope(u))], 0, 1, 100)} />
      <text x={X(0.84)} y={Y(0.93)} textAnchor="end">载荷转移</text><text x={X(0.03)} y={Y(0.68)}>剩下的坡度</text><text x={X(0.4)} y={Y(0.22)} textAnchor="middle">两个乘起来</text>
      <Mark s="n" at={[X(0.6) + 12, Y(0.08)]} say="最管用的地方"><path className="mark" d={line([X(0.6), Y(0)], [X(0.6), Y(hump(0.6) * 2)])} /></Mark><circle className="now" cx={X(0.6)} cy={Y(hump(0.6) * 2)} r={7} />
      <path className="mark" d={line([X(full), Y(0)], [X(full), Y(1.02)])} /><text x={X(full) - 8} y={Y(1.03)} textAnchor="end">前轴先用满，车到这里为止</text>
      <Mark s="nr" anchor="end" at={[X(1) + 34, Y(0.5)]}><path className="mark" d={line([X(1), Y(0)], [X(1), Y(1)])} /></Mark>
    </Art>
  );
}

/* lock ———— 锁住的差速器。先看一个轮子的毛往哪边歪，再看三个弯里推力怎么换边 */
/** 第一屏的束角画大几倍，正文里写着 */
export const TWIST = 4;
/** 毛往旁边错开、往前错开，画成几格：快弯，后轮平行时往旁边算 100 格。往前错开多少由那一刻的力定，束角变了也不变，因为两个轮子一样快 */
export const legs = once(() => ["in", "out"].map((k) => { const side = k as "in" | "out", s = rears(0, 2), more = (side === "out" ? 1 : -1) * SHOWN * DEG * TWIST; return { side, was: 100, now: (100 * (s.slip + more)) / s.slip, up: (100 * s.push[side]) / s.side[side] }; }));
const BENDS = ["慢弯", "中速弯", "快弯"], BARS = [190, 390, 590], signed = (v: number, d = 0) => `${+v.toFixed(d) > 0 ? "+" : ""}${num(v, d)}`;
export function Lock() {
  const one = (t: number) => until(t, 0), two = (t: number) => since(t, 1), e = SHOWN * DEG * TWIST * 3, y0 = 170, ARROW = 190;
  const y: Scale = { from: -1000, to: 1500, at: [530, 80] }, Y = on(y), all = [-SHOWN, STOCK.r, SHOWN].map((r) => BENDS.map((_, i) => rears(r, i).apart)) as [number[], number[], number[]], [out, was, inn] = all;
  return (
    <Art label={`从上面看两个后轮，左转。内束让外侧轮往旁边错开得更多，力更偏向侧面，推得少；内侧轮反过来，推得多。内侧比外侧多推的力，从外束 0.5° 到内束 0.5°：${BENDS.map((c, i) => `${c} ${num(out[i]!)} 到 ${num(inn[i]!, 0, "N")}`).join("；")}`}>
      <Show on={one}>
        <text x={24} y={34} className="dim">← 弯心</text>
        <path className="frame" d={line([190, y0], [550, y0])} />
        {legs().map(({ side, was, now, up: ahead }, i) => {
          const x = i ? 550 : 190, s = i ? 1 : -1, O: P2 = [x + 56, 500], tip = (w: number): P2 => { const l = Math.hypot(w, ahead); return [O[0] - (w / l) * ARROW, O[1] - (ahead / l) * ARROW]; }, a = tip(was), b = tip(now);
          return <g key={side}>
            <Tyre at={() => [x, y0]} turn={() => s * e} w={44} h={120} /><text x={x} y={y0 - 84} textAnchor="middle">{i ? "外侧轮" : "内侧轮"}</text>
            <path className="mark" d={`M${O[0] - ARROW} ${O[1]}A${ARROW} ${ARROW} 0 0 1 ${O[0]} ${O[1] - ARROW}`} /><path className="span" d={line([O[0] - ARROW - 8, O[1]], [O[0] + 14, O[1]])} />
            <path className="line a" d={line(O, a)} /><Vec className="b" from={O} to={b} />
            <path className="thin" d={line([a[0], a[1]], [O[0] + 14, a[1]])} /><path className="thin" d={line([b[0], b[1]], [O[0] + 14, b[1]])} />
            <Vec className="b" from={[O[0] + 14, O[1]]} to={[O[0] + 14, b[1]]} /><text x={O[0] + 24} y={(O[1] + b[1]) / 2 + 6}>{i ? "推得少" : "推得多"}</text>
            <text x={O[0] - 60} y={O[1] + 34} textAnchor="middle">{i ? "往旁边错得多" : "往旁边错得少"}</text>
          </g>;
        })}
        <Turn className="b" at={[370, 214]} r={84} from={2.35} to={0.8} /><text x={370} y={34} textAnchor="middle">车头被往弯外拧</text>
      </Show>
      <Show on={two}>
        <g className="axis">{[-1000, -500, 0, 500, 1000, 1500].map((v) => <g key={v}><path className={v ? "" : "base"} d={line([96, Y(v)], [700, Y(v)])} /><text x={86} y={Y(v) + 6} textAnchor="end">{num(v)}</text></g>)}<text x={24} y={50}>内侧比外侧多推（N）</text></g>
        {BARS.map((x, i) => <g key={x}><rect className="total" x={x - 42} width={84} y={Y(inn[i]!)} height={Math.max(2, Y(out[i]!) - Y(inn[i]!))} /><path className="line a" d={line([x - 58, Y(was[i]!)], [x + 58, Y(was[i]!)])} />
          <text x={x} y={Y(inn[i]!) - 12} textAnchor="middle">内束 {num(inn[i]!)}</text><text x={x} y={Y(out[i]!) + 26} textAnchor="middle">外束 {num(out[i]!)}</text><text x={x} y={572} textAnchor="middle">{BENDS[i]}</text></g>)}
      </Show>
    </Art>
  );
}

/* limit ———— 完整计算。先是弯中的平衡，三种弯，束角推到两头；再是弯中的极限比原始高多少、低多少 */
export function Limit() {
  const [out, was, inn] = [-SHOWN, STOCK.r, SHOWN].map((r) => table(r).map((b) => b * 100)) as [number[], number[], number[]], y: Scale = { from: 0, to: 16, at: [530, 80] }, Y = on(y);
  const faster = [-SHOWN, SHOWN].map((r) => BENDS.map((_, i) => 100 * (limitOf(r, i) / limitOf(STOCK.r, i) - 1))) as [number[], number[]], z: Scale = { from: -1, to: 2, at: [530, 80] }, Z = on(z), one = (t: number) => until(t, 0), two = (t: number) => since(t, 1);
  return (
    <Art label={`弯中的平衡：${BENDS.map((c, i) => `${c}外束 ${pct(out[i]! / 100)}，原始 ${pct(was[i]! / 100)}，内束 ${pct(inn[i]! / 100)}`).join("；")}。弯中的极限和原始比：${BENDS.map((c, i) => `${c}外束 ${signed(faster[0][i]!, 1)}%，内束 ${signed(faster[1][i]!, 1)}%`).join("；")}`}>
      <Show on={one}>
        <g className="axis">{[0, 4, 8, 12, 16].map((v) => <g key={v}><path className={v ? "" : "base"} d={line([80, Y(v)], [700, Y(v)])} /><text x={68} y={Y(v) + 6} textAnchor="end">{v ? `+${v}` : "0"}</text></g>)}<text x={24} y={50}>弯中的平衡（%）</text></g>
        <text x={700} y={Y(15.2)} textAnchor="end" className="dim">越高，车头越先滑</text>
        {BARS.map((x, i) => <g key={x}><rect className="total" x={x - 42} width={84} y={Y(inn[i]!)} height={Y(out[i]!) - Y(inn[i]!)} /><path className="line a" d={line([x - 58, Y(was[i]!)], [x + 58, Y(was[i]!)])} /><text x={x} y={Y(out[i]!) + 30} textAnchor="middle">挪了 {num(inn[i]! - out[i]!, 1)}</text></g>)}
      </Show>
      <Show on={two}>
        <g className="axis">{[-1, 0, 1, 2].map((v) => <g key={v}><path className={v ? "" : "base"} d={line([80, Z(v)], [700, Z(v)])} /><text x={68} y={Z(v) + 6} textAnchor="end">{signed(v)}</text></g>)}<text x={24} y={50}>弯中的极限，比原始高多少（%）</text></g>
        {BARS.map((x, i) => <g key={x}>{faster.map((v, k) => { const x0 = x + (k ? 6 : -58); return <g key={k}><rect className={k ? "rear" : "total"} x={x0} width={52} y={Math.min(Z(0), Z(v[i]!))} height={Math.max(2, Math.abs(Z(v[i]!) - Z(0)))} /><text x={x0 + 26} y={v[i]! > 0 ? Z(v[i]!) - 12 : Z(v[i]!) + 26} textAnchor="middle">{signed(v[i]!, 1)}</text>{!i && <text x={x0 + 26} y={k ? Z(0) - 12 : Z(0) + 26} textAnchor="middle" className="dim">{k ? "内束" : "外束"}</text>}</g>; })}</g>)}
      </Show>
      {BARS.map((x, i) => <text key={x} x={x} y={572} textAnchor="middle">{BENDS[i]}</text>)}
    </Art>
  );
}

/* knock ———— 车头朝右歪了 1°，画大 14 倍；四个轮子平行 */
export const TILT = 14;
/** 第三屏画的是被推歪以后第几秒 */
export const LATER = 0.1;
export function Knock() {
  const then = course(0, 0).run.find((m) => m.t > LATER - 1e-6)!, psi = then.nose * TILT, chi = then.path * TILT, k = 116, F = back({ f: 0, r: 0 }, true).F, size = 0.026, one = (t: number) => until(t, 0), two = (t: number) => during(t, 1), three = (t: number) => since(t, 2), early = (t: number) => until(t, 1);
  // 第三屏车画小一点，三条方向线才放得下
  const a = -TILT * DEG, c = (t: number): P2 => [path(t, [340, 172, 330]), path(t, [300, 300, 448])], small = (t: number) => path(t, [1, 1, 0.56]), O = c(2), turn = (x: number) => up - x;
  const axle = (d: number) => (t: number) => go(c(t), a, d * k), side = (p: P2, d: number): P2 => [p[0] + Math.cos(a) * d, p[1] - Math.sin(a) * d];
  const sums = [false, true].map((over) => { const b = back({ f: 0, r: 0 }, over); return { over, f: b.F.f * lf, r: b.F.r * lr, M: b.M }; }), H = 0.0585, base = 520;
  return (
    <Art label="从上面看，车头朝右歪了 1 度，车还在往原来的方向走。前轴的侧向力 F_f 把车头推得更歪，后轴的 F_r 把它转回来，合起来是回正的力矩 M_z。过了 0.1 秒，车头离原来的方向 ψ，车走的方向离原来的方向 χ，两个都不是零">
      <A as="g" transform={(t: number) => `translate(${c(t).map((x) => x.toFixed(1)).join(" ")}) rotate(${path(t, [TILT, TILT, psi / DEG]).toFixed(2)}) scale(${small(t).toFixed(3)})`}>
        <path className="body solid" d={`M-98 ${-lf * k - 44}Q0 ${-lf * k - 100} 98 ${-lf * k - 44}V${lr * k + 64}H-98Z`} />
        {[-lf, lr].map((d) => <g key={d}>{[-1, 1].map((s) => <rect key={s} className="tyre" x={s * 92 - 16} y={d * k - 38} width={32} height={76} rx={7} />)}</g>)}
        <circle className="dot" r={7} />
        <Show on={early}><path className="span dash" d={line([0, 0], [0, -lf * k - 112])} /></Show>
      </A>
      <A className="span dash" d={(t: number) => line(c(t), [c(t)[0], 26])} />
      <Mark s="al" anchor="middle" on={one} at={go(c(0), a / 2, 252)}><Turn at={c(0)} r={236} from={up} to={up + a} /></Mark>
      <Show on={early}><text x={24} y={34} className="dim">↑ 车还在往这边走</text></Show>
      <Mark s="Ff" on={early} at={(t) => { const p = side(axle(lf)(t), F.f * size); return [p[0] + 10, p[1] + 8]; }}><Vec from={axle(lf)} to={(t) => side(axle(lf)(t), F.f * size)} /></Mark>
      <Mark s="Fr" on={early} at={(t) => { const p = side(axle(-lr)(t), F.r * size); return [p[0] + 10, p[1] + 8]; }}><Vec from={axle(-lr)} to={(t) => side(axle(-lr)(t), F.r * size)} /></Mark>
      {([["lf", 0, lf], ["lr", 0, -lr]] as const).map(([s, from, to]) => <Mark key={s} s={s} on={one} anchor="end" at={(() => { const p = side(go(c(0), a, ((from + to) / 2) * k), -140); return [p[0] - 10, p[1] + 6]; })()}><Span from={side(go(c(0), a, from), -132)} to={side(go(c(0), a, to * k), -132)} /></Mark>)}
      <Mark s="Mz" on={one} at={[c(0)[0] + 88, c(0)[1] + 8]} say="转回来为正"><Turn className="b" at={c(0)} r={70} from={-0.5} to={1.2} /></Mark>
      <Show on={one}><text x={520} y={250}>往外推</text><text x={510} y={530}>转回来</text></Show>
      <Show on={two}>
        <text x={420} y={34}>力 × 力臂（kN·m）</text><path className="span" d={line([420, base], [708, base])} />
        {sums.map((s, i) => { const x = 432 + i * 146, top = base - s.r * H, low = base - s.f * H; return <g key={i}><rect className="front" x={x} y={top} width={52} height={base - top} /><rect className="rear" x={x + 58} y={low} width={52} height={base - low} /><rect className="total" x={x + 58} y={top} width={52} height={low - top} />
          <text x={x + 26} y={base - 16} textAnchor="middle" className="in">后轴</text><text x={x + 84} y={base - 16} textAnchor="middle" className="in">前轴</text><text x={x + 55} y={top - 44} textAnchor="middle">还剩 {num(s.M)}</text><text x={x + 55} y={top - 16} textAnchor="middle" className="dim">{num(s.r / 1000, 1)}</text><text x={x + 55} y={base + 32} textAnchor="middle">{s.over ? "载荷搬完" : "刚歪过去"}</text></g>; })}
        <text x={564} y={base + 62} textAnchor="middle" className="dim">红的：剩下的力矩（N·m）</text>
      </Show>
      <Show on={three}>
        <path className="span" d={line(O, go(O, -psi, 300))} /><Vec from={O} to={go(O, -chi, 404)} />
        <text x={O[0] - 14} y={42} textAnchor="end" className="dim">原来的方向</text><text x={go(O, -chi, 404)[0] + 14} y={56}>车走的方向</text><text x={go(O, -psi, 300)[0] + 12} y={go(O, -psi, 300)[1] + 8}>车头</text>
      </Show>
      <Mark s="chi" on={three} anchor="end" at={[O[0] - 14, O[1] - 334]}><Turn at={O} r={340} from={up} to={turn(chi)} /></Mark>
      <Mark s="psi" on={three} at={[go(O, -psi, 246)[0] + 14, go(O, -psi, 246)[1] + 10]}><Turn at={O} r={246} from={up} to={turn(psi)} /></Mark>
      <Mark s="al" on={three} at={[go(O, -psi, 190)[0] + 14, go(O, -psi, 190)[1] + 10]}><Turn at={O} r={190} from={turn(chi)} to={turn(psi)} /></Mark>
      <Mark s="om" on={three} at={[O[0] + 112, O[1] + 8]} say="往外转为正"><Turn at={O} r={96} from={0.48} to={-0.7} /></Mark>
    </Art>
  );
}

/* terms ———— 后轮内束，三件事折算成后轴多出的力 */
export const termsOf = (toe: number) => { const b = back({ f: 0, r: 0 }, true), { load, bend } = gain(b.most.r, KNOCK, toe * DEG); return { load, bend, arm: (b.F.r * arm(toe * DEG)) / lr }; };
export function Terms() {
  const sign = (v: number) => `${v > 0 ? "+" : ""}${num(v)}`, X = (v: number) => 180 + (v / 290) * 450, H = 48;
  const groups = [STOCK.r, 0.5].map((toe, i) => { const { load, bend, arm } = termsOf(toe), all = load + bend + arm; return { toe, y: 34 + i * 292, rows: [["外侧压得重", 0, load], ["曲线是弯的", load, load + bend], ["力臂变长", load + bend, all], ["合起来", 0, all]] as [string, number, number][] }; });
  return (
    <Art label="后轮内束 0.2° 和 0.5°，后轴多出的力，三项相加">
      {groups.map(({ toe, y, rows }) => <g key={toe}>
        <text x={20} y={y} className="dim">内束 {toe}°</text><path className="mark" d={line([X(0), y + 14], [X(0), y + 24 + 4 * H])} />
        {rows.map(([name, from, to], k) => { const top = y + 26 + k * H, tip = X(to), d = Math.sign(to - from), neck = tip - d * Math.min(9, Math.abs(X(to) - X(from))); return <g key={name}>
          {k < 3 && <path className="thin" d={line([tip, top + 22], [tip, top + H])} />}
          <path className={k === 3 ? "move b" : "move"} d={`M${X(from)} ${top}H${neck}L${tip} ${top + 11}L${neck} ${top + 22}H${X(from)}Z`} />
          <text x={20} y={top + 17}>{name}</text><text x={Math.max(X(from), tip) + 12} y={top + 17}>{sign(to - from)}</text>
        </g>; })}
      </g>)}
    </Art>
  );
}

/* steer ———— 前轮刚打过 1° */
export function Steer() {
  const x: Scale = { from: -0.5, to: 0.5, at: [80, 690] }, y: Scale = { from: 2700, to: 3700, at: [500, 80] }, X = on(x), Y = on(y), f = (toe: number, over: boolean) => turnIn(DEG, toe * DEG, over), all = (t: number) => until(t, 0) + since(t, 2), end = (t: number) => since(t, 2), mid = (t: number) => during(t, 1);
  const u: Scale = { from: 0.85, to: 1.2, at: [80, 690] }, v: Scale = { from: 2900, to: 3900, at: [500, 80] }, U = on(u), W = on(v), need = f(0, true), OUT = -0.2, more = steerFor(need, OUT), g = (s: number, toe: number, over: boolean) => turnIn(s * DEG, toe * DEG, over);
  return (
    <Art label="前轮刚打过 1 度，前轴的侧向力随前束角怎么变：载荷还没搬时，内束外束都少一点；搬完以后，内束多，外束少。另一张：过同一个弯，前轮外束要多打一点方向，第一下的力更大">
      <Show on={all}>
        <Axes x={x} y={y} xs={[[-0.4, "−0.4"], [-0.2, "−0.2"], [0, "0"], [0.2, "0.2"], [0.4, "0.4"]]} ys={[2800, 3000, 3200, 3400, 3600].map((n) => [n, `${n}`])} side="前轴的侧向力（N），方向都打 1°" name="← 外束　前束角 ε（°）　内束 →" />
        <path className="line" d={plot((t) => [X(t), Y(f(t, false))], -0.5, 0.5)} /><path className="line soft" d={plot((t) => [X(t), Y(f(t, true))], -0.5, 0.5)} />
        <text x={X(-0.48)} y={Y(f(-0.45, false)) - 34}>载荷还没搬</text><text x={X(-0.24)} y={Y(f(-0.34, true)) + 24} className="dim">载荷搬完</text>
        {[-0.2, 0, 0.2].map((t) => <g key={t}><circle className="here" cx={X(t)} cy={Y(f(t, false))} r={6} /><circle className="here" cx={X(t)} cy={Y(f(t, true))} r={6} /></g>)}
      </Show>
      <Show on={(t) => until(t, 0)}>{[-0.2, 0.2].map((t) => <g key={t}><text x={X(t) + (t > 0 ? 16 : 0)} y={Y(f(t, true)) + (t > 0 ? 26 : -16)} textAnchor={t > 0 ? "start" : "end"}>{num(f(t, true))}</text></g>)}<text x={X(0) + 10} y={Y(f(0, true)) + 32}>{num(f(0, true))}</text></Show>
      <Show on={end}>{[-0.2].map((t) => <g key={t}><path className="gap" d={line([X(t), Y(f(t, false)) + 8], [X(t), Y(f(t, true)) - 8])} /></g>)}<text x={X(-0.12)} y={Y(3060)}>同样的方向，两个答案</text></Show>
      <Show on={mid}>
        <Axes x={u} y={v} xs={[[0.9, "0.9"], [1, "1"], [1.1, "1.1"], [1.2, "1.2"]]} ys={[3000, 3200, 3400, 3600, 3800].map((n) => [n, `${n}`])} side="前轴的侧向力（N）" name="方向打多少（°）" />
        <path className="mark" d={line([80, W(need)], [690, W(need)])} /><text x={690} y={W(need) + 28} textAnchor="end" className="dim">这个弯要的力</text>
        <path className="line soft" d={plot((s) => [U(s), W(g(s, 0, true))], 0.88, 1.2)} /><path className="line b" d={plot((s) => [U(s), W(g(s, OUT, true))], 0.92, 1.2)} />
        {([[1, 0, "here"], [more, OUT, "now"]] as const).map(([s, toe, c]) => <g key={c}><path className={c === "now" ? "gap" : "span"} d={line([U(s), W(need)], [U(s), W(g(s, toe, false))])} /><circle className={c} cx={U(s)} cy={W(need)} r={7} /><circle className={c} cx={U(s)} cy={W(g(s, toe, false))} r={7} /></g>)}
        <text x={U(1) - 14} y={W(g(1, 0, false)) - 14} textAnchor="end">平行：第一下 {num(g(1, 0, false))}</text><text x={U(more) - 14} y={W(g(more, OUT, false)) - 10} textAnchor="end">外束：第一下 {num(g(more, OUT, false))}</text>
      </Show>
    </Art>
  );
}

/* stop ———— 上面是被推歪以后车最后偏出去多少，下面是直道上的拖拽，横轴都是束角 */
/** 上面的曲线：每隔 0.02° 算一次，算好就记住 */
const ends = once(() => { const of = (f: (e: number) => number) => Array.from({ length: 51 }, (_, i): P2 => { const e = (i - 25) / 50; return [e, f(e)]; }); return { rear: of((e) => course(e, 0).end), front: of((e) => course(STOCK.r, e).end) }; });
export function Stop() {
  const x: Scale = { from: -0.5, to: 0.5, at: [84, 690] }, y: Scale = { from: 0, to: 1.7, at: [380, 64] }, z: Scale = { from: 0, to: 30, at: [530, 440] }, X = on(x), Y = on(y), Z = on(z), one = (t: number) => until(t, 0), two = (t: number) => since(t, 1);
  const grid = (vs: number[], Y: (v: number) => number) => vs.map((v) => <g key={v}><path className={v ? "" : "base"} d={line([84, Y(v)], [690, Y(v)])} /><text x={72} y={Y(v) + 6} textAnchor="end">{v % 1 ? v.toFixed(1) : v}</text></g>);
  const Curve = ({ of, was, spots, f }: { of: P2[]; was: number; spots: number[]; f: (e: number) => number }) => <><path className="line" d={line(...of.map(([e, v]): P2 => [X(e), Y(v)]))} />{spots.map((e) => <circle key={e} className="here" cx={X(e)} cy={Y(f(e))} r={5} />)}<circle className="was" cx={X(was)} cy={Y(f(was))} r={7} /></>;
  return (
    <Art label="被推歪 1 度以后，车最后偏出去多少，随束角怎么变。后轮：外束越大偏得越多，内束 0.2 度左右最少，再加又多一点。前轮：外束偏得少，内束偏得多。直道上的拖拽，前轮后轮都按平方涨">
      <g className="axis">{grid([0, 0.5, 1, 1.5], Y)}<text x={24} y={34}>车最后偏出去（°）</text>
        {grid([0, 20], Z)}<text x={24} y={424}>直道上多拖（N）</text>
        {[-0.4, -0.2, 0, 0.2, 0.4].map((v) => <text key={v} x={X(v)} y={556} textAnchor="middle">{`${v}`.replace("-", "−")}</text>)}<text x={690} y={586} textAnchor="end">← 外束　束角 ε（°）　内束 →</text></g>
      <path className="mark" d={line([X(0), 64], [X(0), 380])} /><path className="mark" d={line([X(0), 440], [X(0), 530])} />
      <Show on={one}><Curve of={ends().rear} was={STOCK.r} spots={[-0.5, -0.2, 0, 0.5]} f={(e) => course(e, 0).end} /><text x={X(0.5)} y={Y(1.12)} textAnchor="end">后轮</text></Show>
      <Show on={two}><Curve of={ends().front} was={STOCK.f} spots={[-0.5, -0.2, 0.2, 0.5]} f={(e) => course(STOCK.r, e).end} /><text x={X(0.5)} y={Y(1.22)} textAnchor="end">前轮</text></Show>
      <Show on={one}><path className="line" d={plot((e) => [X(e), Z(price(0, e))], -0.5, 0.5, 40)} /><circle className="was" cx={X(STOCK.r)} cy={Z(price(0, STOCK.r))} r={7} /></Show>
      <Show on={two}><path className="line" d={plot((e) => [X(e), Z(price(e, 0))], -0.5, 0.5, 40)} /><circle className="was" cx={X(0)} cy={Z(0)} r={7} /></Show>
    </Art>
  );
}
