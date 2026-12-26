import { wireOf } from "../../../parts/index.ts";
import { Art, Letter, line, look, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { since, until } from "../../kit/scrub.ts";
import { coil } from "./corner.tsx";
import { SPEC } from "./coil.ts";
import { RATIO, STOCK } from "./model.ts";

/* 一根钢丝：拉直了量拧过多少，盘起来量缩短多少；绕几圈；装在摆臂中间，走得比车轮少 */
const { Mark, quote, of } = kit("spring"), PI = Math.PI;

/** 从侧面看一根螺旋弹簧，两端各有一圈并紧。分成后半圈和前半圈，前面的压在后面上 */
function helix(cx: number, bottom: number, top: number, R: number, turns: number, d: number): { back: string; front: string } {
  const active = turns - 2, free = (bottom - top - 3 * d) / active, high = (u: number) => d / 2 + (u < 1 ? u * d : u > turns - 1 ? d + active * free + (u - turns + 1) * d : d + (u - 1) * free);
  const half = (from: number) => line(...Array.from({ length: 13 }, (_, i): P2 => { const u = from + i / 24, a = u * 2 * PI; return [cx + R * Math.cos(a), bottom - high(u) + R * 0.1 * Math.sin(a)]; }));
  const all = Array.from({ length: turns * 2 }, (_, i) => half(i / 2)); return { front: all.filter((_, i) => i % 2 === 0).join(""), back: all.filter((_, i) => i % 2).join("") };
}
const Coil = ({ as, d, ...at }: { as: "part" | "was" | "other"; cx: number; bottom: number; top: number; R: number; turns: number; d: number }) => { const { back, front } = helix(at.cx, at.bottom, at.top, at.R, at.turns, d); return <g className={`helix ${as}`} strokeWidth={as === "was" ? undefined : d}><path className="back" d={back} /><path d={front} /></g>; };

/** wire：先拉直，两头的胳膊各受 F_s，相对拧过 ψ；再盘起来，两头受压，缩短 x_s */
export function Wire() {
  const straight = (t: number) => until(t, 0), coiled = (t: number) => since(t, 1), see = look(0.42, 0.3, [330, 330]), LEN = 215, r = 15, ARM = 105, PSI = 0.95, A0 = -0.1, end = (k: 1 | -1, q: number, a = ARM): P2 => see(k * LEN, a * Math.sin(q), a * Math.cos(q));
  const rim = (k: 1 | -1) => Array.from({ length: 33 }, (_, i): P2 => { const a = (i / 32) * 2 * PI; return see(k * LEN, r * Math.sin(a), r * Math.cos(a)); });
  /** 轮廓：钢丝上下两条边 */
  const edge = (up: 1 | -1) => [-1, 1].map((k) => { const all = rim(k as 1 | -1); return all.reduce((a, b) => (b[1] * up < a[1] * up ? b : a)); }), [a, b] = edge(1), [c, e] = edge(-1), FACE = 0.1;
  const surface = (twist: number) => line(...Array.from({ length: 25 }, (_, i): P2 => { const u = i / 24, q = FACE + twist * u; return see(-LEN + 2 * LEN * u, r * Math.sin(q), r * Math.cos(q)); }));
  const near = end(1, A0 + PSI), far = end(-1, A0), hub = see(LEN, 0, 0), start = see(-LEN, 0, 0), flat = end(1, A0, ARM * 1.2), low = see(-LEN, -128, 0), high = see(LEN, -128, 0);
  const R = 66, d = 20, bottom = 480, free = 108, now = 178;
  return (
    <Art h={580} label="把钢丝拉直：长 πD_sZ，两头的胳膊长 D_s/2，各受方向相反的力 F_s，两头相对拧过 ψ。盘起来：两头受 F_s 压，弹簧缩短 x_s，一圈的平均直径 D_s，有效圈数 Z">
      <Show on={straight}>
        <path className="face" d={`${line(a!, b!, ...rim(1), e!, c!, ...rim(-1))}Z`} /><path className="helix edge" d={line(a!, b!) + line(c!, e!)} /><path className="face" d={`${line(...rim(1))}Z`} />
        <path className="line a" d={surface(0)} /><path className="line b" d={surface(PSI)} />
        <path className="arm" d={line(start, far)} /><path className="arm" d={line(hub, near)} /><path className="span dash" d={line(hub, flat)} />
      </Show>
      <Mark s="Fs" on={straight} anchor="end" at={[near[0] - 12, near[1] - 58]}><Vec from={near} to={[near[0], near[1] - 76]} /></Mark>
      <Mark s="Fs" on={straight} at={[far[0] + 12, far[1] + 58]}><Vec from={far} to={[far[0], far[1] + 76]} /></Mark>
      <Mark s="Dm" after="/2 胳膊" on={straight} anchor="end" at={[(start[0] + far[0]) / 2 - 14, (start[1] + far[1]) / 2 - 8]}>{null}</Mark>
      <Mark s="psi" on={straight} at={[(near[0] + flat[0]) / 2 - 36, (near[1] + flat[1]) / 2 + 34]}><path className="span" d={line(...Array.from({ length: 17 }, (_, i): P2 => end(1, A0 + (PSI * i) / 16, ARM * 0.86)))} /></Mark>
      <Mark s="Dm" before="π " after={<> · <Letter s={of("Z")} />　钢丝一共这么长（画短了）</>} on={straight} anchor="middle" at={[(low[0] + high[0]) / 2 - 10, (low[1] + high[1]) / 2 + 40]}><Span from={low} to={high} /></Mark>
      <Mark s="J" on={straight} at={[222, 76]} say="整个断面抗扭的本事"><circle className="ringlit" cx={150} cy={86} r={42} /><circle className="span" cx={150} cy={86} r={42} /></Mark>
      <Mark s="dw" on={straight} at={[222, 112]} say="钢丝的直径"><Span from={[108, 86]} to={[192, 86]} /></Mark>
      <Show on={coiled}>
        <Coil as="was" cx={190} bottom={bottom} top={free} R={R} turns={SPEC.turns} d={d} /><Coil as="part" cx={440} bottom={bottom} top={now} R={R} turns={SPEC.turns} d={d} />
        <path className="thin" d={line([90, bottom], [540, bottom])} /><path className="span dash" d={line([190, free], [590, free])} /><path className="span dash" d={line([440, now], [590, now])} />
        <text x={190} y={bottom + 34} textAnchor="middle" className="dim">没有压</text><text x={440} y={bottom + 92} textAnchor="middle" className="dim">压着</text>
      </Show>
      <Mark s="xs" on={coiled} at={[586, (free + now) / 2 + 5]} say="缩短多少"><Span from={[574, free]} to={[574, now]} /></Mark>
      <Mark s="Fs" on={coiled} anchor="end" at={[428, now - 40]}><Vec from={[440, now - 92]} to={[440, now - 6]} /></Mark><Mark s="Fs" on={coiled} at={[452, bottom + 52]}><Vec from={[440, bottom + 74]} to={[440, bottom + 6]} /></Mark>
      <Mark s="Z" on={coiled} at={[586, (now + d + bottom - d) / 2 + 5]} say="圈能动"><Span from={[574, now + d * 1.6]} to={[574, bottom - d * 1.6]} /></Mark>
      <Mark s="Dm" on={coiled} anchor="middle" at={[190, free - 34]} say="钢丝中心到中心"><Span from={[190 - R, free - 20]} to={[190 + R, free - 20]} /></Mark>
      <Mark s="dw" on={coiled} anchor="end" at={[92, bottom - 5]}><Span from={[108, bottom - d - 1]} to={[108, bottom - 1]} /></Mark>
    </Art>
  );
}

/** turns：一样硬的后弹簧，绕四圈、八圈、十二圈。钢丝粗细和直径按同一个比例画 */
export function Turns() {
  const K = 1050, H = 250, bottom = 316, rows = [[4, quote("few"), quote("fewKg")], [8, quote("now"), quote("nowKg")], [12, quote("many"), quote("manyKg")]] as const, inner = SPEC.id * K, X = [180, 390, 600];
  const bar = (y: number, name: string, k: 1 | 2, most: number) => <g><text x={16} y={y + 34}>{name}</text>{rows.map((r, i) => { const w = (parseFloat(r[k]) / most) * 118; return <g key={r[0]}><rect className={r[0] === SPEC.active ? "front" : "rear"} x={X[i]! - 60} y={y + 8} width={w} height={16} /><text x={X[i]! - 60} y={y + 46}>{r[k]}</text></g>; })}</g>;
  return (
    <Art h={560} label={`三根一样硬的后弹簧。绕四圈应力 ${quote("few")}，重 ${quote("fewKg")}；八圈 ${quote("now")}、${quote("nowKg")}；十二圈 ${quote("many")}、${quote("manyKg")}`}>
      {rows.map(([n], i) => { const d = wireOf({ ...SPEC, active: n, turns: n + 2 }, STOCK.r * 1000), R = ((SPEC.id + d) / 2) * K; return (
        <g key={n}><Coil as={n === SPEC.active ? "part" : "other"} cx={X[i]!} bottom={bottom} top={bottom - H} R={R} turns={n + 2} d={d * K} /><text x={X[i]} y={36} textAnchor="middle">绕 {n} 圈</text>
          <Span from={[X[i]! - inner / 2, bottom + 24]} to={[X[i]! + inner / 2, bottom + 24]} /><text x={X[i]} y={bottom + 48} textAnchor="middle" className="dim">内径 {quote("inner")}</text></g>); })}
      {bar(384, "剪应力", 1, 800)}{bar(462, "重量", 2, 7)}
    </Art>
  );
}

/** wheel：摆臂绕车身上的一点转。弹簧走 1，车轮走 i */
export function Wheel() {
  const P: P2 = [120, 372], SEAT = 290, HUB = SEAT * RATIO.f, up = 0.2, at = (x: number, q = up): P2 => [P[0] + x * Math.cos(q), P[1] - x * Math.sin(q)], s = at(SEAT), w = at(HUB), top = 96, W = 46, H = 170, dy = SEAT * Math.sin(up), dw = HUB * Math.sin(up);
  return (
    <Art h={580} label="从车头看左右一侧的摆臂。车轮往上走 i 份，弹簧下端只走 1 份；车轮处的力小，弹簧处的力大">
      <g className="clamp">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={line([92, 130 + i * 44], [76, 146 + i * 44])} />)}<path d={line([92, 118], [92, 396])} /></g><path className="frame" d={line([92, top], [s[0] + 50, top])} /><path className="frame" d={line([92, top], [92, 396])} /><path className="frame" d={line([92, P[1]], P)} /><text x={104} y={top - 14} className="dim">车身，不动</text>
      <path className="span dash" d={line(P, [w[0] + 96, P[1]])} />
      <path className="helix rod" d={line(P, w)} /><circle className="here" cx={P[0]} cy={P[1]} r={7} />
      <rect className="patch" x={w[0] - 4} y={w[1] - H / 2} width={W} height={H} rx={8} /><text x={w[0] + W / 2 - 4} y={w[1] - H / 2 - 14} textAnchor="middle" className="dim">车轮</text>
      <path className="redcoil" d={coil([s[0], s[1] - 6], [s[0], top + 2], 22, 11)} /><circle className="here" cx={s[0]} cy={s[1]} r={6} />
      <Mark s="xs" on={() => 1} anchor="end" at={[s[0] - 26, P[1] - dy / 2 + 16]} before="弹簧走 "><Span from={[s[0] - 14, P[1]]} to={[s[0] - 14, P[1] - dy]} /></Mark>
      <Mark s="i" anchor="start" at={[w[0] + W + 34, P[1] - dw / 2 + 5]} before="车轮走 " after={<> · <Letter s={of("xs")} /></>}><Span from={[w[0] + W + 20, P[1]]} to={[w[0] + W + 20, P[1] - dw]} /></Mark>
      <Mark s="ks" anchor="end" after={<> · <Letter s={of("xs")} /></>} at={[s[0] - 40, top + 78]} before="弹簧往下推 "><Vec from={[s[0] - 32, top + 20]} to={[s[0] - 32, top + 20 + 66 * RATIO.f]} /></Mark>
      <Mark s="kw" anchor="middle" before="车轮往上顶 " after={<> · <Letter s={of("i")} /> <Letter s={of("xs")} /></>} at={[w[0] - 40, w[1] + H / 2 + 98]}><Vec from={[w[0] + W / 2 - 4, w[1] + H / 2 + 74]} to={[w[0] + W / 2 - 4, w[1] + H / 2 + 8]} /></Mark>
      <Show><text x={P[0]} y={P[1] + 40} textAnchor="middle" className="dim">摆臂绕这里转</text></Show>
    </Art>
  );
}
