import { Art, arc, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { once, pct, pts, share } from "../../kit/format.ts";
import { during } from "../../kit/scrub.ts";
import { RADIUS, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { areaOf, FAST, full, perG, pressed, simple, SLOW, speedAt, STOCK, top, WEIGHT, type Wings } from "./model.ts";
import { Axes, plot } from "./side.tsx";

/* 定义图和对照图：弯的大小、前后比、阻力、几种调法。整车都往左转，弯心在左边 */
const { Mark, of, quote } = kit("air"), at = (i: number) => (t: number) => during(t, i), L = ({ s }: { s: Parameters<typeof of>[0] }) => <Letter s={of(s)} />;
const AREA = areaOf(), ALL = AREA.f + AREA.r, TOTAL = WEIGHT.f + WEIGHT.r;
/** 从上面看，车头朝上，重心在原点；k 是一米几格 */
function TopCar({ x, y, k, turn = 0 }: { x: number; y: number; k: number; turn?: number }) {
  const f = -WHEELBASE * (1 - REF.frontWeight), r = WHEELBASE * REF.frontWeight, h = REF.track / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${-turn}) scale(${k})`}>
      <path className="body solid" d={`M-0.93 ${f - 0.45}Q-0.93 ${f - 0.95} 0 ${f - 1}Q0.93 ${f - 0.95} 0.93 ${f - 0.45}V${r + 0.8}H-0.93Z`} />
      {[f, r].flatMap((y) => [-h, h].map((x) => <rect key={`${x}${y}`} className="patch" x={x - 0.14} y={y - 0.33} width={0.28} height={0.66} rx={0.06} />))}
    </g>
  );
}

const RS = Array.from({ length: 25 }, (_, i) => 10 + i * 5.2), curves = once(() => ({ none: RS.map((R): P2 => [R, simple(STOCK, R, false).limit]), air: RS.map((R): P2 => [R, simple(STOCK, R).limit]), lab: RS.map((R): P2 => [R, full(STOCK, R).limit]) }));
/** limit：同样 1 g，慢弯和快弯；再看弯从小到大 */
export function Limit() {
  const k = 3, big: P2 = [70, 430], small: P2 = [560, 430], X = (R: number) => 80 + (R / 140) * 600, Y = (n: number) => 500 - ((n - 1.2) / 0.5) * 390, { none, air, lab } = curves(), poly = (l: P2[]) => line(...l.map(([R, n]): P2 => [X(R), Y(n)]));
  const plain = (R: number) => TYRE.mu0 / (1 - TYRE.mu0 * perG(ALL, TOTAL, R)), two = [["慢弯", SLOW, small, 486, 0.5], ["快弯", FAST, big, 532, 0.62]] as const;
  return (
    <Art label="从上面看两个弯，都是横向 1 g：半径 20 米的慢弯车速低，空气几乎不压；半径 130 米的快弯车速高，空气压得重。再看极限随半径变大">
      <Show on={at(0)}>
        <text x={30} y={36} className="dim">从上面看，都是横向 1 g</text>
        {two.map(([name, R, c, y, a]) => { const r = R * k, on: P2 = [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)], v = speedAt(1, R), long = v * 0.95, zeta = perG(ALL, TOTAL, R), bar = 400; return <g key={name}>
          <path className="road" d={arc(c, r, -0.05, 1.35)} /><circle className="dot" cx={c[0]} cy={c[1]} r={4} />
          <Mark s="R" at={R > 50 ? [c[0] + r * 0.5, c[1] - 12] : [c[0] + r * 0.5, c[1] + 34]} anchor="middle" after={` ${R} m`}><Span from={c} to={[c[0] + r * Math.cos(0.02), c[1]]} /></Mark>
          <Mark s="v" at={R > 50 ? [on[0] + 24, on[1] - 20] : [on[0] - 10, on[1] - long - 12]} anchor={R > 50 ? "start" : "middle"} after={` ${v.toFixed(0)} km/h`}><Vec from={on} to={[on[0] - long * Math.sin(a), on[1] - long * Math.cos(a)]} /></Mark><TopCar x={on[0]} y={on[1]} k={9} turn={(a * 180) / Math.PI} />
          <text x={84} y={y + 21} textAnchor="end">{name}</text><rect className="track" x={96} y={y} width={bar} height={28} /><rect className="fresh" x={96} y={y} width={bar * zeta} height={28} />
          <Mark s="z" at={[96 + bar + 14, y + 21]} after={` = ${share(zeta)}`} />
        </g>; })}
      </Show>
      <Show on={at(1)}>
        <Axes x={[80, 680]} y={[500, 100]} xs={[20, 55, 90, 130].map((R) => [X(R), `${R}`])} ys={[1.2, 1.3, 1.4, 1.5, 1.6, 1.7].map((n) => [Y(n), n.toFixed(1)])} name="弯的半径 R（m）" side="最多几个 g" />
        <path className="line faint" d={plot((R) => [X(R), Y(plain(R))], 0, 57)} /><text x={X(62)} y={Y(1.67)} className="dim">如果 <L s="mu" /> 不下降</text>
        <path className="line soft" d={poly(none)} /><path className="line" d={poly(air)} /><path className="line dotted" d={poly(lab)} />
        <text x={X(118)} y={Y(none.at(-1)![1]) + 32} textAnchor="end" className="dim">没有空气</text><text x={X(100)} y={Y(simple(STOCK, 100).limit) - 26} textAnchor="end">有空气</text>
        {[SLOW, RADIUS, FAST].map((R) => { const n = full(STOCK, R).limit, b = full(STOCK, R, ["down"]).limit; return <g key={R}><path className="span" d={line([X(R), Y(b)], [X(R), Y(n)])} /><circle className="hollow" cx={X(R)} cy={Y(b)} r={5} /><circle className="here" cx={X(R)} cy={Y(n)} r={6} /></g>; })}
      </Show>
    </Art>
  );
}

const Z = pressed(STOCK, 200);
/** even：重量的前后比和下压力的前后比 */
export function Even() {
  const X = (x: number) => 50 + x * 620, w = REF.frontWeight, z = Z.f / (Z.f + Z.r), rows = [["Wf", "Wr", w, 110, "车的重量"], ["Zf", "Zr", z, 236, "空气压的（200 km/h）"]] as const, own = { f: Z.f / WEIGHT.f, r: Z.r / WEIGHT.r };
  return (
    <Art label={`重量前轴占 ${share(w)}，下压力前轴只占 ${share(z)}。所以按自己的重量算，前轴多得 ${share(own.f)}，后轴多得 ${share(own.r)}`}>
      {rows.map(([f, r, x, y, name]) => <g key={f}><text x={X(0)} y={y - 16} className="dim">{name}</text>
        <Mark s={f} inside at={[X(0) + 14, y + 29]} after={` 前轴 ${share(x)}`}><rect className="front" x={X(0)} y={y} width={X(x) - X(0) - 2} height={44} /></Mark><Mark s={r} inside at={[X(1) - 14, y + 29]} anchor="end" after={` 后轴 ${share(1 - x)}`}><rect className="rear" x={X(x)} y={y} width={X(1) - X(x)} height={44} /></Mark></g>)}
      <path className="span dash" d={line([X(w), 100], [X(w), 308])} /><Span from={[X(z), 294]} to={[X(w), 294]} /><text x={X(w) + 12} y={318}>前轴在这里少占一截</text>
      {(["f", "r"] as const).map((a, i) => { const y = 400 + i * 48; return <g key={a}><text x={X(0) + 40} y={y + 23} textAnchor="end">{a === "f" ? "前轴" : "后轴"}</text><Mark s={a === "f" ? "zf" : "zr"} at={[X(0) + 66 + own[a] * 700, y + 23]} after={` = ${share(own[a])}`}><rect className="fresh" x={X(0) + 52} y={y} width={own[a] * 700} height={32} /></Mark></g>; })}
      <text x={X(0)} y={382} className="dim">各自多压了自己重量的几成</text><text x={360} y={548} textAnchor="middle">后轴撑得更久，前轴先用满</text>
    </Art>
  );
}

/** price：尾翼把一股空气往上推 */
export function Price() {
  const c: P2 = [330, 300], up = 0.38, h = 62, far = 290, out = (d: number, s: number): P2 => [c[0] + d * Math.cos(up) + s * Math.sin(up), c[1] - d * Math.sin(up) + s * Math.cos(up)], tip = out(150, 0), long = 150;
  return (
    <Art label="从侧面看：截面积 S 的一股空气水平地来，经过尾翼后多了往上的速度 u_y；尾翼得到往下的力 Z，也被往后拖 F_a">
      <text x={40} y={50} className="dim">从侧面看<tspan className="say-more">，车往左开，角度画大了</tspan></text>
      {[-1, 0, 1].map((s) => <path key={s} className="line soft" d={line([50, c[1] + s * h], [c[0] - 26, c[1] + s * h], out(26, s * h), out(far, s * h))} />)}
      <path className="aero lit wide" d={line([c[0] - 60, c[1] + 6], [c[0] - 8, c[1] + 10], [c[0] + 54, c[1] - 14])} />
      <Mark s="S" at={[84, c[1] - h - 18]} anchor="middle" before="截面积 "><Span from={[84, c[1] - h]} to={[84, c[1] + h]} /></Mark>
      <Mark s="v" at={[164, c[1] - 46]} anchor="middle"><Vec from={[108, c[1] - 32]} to={[108 + long * 0.75, c[1] - 32]} /></Mark>
      <Vec from={tip} to={[tip[0] + long * 0.75, tip[1]]} /><text x={tip[0] + 72} y={tip[1] + 28}><L s="v" /></text>
      <Vec from={[tip[0] + long * 0.75, tip[1]]} to={[tip[0] + long * 0.75, tip[1] - long * 0.75 * Math.tan(up)]} /><text x={tip[0] + long * 0.75 + 12} y={tip[1] - 14}><tspan className="it">u</tspan><tspan className="it sub" dy="0.25em">y</tspan><tspan dy="-0.2em" className="say-more"> 多出来的</tspan></text>
      <Mark s="Z" at={[c[0] - 14, c[1] + 140]} anchor="end" say=""><Vec from={[c[0], c[1] + 22]} to={[c[0], c[1] + 166]} /></Mark>
      <Mark s="Fd" at={[c[0] + 74, c[1] + 58]} after={<> = ½<L s="ra" /> <L s="Ad" /> <L s="v" />²</>}><Vec from={[c[0] + 10, c[1] + 36]} to={[c[0] + 64, c[1] + 36]} /></Mark>
      <g className="def" data-s={of("Ad")}><text x={c[0] + 74} y={c[1] + 96} className="dim">往后拖</text></g>
      <text x={c[0] + 14} y={c[1] + 162} className="dim">往下压</text>
    </Art>
  );
}

const steps = once(() => [[RADIUS, "中速弯"], [FAST, "快弯"]].map(([R, name]) => { const r = R as number; return { name: name as string, none: full(STOCK, r, ["down", "drag"]).balance, down: full(STOCK, r, ["drag"]).balance, all: full(STOCK, r).balance }; }));
/** both：阻力由后轮付；再看两样各把平衡推多远 */
export function Both() {
  const car: P2 = [190, 290], k = 78, rear = WHEELBASE * REF.frontWeight * k, h = (REF.track / 2) * k, c: P2 = [560, 330], r = 130, push = 78, left = Math.sqrt(r * r - push * push), X = (b: number) => 170 + b * 100 * 29;
  return (
    <Art label="从上面看，空气往后拖，后轮往前推；后轮的摩擦圆里，往前推掉一份，侧向的就少一份。中速弯和快弯里，下压力把平衡往推头推，阻力往甩尾推">
      <Show on={at(0)}>
        <text x={30} y={36} className="dim">← 弯心</text><TopCar x={car[0]} y={car[1]} k={k} />
        <Mark s="Fd" at={[car[0] + 14, car[1] + 268]} after=" 往后拖"><Vec from={[car[0], car[1] + 172]} to={[car[0], car[1] + 272]} /></Mark>
        {[-1, 1].map((s) => <Vec key={s} from={[car[0] + s * (h + 34), car[1] + rear + 34]} to={[car[0] + s * (h + 34), car[1] + rear - 26]} />)}<text x={car[0] + h + 48} y={car[1] + rear + 34}>往前推</text>
        <text x={c[0]} y={120} textAnchor="middle">后轴的抓地</text><circle className="ringout" cx={c[0]} cy={c[1]} r={r} />
        <Vec from={c} to={[c[0], c[1] - push]} /><Vec from={c} to={[c[0] - left, c[1]]} /><path className="span dash" d={line([c[0], c[1] - push], [c[0] - left, c[1] - push], [c[0] - left, c[1]])} />
        <path className="warned" d={line([c[0] - r, c[1]], [c[0] - left, c[1]])} /><text x={c[0] + 12} y={c[1] - 40}>往前</text><text x={c[0] - 52} y={c[1] + 32} textAnchor="middle">还剩的</text>
        <path className="thin" d={line([c[0] - (r + left) / 2, c[1] + 8], [c[0] - 100, c[1] + 158])} /><text x={c[0]} y={c[1] + 180} textAnchor="middle">扣掉的侧向力</text>
      </Show>
      <Show on={at(1)}>
        <path className="mark" d={line([X(0), 60], [X(0), 560])} /><text x={X(0) - 12} y={44} textAnchor="end">← 车尾先滑</text><text x={X(0) + 12} y={44}>车头先滑 →</text>
        {steps().map(({ name, none, down, all }, i) => { const y = 78 + i * 250, dot = (b: number, yy: number, text: string, bold = false) => <g><circle className={bold ? "here" : "hollow"} cx={X(b)} cy={yy} r={7} /><text x={18} y={yy + 6} className={bold ? undefined : "dim"}>{text}</text><text x={702} y={yy + 6} textAnchor="end">{pct(b)}</text></g>; const go = (a: number, b: number, yy: number, text: string) => <g><path className="span dash" d={line([X(a), yy - 50], [X(a), yy])} /><Vec from={[X(a), yy]} to={[X(b), yy]} /><text x={18} y={yy + 6}>{text}</text><text x={702} y={yy + 6} textAnchor="end">{pts(b - a)}</text></g>; return <g key={name}>
          <text x={18} y={y + 16} className="strong">{name}</text>{dot(none, y + 60, "没有空气")}{go(none, down, y + 106, "加下压力")}{go(down, all, y + 152, "加阻力")}{dot(all, y + 198, "两样都有", true)}
        </g>; })}
      </Show>
    </Art>
  );
}

const WAYS: { name: string; w: Wings; says: () => string[] }[] = [
  { name: "前 122%", w: { f: 122, r: 100 }, says: () => [quote("evenB"), quote("evenLim"), quote("evenTop")] }, { name: "前 140%", w: { f: 140, r: 100 }, says: () => [quote("noseB"), quote("noseLim"), quote("noseTop")] },
  { name: "后 80%", w: { f: 100, r: 80 }, says: () => [quote("offB"), quote("offLim"), quote("offTop")] }, { name: "后 140%", w: { f: 100, r: 140 }, says: () => [quote("rearB"), quote("rearLim"), quote("rearTop")] },
  { name: "都 140%", w: { f: 140, r: 140 }, says: () => [quote("bothB"), quote("bothLim"), quote("bothTop")] },
];
const COLS = [
  { name: "快弯的平衡", of: (w: Wings) => full(w, FAST).balance, min: -0.09, max: 0.17, was: () => quote("BFast") },
  { name: "快弯几个 g", of: (w: Wings) => full(w, FAST).limit, min: 1.57, max: 1.78, was: () => quote("limFast") },
  { name: "最高车速", of: top, min: 256, max: 285, was: () => quote("top") },
];
const bare = (x: string) => x.replace(" km/h", "");
/** use：五种调法，和原始比 */
export function Use() {
  const X = (c: number, x: number) => { const { min, max } = COLS[c]!; return 150 + c * 192 + ((x - min) / (max - min)) * 168; };
  /** 数写在变的那一侧，不压在竖线上 */
  const beside = (c: number, a: number, b: number) => (c === 1 || b > a - 3 ? { x: a + 8 } : { x: (c ? a : X(0, 0)) - 8, textAnchor: "end" as const });
  return (
    <Art label={WAYS.map(({ name, says }) => `${name}：${says().map((x, i) => `${COLS[i]!.name} ${x}`).join("，")}`).join("；")}>
      {COLS.map((c, i) => { const was = c.of(STOCK); return <g key={c.name}><text x={150 + i * 192} y={50} className="dim">{c.name}</text><path className="line a" d={line([X(i, was), 104], [X(i, was), 540])} /><text x={X(i, was)} y={92} textAnchor="middle" className="blue">{bare(c.was())}</text>{!i && <path className="span dash" d={line([X(0, 0), 112], [X(0, 0), 540])} />}
        {WAYS.map(({ name, w, says }, j) => { const y = 130 + j * 86, now = c.of(w), a = X(i, was), b = X(i, now); return <g key={name}><path className="base" d={line([150 + i * 192, y + 11], [318 + i * 192, y + 11])} />{Math.abs(b - a) > 3 ? <rect className="more" x={Math.min(a, b)} y={y} width={Math.abs(b - a)} height={22} /> : <circle className="now" cx={b} cy={y + 11} r={7} />}<text {...beside(i, a, b)} y={y + 52}>{bare(says()[i]!)}</text></g>; })}</g>; })}
      {WAYS.map(({ name }, j) => <text key={name} x={14} y={147 + j * 86}>{name}</text>)}
      <text x={X(0, 0)} y={568} textAnchor="middle" className="dim">0</text>
    </Art>
  );
}
