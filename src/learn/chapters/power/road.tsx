import { Art, It, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { num, once, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { since, until } from "../../kit/scrub.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import { loadAt } from "../brake/index.ts";
import { Axes, frame } from "./axes.tsx";
import { Centre, COG, FRONT, Side, spot, TYRE } from "./car.tsx";
import { labEdge, OUT, topKmh } from "./lab.ts";
import { AREA, cornerG, edgeAt, gain, hookAt, K, pushAt, topOf, WHEEL } from "./model.ts";
import { hookMu } from "./numbers.ts";

/* 路上的三样阻拦：空气、质量、后轮 */
const { Mark } = kit("power");
const first = (t: number) => until(t, 0), second = (t: number) => since(t, 1), thin = (x: number) => String(x / 1000);

/* ---------- drag ---------- */
export function Drag() {
  const k = 78, x = 120, y = 226, p = spot(x, y, k), fx = 600, side = Math.sqrt(AREA) * k, base = 540, bar = 64;
  const bars = [["车速", 1, 2], ["阻力", 1, 4], ["每秒拿走的功", 1, 8]] as const;
  return (
    <Art label="从侧面看，空气把车往后拖；从前面看，阻力面积画成一块方板，和车一样的比例。车速加倍，阻力是四倍，每秒拿走的功是八倍">
      <Side x={x} y={y} k={k} />
      <text x={fx} y={y + 34} textAnchor="middle" className="dim">从车前面看</text><path className="ground" d={line([fx - 96, y], [fx + 96, y])} />
      <path className="body solid" d={`${line(...FRONT.map(([u, h]): P2 => [fx + u * k, y - h * k]))}Z`} />{[-1, 1].map((s) => <rect key={s} className="face" x={fx + s * 0.84 * k - 0.15 * k} y={y - 0.6 * k} width={0.3 * k} height={0.6 * k} />)}
      <Mark s="Ad" at={[fx, y - 0.66 * k + 5]} anchor="middle"><rect className="plate" x={fx - side / 2} y={y - 0.12 * k - side} width={side} height={side} /></Mark>
      <Mark s="v" at={[34, 84]} say="车往这边走"><Vec from={[150, 100]} to={[34, 100]} /></Mark>
      <Mark s="Fd" at={[p(3.7, 0)[0] - 50, p(0, 1.05)[1] - 14]} say="往后拖"><Vec from={[p(3.05, 0)[0], p(0, 0.7)[1]]} to={[p(4.5, 0)[0], p(0, 0.7)[1]]} /></Mark>
      <Mark s="rh" on={first} at={[250, 440]} say="一立方米空气的质量，1.225 kg"><path className="airbox" d={`${line([120, 540], [120, 430], [152, 402], [232, 402], [232, 512], [200, 540])}Z`} /><path className="airedge" d={line([120, 430], [200, 430], [200, 540]) + line([200, 430], [232, 402])} /></Mark>
      <Show on={second}>{bars.map(([name, one, two], i) => <g key={name}><text x={56} y={318 + i * 88} className="dim">{name}</text><rect className="was1" x={56} y={328 + i * 88} width={bar * one} height={16} /><rect className="now1" x={56} y={348 + i * 88} width={bar * two} height={24} /><text x={56 + bar * two + 10} y={366 + i * 88}>{two} 倍</text></g>)}</Show>
      <Show on={second}><text x={664} y={base + 48} textAnchor="end" className="dim">细的是原来，粗的是车速加倍以后</text></Show>
    </Art>
  );
}

/* ---------- 功率和车速那张坐标图，top、six、left 共用 ---------- */
export const drag = (k: number) => K * (k / 3.6) ** 3;
export const POWER_BOX = { xs: [0, 300] as P2, ys: [0, 400e3] as P2, xt: [0, 50, 100, 150, 200, 250, 300], yt: [0, 1e5, 2e5, 3e5, 4e5] };
/** 实验室里那台有六个挡的车，发动机在每个车速最多能送到地面多少功率 */
const real = new Map<number, [number, number][]>();
export function delivered(cut: number) {
  let r = real.get(cut);
  if (!r) { const car = OUT(cut), top = topKmh(car); real.set(cut, (r = Array.from({ length: 131 }, (_, i) => 12 + i * 2).filter((k) => k < top).map((k): [number, number] => { const v = k / 3.6; return [k, car.drive.push(v) * v]; }))); }
  return r;
}
export function Six() {
  const f = frame({ x: [70, 690], y: [500, 90], xs: POWER_BOX.xs, ys: POWER_BOX.ys }), both = [100, 70] as const;
  return (
    <Art label="六个挡的车送到地面的功率，在天花板下面一起一伏。满功率时到不了式子算的最高车速，七成时几乎一样">
      <Axes of={f} xt={POWER_BOX.xt} yt={POWER_BOX.yt} show={thin} name="车速（km/h）" side="功率（kW）" /><path className="line" d={f.curve(drag)} /><text x={f.X(170)} y={f.Y(drag(170)) + 46}>空气收走的</text>
      {both.map((cut) => { const power = (WHEEL * cut) / 100, top = topKmh(OUT(cut)), up = cut === 100, c = up ? "a" : "b"; return (
        <g key={cut}><path className="gapfill" d={`${line([f.X(12), f.Y(power)], ...delivered(cut).map(([k, w]): P2 => [f.X(k), f.Y(w)]), [f.X(delivered(cut).at(-1)![0]), f.Y(power)])}Z`} /><path className="line soft" d={line(...delivered(cut).map(([k, w]): P2 => [f.X(k), f.Y(w)]))} /><path className={`line ${c}`} d={line([f.X(0), f.Y(power)], [f.X(300), f.Y(power)])} />
          <circle className="here" cx={f.X(top)} cy={f.Y(drag(top))} r={6} /><circle className={up ? "was" : "now"} cx={f.X(topOf(power) * 3.6)} cy={f.Y(power)} r={6} />
          <text x={f.X(4)} y={f.Y(power) - 12}>{cut}%</text></g>); })}
      <text x={f.X(102)} y={f.Y(3.62e5)} className="dim">灰：六个挡真能给的</text><text x={f.X(topKmh(OUT(100))) - 38} y={f.Y(drag(topKmh(OUT(100)))) + 32} textAnchor="end">差在这里</text>
    </Art>
  );
}

/* ---------- left：还剩几成拿来加速 ---------- */
export function Left() {
  const f = frame({ x: [70, 690], y: [500, 90], xs: POWER_BOX.xs, ys: POWER_BOX.ys }), top = topOf(WHEEL) * 3.6, W = 30;
  return (
    <Art label="到达地面的功率分成两份，空气收走一份，剩下的拿来加速。车速是最高的一半时空气收走一成多，到八成时收走一半">
      <Axes of={f} xt={POWER_BOX.xt} yt={POWER_BOX.yt} show={thin} name="车速（km/h）" side="功率（kW）" />
      <path className="workarea" d={`${line([f.X(0), f.Y(WHEEL)], [f.X(top), f.Y(WHEEL)])}${f.curve(drag, top, 0).replace("M", "L")}Z`} /><path className="line" d={f.curve(drag)} />
      <text x={f.X(18)} y={f.Y(2.1e5)}>剩下的，拿来加速</text><text x={f.X(top * 0.8) + 23} y={f.Y(0.56e5)}>空气</text><text x={f.X(top * 0.8) + 23} y={f.Y(0.24e5)}>收走的</text>
      {[0.5, 0.8].map((s) => { const x = f.X(top * s), up = f.Y(drag(top * s)); return <g key={s}><rect className="column" x={x - W / 2} y={f.Y(WHEEL)} width={W} height={up - f.Y(WHEEL)} /><rect className="columnair" x={x - W / 2} y={up} width={W} height={500 - up} /><text x={x + W / 2 + 8} y={s === 0.5 ? 494 : f.Y(1.12e5)}>{share(s ** 3)}</text><text x={x} y={f.Y(WHEEL) - 12} textAnchor="middle">{s * 10} 成</text></g>; })}
      <Mark s="Pw" at={[f.X(8), f.Y(WHEEL) - 12]}><path className="line soft" d={line([f.X(0), f.Y(WHEEL)], [f.X(300), f.Y(WHEEL)])} /></Mark>
      <Mark s="vt" anchor="end" at={[f.X(top) - 2, f.Y(WHEEL) - 14]}><path className="mark" d={line([f.X(top), f.Y(WHEEL)], [f.X(top), 500])} /><circle className="here" cx={f.X(top)} cy={f.Y(WHEEL)} r={6} /></Mark>
    </Art>
  );
}

/* ---------- time：面积就是秒 ---------- */
/** 车速每多 1 km/h 要几秒 */
export const perKmh = (power: number) => (k: number) => { const v = k / 3.6; return (REF.mass * v) / power / (1 - (v / topOf(power)) ** 3) / 3.6; };
const secs = (power: number, a: number, b: number) => gain(power, REF.mass, a / 3.6, b / 3.6), PARTS: P2[] = [[50, 100], [100, 200], [200, 240]];
export function Time() {
  const f = frame({ x: [80, 680], y: [500, 90], xs: [40, 250], ys: [0, 0.3] }), slow = perKmh(WHEEL), Z = (t: number) => 60 + (t / 17) * 560;
  return (
    <Art label="车速每多一公里每小时要几秒，越快越多。曲线下面的面积就是时间。功率减到七成，从 100 加到 200 慢到 1.6 倍，从 200 加到 240 慢到 2.8 倍">
      <Show on={first}>
        <Axes of={f} xt={[50, 100, 150, 200, 240]} yt={[0, 0.1, 0.2, 0.3]} name="车速（km/h）" side="每多 1 km/h 要几秒" />
        {PARTS.map(([a, b], i) => <g key={a}><path className={i % 2 ? "workarea on" : "workarea"} d={f.area(slow, a, b)} /><path className="mark" d={line([f.X(b), 500], [f.X(b), f.Y(slow(b))])} /></g>)}<path className="line" d={f.curve(slow, 40, 248)} />
        <text x={f.X(75)} y={f.Y(slow(100)) - 18} textAnchor="middle">{num(secs(WHEEL, 50, 100), 2)} 秒</text><text x={f.X(222)} y={f.Y(0.05)} textAnchor="middle">{num(secs(WHEEL, 200, 240), 2)} 秒</text>
        <text x={f.X(104)} y={f.Y(0.012)} className="dim">从 v₁</text><text x={f.X(196)} y={f.Y(0.012)} textAnchor="end" className="dim">到 v₂</text>
      </Show>
      <Mark s="t" on={first} anchor="middle" at={[f.X(168), f.Y(0.036)]} after={` = ${num(secs(WHEEL, 100, 200), 2)} 秒`} />
      <Show on={second}>
        {PARTS.slice(1).map(([a, b], i) => { const y = 120 + i * 200, was = secs(WHEEL, a, b), now = secs(WHEEL * 0.7, a, b); return (
          <g key={a}><text x={60} y={y - 16}>{a} → {b} km/h</text><rect className="wasbar" x={Z(0)} y={y} width={Z(was) - Z(0)} height={26} /><text x={Z(was) + 10} y={y + 19}>{num(was, 1)} 秒</text>
            <rect className="more" x={Z(0)} y={y + 34} width={Z(now) - Z(0)} height={40} /><text x={Z(now) + 10} y={y + 60}>{num(now, 1)} 秒</text>
            <path className="even edge" d={line([Z(was / 0.7), y + 30], [Z(was / 0.7), y + 88])} /><path className="even" d={line([Z(was / 0.7), y + 30], [Z(was / 0.7), y + 88])} /><text x={Z(was / 0.7)} y={y + 106} textAnchor="middle" className="dim">只按反比算</text>
          </g>); })}
        <text x={60} y={500} className="dim">蓝虚线：满功率。红：功率七成</text>
      </Show>
    </Art>
  );
}

/* ---------- rear：重量往后搬，后轮能推多少 ---------- */
/* 和正文同一个数：60 km/h、直着开，后轮最多推多少 */
const HOOK = hookAt(0, 60 / 3.6), WR = REF.mass * G * (1 - REF.frontWeight), NR = loadAt(-HOOK / (REF.mass * G)).r;
export function Rear() {
  const k = 108, x = 170, y = 292, p = spot(x, y, k), scale = 480 / 14e3, Z = (n: number) => 110 + n * scale, cog = p(COG, REF.cgHeight), long = 0.0092;
  const Row = ({ y, name }: { y: number; name: string }) => <text x={96} y={y + 22} textAnchor="end" className="dim">{name}</text>;
  return (
    <Art label="从侧面看车往左加速：地面在后轮推车，重心在上面，前轮变轻，后轮多压。后轴压着的载荷乘摩擦系数，就是后轮最多能推的力">
      <Side x={x} y={y} k={k} /><Centre at={cog} />
      <Mark s="X" at={[p(WHEELBASE, 0)[0] - 88, y + 30]} anchor="end"><Vec from={[p(WHEELBASE, 0)[0] - 4, y + 14]} to={[p(WHEELBASE, 0)[0] - 84, y + 14]} /></Mark>
      <Mark s="Nr" at={[p(WHEELBASE, 0)[0] + 12, y + 50]}><Vec from={[p(WHEELBASE, 0)[0], y + 8 + NR * long]} to={[p(WHEELBASE, 0)[0], y + 4]} /></Mark>
      <Mark s="h" at={[cog[0] - 12, y - 21]} anchor="end"><Span from={[cog[0], y]} to={[cog[0], cog[1] + 10]} /></Mark>
      <Mark s="L" at={[p(WHEELBASE / 2, 0)[0], y - 1.42 * k - 12]} anchor="middle"><Span from={[p(0, 0)[0], y - 1.42 * k]} to={[p(WHEELBASE, 0)[0], y - 1.42 * k]} />{[0, WHEELBASE].map((z) => <path key={z} className="span dash" d={line(p(z, TYRE), [p(z, 0)[0], y - 1.42 * k])} />)}</Mark>
      <Show><text x={40} y={92} className="dim">加速，往这边</text><Vec from={[150, 108]} to={[40, 108]} className="soft" /></Show>
      <Mark s="Wr" at={[(Z(0) + Z(WR)) / 2, 432]} anchor="middle" inside say="停着时"><rect className="front" x={Z(0)} y={410} width={Z(WR) - Z(0) - 2} height={34} /></Mark>
      <Mark s="X" at={[Z(NR) + 8, 432]} before={<><It>h</It>/<It>L</It> · </>} say="搬过来的"><rect className="rear" x={Z(WR)} y={410} width={Z(NR) - Z(WR)} height={34} /></Mark>
      <Mark s="Nr" at={[Z(0), 392]} say="后轴压着的，两样加起来"><path className="span" d={line([Z(0), 404], [Z(NR), 404])} /></Mark>
      <Mark s="mu" on={second} at={[Z(NR / 2), 478]} before="× " after={` = ${hookMu().toFixed(2)}`} anchor="middle"><Vec from={[Z(NR / 2) - 104, 454]} to={[Z(NR / 2) - 104, 486]} /></Mark>
      <Mark s="X" on={second} at={[Z(0) + 10, 516]} inside before="最多 " after={` = ${num(HOOK / 1e3, 1)} kN`}><rect className="front" x={Z(0)} y={494} width={Z(HOOK) - Z(0)} height={34} /></Mark>
      <Row y={410} name="载荷" /><Show on={second}><Row y={494} name="推力" /></Show>
    </Art>
  );
}

/* ---------- meet：两条线相交 ---------- */
export const FORCE = { xs: [40, 240] as P2, ys: [0, 20e3] as P2, xt: [50, 100, 150, 200], yt: [0, 5e3, 10e3, 15e3, 20e3] };
export function Meet() {
  const f = frame({ x: [70, 690], y: [500, 90], xs: FORCE.xs, ys: FORCE.ys }), vc = edgeAt(0) * 3.6, engine = (k: number) => pushAt(WHEEL, k / 3.6), tyre = (k: number) => hookAt(0, k / 3.6), low = (k: number) => Math.min(engine(k), tyre(k));
  return (
    <Art label={`发动机能推的随车速往下降，后轮能接的几乎不变，在 ${vc.toFixed(0)} 公里每小时相交`}>
      <Axes of={f} xt={FORCE.xt} yt={FORCE.yt} show={thin} name="车速（km/h）" side="推力 X（kN）" /><path className="workarea" d={f.area(low, 40, 240)} />
      <path className="line soft" d={f.curve(tyre)} /><path className="line" d={f.curve(engine)} />
      <text x={f.X(150)} y={f.Y(tyre(150)) - 16}>后轮能接的</text><text x={f.X(178)} y={f.Y(engine(178)) - 20}>发动机能推的</text><text x={f.X(46)} y={f.Y(5200)}>后轮</text><text x={f.X(46)} y={f.Y(3650)}>说了算</text><text x={f.X(104)} y={f.Y(3000)}>发动机说了算</text>
      <Mark s="Pw" at={[f.X(76), f.Y(engine(74)) - 4]} after={<> / <It>v</It></>} />
      <Mark s="vc" at={[f.X(vc) + 9, 484]} after={` = ${vc.toFixed(0)}`}><path className="mark" d={line([f.X(vc), 500], [f.X(vc), f.Y(engine(vc))])} /><circle className="here" cx={f.X(vc)} cy={f.Y(engine(vc))} r={6} /></Mark>
    </Art>
  );
}

/* ---------- triangle：侧面用掉一些，往前就少一些 ---------- */
export function Triangle() {
  const v = 110 / 3.6, side = REF.mass * G * (1 - REF.frontWeight), ahead = hookAt(1, v), all = Math.hypot(side, ahead), k = 300 / all, O: P2 = [230, 430], tip: P2 = [O[0] + side * k, O[1] - ahead * k], R = 300;
  return (
    <Art label="从上面看后轴。侧向力和往前的推力拼成直角三角形，斜边是后轴这一刻一共能出的力。侧向用掉越多，往前剩得越少">
      <path className="limitarc" d={`M${O[0]} ${O[1] - R}A${R} ${R} 0 0 1 ${O[0] + R} ${O[1]}`} />
      {[-1, 1].map((s) => <rect key={s} className="patch" x={O[0] + s * 126 - 21} y={O[1] - 44} width={42} height={88} rx={8} />)}<path className="stem" d={line([O[0] - 105, O[1]], [O[0] + 105, O[1]])} />
      <Mark s="n" at={[(O[0] + tip[0]) / 2 + 20, O[1] + 74]} anchor="middle" after={<><It>W</It><tspan className="it sub" dy="0.25em">r</tspan></>}><Vec from={O} to={[tip[0], O[1]]} /></Mark>
      <Mark s="X" at={[tip[0] + 12, (O[1] + tip[1]) / 2 + 40]} say="剩给推车的"><Vec from={[tip[0], O[1]]} to={tip} /></Mark>
      <Mark s="Fax" at={[(O[0] + tip[0]) / 2 - 18, (O[1] + tip[1]) / 2 - 8]} anchor="end"><Vec from={O} to={tip} className="soft" /></Mark>
      <text x={O[0] - 4} y={O[1] - R - 16} textAnchor="middle" className="dim">方向回正，全给推车</text><text x={O[0] + R + 14} y={O[1] - 30} className="dim">全用来拐弯</text>
      <text x={O[0]} y={O[1] + 122} textAnchor="middle" className="dim">后轴，从上面看</text><Vec from={[60, 290]} to={[60, 200]} className="soft" /><text x={60} y={320} textAnchor="middle" className="dim">车头</text><text x={tip[0] + 40} y={O[1] + 122} className="dim">弯心在这边 →</text>
    </Art>
  );
}

/* ---------- map：每个横向加速度一个分界 ---------- */
/** 分界车速 km/h。滑块和图都只到 240，超出就没有 */
export function seam(n: number, cut = 100, max = 240): number | undefined {
  const over = (k: number) => { const { [0]: a } = [pushAt((WHEEL * cut) / 100, k / 3.6) - hookAt(n, k / 3.6)]; return a! > 0; };
  if (over(max)) return undefined; let lo = 10, hi = max; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (over(m)) lo = m; else hi = m; } return hi;
}
const NS = Array.from({ length: 65 }, (_, i) => i * 0.02), mine = once(() => NS.flatMap((n): P2[] => { const k = seam(n); return k ? [[k, n]] : []; })), inLab = once(() => NS.filter((_, i) => i % 5 === 0).map((n): P2 => [labEdge(n), n]).filter(([k]) => k <= 240));
export function Map2({ noAir }: { noAir: string }) {
  const f = frame({ x: [70, 690], y: [500, 90], xs: FORCE.xs, ys: [0, 1.5] }), b = mine(), vc = edgeAt(1) * 3.6, lab = labEdge(1), none = parseFloat(noAir), go = (p: P2[]) => line(...p.map(([k, n]): P2 => [f.X(k), f.Y(n)]));
  return (
    <Art label="横轴是车速，纵轴是横向几个 g。分界线左边后轮说了算，右边发动机说了算。方向回正，点往下落，就过了线">
      <Axes of={f} xt={FORCE.xt} yt={[0, 0.5, 1, 1.5]} show={(x) => x.toFixed(1)} name="车速（km/h）" side="横向几个 g" />
      <path className="workarea" d={`${go([[40, 0], ...b, [40, b.at(-1)![1]]])}Z`} /><path className="line" d={go(b)} />
      <text x={f.X(43)} y={f.Y(0.64)}>后轮说了算</text><text x={f.X(43)} y={f.Y(0.52)} className="dim">减功率不亏</text><text x={f.X(162)} y={f.Y(0.42)}>发动机说了算</text><text x={f.X(162)} y={f.Y(0.3)} className="dim">减一点亏一点</text>
      <Show on={first}>
        {[20, 55, 130].map((r) => { const most = Math.sqrt(cornerG(0) * G * r) * 3.6, p: P2[] = []; for (let k = 40; k < most; k += 2) p.push([k, (k / 3.6) ** 2 / (G * r)]); p.push([most, cornerG(0)]); return <g key={r}><path className="road" d={go(p)} /><text x={f.X(most)} y={f.Y(cornerG(0)) - 12} textAnchor="middle" className="dim">{r} m 弯</text></g>; })}
        <Vec from={[f.X(110), f.Y(1)]} to={[f.X(110), f.Y(0.3)]} /><circle className="here" cx={f.X(110)} cy={f.Y(1)} r={7} /><text x={f.X(110) - 14} y={f.Y(1) - 14} textAnchor="end">110 km/h，1 g</text><text x={f.X(110) + 14} y={f.Y(0.22)}>方向回正</text>
      </Show>
      <Show on={second}><path className="line faint" d={go(inLab())} />
        <path className="mark" d={go([[40, 1], [240, 1]])} />{([[lab, "完整计算", 1.13, "end"], [none, "拿掉下压力", 1.08, "start"]] as const).map(([k, name, y, anchor]) => <g key={name}><circle className="ghost" cx={f.X(k)} cy={f.Y(1)} r={7} /><text x={f.X(k) + (anchor === "end" ? -8 : 0)} y={f.Y(y)} textAnchor={anchor}>{name} {k.toFixed(0)}</text></g>)}
        <circle className="here" cx={f.X(vc)} cy={f.Y(1)} r={7} /><text x={f.X(vc) + 10} y={f.Y(0.89)}>这一页 {vc.toFixed(0)}</text></Show>
    </Art>
  );
}
