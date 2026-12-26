import { A, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { during, path, ramp, since, until } from "../../kit/scrub.ts";
import { barK, even, shareOf, simple, springK, STOCK } from "./model.ts";
import { RATIO } from "./mechanism.ts";

/* 从车后面看一根轴：侧倾、弹簧、杆端都画在同一根轴上。整车往左转，所以车身往右歪 */
const { Mark } = kit("arb");
/** 半个轮距、轮子的上沿、地面、车身底边原来的高度，都是格子数。e 和半个轮距的比例是真的 */
const HALF = 210, TOP = 366, GROUND = 470, FLOOR = 262, WIDE = 44, END = HALF * RATIO, LEAN = (8 * Math.PI) / 180;
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
interface Spot { x: number; y: number; k: number }
type Place = (t: number) => Spot;
type Num = (t: number) => number;
const to = ({ x, y, k }: Spot, X: number, Y: number): P2 => [x + k * X, y + k * Y];
/** 车身上的一点：离中线 X，在底边上面 up */
const on = (s: Spot, phi: number, X: number, up = 0): P2 => to(s, X * Math.cos(phi) + up * Math.sin(phi), FLOOR + X * Math.sin(phi) - up * Math.cos(phi));
const SHELL: P2[] = [[-150, 0], [-150, 34], [-140, 58], [-96, 66], [-70, 118], [-52, 128], [52, 128], [70, 118], [96, 66], [140, 58], [150, 34], [150, 0]];
const coil = (a: P2, b: P2, r: number) => line(a, ...Array.from({ length: 9 }, (_, i): P2 => { const u = (i + 1) / 10; return [a[0] + (b[0] - a[0]) * u + (i % 2 ? r : -r), a[1] + (b[1] - a[1]) * u]; }), b);
const FULL: Spot = { x: 360, y: 0, k: 1 };
/** 从一根轴变成前后两根：前轴让到左边，后轴从它后面出来。旧的标注没了才动，新的标注出来以前基本站定 */
const split = (from: number, side: -1 | 1): Place => (t) => { const u = ramp(t, from + 0.3, from + 0.68); return { x: mix(360, 360 + side * 178, u), y: mix(0, 26, u), k: mix(1, 0.68, u) }; };

/** 车身、两个车轮，中间是弹簧或者硬杆 */
function Axle({ at, phi, lift = () => [0, 0], springs = () => 1, name, on: seen }: { at: Place; phi: Num; lift?: (t: number) => P2; springs?: Num; name?: string; on?: Num }) {
  return (
    <Show on={seen}>
      <A className="thin" d={(t: number) => line(to(at(t), -HALF - 46, GROUND), to(at(t), HALF + 46, GROUND))} />
      {([-1, 1] as const).map((s, i) => (
        <g key={s}>
          <A as="rect" className="patch" rx={6} x={(t: number) => to(at(t), s * HALF - WIDE / 2, 0)[0]} y={(t: number) => to(at(t), 0, TOP - lift(t)[i]!)[1]} width={(t: number) => WIDE * at(t).k} height={(t: number) => (GROUND - TOP) * at(t).k} />
          <Show on={springs}><A className="coil" d={(t: number) => coil(to(at(t), s * HALF, TOP - lift(t)[i]!), on(at(t), phi(t), s * HALF), 11 * at(t).k)} /></Show>
        </g>
      ))}
      <A className="body solid" d={(t: number) => `${line(...SHELL.map(([x, up]) => on(at(t), phi(t), x, up)))}Z`} />
      <A className="frame" d={(t: number) => line(on(at(t), phi(t), -HALF), on(at(t), phi(t), HALF))} />
      {name && <A as="text" textAnchor="middle" x={(t: number) => to(at(t), 0, 0)[0]} y={(t: number) => to(at(t), 0, GROUND + 108)[1]} opacity={(t: number) => ramp(at(t).k, 0.82, 0.71)}>{name}</A>}
    </Show>
  );
}
/** 侧倾角：竖直线和车身中线之间 */
const Angle = ({ at, phi, on: seen }: { at: Place; phi: Num; on: Num }) => (
  <Mark s="ph" on={seen} at={(t) => { const s = at(t), p = to(s, 0, FLOOR - 176); return [p[0] + 34 * s.k + 6, p[1] + 4]; }}>
    <A className="span dash" d={(t: number) => line(to(at(t), 0, FLOOR), to(at(t), 0, FLOOR - 190))} /><A className="span" d={(t: number) => line(on(at(t), phi(t), 0), on(at(t), phi(t), 0, 190))} />
    <Turn at={(t) => to(at(t), 0, FLOOR)} r={(t) => 168 * at(t).k} from={Math.PI / 2} to={(t) => Math.PI / 2 - phi(t)} />
  </Mark>
);
/** 悬挂给车身的力矩，往回扳。标的是 刚度 × φ */
const Back = ({ s, at, on: seen }: { s: "K" | "Kf" | "Kr" | "Ks" | "Kb"; at: Place; on: Num }) => (
  <Mark s={s} on={seen} after={<It> φ</It>} anchor="end" at={(t) => { const p = to(at(t), -112, FLOOR - 182); return [p[0], p[1]]; }}>
    <Turn at={(t) => to(at(t), 0, FLOOR)} r={(t) => 212 * at(t).k} from={(65 * Math.PI) / 180} to={(118 * Math.PI) / 180} />
  </Mark>
);
/** 载荷转移：外侧多压，内侧少压。箭头画的是地面顶轮胎的力变了多少，方向归箭头，字只写大小 */
const Moved = ({ s, at, size, inner = false, on: seen }: { s: "D" | "Df" | "Dr"; at: Place; size: number; /** 字写在两个轮子中间：两根轴挨着时外面放不下 */ inner?: boolean; on: Num }) => (
  <>
    <Mark s={s} before="多压 " on={seen} anchor={inner ? "end" : "start"} at={(t) => to(at(t), HALF + (inner ? -20 : 14), GROUND + 22 + size / 2)}><Vec from={(t) => to(at(t), HALF, GROUND + 8 + size)} to={(t) => to(at(t), HALF, GROUND + 6)} /></Mark>
    <Mark s={s} before="少压 " anchor={inner ? "start" : "end"} on={seen} at={(t) => to(at(t), -HALF + (inner ? 20 : -14), GROUND + 22 + size / 2)}><Vec from={(t) => to(at(t), -HALF, GROUND + 6)} to={(t) => to(at(t), -HALF, GROUND + 8 + size)} /></Mark>
  </>
);
const Track = ({ on: seen, y = GROUND + 96 }: { on: Num; y?: number }) => <Mark s="T" on={seen} anchor="middle" at={[360, y + 24]} say="左右轮胎中线到中线"><Span from={[360 - HALF, y]} to={[360 + HALF, y]} /></Mark>;

/** roll：一根轴的 φ、K、Δ、T；然后分成前后两根，比出 λ */
export function Roll() {
  const phi: Num = (t) => path(t, [LEAN], 0), front = split(1, -1), rear = split(1, 1), two: Num = (t) => ramp(t, 1.35, 1.65), both: Num = (t) => since(t, 2), L = 60, R = 660, lam = shareOf(STOCK), X = (x: number) => L + x * (R - L), y = 520;
  return (
    <Art label="从车后面看一根轴。车身往弯外歪了 φ，悬挂往回扳，外侧轮多压 Δ，内侧轮少压 Δ，左右相隔 T；前后两根轴并排，前轴的 Δ 占总数的 λ">
      <Axle at={rear} phi={phi} on={two} name="后轴" /><Axle at={front} phi={phi} name="前轴" />
      <Angle at={front} phi={phi} on={() => 1} /><Angle at={rear} phi={phi} on={both} />
      <Back s="K" at={front} on={(t) => during(t, 1)} /><Moved s="D" at={front} size={52} on={(t) => during(t, 1)} /><Track on={(t) => during(t, 1)} />
      <Back s="Kf" at={front} on={both} /><Back s="Kr" at={rear} on={both} />
      <Moved inner s="Df" at={front} size={120 * lam} on={both} /><Moved inner s="Dr" at={rear} size={120 * (1 - lam)} on={both} />
      <Show on={both}>
        <rect className="front" x={X(0)} y={y} width={X(lam) - X(0)} height={26} /><rect className="rear" x={X(lam)} y={y} width={X(1) - X(lam)} height={26} />
        <path className="even edge" d={line([X(even()), y - 4], [X(even()), y + 36])} /><path className="even" d={line([X(even()), y - 4], [X(even()), y + 36])} /><text x={X(even())} y={y + 54} textAnchor="middle">平衡点 {even().toFixed(2)}</text>
        <text x={L} y={y + 46} className="dim">0</text><text x={R} y={y + 46} textAnchor="end" className="dim">1</text>
      </Show>
      <Mark s="lam" on={both} anchor="middle" at={[X(lam * 0.4), y - 22]} say="前轴搬的，占一共搬的几成"><Span from={[X(0), y - 12]} to={[X(lam), y - 12]} /></Mark>
    </Art>
  );
}

/** spring：先只抬一个车轮，量出 k_w；再整个歪过去；再两边一起压 */
export function Springs() {
  const at: Place = () => FULL, phi: Num = (t) => path(t, [0, LEAN, 0], 0), lift = (t: number): P2 => [path(t, [0, 0, 38], 0), path(t, [46, 0, 38], 0)], s = FULL, up = lift(0)[1], drop = HALF * Math.sin(LEAN);
  const one: Num = (t) => during(t, 0) * ramp(t, -0.9, 0), roll: Num = (t) => during(t, 1), pair: Num = (t) => during(t, 2);
  return (
    <Art label="车身夹住，只把一个车轮往上抬 z，要用的力是 k_w 乘 z；车身歪过去 φ 时，外侧的弹簧多压 Tφ/2，内侧少压 Tφ/2；两个车轮一起抬时两边都往上顶">
      <Axle at={at} phi={phi} lift={lift} />
      <Show on={one}><g className="clamp">{[-90, -45, 0, 45, 90].map((x) => <path key={x} d={line(to(s, x, FLOOR - 134), to(s, x + 16, FLOOR - 152))} />)}<path d={line(to(s, -100, FLOOR - 134), to(s, 116, FLOOR - 134))} /></g><text x={360} y={FLOOR - 164} textAnchor="middle" className="dim">车身夹住不动</text>
        <Span from={to(s, HALF + 44, GROUND)} to={to(s, HALF + 44, GROUND - up)} /><text x={360 + HALF + 56} y={GROUND - up / 2 + 5}><It>z</It></text></Show>
      <Mark s="kw" on={one} after={<It> z</It>} at={to(s, HALF + 14, GROUND + 34)}><Vec from={to(s, HALF, GROUND + 58)} to={(t) => to(s, HALF, GROUND + 5 - lift(t)[1])} /></Mark>
      <Angle at={at} phi={phi} on={roll} /><Back s="Ks" at={at} on={roll} />
      <Show on={roll}><path className="span dash" d={line(to(s, -HALF - 60, FLOOR), to(s, HALF + 60, FLOOR))} /></Show>
      {([-1, 1] as const).map((k) => (
        <g key={k}>
          <Mark s="T" on={roll} anchor={k < 0 ? "end" : "start"} after={<><It>φ</It>/2</>} at={to(s, k * (HALF + 54), FLOOR + (k * drop) / 2 + 5)}><Span from={to(s, k * (HALF + 42), FLOOR)} to={to(s, k * (HALF + 42), FLOOR + k * drop)} /></Mark>
          <Mark s="T" on={roll} anchor="middle" after="/2" at={to(s, k * HALF * 0.5, FLOOR + 92)}><Span from={to(s, 0, FLOOR + 70)} to={to(s, k * HALF, FLOOR + 70)} /></Mark>
          <Mark s="kw" on={roll} anchor={k < 0 ? "end" : "start"} after={<> · <It>Tφ</It>/2</>} at={to(s, k * (HALF + 12), FLOOR + k * drop - 52)}>{k > 0 ? <Vec from={to(s, HALF, FLOOR + drop - 5)} to={to(s, HALF, FLOOR + drop - 78)} /> : <Vec from={to(s, -HALF, FLOOR - drop - 80)} to={to(s, -HALF, FLOOR - drop - 6)} />}</Mark>
          <Show on={pair}><Vec from={to(s, k * HALF, FLOOR - 5)} to={to(s, k * HALF, FLOOR - 78)} /></Show>
        </g>
      ))}
      <Show on={pair}><text x={360} y={GROUND + 44} textAnchor="middle">两轮一起抬，弹簧也往上顶</text></Show>
    </Art>
  );
}

/** 固定在车轮这一边的水平线，和杆：管子跟着车身，尖端留在水平线上 */
  const Bar = ({ at, phi, four, on: seen }: { at: Place; phi: Num; four: Num; on?: Num }) => (
  <Show on={seen}>{[-1, 1].map((k) => <A key={k} className="stem" d={(t: number) => line(to(at(t), k * HALF, TOP), to(at(t), k * HALF, FLOOR), to(at(t), k * END, FLOOR))} opacity={(t: number) => 1 - four(t)} />)}
      <A className="tube" d={(t: number) => line(on(at(t), phi(t), -END), on(at(t), phi(t), END))} strokeWidth={(t: number) => 11 * at(t).k} />
      {[-1, 1].map((k) => <A key={k} className="blade" d={(t: number) => line(on(at(t), phi(t), k * END), to(at(t), k * END, FLOOR))} strokeWidth={(t: number) => 9 * at(t).k} />)}
      {[-1, 1].map((k) => <A key={k} as="circle" className="tipdot" cx={(t: number) => to(at(t), k * END, FLOOR)[0]} cy={(t: number) => to(at(t), k * END, FLOOR)[1]} r={(t: number) => 6 * at(t).k} />)}</Show>
  );

/** lever：杆端比车轮靠里。走得少一次，力臂短一次；最后分成两根轴，四份刚度排成一条 */
export function Lever() {
  const front = split(2, -1), rear = split(2, 1), phi: Num = (t) => path(t, [LEAN], 0), s = FULL, one: Num = (t) => until(t, 2), ends: Num = (t) => during(t, 0) + during(t, 2), four: Num = (t) => since(t, 3), at = front;
  const L = 60, R = 660, y = 520, parts = [["Ksf", springK("f"), "front"], ["Kbf", barK("f", STOCK.f), "rod"], ["Ksr", springK("r"), "front"], ["Kbr", barK("r", STOCK.r), "rod"]] as const, sum = parts.reduce((a, p) => a + p[1], 0), X = (x: number) => L + (x / sum) * (R - L); let run = 0;
  const e = END * Math.sin(LEAN), T = HALF * Math.sin(LEAN);
  return (
    <Art label="车身歪 φ 时，杆端相对车身走 eφ，车轮处相对车身走 Tφ/2；两端的力各是 k_b 乘 eφ，对中线的力臂是 e；最后前后两根轴，每根的刚度是弹簧加防倾杆">
      <Axle at={rear} phi={phi} on={four} springs={four} name="后轴" /><Bar at={rear} phi={phi} four={four} on={four} />
      <Axle at={front} phi={phi} springs={four} name="前轴" /><Bar at={front} phi={phi} four={four} />
      <Angle at={at} phi={phi} on={() => 1} /><Angle at={rear} phi={phi} on={four} />
      {([-1, 1] as const).map((k) => (
        <g key={k}>
          <Mark s="e" on={ends} anchor="middle" after={<It>φ</It>} at={to(s, k * (END + 30), FLOOR + (k > 0 ? 49 : -36))}><Span from={to(s, k * (END + 13), FLOOR)} to={to(s, k * (END + 13), FLOOR + k * e)} /></Mark>
          <Mark s="T" on={ends} anchor={k < 0 ? "end" : "start"} after={<><It>φ</It>/2</>} at={to(s, k * (HALF + 40), FLOOR + (k * T) / 2 + 5)}><Span from={to(s, k * (HALF + 28), FLOOR)} to={to(s, k * (HALF + 28), FLOOR + k * T)} /></Mark>
          <Mark s="kb" on={(t) => during(t, 1)} anchor={k < 0 ? "end" : "start"} after={<> · <It>eφ</It></>} at={to(s, k * (END + 14), FLOOR + k * e - 66)}>{k > 0 ? <Vec from={to(s, END, FLOOR + e - 8)} to={to(s, END, FLOOR + e - 92)} /> : <Vec from={to(s, -END, FLOOR - e - 94)} to={to(s, -END, FLOOR - e - 9)} />}</Mark>
        </g>
      ))}
      <Mark s="e" on={one} anchor="middle" at={to(s, END / 2, FLOOR + 50)}><Span from={to(s, 0, FLOOR + 58)} to={to(s, END, FLOOR + 58)} /></Mark>
      <Mark s="T" on={one} anchor="middle" after="/2" at={to(s, HALF * 0.42, FLOOR + 110)}><Span from={to(s, 0, FLOOR + 88)} to={to(s, HALF, FLOOR + 88)} /></Mark>
      <Back s="Kb" at={at} on={(t) => during(t, 1)} />
      <Show on={(t) => during(t, 2)}><text x={360} y={GROUND + 60} textAnchor="middle"><It>e</It> ÷ (<It>T</It>/2) = {RATIO.toFixed(2)}：路走这么多，力臂也这么多</text></Show>
      {parts.map(([k, size, className]) => { const from = X(run); run += size; const end = X(run); return (
        <Mark key={k} s={k} on={four} anchor="middle" at={[(from + end) / 2, y + 48]}><rect className={className} x={from} y={y} width={end - from - 3} height={26} /><text className="in" x={(from + end) / 2} y={y + 18} textAnchor="middle">{(size / 1000).toFixed(0)}</text></Mark>); })}
      <Mark s="lam" on={four} anchor="middle" at={[X((springK("f") + barK("f", STOCK.f)) / 2), y - 20]} say="前轴这两份，占全部的几成"><Span from={[X(0), y - 11]} to={[X(springK("f") + barK("f", STOCK.f)) - 3, y - 11]} /></Mark>
    </Art>
  );
}

/** back：越开越快，哪根轴先用满。B 就是后轴比前轴晚了几成 */
export function Balance() {
  const { f, r } = simple(STOCK), L = 90, X = (g: number) => L + (g / 1.6) * 570, rows = [["前轴", f, 200], ["后轴", r, 290]] as const;
  return (
    <Art h={460} label={`横向加速度慢慢加大，前轴在 ${f.toFixed(2)} g 用满，后轴在 ${r.toFixed(2)} g 用满`}>
      <text x={L} y={130} className="dim">横向加速度从 0 加到多少 g，这根轴的抓地用满</text>
      {rows.map(([name, at, y]) => <g key={name}><text x={L - 14} y={y + 26} textAnchor="end">{name}</text><rect className="track" x={L} y={y} width={X(1.6) - L} height={40} /><rect className="front" x={L} y={y} width={X(at) - L} height={40} /><text className="in" x={X(at) - 10} y={y + 26} textAnchor="end">{at.toFixed(2)} g</text></g>)}
      <path className="span dash" d={line([X(f), 190], [X(f), 372])} /><path className="span dash" d={line([X(r), 280], [X(r), 372])} />
      <Mark s="B" at={[X((f + r) / 2), 398]} anchor="middle" say="后轴比前轴晚几成"><Span from={[X(f), 366]} to={[X(r), 366]} /></Mark>
      {[0, 0.5, 1, 1.5].map((g) => <text key={g} x={X(g)} y={170} textAnchor="middle" className="dim">{g}</text>)}
    </Art>
  );
}
