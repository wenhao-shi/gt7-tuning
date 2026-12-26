import { useContext } from "react";
import { At } from "../../kit/Beside.tsx";
import { A, Art, It, Letter, line, Show, Span, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play } from "../../kit/Play.tsx";
import { during, ramp, since } from "../../kit/scrub.ts";

import { Corner, mid, REST, SIDE, to, wave, type F, type Spot } from "./corner.tsx";
import { critical, FRONT, lockHz, MEAN, modesOf, OWN, ratios, REAR, release, wheelDamping } from "./model.ts";
import { shaken, swing } from "./ride.ts";

const { Mark } = kit("damper"), it = (s: string) => <It>{s}</It>, TAU = 2 * Math.PI;

/** release：一个质量松手以后。先看来回晃、刚好不来回、爬回去，再看冲过头多少 */
export function Release() {
  const x0 = 96, x1 = 690, T = 0.72, X = (t: number) => x0 + ((x1 - x0) * t) / T, one = (k: number): F => (t) => -release(k, OWN, t), draw = (k: number, high: number, at: number) => wave(one(k), x0, x1, T, at, high);
  const a: F = (t) => during(t, 0), b: F = (t) => since(t, 1), low = 0.16, y1 = 128, H1 = 88, y2 = 334, H2 = 78, env = (s: 1 | -1) => wave((t) => (s * Math.exp(-low * OWN * t)) / Math.sqrt(1 - low ** 2), x0, x1, T, y1, H1), turn = TAU / (OWN * Math.sqrt(1 - low ** 2)), bar = 400, cw = wheelDamping(FRONT, MEAN);
  const y = 216, H = 128, foot = 430, half = Math.PI / (OWN * Math.sqrt(1 - 0.4 ** 2)), over = one(0.4)(half);
  const Axes = ({ on, at, high }: { on: F; at: number; high: number }) => <><Show on={on}><path className="thin" d={`M${x0} ${at}H${x1}M${x0} ${at - high}V${at + high}`} /><text className="dim" x={x0 - 12} y={at + 6} textAnchor="end">0</text></Show><Mark s="z" on={on} at={[x0 - 14, at - high + 18]} anchor="end" /></>;
  return (
    <Art label="松手以后车身的位置随时间的变化。阻尼小时来回晃着停，外面那条包络按 e 的 st 次方缩小；阻尼大时慢慢爬回去；临界阻尼刚好不来回；第一次冲过头的高度">
      <Axes on={a} at={y1} high={96} /><Axes on={a} at={y2} high={82} /><Axes on={b} at={y} high={150} />
      <Show on={a}><path className="span dash" d={env(1) + env(-1)} /><path className="line soft" d={draw(low, H1, y1)} /><text className="dim" x={x1} y={34} textAnchor="end">阻尼小：来回晃着停</text>
        <path className="line soft" d={draw(1.7, H2, y2)} /><path className="line" d={draw(1, H2, y2)} /><path className="span dash" d={line([X(0.09), y2 - H2 * one(1)(0.09)], [X(0.12), y2 - 16])} /><text x={X(0.125)} y={y2 - 20}>临界：刚好不来回</text><text className="dim" x={X(0.24)} y={y2 + 58}>更大：慢慢爬回去</text>
        <rect className="front" x={x0} y={472} width={bar * (cw / critical(FRONT))} height={18} /><rect className="rear" x={x0} y={526} width={bar} height={18} /><text x={x0} y={576}>临界阻尼 2√(<Letter s="damper/kw" /> <Letter s="damper/ms" />)</text></Show>
      <Mark s="S" on={a} at={[X(0.23), 76]} after=" 的实部：每秒缩小多少" />
      <Mark s="S" on={a} before="2π ÷ " after=" 的虚部" anchor="middle" at={[X(turn * 1.5), y1 + 100]}><Span from={[X(turn), y1 + 72]} to={[X(turn * 2), y1 + 72]} /></Mark>
      <Mark s="cw" on={a} at={[x0, 460]} say="这辆车前面，默认" /><Mark s="ze" on={a} after=" = 上面 ÷ 下面" at={[x0 + bar + 22, 515]} />
      <Show on={b}><path className="span dash" d={wave((t) => -Math.cos(OWN * t), x0, x1, T, y, H)} /><path className="line" d={draw(0.4, H, y)} /><Span from={[X(half), y]} to={[X(half), y - H * over]} /><path className="span dash" d={line([X(half), y - H * over], [X(half), y - H - 16])} /><text x={X(half)} y={y - H - 26} textAnchor="middle">冲过头几成</text><Span from={[x0 + 12, y]} to={[x0 + 12, y + H]} /><text x={x0} y={y + H + 30}>松手：1</text><text className="dim" x={x1} y={y + 178} textAnchor="end">时间 →</text>
        <Span from={[x0, foot]} to={[X(half), foot]} /><path className="span dash" d={line([X(half), y], [X(half), foot])} /><text x={x0} y={foot + 34}>半个来回</text></Show>
      <Mark s="om" on={b} before="2π/" say="没有阻尼时一个来回" anchor="middle" at={[X(Math.PI / OWN) + 60, foot + 124]}><Span from={[x0, foot + 88]} to={[X(TAU / OWN), foot + 88]} /></Mark>
    </Art>
  );
}

const M = modesOf(FRONT), GIVE = FRONT.kw / (FRONT.kw + FRONT.kt);
/** 两个频率差不多都走整数个来回的那么久：放到头可以直接接上 */
export const LOOP = 3 / M.slow.hz;
/** modes：先看一个角上量哪些东西；再放两种晃法，各由哪根弹簧管；最后看减振器在每一种里走多少 */
export function Modes() {
  const at = useContext(At), big: Spot = { x: 316, y: 546, k: 1.28 }, one: Spot = { x: 176, y: 392, k: 0.94 }, two: Spot = { x: 518, y: 392, k: 0.94 }, A0 = 46;
  const first: F = () => during(at.t, 0), pair: F = () => since(at.t, 1), play: F = () => during(at.t, 1), knob: F = () => since(at.t, 2), grow = () => ramp(at.t, -0.9, 0);
  /** 最后一屏停在最低处，不再晃 */
  const held = () => ramp(at.t, 1.3, 1.9), sway = (hz: number, low: number): F => (t) => { const u = held(); return A0 * ((1 - u) * Math.cos(TAU * hz * t) + u * low); };
  const slow = sway(M.slow.hz, -1), fast = sway(Math.round(M.fast.hz * LOOP) / LOOP, 1), mixY = () => M.slow.y + (GIVE - M.slow.y) * held();
  const move = { z1: slow, y1: ((t) => slow(t) * mixY()) as F, z2: ((t) => fast(t) / M.fast.y) as F, y2: fast };
  const X1 = big.x + 172, rise = { r: 26, y: 46, z: 34 }, g = (k: "r" | "y" | "z"): F => () => rise[k] * grow();
  const Mv = ({ s, up, x, on, from, say, side = 1 }: { s: "z" | "y" | "r"; up: number; x: number; on: F; from: F; say?: string; side?: number }) => <Mark s={s} on={on} say={say} anchor={side < 0 ? "end" : "start"} at={() => [x + 12 * side, to(big, 0, up)[1] - (big.k * from(0)) / 2 + 6]}><path className="span dash" d={line([x - 110, to(big, 0, up)[1]], [x + 14, to(big, 0, up)[1]])} /><Span from={[x, to(big, 0, up)[1]]} to={() => [x, to(big, 0, up)[1] - big.k * from(0)]} /></Mark>;
  /** 一种晃法里，质量旁边的箭头和比例 */
  const Size = ({ s, up, v }: { s: Spot; up: number; v: number }) => { const p = to(s, 118, up), l = Math.abs(v) * A0 * s.k; return <Show on={play}><path className="span dash" d={line([p[0] - 10, p[1]], [p[0] + 14, p[1]])} />{l > 5 && <Span from={[p[0] + 2, p[1] - l]} to={[p[0] + 2, p[1] + l]} />}<text x={p[0] + 14} y={p[1] - 8}>{(v < 0 ? "−" : "") + Math.abs(v).toFixed(v === 1 ? 0 : 2)}</text></Show>; };
  const Trace = ({ x, f, hz: h, s }: { x: number; f: F; hz: number; s: "omo" | "omt" }) => <><Show on={play}><path className="thin" d={`M${x - 140} 472H${x + 140}`} /><path className="line soft" d={wave((t) => Math.cos(TAU * h * t), x - 140, x + 140, LOOP, 472, 28, 600)} /><A as="circle" className="here" r={5} cx={(t: number) => x - 140 + (280 * t) / LOOP} cy={(t: number) => 472 - (28 * f(t)) / A0} /></Show>
    <Mark s={s} on={play} before="2π/" at={[x - 140, 556]} say="一个来回"><Span from={[x - 140, 516]} to={[x - 140 + 280 / h / LOOP, 516]} /></Mark></>;
  return (
    <Play name="两种晃，同一个钟" length={LOOP} rest={0} slow={10} hold={0} steps={[1]}>
      <Art label="一个角：车身 z、车轮 y、路面 r 各从停稳的位置往上量，中间是弹簧、减振器和轮胎。两种晃法：慢的是车身在动，快的是车轮在跳。慢的那种，车身沉 1，减振器只短 0.67">
        <InTime>
          <Show on={first}>
            <Corner spot={big} z={g("z")} y={g("y")} r={g("r")} />
            <Mv s="z" up={mid.body} x={X1} on={first} from={g("z")} say="车身" /><Mv s="y" up={mid.wheel} x={X1} on={first} from={g("y")} say="车轮" /><Mv s="r" up={0} x={X1} on={first} from={g("r")} say="路面" />
          </Show>
          <Mark s="ms" on={first} anchor="middle" at={() => [big.x, to(big, 0, mid.body + rise.z * grow())[1] + 6]} say="车身" /><Mark s="mw" on={first} anchor="middle" at={() => [big.x, to(big, 0, mid.wheel + rise.y * grow())[1] + 6]} say="车轮" />
          <Mark s="kw" on={first} anchor="end" at={() => [to(big, -SIDE - 26, 0)[0], to(big, 0, 172 + 40)[1]]} /><Mark s="cw" on={first} at={() => [to(big, SIDE + 22, 0)[0], to(big, 0, 172 + 40)[1]]} /><Mark s="kt" on={first} anchor="end" at={() => [to(big, -26, 0)[0], to(big, 0, 46)[1]]} />
          <Show on={pair}>
            <Corner spot={one} z={move.z1} y={move.y1} damper={knob} /><Corner spot={two} z={move.z2} y={move.y2} damper={knob} />
            <text x={one.x} y={38} textAnchor="middle">慢的：每秒 {M.slow.hz.toFixed(1)} 次</text><text x={two.x} y={38} textAnchor="middle">快的：每秒 {M.fast.hz.toFixed(1)} 次</text>
          </Show>
          <Size s={one} up={mid.body} v={1} /><Size s={one} up={mid.wheel} v={M.slow.y} /><Size s={two} up={mid.body} v={1 / M.fast.y} /><Size s={two} up={mid.wheel} v={1} />
          <Trace x={one.x} f={slow} hz={M.slow.hz} s="omo" /><Trace x={two.x} f={fast} hz={Math.round(M.fast.hz * LOOP) / LOOP} s="omt" />
          <Mark s="kst" on={play} anchor="end" at={[to(one, -92, 0)[0], to(one, 0, 120)[1]]}><Span from={to(one, -82, 0)} to={to(one, -82, REST.body)} /></Mark>
          <Mark s="kw" on={play} at={to(two, 38, 164)} /><Mark s="kt" on={play} at={to(two, 38, 14)} />
          {([[one, -1, -GIVE], [two, -1 / Math.abs(M.fast.y), 1]] as const).map(([s, body, wheel], i) => { const p = (up: number, by: number) => to(s, 0, up + A0 * by)[1], x = s.x + 122, name = (v: number) => `${v > 0 ? "抬" : "沉"} ${Math.abs(v).toFixed(Math.abs(v) === 1 ? 0 : 2)}`; return (
            <Show key={i} on={knob}><path className="span dash" d={line([s.x + 98, p(mid.body, 0)], [x + 8, p(mid.body, 0)]) + line([s.x + 56, p(mid.wheel, 0)], [x + 8, p(mid.wheel, 0)])} />{!i && <Span from={[x, p(mid.body, 0)]} to={[x, p(mid.body, body)]} />}<Span from={[x, p(mid.wheel, 0)]} to={[x, p(mid.wheel, wheel)]} />
              {i ? <text className="on" x={s.x} y={p(mid.body, body) + 6} textAnchor="middle">几乎不动</text> : <text x={x + 10} y={p(mid.body, body / 2) + 6}>{name(body)}</text>}<text x={x + 10} y={p(mid.wheel, wheel / 2) + 6}>{name(wheel)}</text></Show>); })}
          <Mark s="cw" on={knob} after={` 只短了 ${(1 - GIVE).toFixed(2)}`} anchor="middle" at={[one.x, 462]} /><Mark s="cw" on={knob} after={` 短了 ${(1 + 1 / Math.abs(M.fast.y)).toFixed(2)}`} anchor="middle" at={[two.x, 462]} />
          <Show on={knob}><text className="dim" x={one.x} y={504} textAnchor="middle">插不上手</text><text className="dim" x={two.x} y={504} textAnchor="middle">全用上了</text></Show>
        </InTime>
      </Art>
    </Play>
  );
}

/** plane：一个特征值在图上的位置，说的是哪一种动法。小图都是同样长的一段时间 */
export function PlaneMap() {
  const x0 = 640, y0 = 486, X = (re: number) => x0 + re * 9.2, Y = (f: number) => y0 - f * 25, spots: [number, number][] = [[-8, 0], [-8, 6], [-8, 14], [-30, 0], [-30, 6], [-30, 14], [-54, 0], [-54, 6], [-54, 14]], bx = X(-20), by = Y(10), w = 100;
  return (
    <Art label="特征值画成平面上的点：越靠左消失得越快，越往上来回得越快，贴着底边的不来回">
      <Show><path className="ground" d={line([60, y0], [690, y0]) + line([x0, y0 + 10], [x0, 40])} /><text x={60} y={y0 + 44}>← 消失得更快</text><text x={x0 + 40} y={26} textAnchor="end">↑ 来回得更快</text><text className="dim" x={x0 + 10} y={y0 + 26}>0</text></Show>
      {spots.map(([re, f], i) => { const cx = X(re) - 50, cy = Y(f) - 24; return <g key={i}><path className="thin" d={`M${cx} ${cy}h${w}`} /><path className="line soft" d={wave((t) => Math.exp(re * t) * Math.cos(TAU * f * t), cx, cx + w, 0.34, cy, 22, 160)} /></g>; })}
      <Mark s="S" at={[bx - 12, by - 14]} anchor="end"><circle className="here" cx={bx} cy={by} r={7} /><Span from={[bx, by]} to={[x0, by]} /><Span from={[bx, by]} to={[bx, y0]} /></Mark>
      <text x={(bx + x0) / 2} y={by - 12} textAnchor="middle">实部</text><text x={bx - 10} y={(by + y0) / 2 + 26} textAnchor="end">虚部</text>
      <text className="dim" x={60} y={y0 + 88}>每个小图都是松手以后同样长的一段时间</text>
    </Art>
  );
}

const LOCK = lockHz(FRONT);
/** frozen：减振器锁死，车身和车轮是一块，在轮胎上弹；下面是前后两个角，车身的阻尼比随滑块先升后降 */
export function Frozen() {
  const s: Spot = { x: 180, y: 520, k: 1.12 }, z: F = (t) => -34 * Math.cos(TAU * LOCK * t), x0 = 400, x1 = 690, T = 2 / LOCK, px = 420, py = 520, X = (p: number) => px + (p / 150) * 232, Y = (v: number) => py - v * 260, curve = (c: typeof FRONT) => line(...Array.from({ length: 74 }, (_, i): P2 => { const p = 4 + i * 2; return [X(p), Y(ratios(c, p).body)]; }));
  return (
    <Play name="锁死以后" length={T} rest={0} slow={8} hold={0}>
      <Art label="减振器锁死，弹簧长度不变，车身和车轮粘成一块，只在轮胎上弹；前后两个角的车身阻尼比都是先升到顶，再往下掉">
        <InTime>
          <Corner spot={s} z={z} y={z}><A className="lockpin" d={(t: number) => line(to(s, SIDE - 20, 186 + z(t)), to(s, SIDE + 20, 186 + z(t))) + line(to(s, SIDE - 20, 176 + z(t)), to(s, SIDE + 20, 176 + z(t)))} /></Corner>
          <A as="text" x={s.x + 68} y={(t: number) => to(s, 0, 176 + z(t))[1]}>锁死</A>
          <Mark s="ms" anchor="middle" at={(t) => [s.x, to(s, 0, mid.body + z(t))[1] + 6]} /><Mark s="mw" anchor="middle" at={(t) => [s.x, to(s, 0, mid.wheel + z(t))[1] + 6]} /><Mark s="kt" at={[s.x + 28, to(s, 0, 20)[1]]} />
          <path className="thin" d={`M${x0} 130H${x1}`} /><path className="line soft" d={wave((t) => z(t) / 34, x0, x1, T, 130, 46)} /><A as="circle" className="here" r={6} cx={(t: number) => x0 + ((x1 - x0) * t) / T} cy={(t: number) => 130 - (46 * z(t)) / 34} />
          <Mark s="oml" before="2π/" at={[x0, 234]} say="一个来回"><Span from={[x0, 196]} to={[(x0 + x1) / 2, 196]} /></Mark>
          <path className="thin" d={`M${px} ${py}H${x1}M${px} ${py}V330`} /><path className="line" d={curve(FRONT)} /><path className="line soft" d={curve(REAR)} />
          <text x={X(150) + 8} y={Y(ratios(FRONT, 150).body) + 14}>前</text><text className="dim" x={X(150) + 8} y={Y(ratios(REAR, 150).body) + 2}>后</text>
          <Mark s="ze" at={[px - 14, 344]} anchor="end" say="" /><text className="dim" x={x1} y={py + 28} textAnchor="end">滑块 150%</text><text className="dim" x={px} y={py + 28}>0</text>
        </InTime>
      </Art>
    </Play>
  );
}

const HZ = 5, WAVE = shaken(FRONT, MEAN / 100, HZ), HIGH = 17;
/** contact：把车身和车轮圈成一个整体。路面每秒起伏 5 次，支持力跟着变 */
export function Contact() {
  const s: Spot = { x: 190, y: 470, k: 1 }, z: F = (t) => HIGH * swing(WAVE.z, HZ, t), y: F = (t) => HIGH * swing(WAVE.y, HZ, t), r: F = (t) => HIGH * Math.sin(TAU * HZ * t), w2 = (TAU * HZ) ** 2;
  // 路面起伏 1 份，接地力变几份：1 mm 起伏时的牛数，除以静载，再放大 HIGH 倍里取一个看得清的比例
  const still = (FRONT.ms + FRONT.mu) * 9.81, push: F = (t) => 1 + ((FRONT.kt * (r(t) - y(t))) / HIGH) * 0.0055 / still, x0 = 420, x1 = 690, long = 82, base = 420, T = 2 / HZ, acc = (f: F): F => (t) => (-w2 * f(t)) / HIGH / 26;
  const Acc = ({ f, up, x, name }: { f: F; up: number; x: number; name: string }) => { const a = acc(f), p = to(s, x, up); return <><A className="line" d={(t: number) => line([p[0], p[1]], [p[0], p[1] - a(t)])} /><A className="tipdot" d={(t: number) => { const v = a(t), h = Math.sign(v) * Math.min(12, Math.abs(v)); return `M${p[0]} ${p[1] - v}l-6 ${h}h12Z`; }} /><text x={p[0] + 14} y={p[1] + 6}>{it(name)}</text></>; };
  return (
    <Play name="路面每秒起伏 5 次" length={T} rest={0.045} slow={10} hold={0}>
      <Art label="把一个角圈成一个整体：往下的是重力，往上的是地面的支持力 N。车身和车轮往上加速时，N 比重力大；往下加速时，N 比重力小">
        <InTime>
          <A className="ground" d={(t: number) => line(...Array.from({ length: 49 }, (_, i): P2 => { const X = -150 + i * 6.25; return [s.x + X, s.y - HIGH * Math.sin(TAU * HZ * t - X * 0.012)]; }))} />
          <Corner spot={s} z={z} y={y} r={r} />
          <rect className="around" x={s.x - 124} y={s.y - 356} width={248} height={370} rx={26} />
          <Mark s="g" before={<>(<Letter s="damper/ms" /> + <Letter s="damper/mw" />) </>} at={[s.x + 12, 54]}><g className="arrow"><path d={line([s.x, 20], [s.x, 20 + long - 10])} /><path className="tip" d={`M${s.x} ${20 + long}l-6 -13h12Z`} /></g></Mark>
          <Mark s="N" at={(t) => [s.x + 14, s.y + 16 + long * push(t)]}><A className="line" d={(t: number) => line([s.x, s.y + 20 + long * push(t)], [s.x, s.y + 30])} /><path className="tipdot" d={`M${s.x} ${s.y + 18}l-6 13h12Z`} /></Mark>
          <Acc f={z} up={mid.body} x={136} name="z̈" /><Acc f={y} up={mid.wheel} x={136} name="ÿ" />
          <path className="thin" d={`M${x0} ${base}H${x1}M${x0} ${base}V150`} /><path className="span dash" d={line([x0, base - 100], [x1, base - 100])} /><path className="line" d={wave(push, x0, x1, T, base, 100)} />
          <A as="circle" className="here" r={6} cx={(t: number) => x0 + ((x1 - x0) * t) / T} cy={(t: number) => base - 100 * push(t)} />
          <text x={x0 + 8} y={142}>接地力 <Letter s="damper/N" /></text><text className="dim" x={x0 + 8} y={base + 30}>0，离地</text><text className="dim" x={x0 - 8} y={base - 106} textAnchor="end">停着时</text>
        </InTime>
      </Art>
    </Play>
  );
}
