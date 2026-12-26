import { useContext } from "react";
import { At } from "../../kit/Beside.tsx";
import { A, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { num } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play } from "../../kit/Play.tsx";
import { during, since, until } from "../../kit/scrub.ts";
import { Axes, frame } from "./axes.tsx";
import { TYRE } from "./car.tsx";
import { MOUTHFUL, OMEGA, PEAK_TORQUE, peakRpm, powerAt, REDLINE, torqueAt } from "./engine.ts";
import { EFF, pushAt, WHEEL } from "./model.ts";
import { V } from "./trials.ts";

/* 从发动机到地面：一个气缸走一遍，两条曲线，几对齿轮，同一个车速下的两个挡 */
const { Mark } = kit("power");
const first = (t: number) => until(t, 0), second = (t: number) => since(t, 1);

/* ---------- cylinder ---------- */
/** 图里的发动机转得很慢：每分钟 1000 转，一个循环 0.12 秒 */
const SLOW = 1000, CYCLE = 120 / SLOW, CX = 176, CY = 420, CRANK = 58, ROD = 158, WALL = 66, HEAD = 128;
const turned = (t: number) => (t / CYCLE) * 4 * Math.PI;
/** 曲柄销和活塞销在哪里。从最高点起，顺时针转 */
const pin = (t: number): P2 => { const a = turned(t); return [CX + CRANK * Math.sin(a), CY - CRANK * Math.cos(a)]; };
const wrist = (t: number) => { const [x, y] = pin(t); return y - Math.sqrt(ROD ** 2 - (x - CX) ** 2); };
const crown = (t: number) => wrist(t) - 26;
const STROKES = ["吸气", "压缩", "燃烧", "排气"], strokeAt = (t: number) => Math.min(3, Math.floor((t / CYCLE) * 4));
/** 曲轴上的力矩随转角一起一伏。样子是示意，平均正好是 1 */
export const ripple = (a: number) => 1 + 0.42 * Math.sin(4 * a - Math.PI / 2);

export function Cylinder() {
  const at = useContext(At), torque = frame({ x: [400, 690], y: [250, 96], xs: [0, 4 * Math.PI], ys: [0, 1.5] }), air = 400, box = 26;
  /** 一秒里有几个循环，画成一排 */
  const beats = [{ y: 316, rpm: SLOW }, { y: 402, rpm: 2 * SLOW }].map((b) => ({ ...b, n: b.rpm / 120 }));
  return (
    <Play name={`每分钟 ${SLOW} 转，一个循环`} length={CYCLE} rest={CYCLE * 0.6} slow={50} hold={0}>
      <Art label="一个气缸的剖面，活塞上下两个来回，曲轴转两圈。力矩随转角起伏，下面的面积是一个循环做的功；一秒里循环越多，吸的空气越多，功率越大">
        <path className="wall" d={line([CX - WALL - 14, 330], [CX - WALL - 14, HEAD - 14], [CX + WALL + 14, HEAD - 14], [CX + WALL + 14, 330], [CX + WALL, 330], [CX + WALL, HEAD], [CX - WALL, HEAD], [CX - WALL, 330]) + "Z"} />
        <InTime>
          {/* 气缸里的气：吸进来以前是空的，烧的时候最亮 */}
          <A as="rect" className="gas" x={CX - WALL + 1} y={HEAD + 1} width={2 * WALL - 2} height={(t: number) => Math.max(0, crown(t) - HEAD - 1)} opacity={(t: number) => [0.45, 0.75, 1, 0.25][strokeAt(t)]!} />
          {STROKES.map((name, i) => <A key={name} as="text" x={CX} y={HEAD + 34} textAnchor="middle" visibility={(t: number) => (strokeAt(t) === i ? "visible" : "hidden")}>{name}</A>)}
          <A className="rodline" d={(t: number) => line([CX, wrist(t)], pin(t))} /><A className="web" d={(t: number) => line([CX, CY], pin(t))} />
          <A as="rect" className="piston" x={CX - WALL + 2} width={2 * WALL - 4} height={46} y={crown} />
          <A as="circle" className="pin" r={8} cx={(t: number) => pin(t)[0]} cy={(t: number) => pin(t)[1]} />
        </InTime>
        <circle className="face" cx={CX} cy={CY} r={18} /><text x={CX} y={584} textAnchor="middle" className="dim">曲轴，从车头往后看</text>
        <Mark s="M" at={[CX + 92, CY + 72]} say="拧曲轴"><Turn at={[CX, CY]} r={92} from={-0.1} to={-1.15} /></Mark>
        <Mark s="om" on={second} anchor="end" at={[CX - 90, CY + 78]} say="转多快"><Turn at={[CX, CY]} r={92} from={-2.1} to={-3.1} /></Mark>
        <Show on={first}>
          <Axes of={torque} xt={[]} yt={[]} name="曲轴转过的角度" side="这一刻的力矩" />
          <path className="workarea" d={torque.area(ripple, 0, 4 * Math.PI)} /><path className="line soft" d={torque.curve(ripple, 0, 4 * Math.PI, 160)} />
          <text x={545} y={222} textAnchor="middle">面积 = 功 4π<It>M</It></text>
          <text x={400} y={276} className="dim">0</text><text x={690} y={276} textAnchor="end" className="dim">两圈，4π</text>
        </Show>
        <Mark s="M" on={first} at={[697, torque.Y(1) + 5]}><path className="span dash" d={line([400, torque.Y(1)], [690, torque.Y(1)])} /></Mark>
        <InTime><A className="line" d={(t: number) => line([torque.X(turned(t)), torque.Y(0)], [torque.X(turned(t)), torque.Y(ripple(turned(t)))])} opacity={() => until(at.t, 0)} /></InTime>
        <Mark s="ma" on={first} at={[air, 492]} say={`这么多空气，装满是 ${(MOUTHFUL * 1e3).toFixed(1)} g`}><rect className="airbox" x={air} y={404} width={66} height={66} /></Mark>
        <Mark s="w" on={first} anchor="middle" at={[525, 424]} before="× "><Vec from={[480, 437]} to={[570, 437]} /></Mark>
        <Show on={first}><rect className="workbox" x={584} y={404} width={96} height={66} /><text x={632} y={443} textAnchor="middle">功 4π<It>M</It></text><text x={air} y={372} className="dim">一个循环，全部气缸一共</text></Show>
        <Show on={second}><text x={400} y={262} className="dim">每一格是一个循环，吸一口</text><text x={400} y={286} className="dim">一排是一秒</text>
          {beats.map(({ y, rpm, n }) => <g key={rpm}>{Array.from({ length: Math.ceil(n) }, (_, i) => <rect key={i} className="airbox" x={400 + (i * 290) / 17} y={y} width={Math.min(1, n - i) * (290 / 17 - 3)} height={box} />)}<text x={400} y={y + 48} className="dim">每分钟 {rpm} 转</text></g>)}</Show>
        <Mark s="md" on={second} at={[400, 502]} say="一排里全部的空气"><Span from={[400, 474]} to={[400 + (beats[1]!.n * 290) / 17, 474]} /></Mark>
        <Mark s="P" on={second} at={[400, 538]} after={<> = <It>w</It> × 一排的空气</>} />
      </Art>
    </Play>
  );
}

/* ---------- curve ---------- */
const BEST = peakRpm();
export function Curves() {
  const m = frame({ x: [76, 640], y: [500, 80], xs: [1500, 7900], ys: [0, 700] }), p = frame({ x: [76, 640], y: [500, 80], xs: [1500, 7900], ys: [0, 420e3] }), top = torqueAt(PEAK_TORQUE), low = torqueAt(BEST);
  return (
    <Art label={`扭矩在 ${PEAK_TORQUE} 转最高，功率在 ${BEST} 转最高，那时扭矩已经掉下来一截`}>
      <Axes of={m} xt={[2000, 3000, 4000, 5000, 6000, 7000]} yt={[0, 200, 400, 600]} name="发动机转速（转/分）" side="扭矩 M（N·m）" />
      <path className="line" d={m.curve(torqueAt, 1500, REDLINE)} /><path className="mark" d={line([m.X(PEAK_TORQUE), m.Y(top)], [m.X(PEAK_TORQUE), 500])} /><circle className="here" cx={m.X(PEAK_TORQUE)} cy={m.Y(top)} r={6} />
      <Mark s="M" anchor="end" at={[m.X(PEAK_TORQUE) - 10, m.Y(top) - 16]} say={`最大 ${top.toFixed(0)}，在 ${PEAK_TORQUE} 转`} />
      <Show on={first}><text x={m.X(1700)} y={m.Y(250)} className="dim">转得慢</text><text x={m.X(1700)} y={m.Y(210)} className="dim">气流没冲劲</text><text x={m.X(7700)} y={m.Y(250)} textAnchor="end" className="dim">转得快</text><text x={m.X(7700)} y={m.Y(210)} textAnchor="end" className="dim">来不及吸满</text></Show>
      <Show on={second}>
        <g className="axis"><path className="base" d={line([640, 500], [640, 80])} />{[0, 100, 200, 300, 400].map((k) => <text key={k} x={649} y={p.Y(k * 1e3) + 5}>{k}</text>)}<text x={690} y={62} textAnchor="end">功率 P（kW）</text></g>
        <path className="line soft thick" d={p.curve((n) => powerAt(n), 1500, REDLINE)} /><path className="mark" d={line([m.X(BEST), p.Y(powerAt(BEST))], [m.X(BEST), 500])} /><circle className="here" cx={p.X(BEST)} cy={p.Y(powerAt(BEST))} r={6} />
        <path className="span dash" d={line([m.X(PEAK_TORQUE), m.Y(top)], [m.X(BEST) + 40, m.Y(top)])} />
        <Vec from={[m.X(BEST) + 28, m.Y(top)]} to={[m.X(BEST) + 28, m.Y(low)]} /><text x={m.X(BEST) + 38} y={m.Y((top + low) / 2) + 5}>−{((1 - low / top) * 100).toFixed(0)}%</text>
        <text x={m.X(BEST) - 8} y={486} textAnchor="end" className="dim">{BEST} 转</text>
      </Show>
      <Mark s="P" on={second} at={[p.X(2500), p.Y(powerAt(2500)) + 34]} say="看右边的刻度" />
    </Art>
  );
}

/* ---------- gears ---------- */
/** 图里的齿轮：大的半径是小的几倍 */
const RATIO = 2.2;
const teeth = ([x, y]: P2, r: number, n: number) => `${line(...Array.from({ length: n * 4 }, (_, i): P2 => { const a = (i / (n * 4)) * 2 * Math.PI, R = r + (i % 4 < 2 ? 4 : -4); return [x + R * Math.cos(a), y - R * Math.sin(a)]; }))}Z`;
export function Gears() {
  const a: P2 = [96, 178], r = 40, b: P2 = [a[0] + r * (1 + RATIO), 178], R = r * RATIO, wheel: P2 = [540, 178], k = 330, W = TYRE * k, w = 190, H = 48, base = 552;
  return (
    <Art label="发动机这边的小齿轮带着大齿轮：大齿轮半径是 i 倍，转得慢 i 倍，力矩大 i 倍。后轮和大齿轮同轴，半径 r_w，地面往前推它的力是 X">
      <path className="stem" d={line([b[0] + R, b[1]], [wheel[0], wheel[1]])} /><path className="gear" d={teeth(a, r, 11)} /><path className="gear" d={teeth(b, R, 24)} /><circle className="pin" cx={a[0]} cy={a[1]} r={5} /><circle className="pin" cx={b[0]} cy={b[1]} r={5} />
      <circle className="face" cx={wheel[0]} cy={wheel[1]} r={W} /><circle className="rim" cx={wheel[0]} cy={wheel[1]} r={W * 0.6} /><circle className="pin" cx={wheel[0]} cy={wheel[1]} r={5} /><path className="ground" d={line([390, 178 + W], [700, 178 + W])} />
      <text x={a[0]} y={24} textAnchor="middle" className="dim">发动机</text><text x={wheel[0]} y={24} textAnchor="middle" className="dim">后轮</text>
      <Mark s="M" at={[a[0] - 4, a[1] - r - 28]} anchor="middle"><Turn at={a} r={r + 16} from={2.5} to={0.95} /></Mark>
      <Mark s="i" at={[b[0] + 34, b[1] - R - 26]} anchor="middle" after={<It>M</It>}><Turn at={b} r={R + 14} from={1.0} to={2.0} /></Mark>
      <Show on={first}>
        <Span from={a} to={[a[0], a[1] + r]} /><text x={a[0] + 9} y={a[1] + 25}>1</text>
        <rect className="powerbox" x={96} y={base - H} width={w} height={H} /><text x={96 + w / 2} y={base - H / 2 + 5} textAnchor="middle">功率</text>
        <rect className="powerbox" x={440} y={base - H * RATIO} width={w / RATIO} height={H * RATIO} /><text x={440 + w / RATIO / 2} y={base - (H * RATIO) / 2 + 5} textAnchor="middle">功率</text>
        <text x={360} y={base - 40} textAnchor="middle">面积一样大</text><text x={96} y={418} className="dim">高是力矩，宽是转速</text>
      </Show>
      <Mark s="i" on={first} at={[b[0] + 9, b[1] + R / 2 + 5]} say="倍"><Span from={b} to={[b[0], b[1] + R]} /></Mark>
      <Mark s="M" on={first} anchor="end" at={[84, base - H / 2 + 5]}><Span from={[90, base - H]} to={[90, base]} /></Mark>
      <Mark s="om" on={first} anchor="middle" at={[96 + w / 2, base + 30]}><Span from={[96, base + 8]} to={[96 + w, base + 8]} /></Mark>
      <Mark s="i" on={first} anchor="end" after={<It>M</It>} at={[428, base - (H * RATIO) / 2 + 5]}><Span from={[434, base - H * RATIO]} to={[434, base]} /></Mark>
      <Mark s="om" on={first} anchor="middle" after={<> / <It>i</It></>} at={[440 + w / RATIO / 2, base + 30]}><Span from={[440, base + 8]} to={[440 + w / RATIO, base + 8]} /></Mark>
      <Mark s="rw" on={second} at={[wheel[0] + 10, wheel[1] + 60]}><Span from={wheel} to={[wheel[0], wheel[1] + W]} /></Mark>
      <Mark s="X" on={second} at={[430, 178 + W + 48]} say="地面推后轮"><Vec from={[wheel[0], 178 + W + 16]} to={[430, 178 + W + 16]} /></Mark>
      <Mark s="v" on={second} anchor="end" at={[wheel[0] - 124, wheel[1] - 78]} say=""><Vec from={[wheel[0] - 48, wheel[1] - 84]} to={[wheel[0] - 116, wheel[1] - 84]} /></Mark>
      <Mark s="P" on={second} at={[96, 436]} say="发动机给的功率"><rect className="powerbox" x={96} y={446} width={500} height={30} /></Mark>
      <Mark s="Pw" on={second} at={[96, 512]} say="到达地面的功率"><rect className="powerbox lit" x={96} y={522} width={500 * EFF} height={30} /></Mark>
      <Mark s="et" on={second} at={[96, 586]} after={` = ${EFF}`} say="下面那条是上面的几成" />
      <Show on={second}><text x={96 + 500 * EFF + 8} y={542} className="dim">摩擦</text></Show>
    </Art>
  );
}

/* ---------- twogears ---------- */
/** 一个挡：车速 140 km/h 时发动机正好转到 rpm。车速 kmh 时它推多少 N，转过了红线就没有 */
export const inGear = (rpm: number) => (kmh: number) => { const n = (rpm * kmh) / V; return n > REDLINE ? NaN : (powerAt(n) * EFF) / (kmh / 3.6); };
export function TwoGears() {
  const f = frame({ x: [76, 680], y: [500, 90], xs: [60, 230], ys: [0, 12e3] }), hi = inGear(PEAK_TORQUE), low = inGear(BEST), peak = (V * PEAK_TORQUE) / BEST, dot = (kmh: number, y: number, cls: string) => <circle className={cls} cx={f.X(kmh)} cy={f.Y(y)} r={6} />;
  return (
    <Art label="两个挡的推力随车速变。每个挡自己的最高点都在扭矩最大的转速；车速 140 公里每小时时，让功率最大的那个挡推得更狠">
      <Axes of={f} xt={[80, 110, 140, 170, 200]} yt={[0, 4000, 8000, 12000]} show={(x) => String(x / 1000)} name="车速（km/h）" side="地面推力 X（kN）" />
      <path className="line faint" d={f.curve((k) => pushAt(WHEEL, k / 3.6), 60)} /><text x={f.X(196)} y={f.Y(pushAt(WHEEL, 196 / 3.6)) - 14} className="dim">功率最大时</text>
      <path className="line b" d={f.curve(low, 60, (V * REDLINE) / BEST - 0.01)} /><path className="line a" d={f.curve(hi, 60, (V * REDLINE) / PEAK_TORQUE - 0.01)} />
      <path className="mark" d={line([f.X(V), 500], [f.X(V), f.Y(low(V))])} />
      {dot(peak, low(peak), "here")}{dot(V, hi(V), "was")}{dot(V, low(V), "now")}
      <text x={f.X(peak)} y={f.Y(low(peak)) + 32} textAnchor="middle">扭矩最大</text>
      <text x={f.X(V) - 12} y={f.Y(hi(V)) + 34} textAnchor="end">扭矩最大</text><text x={f.X(V) + 14} y={f.Y(low(V)) - 14}>功率最大</text>
      <text x={f.X(172)} y={f.Y(5700)} >低挡</text><text x={f.X(212)} y={f.Y(4200)}>高挡</text>
      <Mark s="v" at={[f.X(V) + 10, 484]} after={` = ${num(V)} km/h`} />
      <Mark s="X" at={[f.X(V) + 14, f.Y((hi(V) + low(V)) / 2) + 6]} before="多 "><Span from={[f.X(V), f.Y(hi(V)) - 6]} to={[f.X(V), f.Y(low(V)) + 6]} /></Mark>
    </Art>
  );
}
/** 每秒几弧度，读数用 */
export const radsAt = (rpm: number) => rpm * OMEGA;
