import type { ReactNode } from "react";
import { DEG } from "../../../engine/index.ts";
import { A, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { num } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { during, path, since, until } from "../../kit/scrub.ts";
import { TIE } from "../../../assembly/index.ts";
import { REF } from "../../model/reference.ts";
import { each, lf, lr, most, rear, WEIGHT } from "./pair.ts";
import { ROD } from "./rod.ts";
import { PEAK, STOCK } from "./start.ts";

/*
 * 从上面看的几张定义图。车头朝上，左转，弯心在左，所以右轮是外侧轮；角度往左（逆时针）为正，单位弧度。
 * 实际的束角零点几度，都画大了，各画大多少写在图下的那句话里
 */
export const { Mark } = kit("toe");
export type Num = (t: number) => number;
const N = (x: number) => num(x, 0, "N"), up = Math.PI / 2;
/** 从 p 朝 a 的方向走 d */
export const go = ([x, y]: P2, a: number, d: number): P2 => [x - Math.sin(a) * d, y - Math.cos(a) * d];
/** 俯视的一个轮子 */
export const Tyre = ({ at, turn, w = 46, h = 136, className = "" }: { at: (t: number) => P2; turn: Num; w?: number; h?: number; className?: string }) => (
  <A as="g" transform={(t: number) => `translate(${at(t).map((x) => x.toFixed(1)).join(" ")}) rotate(${(-turn(t) / DEG).toFixed(2)})`}><rect className={`tyre ${className}`} x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.2} /></A>
);
/** 车头朝上、弯心在左 */
const Way = ({ bend, on }: { bend?: boolean; on?: Num }) => <Show on={on}><text x={24} y={34} className="dim">{bend ? "← 弯心" : "↑ 车头"}</text></Show>;

/* ruler ———— 右后轮。位置和长短取自实验室的连杆，1 m 画 800 格；0.5° 画大 24 倍 */
export const RULER = { times: 24, toe: 0.5 };
const K = 800, KX = 378, KZ = 320, PIN = 0.71;
export function Ruler() {
  const big = RULER.times * RULER.toe * DEG, turn: Num = (t) => path(t, [big, 0]), pin: P2 = [KX, KZ];
  /** 离转动轴线往外 x、往前 z（m）的一点，跟着车轮转 */
  const on = (x: number, z: number, a: number): P2 => { const X = (x - PIN) * K, Z = z * K; return [KX + X * Math.cos(a) - Z * Math.sin(a), KZ - X * Math.sin(a) - Z * Math.cos(a)]; };
  const mid = (a: number) => on(0.85, 0, a), end = (a: number) => on(TIE.outer[0], ROD.arm, a), inner: P2 = [KX + (TIE.inner[0] - PIN) * K, KZ - ROD.arm * K], first = (t: number) => until(t, 0), then = (t: number) => since(t, 1);
  return (
    <Art label="从上面看右后轮。拉杆缩短 x_t，车轮绕转动轴线转过 ε；拉杆离轴线 r_t。第二步：地面的力作用在轴线后面，把拉杆拉长">
      <text x={24} y={34} className="dim">↑ 车头</text><text x={24} y={574} className="dim">← 车身中线</text>
      <Show on={first}><g transform={`translate(${mid(0).join(" ")})`}><rect className="ghost" x={-120} y={-264} width={240} height={528} rx={30} /></g></Show>
      <Tyre at={(t) => mid(turn(t))} turn={turn} w={240} h={528} />
      <A className="tie" d={(t: number) => line(inner, end(turn(t)))} /><circle className="pivot" cx={inner[0]} cy={inner[1]} r={8} /><A as="circle" className="pivot" r={8} cx={(t: number) => end(turn(t))[0]} cy={(t: number) => end(turn(t))[1]} />
      <circle className="axis-pin" cx={KX} cy={KZ} r={11} /><circle className="tipdot" cx={KX} cy={KZ} r={3} /><text x={KX - 20} y={KZ + 34} textAnchor="end">转动轴线</text>
      <text x={inner[0]} y={inner[1] + 40}>束角拉杆</text>
      <Mark s="rt" on={first} anchor="end" at={[258, KZ - 46]}><path className="span dash" d={line([KX - 14, KZ], [262, KZ])} /><Span from={[270, KZ]} to={[270, inner[1]]} /></Mark>
      <Mark s="xt" on={first} anchor="middle" at={[352, inner[1] - 58]}><path className="span dash" d={line([end(0)[0], inner[1] - 8], [end(0)[0], inner[1] - 50])} /><path className="span dash" d={line([end(big)[0], end(big)[1] - 8], [end(big)[0], inner[1] - 50])} /><Span from={[end(0)[0], inner[1] - 40]} to={[end(big)[0], inner[1] - 40]} /></Mark>
      <Mark s="ep" on={first} anchor="end" at={[mid(big)[0] - 84, 38]} say="前端朝里为正"><path className="span dash" d={line([mid(big)[0], mid(big)[1]], [mid(big)[0], 24])} /><path className="span" d={line(mid(big), go(mid(big), big, 296))} /><Turn at={mid(big)} r={276} from={up} to={up + big} /></Mark>
      <Show on={then}>
        <rect className="contact" x={mid(0)[0] - 106} y={KZ - 60} width={212} height={120} rx={8} />
        <path className="span dash" d={line([mid(0)[0] - 20, KZ], [690, KZ])} /><path className="span dash" d={line([mid(0)[0] + 10, KZ + 20], [690, KZ + 20])} /><Span from={[650, KZ]} to={[650, KZ + 20]} />
        <text x={706} y={KZ + 52} textAnchor="end">后六分之一</text><text x={mid(0)[0]} y={KZ + 88} textAnchor="middle" className="dim">接地面</text>
        <Vec from={[mid(0)[0] + 96, KZ + 20]} to={[mid(0)[0] - 90, KZ + 20]} /><text x={mid(0)[0] - 40} y={KZ - 20} textAnchor="middle">地面的力</text>
        <Turn at={pin} r={196} from={up + 0.25} to={up - 0.45} /><text x={KX + 88} y={KZ - 206}>前端被往外带</text>
        <Vec className="b" from={[end(0)[0] + 12, inner[1] - 26]} to={[end(0)[0] + 74, inner[1] - 26]} /><Vec className="b" from={[inner[0] + 62, inner[1] - 26]} to={[inner[0], inner[1] - 26]} /><text x={(inner[0] + end(0)[0]) / 2} y={inner[1] - 26} textAnchor="middle">拉杆被拉长</text>
      </Show>
    </Art>
  );
}

/* fight ———— 后轴。四屏：各斜多少，直着开，整根轴歪 1° 两边一样重，弯里外侧压得重 */
export const FIGHT = { toeTimes: 40, slipTimes: 12 };
const held = rear(PEAK), even = most(WEIGHT.r, 0);
/** 每一屏：轮子最多能出多少、整根轴斜多少弧度 */
export const STATES = [{ m: held.most, al: held.al }, { m: even, al: 0 }, { m: even, al: DEG }, { m: held.most, al: held.al }].map(({ m, al }) => { const now = each(m, al, STOCK.r * DEG), was = each(m, al, 0); return { al, now, more: { out: now.out - was.out, in: now.in - was.in, all: now.out + now.in - was.out - was.in } }; });
/** 一格代表多少力的比例，每屏不一样：格/N */
const FORCE = [0.03, 0.16, 0.04, 0.03], RULE = [1000, 200, 1000, 1000];
export function Fight() {
  const e = FIGHT.toeTimes * STOCK.r * DEG, tilt: Num = (t) => path(t, STATES.map((s) => s.al * FIGHT.slipTimes)), cy: Num = (t) => path(t, [330, 205, 205, 205]), half = 165;
  const wheel = (s: number) => (t: number): P2 => [360 + s * half * Math.cos(tilt(t)), cy(t) - s * half * Math.sin(tilt(t))], out = wheel(1), inn = wheel(-1), mid = (t: number): P2 => [360, cy(t)], A0 = STATES[0]!.al * FIGHT.slipTimes, one = (t: number) => until(t, 0), rest = (t: number) => since(t, 1);
  const push = (side: "out" | "in"): Num => (t) => path(t, STATES.map((s, i) => s.now[side] * FORCE[i]!)), X = (f: number) => 410 - f * 0.4, rows = [["out", 424], ["in", 474], ["all", 536]] as const;
  const Pair = ({ children }: { children: (i: number) => ReactNode }) => <>{[1, 2, 3].map((i) => <Show key={i} on={(t) => during(t, i)}>{children(i)}</Show>)}</>;
  /** 轮子朝着的线、整根轴朝着的线、轮子真正走的方向 */
  const lines = (at: (t: number) => P2) => <><A className="span dash" d={(t: number) => line(at(t), go(at(t), 0, 178))} /><A className="faint" d={(t: number) => line(at(t), go(at(t), tilt(t), 128))} /></>;
  return (
    <Art label="从上面看后轴。两个后轮都内束：外侧轮斜 α 加 ε，内侧轮斜 α 减 ε。直着开时两个力抵消，弯里外侧轮多出的比内侧轮少出的多">
      <Way bend on={one} /><Way on={(t) => during(t, 1)} /><Way bend on={(t) => since(t, 2)} />
      <A className="frame" d={(t: number) => line(inn(t), out(t))} />
      <Tyre at={out} turn={(t) => tilt(t) + e} /><Tyre at={inn} turn={(t) => tilt(t) - e} />
      <Show on={one}>
        {lines(out)}{lines(inn)}
        <path className="span" d={line(out(0), go(out(0), A0 + e, 178))} /><path className="span" d={line(inn(0), go(inn(0), A0 - e, 178))} />
        <path className="span dash" d={line(mid(0), go(mid(0), 0, 150))} /><path className="faint" d={line(mid(0), go(mid(0), A0, 150))} />
        <Mark s="al" anchor="middle" at={go(mid(0), A0 / 2, 158)}><Turn at={mid(0)} r={128} from={up} to={up + A0} /></Mark>
        <Mark s="alo" anchor="middle" at={go(out(0), (A0 + e) / 2, 186)}><Turn at={out(0)} r={160} from={up} to={up + A0 + e} /></Mark>
        <Mark s="ali" anchor="middle" at={go(inn(0), (A0 - e) / 2, 186)}><Turn at={inn(0)} r={160} from={up} to={up + A0 - e} /></Mark>
        <Mark s="ep" anchor="end" at={(() => { const p = go(out(0), A0 + e, 112); return [p[0] - 10, p[1] + 14]; })()}><Turn at={out(0)} r={112} from={up + A0} to={up + A0 + e} /></Mark>
        <Mark s="ep" anchor="end" at={(() => { const p = go(inn(0), A0, 112); return [p[0] - 10, p[1] + 14]; })()}><Turn at={inn(0)} r={112} from={up + A0} to={up + A0 - e} /></Mark>
        <text x={inn(0)[0] + 20} y={inn(0)[1] + 104} textAnchor="middle">内侧轮</text><text x={out(0)[0] + 20} y={out(0)[1] + 104} textAnchor="middle">外侧轮</text>
        <text x={360} y={560} textAnchor="middle" className="dim">竖的虚线：轮子真正走的方向</text>
      </Show>
      <Show on={rest}>
        <Vec from={out} to={(t) => { const p = out(t), a = tilt(t) + e, d = push("out")(t); return [p[0] - Math.cos(a) * d, p[1] + Math.sin(a) * d]; }} />
        <Vec from={inn} to={(t) => { const p = inn(t), a = tilt(t) - e, d = push("in")(t); return [p[0] - Math.cos(a) * d, p[1] + Math.sin(a) * d]; }} />
        <line className="axis0" x1={24} y1={384} x2={696} y2={384} /><path className="mark" d={line([X(0), 398], [X(0), 572])} />
        {rows.map(([k, y]) => <A key={k} as="rect" className={k === "all" ? "total" : k === "out" ? "front" : "rear"} y={y} height={26} x={(t: number) => X(Math.max(0, path(t, STATES.map((s) => s.more[k]))))} width={(t: number) => Math.max(1.5, Math.abs(path(t, STATES.map((s) => s.more[k]))) * 0.4)} />)}
        <text x={24} y={554}>合起来</text>
      </Show>
      <Pair>{(i) => { const s = STATES[i]!, tag = i === 1 ? ["右轮", "左轮"] : ["外侧轮", "内侧轮"]; return <>
        <path className="span" d={line([696 - RULE[i]! * FORCE[i]!, 34], [696, 34])} /><text x={696} y={62} textAnchor="end" className="dim">{RULE[i]} N 这么长</text>
        {([[out, s.now.out], [inn, s.now.in]] as const).map(([w, f], j) => <text key={j} x={w(i)[0]} y={w(i)[1] + 100} textAnchor="middle">{N(Math.abs(f))}</text>)}
        {rows.map(([k, y], j) => { const x = s.more[k], left = x > 0; return <g key={k}>{j < 2 && <text x={24} y={y + 19}>{tag[j]}</text>}<text x={Math.abs(x) < 0.5 ? X(0) + 12 : X(x) + (left ? -10 : 10)} y={y + 19} textAnchor={left && Math.abs(x) >= 0.5 ? "end" : "start"}>{Math.abs(x) < 0.5 ? "0" : `${i === 1 ? (left ? "往左 " : "往右 ") : left ? "多 " : "少 "}${N(Math.abs(x))}`}</text></g>; })}
      </>; }}</Pair>
    </Art>
  );
}

/* lever ———— 整辆车，四轮内束 0.2° 画大 60 倍。力的延长线和车身中线的交点，就是这根轴“挪”到的地方 */
export const LEVER = 60;
export function Lever() {
  const k = 150, e = LEVER * STOCK.r * DEG, half = (REF.track / 2) * k, c: P2 = [360, 282], yf = c[1] - lf * k, yr = c[1] + lr * k, drop = half * Math.tan(e);
  const axle = (y: number) => <g><path className="frame" d={line([c[0] - half, y], [c[0] + half, y])} />{[-1, 1].map((s) => <Tyre key={s} at={() => [c[0] + s * half, y]} turn={() => s * e} w={40} h={98} />)}
    {/* 两个力的延长线 */}<path className="faint" d={line([c[0] + half, y], [c[0], y + drop])} /><path className="faint" d={line([c[0] - half - 90, y - 90 * Math.tan(e)], [c[0], y + drop])} />
    <Vec from={[c[0] + half, y]} to={[c[0] + half - 78, y + 78 * Math.tan(e)]} /><Vec from={[c[0] - half, y]} to={[c[0] - half - 50, y - 50 * Math.tan(e)]} /><circle className="now" cx={c[0]} cy={y + drop} r={6} /></g>;
  return (
    <Art label="从上面看整辆车，四个轮子都内束。每根轴上两个侧向力的延长线，交在车轴后面半个轮距乘 sin ε 的地方">
      <text x={24} y={34} className="dim">← 弯心</text>
      <path className="body solid" d={`M${c[0] - 118} ${yf - 34}Q${c[0]} ${yf - 78} ${c[0] + 118} ${yf - 34}V${yr + 60}H${c[0] - 118}Z`} />
      {axle(yf)}{axle(yr)}
      <Mark s="lf" at={[374, (c[1] + yf) / 2 + 16]}><Span from={c} to={[c[0], yf]} /></Mark><Mark s="lr" at={[374, (c[1] + yr) / 2 + 6]}><Span from={c} to={[c[0], yr]} /></Mark>
      <circle className="dot" cx={c[0]} cy={c[1]} r={7} /><text x={c[0] + 16} y={c[1] + 6}>重心</text>
      <Mark s="epf" at={[548, yf + 26]} before={<><It>T</It>/2 · sin </>}><path className="span dash" d={line([c[0] + half, yf], [536, yf])} /><path className="span dash" d={line([c[0] + 8, yf + drop], [536, yf + drop])} /><Span from={[530, yf]} to={[530, yf + drop]} /></Mark>
      <Mark s="epr" at={[548, yr + 26]} before={<><It>T</It>/2 · sin </>}><path className="span dash" d={line([c[0] + half, yr], [536, yr])} /><path className="span dash" d={line([c[0] + 8, yr + drop], [536, yr + drop])} /><Span from={[530, yr]} to={[530, yr + drop]} /></Mark>
      <Mark s="Ff" anchor="end" at={[c[0] - half - 58, yf + 26]} after=" 的一份"><g /></Mark><Mark s="Fr" anchor="end" at={[c[0] - half - 58, yr + 26]} after=" 的一份"><g /></Mark>
      <Mark s="T" anchor="middle" at={[c[0], 590]}><path className="span dash" d={line([c[0] - half, yr + 54], [c[0] - half, 568])} /><path className="span dash" d={line([c[0] + half, yr + 54], [c[0] + half, 568])} /><Span from={[c[0] - half, 562]} to={[c[0] + half, 562]} /></Mark>
    </Art>
  );
}

/* price ———— 直着开。力垂直于轮子，所以有一份朝后 */
export function Price() {
  const e = LEVER * STOCK.r * DEG, y = 230, F = 128, xs = [150, 380] as const;
  return (
    <Art label="从上面看直着开的两个后轮。侧向力垂直于车轮，朝中间的一份左右抵消，朝后的一份加在一起。右边：轮子朝着的方向和车走的方向差 ε，每走一公里横着蹭几米">
      <text x={24} y={34} className="dim">↑ 车头，直着开</text>
      <path className="frame" d={line([xs[0], y], [xs[1], y])} />
      {xs.map((x, i) => { const s = i ? 1 : -1, tip: P2 = [x - s * F * Math.cos(e), y + F * Math.sin(e)]; return <g key={x}>
        <Tyre at={() => [x, y]} turn={() => s * e} w={54} h={164} />
        <path className="span dash" d={line([x, y], [x, y - 140])} /><Vec from={[x, y]} to={tip} />
        <Vec className="b" from={[x, y]} to={[x, tip[1]]} /><path className="faint" d={line([x, tip[1]], tip)} />
        {i === 1 && <Mark s="ep" anchor="end" at={[x - 34, y - 124]}><path className="span" d={line([x, y], go([x, y], e, 140))} /><Turn at={[x, y]} r={124} from={up} to={up + e} /></Mark>}
        <Mark s="Fd" anchor={i ? "start" : "end"} at={[x + s * 40, y + 34]}><g /></Mark>
      </g>; })}
      <text x={265} y={y - 18} textAnchor="middle">各 {N(each(even, 0, STOCK.r * DEG).out)}</text>
      <text x={265} y={y + 122} textAnchor="middle">左右抵消，朝后的相加</text>
      {/* 走一公里，横着蹭多少：同一个角 */}
      <g><path className="span" d={line([620, 520], [620, 150])} /><path className="span" d={line([620, 520], [620 - 370 * Math.tan(e), 150])} /><Vec className="b" from={[620, 150]} to={[620 - 370 * Math.tan(e), 150]} />
        <text x={634} y={350}>车走</text><text x={634} y={378}>1 km</text><text x={580} y={128} textAnchor="middle">横着蹭</text><text x={690} y={556} textAnchor="end" className="dim">斜线：轮子的朝向</text></g>
    </Art>
  );
}
