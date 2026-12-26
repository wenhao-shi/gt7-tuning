import { CORNERS } from "../../../library/index.ts";
import { buildPath } from "../../../engine/index.ts";
import { A, Art, It, line, Show, Span, Sub, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { InTime } from "../../kit/Play.tsx";
import { since, until } from "../../kit/scrub.ts";
import { REF, WHEELBASE as L } from "../../model/reference.ts";
import { at, CG, dash, Four, Mark, quote, Steel, Top, type Num, type Spot } from "./car.tsx";
import { KG, LUMP, split, YAW } from "./lab.ts";
import { ARM, turnForce } from "./model.ts";

/* 车头转起来有多难。都是从上往下看，车头朝左；左转，所以弯心在下面 */

/** lumps：两团质量；装上配重，两边都绕新的重心转 */
export function Lumps() {
  const s: Spot = { x: 160, k: 152, side: 0, top: 210 }, g = at(s, CG), r = at(s, L), y = s.top, one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1), back = 0.8, b = at(s, CG + back), BIG = 5, n = at(s, CG + (BIG * KG * back) / (REF.mass + KG)), size = (share: number) => 58 * Math.sqrt(share);
  return (
    <Art label="从上往下看，车头朝左。整车换成前后两团质量，离重心 l_f 和 l_r。装上配重以后，重心挪了 Δx，原来的车和配重都绕新的重心转">
      <Top s={s} /><Four on={[[3], [0, 3]]} />
      <Show on={one}><path className="frame" d={line([s.x, y], [r, y])} /><circle className="lump" cx={s.x} cy={y} r={size(REF.frontWeight)} /><circle className="lump" cx={r} cy={y} r={size(1 - REF.frontWeight)} /><circle className="dot" cx={g} cy={y} r={6} /><text x={g} y={y + 40} textAnchor="middle">重心</text>
        {dash([s.x, y], [s.x, 398])}{dash([g, y + 50], [g, 398])}{dash([r, y], [r, 398])}</Show>
      <g className="bare"><Mark s="m" on={one} anchor="middle" at={[s.x, y + 8]} after={<><It>l</It><Sub>r</Sub>/<It>L</It></>} /><Mark s="m" on={one} anchor="middle" at={[r, y + 8]} after={<><It>l</It><Sub>f</Sub>/<It>L</It></>} /></g>
      <Mark s="lf" on={one} anchor="middle" at={[(s.x + g) / 2, 426]}><Span from={[s.x, 392]} to={[g, 392]} /></Mark><Mark s="lr" on={one} anchor="middle" at={[(g + r) / 2, 426]}><Span from={[g, 392]} to={[r, 392]} /></Mark>
      <Mark s="Iz" on={one} anchor="middle" at={[g, 34]} say="绕过重心的竖直轴"><Turn at={[g, y]} r={96} from={Math.PI * 0.25} to={Math.PI * 0.75} /></Mark>
      <rect className="hollow" x={60} y={478} width={600 / 1.05} height={32} data-s="" /><Show on={one}><rect className="front" x={60} y={478} width={(600 / 1.05) * LUMP} height={32} /><text x={60} y={544}>实心：真车（推断）　空框：两团质量</text></Show>
      <Mark s="kap" on={one} at={[60, 466]} after={` = ${quote("lump")}`} say="真车是两团质量的几倍" />
      <Show on={two}><circle className="lump" cx={g} cy={y} r={44} /><circle className="was" cx={g} cy={y} r={6} /><circle className="now" cx={n} cy={y} r={6} /><Steel x={b} y={y} w={40} h={52} />{dash([g, y + 46], [g, 444])}{dash([n, y], [n, 398])}{dash([b, y + 28], [b, 444])}</Show>
      <Mark s="m" on={two} anchor="end" at={[g - 54, y + 8]} before="原来的车 " /><Mark s="mb" on={two} at={[b + 30, y + 8]} />
      <Mark s="Izn" on={two} anchor="middle" at={[n, 34]} say="绕新的重心"><Turn at={[n, y]} r={96} from={Math.PI * 0.25} to={Math.PI * 0.75} /></Mark>
      <Mark s="dx" on={two} anchor="end" at={[g - 12, 398]}><Span from={[g, 392]} to={[n, 392]} /></Mark>
      <Mark s="xb" on={two} at={[b + 14, 398]} after={<> − <It>Δx</It></>}><Span from={[n, 392]} to={[b, 392]} /></Mark><Mark s="xb" on={two} at={[b + 14, 444]}><Span from={[g, 438]} to={[b, 438]} /></Mark>
      <Show on={two}><rect className="front" x={60} y={478} width={(600 / 1.05) * LUMP} height={32} /><rect className="more" x={60 + (600 / 1.05) * LUMP} y={478} width={((600 / 1.05) * LUMP * KG * 1.2526 ** 2 * (REF.mass / (REF.mass + KG))) / YAW} height={32} /><text x={60} y={544}>推到最前，多出来 {quote("yawMore")}</text></Show>
    </Art>
  );
}

const corner = CORNERS[1]!, road = buildPath(corner), SPEED = 100 / 3.6;
/** 沿路走到 s 米时，车头每秒多转多少 rad/s²。车速 100 km/h */
export const spinAt = (s: number) => SPEED ** 2 * road.curvatureRate[Math.min(Math.round(s / road.step), road.curvatureRate.length - 1)]!;
export const FROM = 45, TO = 195, LONG = (TO - FROM) / SPEED;
const way = (t: number) => FROM + t * SPEED;

/** spin：一对力让车头转；三段里各是多少 */
export function Spin() {
  const s: Spot = { x: 190, k: 128, side: 0, top: 190 }, g = at(s, CG), r = at(s, L), y = s.top, x0 = 70, x1 = 690, X = (v: number) => x0 + ((v - FROM) / (TO - FROM)) * (x1 - x0), Y = (f: number) => 460 - f * 0.12, { turnIn, mid, exit, end } = road.marks;
  return (
    <Art label="从上往下看，车头朝左，左转，弯心在下面。车头要转得更快时，前轴朝弯心多出 δF，后轴少出同样大。入弯是正，弯中是零，出弯反过来">
      <Top s={s} /><circle className="dot" cx={g} cy={y} r={6} /><text className="dim" x={690} y={346} textAnchor="end">弯心 ↓</text>
      <Mark s="dom" anchor="middle" at={[g, 40]} say="车头转得越来越快"><Turn at={[g, y]} r={92} from={Math.PI * 0.27} to={Math.PI * 0.73} /></Mark>
      <Mark s="dF" anchor="end" at={[s.x - 16, y + 48]} before="前轴多出 "><Vec from={[s.x, y - 10]} to={[s.x, y + 62]} /></Mark>
      <Mark s="dF" at={[r + 16, y - 44]} before="少出 "><Vec from={[r, y + 10]} to={[r, y - 62]} /></Mark>
      <Mark s="L" anchor="middle" at={[g, 346]} say="力臂"><Span from={[s.x, 318]} to={[r, 318]} /></Mark>
      <path className="base thin" d={line([x0, Y(0)], [x1, Y(0)])} /><text x={x0 - 10} y={Y(0) + 6} textAnchor="end" className="dim">0</text>
      <path className="line" d={line(...Array.from({ length: 151 }, (_, i): P2 => [X(FROM + i), Y(turnForce(YAW, spinAt(FROM + i)))]))} />
      {([["入弯", turnIn, mid, 34], ["弯中", mid, exit, -16], ["出弯", exit, end, -16]] as const).map(([n, a, c, d]) => <text key={n} x={X((a + c) / 2)} y={Y(0) + d} textAnchor="middle">{n}</text>)}
      <text className="dim" x={x0} y={Y(560)}>前轴多出</text><text className="dim" x={x0} y={Y(-600)}>后轴多出</text>
      <Four on={[[3]]} />
    </Art>
  );
}

/** ease：l_f 和 s_t 用同一把尺子；三个弯里式子和完整计算 */
export function Ease() {
  const one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1), k = 14.5, x0 = 660, y0 = 210, st = corner.ease, n = 80;
  // 从直行开始，弯度均匀地变急，走 s_t 米。往左开，朝下拐
  const pts: P2[] = [[0, 0]]; let a = 0; for (let i = 1; i <= n; i++) { const d = st / n; a += ((i - 0.5) / n) * (d / corner.radius); const [x, y] = pts[i - 1]!; pts.push([x + d * Math.cos(a), y + d * Math.sin(a)]); }
  const P = ([x, y]: P2): P2 => [x0 - x * k, y0 + y * k], end = P(pts[n]!), rows = [["慢弯", quote("bSlow"), quote("ySlow")], ["中速弯", quote("bMid"), quote("yMid")], ["快弯", quote("bFast"), quote("yFast")]] as const, car: Spot = { x: x0 - CG * k, k, side: 0, top: y0 }, val = (s: string) => Number(s.replace("+", "")), W = (v: number) => 70 + v * 44, more = (LUMP * ARM.f) / st;
  return (
    <Art label="从直行到方向打到底，车走了 39 米；重心到前轴只有 1.37 米。两个长度一比，前轴平均多出百分之三点四。弯越急，走的路越短，这一份越大">
      <Show on={one}>
        <path className="roadway" d={line([700, y0], [x0, y0], ...pts.map(P))} strokeWidth={40} /><Top s={car} /><circle className="dot" cx={x0} cy={y0} r={3} /><g transform={`rotate(${-(a * 180) / Math.PI} ${end[0]} ${end[1]})`}><Top s={{ ...car, x: end[0] - CG * k, top: end[1] }} /></g>
        <text x={690} y={y0 + 62} textAnchor="end">还在直行</text><text x={end[0] + 40} y={end[1] + 66} textAnchor="middle">方向打到底</text>
      </Show>
      <Mark s="st" on={one} anchor="middle" at={[380, y0 - 58]} after={` = ${st} m`} say="中速弯"><path className="span" d={line(...pts.map((p) => { const [x, y] = P(p); return [x, y - 38] as P2; }))} /><path className="span" d={line([x0, y0 - 44], [x0, y0 - 32]) + line([end[0], end[1] - 44], [end[0], end[1] - 32])} /></Mark>
      <Mark s="lf" on={one} anchor="end" at={[700, y0 - 74]} after={` = ${quote("lf")}`}><Span from={[x0 - CG * k, y0 - 24]} to={[x0, y0 - 24]} />{dash([x0 - (CG * k) / 2, y0 - 28], [x0 - (CG * k) / 2, y0 - 66])}</Mark>
      <Show on={one}><rect className="front" x={70} y={452} width={560} height={34} /><rect className="more" x={630} y={452} width={560 * more} height={34} /><text x={70} y={526}>红的：为了转起来多出 {quote("rMid")}</text></Show>
      <Mark s="Ff" on={one} at={[70, 440]} say="前轴平时要出的侧向力" />
      <Show on={two}>
        <text className="dim" x={70} y={34}>入弯时，平衡往转向不足挪几点</text>
        {rows.map(([name, by, all], i) => { const y = 108 + i * 148; return <g key={name}><text x={70} y={y - 14}>{name}</text><rect className="front" x={70} y={y} width={W(val(by)) - 70} height={32} /><text x={W(val(by)) > 560 ? W(val(by)) - 12 : W(val(by)) + 12} y={y + 23} textAnchor={W(val(by)) > 560 ? "end" : "start"} className={W(val(by)) > 560 ? "in" : undefined}>式子 {by}</text><rect className="more" x={70} y={y + 40} width={W(val(all)) - 70} height={32} /><text x={W(val(all)) > 500 ? W(val(all)) - 12 : W(val(all)) + 12} y={y + 63} textAnchor={W(val(all)) > 500 ? "end" : "start"} className={W(val(all)) > 500 ? "in" : undefined}>完整计算 {all}</text></g>; })}
      </Show>
      <Four on={[[3], [3]]} />
    </Art>
  );
}

/** turn 的上半：钢板离重心多远，和它多出来的惯量，用同一把横着的尺子 */
export function Apart({ apart }: { apart: number }) {
  const s: Spot = { x: 360 - CG * 130, k: 130, side: 0, top: 122 }, y0 = 392, one = (x: number) => (KG / 2) * x * x, Y = (v: number) => y0 - v * 0.74, X = (x: number) => 360 + x * s.k, more = split(apart) - YAW, B = (v: number) => 40 + (v / 2800) * 640, near = Math.max(apart, 0.13 + apart / 5);
  return (
    <Art h={492} label={`从上往下看，两块 50 公斤的钢板各离重心 ${apart.toFixed(2)} 米；下面是每块多出来的横摆惯量，跟着距离的平方走`}>
      <Top s={s} /><circle className="dot" cx={360} cy={s.top} r={6} />
      {[-1, 1].map((d) => <rect key={d} className="steel was" x={X(d * 0.13) - 13} y={s.top - 24} width={26} height={48} rx={2} />)}
      {[-1, 1].map((d) => <g key={d}><Steel x={X(d * near)} y={s.top} w={26} h={48} />{apart > 0.2 && <path className="span dash" d={line([X(d * apart), s.top + 26], [X(d * apart), Y(one(apart))])} />}<rect className="more" x={X(d * near) - 9} y={Y(one(apart))} width={18} height={y0 - Y(one(apart))} /></g>)}
      <path className="line soft" d={line(...Array.from({ length: 73 }, (_, i): P2 => { const x = -1.8 + i * 0.05; return [X(x), Y(one(x))]; }))} /><path className="base thin" d={line([X(-1.9), y0], [X(1.9), y0])} />
      {apart > 0.35 && <Mark s="xb" anchor="middle" at={[X(-apart / 2), 280]}><Span from={[X(-apart), 290]} to={[360, 290]} /></Mark>}
      {apart > 0.35 ? <text x={X(apart / 2) - 6} y={282} textAnchor="middle" className="dim">一样远</text> : <text x={360} y={282} textAnchor="middle" className="dim">每一块多出来的惯量</text>}
      {apart > 0.35 && <text className="dim" x={X(0)} y={y0 - 14} textAnchor="middle">跟着平方长</text>}
      <Mark s="Iz" at={[40, 474]} after={` 原来 ${YAW}${more >= 1 ? `，多出 ${more.toFixed(0)}` : ""}`}><rect className="front" x={40} y={416} width={B(YAW) - 40} height={26} /><rect className="more" x={B(YAW)} y={416} width={B(YAW + more) - B(YAW)} height={26} /><path className="line a" d={line([B(YAW), 408], [B(YAW), 450])} /></Mark>
    </Art>
  );
}
/** turn 的下半：同一段弯，前轴要多出的力；左边是车开到了哪里 */
export function Bend({ apart }: { apart: number }) {
  const a = Math.round(FROM / road.step), b = Math.round(TO / road.step), xs = Array.from(road.x.subarray(a, b)), ys = Array.from(road.y.subarray(a, b)), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min(180 / (x1 - x0), 170 / (y1 - y0));
  const P = (i: number): P2 => [40 + (road.x[i]! - x0) * k, 206 - (road.y[i]! - y0) * k], i = (t: number) => Math.min(b, Math.round(way(t) / road.step)), spot = (t: number) => `translate(${P(i(t)).map((v) => v.toFixed(1)).join(" ")}) rotate(${((-road.heading[i(t)]! * 180) / Math.PI).toFixed(1)})`;
  const X = (t: number) => 330 + (t / LONG) * 360, Y = (f: number) => 122 - f * 0.155, force = (yaw: number) => (t: number) => turnForce(yaw, spinAt(way(t))), now = force(split(apart)), was = force(YAW), ts = Array.from({ length: 161 }, (_, i) => (i * LONG) / 160), curve = (f: (t: number) => number) => ts.map((t): P2 => [X(t), Y(f(t))]), { turnIn, mid, exit, end } = road.marks, tip = (t: number) => now(t) * 0.1;
  return (
    <Art h={240} label="同一段弯，每小时 100 公里。入弯时前轴要多出侧向力，弯中是零，出弯时轮到后轴多出">
      <path className="roadway" strokeWidth={20} d={line(...xs.map((_, n) => P(a + n)).filter((_, n) => n % 4 === 0))} />
      <InTime>
        <A as="g" transform={spot}><rect className="body solid" x={-34} y={-15} width={68} height={30} rx={8} />{[-22, 22].flatMap((x) => [-15, 15].map((y) => <rect key={`${x}${y}`} className="patch" x={x - 7} y={y - 4} width={14} height={8} rx={2} />))}<A className="line push" d={(t: number) => line([22, 0], [22, -tip(t)])} /><A className="line push" d={(t: number) => line([-22, 0], [-22, tip(t)])} /></A>
        <path className="more pale" d={`${line(...curve(now), ...curve(was).reverse())}Z`} /><path className="base thin" d={line([X(0), Y(0)], [X(LONG), Y(0)])} />
        <path className="line b" d={line(...curve(now))} /><path className="line a" d={line(...curve(was))} />
        <A as="circle" className="here" r={6} cx={(t: number) => X(t)} cy={(t: number) => Y(now(t))} />
      </InTime>
      {([["入弯", turnIn, mid, 32], ["弯中", mid, exit, -14], ["出弯", exit, end, -14]] as const).map(([n, p, q, d]) => <text key={n} x={X(((p + q) / 2 - FROM) / SPEED)} y={Y(0) + d} textAnchor="middle">{n}</text>)}
      <text className="dim" x={X(0) + 126} y={24}>前轴要多出的力 <It>δF</It></text>
    </Art>
  );
}
