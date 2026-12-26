import type { ReactNode } from "react";
import { arc, Art, It, Letter, line, Show, Span, Sub, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { share } from "../../kit/format.ts";
import { since, until } from "../../kit/scrub.ts";
import { G, REF } from "../../model/reference.ts";
import { shareOf as withoutTyre, STOCK as BARS } from "../arb/index.ts";
import { coil } from "./corner.tsx";
import { extraOf, hertzOf, rollStiffness, shareOf, tyreRoll } from "./model.ts";

/* 整根轴、整辆车：用频率写 λ，轮胎也让一份，重心跟着歪出去 */
const { Mark, of, quote } = kit("spring"), PI = Math.PI;
/** K'、K'_f、K'_r。带撇的字母 kit 里的 Letter 还写不了，这里自己写 */
const Prime = ({ sub }: { sub?: string }) => <><It>K</It><tspan className="prime">'</tspan>{sub && <Sub>{sub}</Sub>}</>;
const PrimeMark = ({ s, at, anchor, on, before, after, inside, children }: { s: "Kx" | "Kxf" | "Kxr"; at: P2; anchor?: "start" | "middle" | "end"; on?: (t: number) => number; before?: ReactNode; after?: ReactNode; inside?: boolean; children?: ReactNode }) => (
  <Show on={on}><g className="def" data-s={of(s)}>{children}<text className={inside ? "in" : undefined} x={at[0]} y={at[1]} textAnchor={anchor}>{before}<Prime sub={s.slice(2)} />{after}</text></g></Show>
);

/** split：宽是压着的重量，高是频率的平方，面积就是这一头抵抗侧倾的份量。上面是参考车，下面是没见过的那辆 */
export function Split() {
  const L = 118, W = 420, U = 9.6, w = REF.frontWeight, f = hertzOf("f"), r = hertzOf("r"), whole = REF.mass * G / 1000, part = (a: number, b: number, k: number) => (k * a * a) / (k * a * a + (1 - k) * b * b);
  const Two = ({ base, k, a, b, was, own }: { base: number; k: number; a: number; b: number; was?: number; own?: boolean }) => { const mid = L + k * W, end = L + W, h = (x: number) => x * x * U, lam = part(a, b, k); return (
    <g><rect className="front" x={L} y={base - h(a)} width={mid - L - 2} height={h(a)} />{was ? <><rect className="rear" x={mid + 2} y={base - h(was)} width={end - mid - 2} height={h(was)} /><rect className="more" x={mid + 2} y={base - h(b)} width={end - mid - 2} height={h(b) - h(was)} /><path className="line a" d={line([mid + 2, base - h(was)], [end + 12, base - h(was)])} /></> : <rect className="rear" x={mid + 2} y={base - h(b)} width={end - mid - 2} height={h(b)} />}
      <path className="base" d={line([L - 10, base], [end + 10, base])} />
      {own ? <><Mark s="ff" anchor="end" at={[L - 18, base - h(a) / 2 + 5]} after="²"><Span from={[L - 10, base]} to={[L - 10, base - h(a)]} /></Mark><Mark s="fr" at={[end + 20, base - h(b) / 2 + 5]} after="²"><Span from={[end + 12, base]} to={[end + 12, base - h(b)]} /></Mark>
        <Mark s="Wf" anchor="middle" at={[(L + mid) / 2, base + 38]} after={` ${(whole * k).toFixed(1)} kN`}><Span from={[L, base + 16]} to={[mid - 2, base + 16]} /></Mark><Mark s="Wr" anchor="middle" at={[(mid + end) / 2, base + 38]} after={` ${(whole * (1 - k)).toFixed(1)} kN`}><Span from={[mid + 2, base + 16]} to={[end, base + 16]} /></Mark></>
        : <><text x={(L + mid) / 2} y={base + 28} textAnchor="middle" className="dim"><tspan className="say-more">前轴压 </tspan>{share(k)}<tspan x={(L + mid) / 2} dy="1.25em">{a} Hz</tspan></text><text x={(mid + end) / 2} y={base + 28} textAnchor="middle" className="dim"><tspan className="say-more">后轴压 </tspan>{share(1 - k)}<tspan x={(mid + end) / 2} dy="1.25em">{was} → {b} Hz</tspan></text></>}
      <text className="in" x={(L + mid) / 2} y={base - 14} textAnchor="middle">{was ? `占 ${share(part(a, was, k))} → ${share(lam)}` : ""}</text></g>); };
  return (
    <Art h={612} label="每根轴画一块：宽是压着的重量，高是频率的平方。前轴那一块占总面积的几成，就是 λ">
      <text x={20} y={26} className="dim">参考车：面积越大，这一头抵抗侧倾越硬</text><Two own base={206} k={w} a={f} b={r} />
      <g className="def" data-s={of("lam")}><text className="in" x={L + (W * w) / 2} y={192} textAnchor="middle"><Letter s={of("lam")} />：占两块的 {share(part(f, r, w))}</text></g>
      <text x={20} y={330} className="dim">没见过的一辆：车头重，后弹簧从 2.6 加到 2.9 Hz</text><Two base={478} k={0.6} a={2.2} b={2.9} was={2.6} />
      <g className="legend"><path className="line a" d={line([L, 574], [L + 26, 574])} /><text x={L + 34} y={579} className="dim"><tspan className="say-more">后面 </tspan>2.6 Hz 时</text><rect className="more" x={L + 190} y={566} width={14} height={14} /><text x={L + 212} y={579} className="dim">加到 2.9 Hz<tspan className="say-more"> 多出来的</tspan></text></g>
    </Art>
  );
}

/* ---------- 从车后面看一根轴，往左转，所以往右歪 ---------- */
const CX = 360, HALF = 190, GROUND = 452, TALL = 96, DEG = PI / 180;
/** 轮胎和悬挂各让多少，比例是前轴真的那个：谁硬谁让得少 */
const { both } = rollStiffness("f"), PART = both / (both + tyreRoll()), TOTAL = 12 * DEG, SOFT = TOTAL * PART;
const HULL: P2[] = [[-150, 0], [-150, 34], [-140, 58], [-96, 66], [-70, 118], [-52, 128], [52, 128], [70, 118], [96, 66], [140, 58], [150, 34], [150, 0]];
/** 绕 (CX, y) 往右歪 q 以后，车身上离中线 x、高 up 的一点 */
const tilt = (y: number, q: number, x: number, up = 0): P2 => [CX + x * Math.cos(q) + up * Math.sin(q), y + x * Math.sin(q) - up * Math.cos(q)];
const AXLE = GROUND - TALL, FLOOR = AXLE - 86;

/** tyre：轮胎先让一份，悬挂再让一份，角度相加；然后看前后各剩多少 */
export function Tyre() {
  const one = (t: number) => until(t, 0), two = (t: number) => since(t, 1), dent = HALF * Math.sin(SOFT), [f, r] = [rollStiffness("f"), rollStiffness("r")], Kt = tyreRoll(), L = 96, X = (k: number) => L + (k / Kt) * 540, W = 560, S = (x: number) => L + x * W;
  return (
    <Art label="从车后面看。外侧轮胎压扁，车轴先歪一份；弹簧和防倾杆再让车身歪一份，两份相加是 φ。后一屏是前后两根轴串上轮胎以后各剩多少">
      <Show on={one}>
        <path className="thin" d={line([80, GROUND], [640, GROUND])} />
        {([-1, 1] as const).map((s) => <g key={s}><rect className="patch" x={CX + s * HALF - 22 - (s > 0 ? 4 : 0)} y={AXLE + s * dent} width={44 + (s > 0 ? 8 : 0)} height={TALL - s * dent} rx={8} /><path className="coil" d={coil(tilt(AXLE, SOFT, s * HALF), tilt(FLOOR, TOTAL, s * HALF), 11)} /></g>)}
        <path className="frame" d={line(tilt(AXLE, SOFT, -HALF), tilt(AXLE, SOFT, HALF))} /><path className="body solid" d={`${line(...HULL.map(([x, up]) => tilt(FLOOR, TOTAL, x, up)))}Z`} /><path className="frame" d={line(tilt(FLOOR, TOTAL, -HALF), tilt(FLOOR, TOTAL, HALF))} />
        <path className="span dash" d={line([CX - HALF - 40, AXLE], [CX + HALF + 90, AXLE])} /><path className="span dash" d={line([CX, FLOOR], [CX, FLOOR - 206])} /><path className="span" d={line([CX, FLOOR], tilt(FLOOR, TOTAL, 0, 206))} /><path className="span dash" d={line([CX, FLOOR], tilt(FLOOR, SOFT, 0, 206))} />
      </Show>
      <Mark s="ph" on={one} at={[tilt(FLOOR, TOTAL, 0, 184)[0] + 16, FLOOR - 176]} say="整个歪这么多"><Turn at={[CX, FLOOR]} r={184} from={PI / 2} to={PI / 2 - TOTAL} /></Mark>
      <Mark s="Kt" on={one} anchor="end" at={[CX - 14, FLOOR - 146]} before="轮胎这一份：力矩 ÷ "><path className="span" d={arc([CX, FLOOR], 150, PI / 2, PI / 2 - SOFT)} /></Mark>
      <PrimeMark s="Kx" on={one} anchor="end" at={[CX - 104, FLOOR - 196]} after={<> <It>φ</It> 往回扳</>}><Turn at={[CX, FLOOR]} r={218} from={66 * DEG} to={116 * DEG} /></PrimeMark>
      <Mark s="kt" on={one} anchor="middle" before="压扁多少 × " at={[CX + HALF, GROUND + 72]}><Vec from={[CX + HALF, GROUND + 52]} to={[CX + HALF, GROUND + 6]} /><Span from={[CX + HALF + 62, AXLE]} to={[CX + HALF + 62, AXLE + dent]} /></Mark>
      <Show on={one}><text x={CX + HALF + 76} y={AXLE + dent / 2 + 5} className="dim">压扁多少</text><text x={CX - HALF} y={GROUND + 30} textAnchor="middle" className="dim">内侧松开同样多</text></Show>
      <Mark s="T" on={one} anchor="middle" at={[CX, GROUND + 118]}><Span from={[CX - HALF, GROUND + 94]} to={[CX + HALF, GROUND + 94]} /></Mark>
      <Show on={two}><text x={L} y={48} className="dim">侧倾刚度（kN·m/rad）</text>
        {([["前轴", f, 80], ["后轴", r, 190]] as const).map(([name, k, y]) => <g key={name}><text x={L - 14} y={y + 26} textAnchor="end">{name}</text><rect className="track lost" x={L} y={y} width={X(k.both) - L} height={40} /><rect className="front" x={L} y={y} width={X(k.real) - L} height={40} /><text x={X(k.both) + 12} y={y + 26}><tspan className="say-more">原来 {(k.both / 1000).toFixed(0)}，</tspan>还剩 {share(k.real / k.both)}</text></g>)}
        <path className="even" d={line([X(Kt), 64], [X(Kt), 248])} />
        <text x={L} y={330} className="dim">载荷转移怎么分</text>
        {([["轮胎压不扁", withoutTyre(BARS), 350], ["串上轮胎", shareOf(), 420]] as const).map(([name, x, y]) => <g key={name}><rect className="front" x={L} y={y} width={S(x) - L} height={30} /><rect className="rear" x={S(x)} y={y} width={S(1) - S(x)} height={30} /><text className="in" x={L + 10} y={y + 20}>{name}：前轴 {x.toFixed(3)}</text></g>)}
        <path className="even edge" d={line([S(0.5), 340], [S(0.5), 462])} /><path className="even" d={line([S(0.5), 340], [S(0.5), 462])} /><text x={S(0.5)} y={486} textAnchor="middle">一半</text>
      </Show>
      <PrimeMark s="Kxf" on={two} inside at={[L + 12, 106]} after={` = ${(f.real / 1000).toFixed(0)}`} /><PrimeMark s="Kxr" on={two} inside at={[L + 12, 216]} after={` = ${(r.real / 1000).toFixed(0)}`} />
      <Mark s="Kt" on={two} anchor="end" at={[X(Kt), 278]} before="轮胎自己 " after={` = ${(Kt / 1000).toFixed(0)}，再硬也越不过它`}>{null}</Mark>
      <Mark s="lam" on={two} anchor="middle" at={[S(shareOf() / 2), 528]} say="前轴分走几成"><Span from={[S(0), 504]} to={[S(shareOf()), 504]} /></Mark>
    </Art>
  );
}

/** lean：重心歪出去，重力有了力臂；车轮多搬一点；什么车才要紧 */
export function Lean() {
  const Q = 13 * DEG, H = 232, y = 440, cg = tilt(y, Q, 0, H), first = (t: number) => until(t, 0), both = (t: number) => until(t, 1), second = (t: number) => since(t, 1) * until(t, 1), third = (t: number) => since(t, 2), hull = HULL.map(([x, up]): P2 => [x, up + 128]), more = extraOf() - 1;
  const K = 118, base = 330, cars = [{ name: "参考车", h: REF.cgHeight, T: REF.track, roof: 1.2, x: 185, say: quote("leanRef"), hz: `约 ${((hertzOf("f") + hertzOf("r")) / 2).toFixed(1)} Hz` }, { name: "又高又软的 SUV", h: 0.7, T: 1.6, roof: 1.75, x: 530, say: quote("leanSuv"), hz: "1.3 Hz" }];
  return (
    <Art label="从车后面看，车身歪了 φ，重心往弯外移了 h 乘 φ，重力 m g 因此有了力臂；外侧轮多压、内侧轮少压；最后两辆车按同一个比例比高矮宽窄">
      <Show on={both}><path className="thin" d={line([90, y], [630, y])} />
        {[-1, 1].map((s) => <rect key={s} className="patch" x={CX + s * HALF - 24} y={y - 92} width={48} height={92} rx={8} />)}<path className="body clear" d={`${line(...hull.map(([x, up]) => tilt(y, Q, x, up)))}Z`} />
        <path className="span dash" d={line([CX, y], [CX, y - H - 58])} /><path className="span" d={line([CX, y], tilt(y, Q, 0, H + 58))} /></Show>
      <Mark s="ph" on={both} at={[CX + 9, y - 118]}><Turn at={[CX, y]} r={104} from={PI / 2} to={PI / 2 - Q} /></Mark>
      <Mark s="h" on={both} anchor="end" at={[CX - 52, y - H / 2 + 5]}><Span from={[CX - 40, y]} to={[CX - 40, y - H]} /></Mark>
      <Mark s="h" on={first} anchor="middle" after={<It>φ</It>} at={[(CX + cg[0]) / 2, cg[1] - 66]}><Span from={[CX, cg[1] - 56]} to={[cg[0], cg[1] - 56]} /></Mark>
      <Mark s="n" on={first} at={[cg[0] + 100, cg[1] - 10]} after={<It> mg</It>}><Vec from={cg} to={[cg[0] + 122, cg[1]]} /></Mark>
      <Mark s="m" on={first} at={[cg[0] + 12, cg[1] + 96]} after={<It>g</It>}><Vec from={cg} to={[cg[0], cg[1] + 100]} /></Mark>
      <Show on={both}><circle className="here" cx={cg[0]} cy={cg[1]} r={7} /></Show>
      <PrimeMark s="Kxf" on={first} anchor="end" before="(" after={<> + <Prime sub="r" />) <It>φ</It> 往回扳</>} at={[CX - 116, y - 262]}><Turn at={[CX, y]} r={318} from={72 * DEG} to={108 * DEG} /></PrimeMark>
      <Mark s="Df" on={second} at={[CX + HALF + 14, y + 44]} before="多压 " after={<> + <Letter s={of("Dr")} /></>}><Vec from={[CX + HALF, y + 66]} to={[CX + HALF, y + 6]} /></Mark>
      <Mark s="Dr" on={second} anchor="end" at={[CX - HALF - 14, y + 44]} before={<>少压 <Letter s={of("Df")} /> + </>}><Vec from={[CX - HALF, y + 6]} to={[CX - HALF, y + 66]} /></Mark>
      <Mark s="T" on={second} anchor="middle" at={[CX, y + 114]}><Span from={[CX - HALF, y + 90]} to={[CX + HALF, y + 90]} /></Mark>
      <Show on={second}><rect className="front" x={90} y={52} width={500} height={24} /><rect className="more" x={590} y={52} width={500 * more} height={24} /><text x={90} y={38}>一共要搬的载荷，1 g 时</text><text className="in" x={102} y={69}>侧向力的 <tspan className="it">n</tspan></text><text x={590} y={100} textAnchor="middle">重心歪出去的 <It>φ</It>：多 {share(more, 1)}</text></Show>
      <Show on={third}>
        {cars.map((c) => { const half = (c.T / 2) * K, y = (m: number) => base - m * K; return (
          <g key={c.name}><path className="thin" d={line([c.x - 150, base], [c.x + 150, base])} />{[-1, 1].map((s) => <rect key={s} className="patch" x={c.x + s * half - 14} y={y(0.66)} width={28} height={0.66 * K} rx={5} />)}
            <path className="body clear" d={`${line([c.x - half - 12, y(0.24)], [c.x - half - 12, y(c.roof * 0.6)], [c.x - half * 0.72, y(c.roof)], [c.x + half * 0.72, y(c.roof)], [c.x + half + 12, y(c.roof * 0.6)], [c.x + half + 12, y(0.24)])}Z`} />
            <Span from={[c.x, base]} to={[c.x, y(c.h)]} /><circle className="here" cx={c.x} cy={y(c.h)} r={6} /><text x={c.x} y={y(c.h) - 16} textAnchor="middle">高 {c.h} m</text><Span from={[c.x - half, base + 22]} to={[c.x + half, base + 22]} /><text x={c.x} y={base + 48} textAnchor="middle">轮距 {c.T} m，{c.hz}</text><text x={c.x} y={76} textAnchor="middle">{c.name}</text>
            <rect className="front" x={c.x - 150} y={446} width={280} height={24} /><rect className="more" x={c.x + 130} y={446} width={280 * (parseFloat(c.say) / 100)} height={24} /><text x={c.x - 150} y={500}>重心歪出去这一份：{c.say}</text></g>); })}
        <text x={35} y={430} className="dim">浅灰是侧向力那一份，红的是跟着歪出去多出来的</text>
      </Show>
    </Art>
  );
}
