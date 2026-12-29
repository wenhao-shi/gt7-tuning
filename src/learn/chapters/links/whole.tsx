import { Art, It, Letter, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { degree, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { since, until, during } from "../../kit/scrub.ts";
import { G, REF } from "../../model/reference.ts";
import { STEPS } from "../arb/index.ts";
import { shareOf as withoutArms } from "../spring/index.ts";
import { Etas, LiftTop, Rolled, Strut } from "./axle.tsx";
import { drawnHeight, EVEN, full, HUB, jackOf, lowered, partOf, simple, splitOf, squeeze, STOCK, type Heights } from "./model.ts";

/* 整根轴、整辆车：两份载荷、λ 的几份、三种弯、抬高的代价、设计和车高 */
const { Mark, of, quote } = kit("links"), both = (h: number): Heights => ({ f: h, r: h }), one = (t: number) => until(t, 0), two = (t: number) => since(t, 1), DEG = Math.PI / 180, AXES = ["f", "r"] as const;
const signed = (x: number, digits = 0) => { const t = x.toFixed(digits); return Number(t) === 0 ? t.replace("-", "") : t.replace("-", "−"); };

/** used：同一把尺子上，画出来的和实验室用的；再看车身歪了以后 */
export function Used() {
  const base = 470, K = 3.7, Y = (m: number) => base - m * 1000 * K, drawn = drawnHeight(), cols = [{ a: "f", s: "hcf", x: 200, name: "前轴" }, { a: "r", s: "hcr", x: 500, name: "后轴" }] as const;
  return (
    <Art label={`前后轴的侧倾中心离地多高。摆臂画出来的都是 ${quote("drawn")}；实验室用的是前 ${quote("rcF")}、后 ${quote("rcR")}。车身歪了以后，外侧的连线变平，内侧的变陡`}>
      <Show on={one}><path className="base" d={line([50, base], [670, base])} /><text x={50} y={base + 28} className="dim">地面是 0，往上为正</text>
        {[20, 40, 60, 80, 100].map((v) => <g key={v} className="axis"><path d={line([50, Y(v / 1000)], [670, Y(v / 1000)])} /><text x={42} y={Y(v / 1000) + 5} textAnchor="end">{v}</text></g>)}<text x={20} y={Y(0.1) - 24} className="dim">mm</text>
        {cols.map(({ a, x, name }) => <g key={a}><text x={x} y={base + 66} textAnchor="middle">{name}</text><path className="line" d={line([x - 84, Y(drawn)], [x - 16, Y(drawn)])} /><Vec from={[x - 50, base]} to={[x - 50, Y(drawn)]} /><text x={x - 50} y={Y(drawn) - 12} textAnchor="middle">{quote("drawn")}</text><path className="line a" d={line([x + 6, Y(STOCK[a])], [x + 84, Y(STOCK[a])])} /></g>)}
        <text x={cols[0].x - 50} y={Y(0.1) - 24} className="dim">白：摆臂画出来的</text><text x={670} y={Y(0.1) - 24} textAnchor="end" className="dim">蓝：实验室用的，假设</text></Show>
      {cols.map(({ a, s, x }) => <Mark key={a} s={s} on={one} at={[x + 58, base - 40]} after={` ${quote(a === "f" ? "rcF" : "rcR")}`}><Vec from={[x + 46, base]} to={[x + 46, Y(STOCK[a])]} /></Mark>)}
      <Rolled on={two} /><Etas on={two} />
      <Show on={two}><text x={360} y={520} textAnchor="middle">按两边出的力平均：侧倾中心从 {quote("drawn")} 降到 {quote("leaning")}</text></Show>
    </Art>
  );
}

/** own：两个车轮自己的离心力，作用在轮心那么高的地方。横竖都是真的比例，两支力臂的差就是 h_u − h_c */
export function Own() {
  const K = 330, base = 440, CX = 360, H = (REF.track / 2) * K, up = (m: number) => base - m * K, hub = up(HUB), rc = up(STOCK.r), wheel = 0.3 * K, Xs = [CX - H, CX + H] as const;
  return (
    <Art label={`从车后面看一根轴，左转。两个车轮的重心离地 ${quote("hub")}，各有一个往弯外的离心力；侧倾中心低得多，离地只有 ${quote("rcR")}`}>
      <path className="base" d={line([20, base], [700, base])} />{Xs.map((x) => <rect key={x} className="tyre" x={x - wheel / 2} y={up(2 * HUB)} width={wheel} height={2 * HUB * K} rx={12} />)}
      <path className="span dash" d={line([Xs[0], hub], [Xs[1], hub])} />
      <text x={CX} y={60} textAnchor="middle" className="dim">左转，往弯外甩 →</text>
      {Xs.map((x, i) => <Mark key={x} s="mw" at={[x - (i ? 98 : -76), hub - 14]} anchor={i ? "end" : "start"} after={<> <Letter s={of("n")} /> <Letter s={of("g")} /></>}><Vec className="b" from={i ? [x - 88, hub] : [x, hub]} to={i ? [x, hub] : [x + 88, hub]} /><circle className="here" cx={x} cy={hub} r={6} /></Mark>)}
      <Mark s="hu" at={[CX - 162, (base + hub) / 2 + 6]} anchor="end"><Span from={[CX - 150, base]} to={[CX - 150, hub]} /></Mark>
      <Mark s="hc" at={[CX + 30, base - 8]}><Span from={[CX + 18, base]} to={[CX + 18, rc]} /><circle className="here" cx={CX} cy={rc} r={7} /></Mark><text x={CX - 12} y={base - 8} textAnchor="end">侧倾中心</text>
      <Mark s="hu" at={[CX + 30, (rc + hub) / 2 + 6]} after={<> − <Letter s={of("hc")} /></>}><Span from={[CX + 18, rc]} to={[CX + 18, hub]} /></Mark>
      <Mark s="Mu" at={[CX, base + 104]} anchor="middle" before={<><Letter s={of("n")} /> </>} after=" 把这根轴往弯外掀">{Xs.map((x, i) => <Vec key={x} from={i ? [x, base + 14] : [x, base + 56]} to={i ? [x, base + 56] : [x, base + 14]} />)}</Mark>
      <text x={Xs[1] - 14} y={base + 42} textAnchor="end" className="dim">多压</text><text x={Xs[0] + 14} y={base + 42} className="dim">少压</text>
    </Art>
  );
}

/** carry：外侧车轮的两条路，车轮自己的一份，和轮胎；再看不经过弹簧的留住几成 */
export function Carry() {
  const coil = (x: number, y0: number, y1: number, r: number, n = 9) => line([x, y0], ...Array.from({ length: n }, (_, i): P2 => [x + (i % 2 ? r : -r), y0 + ((y1 - y0) * (i + 1)) / (n + 1)]), [x, y1]);
  const whole = REF.mass * G * REF.cgHeight, now = splitOf(), L = 110, X = (p: number) => L + (p / 0.15) * 500, rows = AXES.map((a) => { const p = partOf(a), all = ((now.arms[a] + now.own[a]) * REF.track) / whole; return { a, all, arms: p.arms, kept: p.Q, k: p.Q / all }; });
  return (
    <Art label="一根轴从车身传到地面的两条路：一份顺着摆臂直接到车轮，一份压弹簧和防倾杆；车轮自己的离心力再加一份，合起来压轮胎。后一屏是摆臂的和车轮自己的占全部力矩几成，扣掉弹簧接回去的，剩下的是 Q">
      <Show on={one}><path className="body solid" d={`${line([150, 60], [570, 60], [570, 130], [150, 130])}Z`} /><text x={360} y={102} textAnchor="middle">车身</text>
        <path className="body solid" d={`${line([150, 330], [570, 330], [570, 380], [150, 380])}Z`} /><text x={360} y={362} textAnchor="middle">车轮</text>
        <path className="coil heavy" d={coil(250, 130, 330, 24)} /><path className="coil heavy" d={coil(360, 380, 500, 34, 7)} /><path className="thin" d={line([120, 500], [600, 500])} />
        <path className="arm" d={line([440, 140], [440, 320])} /><text x={460} y={300}>摆臂，不变形</text><text x={402} y={476}>轮胎 <Letter s={of("Kt")} /></text></Show>
      <Mark s="K" on={one} before="弹簧和杆 " at={[210, 290]} anchor="end">{null}</Mark>
      <Mark s="n" on={one} at={[482, 220]} after={<><Letter s={of("W")} /> <Letter s={of("hc")} /></>}><Vec className="b" from={[466, 150]} to={[466, 262]} /></Mark>
      <Mark s="Mu" on={one} at={[530, 446]} before={<><Letter s={of("n")} /> </>} after=" 车轮自己"><Vec className="b" from={[514, 392]} to={[514, 490]} /></Mark>
      <Mark s="D" on={one} at={[190, 222]} anchor="end" after={<><It>T</It> − 红的两份</>}><Vec from={[204, 150]} to={[204, 262]} /></Mark>
      <Mark s="D" on={one} at={[288, 445]} anchor="end" after={<It>T</It>} before="全部 "><Vec from={[304, 392]} to={[304, 490]} /></Mark>
      <Show on={one}><text x={360} y={548} textAnchor="middle" className="dim">车身歪的角度 = 弹簧和杆让的 + 轮胎让的</text></Show>
      <Show on={two}><text x={30} y={70} className="dim">全部要顶住的力矩里，不经过弹簧的占几成</text>
        {[0, 0.05, 0.1].map((v) => <g key={v} className="axis"><path d={line([X(v), 100], [X(v), 440])} /><text x={X(v)} y={466} textAnchor="middle">{v}</text></g>)}
        {rows.map(({ a, all, arms, kept, k }, i) => { const y = 130 + i * 160; return <g key={a}><text x={L - 16} y={y + 32} textAnchor="end">{a === "f" ? "前轴" : "后轴"}</text><rect className="lost" x={X(0)} y={y} width={X(all) - X(0)} height={50} /><rect className="passed" x={X(0)} y={y} width={X(arms) - X(0) - 2} height={50} /><rect className="passed" x={X(arms)} y={y} width={X(kept) - X(arms)} height={50} /><text className="in" x={X(0) + 8} y={y + 32}>摆臂</text><text className="in" x={X(arms) + 8} y={y + 32}>车轮</text><text x={X(all) + 12} y={y + 32}>留住 {share(k)}</text></g>; })}
        <text x={30} y={520} className="dim">空的那一截：轮胎压扁以后，弹簧和杆又接回去的</text></Show>
      {rows.map(({ a, kept }, i) => <Mark key={a} s={a === "f" ? "Qf" : "Qr"} on={two} at={[X(0), 130 + i * 160 + 98]} after={` = ${quote(a === "f" ? "Qf" : "Qr")}`}><Span from={[X(0), 130 + i * 160 + 66]} to={[X(kept), 130 + i * 160 + 66]} /></Mark>)}
      <Mark s="Q" on={two} at={[30, 560]} say="就是红的那一截，前后各一个">{null}</Mark>
    </Art>
  );
}

/** parts：车身绕侧倾中心歪；λ 由四份拼成 */
export function Parts() {
  const CX = 360, base = 450, rc = 90, H = 300, Q = 13 * DEG, turn = (x: number, up: number): P2 => { const y = up - rc; return [CX + x * Math.cos(Q) + y * Math.sin(Q), base - rc + x * Math.sin(Q) - y * Math.cos(Q)]; }, cg = turn(0, H);
  const hull = ([[-150, 100], [-150, 134], [-140, 170], [-96, 180], [-70, 300], [-52, 330], [52, 330], [70, 300], [96, 180], [140, 170], [150, 134], [150, 100]] as P2[]).map(([x, y]) => turn(x, y));
  const q = AXES.map((a) => partOf(a).Q), l = withoutArms(), left = 1 - q[0]! - q[1]!, L = 60, W = 600, X = (x: number) => L + x * W, cut = q[0]! + l * left;
  return (
    <Art label="从车后面看，车身绕着侧倾中心歪了 φ，重心移出去的是 h 减侧倾中心高度那一截乘 φ。后一屏：全部载荷转移排成一条，前轴是不经过弹簧的 Q_f 加上刚度分到的那份">
      <Show on={one}><path className="thin" d={line([90, base], [640, base])} />{[-1, 1].map((s) => <rect key={s} className="patch" x={CX + s * 190 - 24} y={base - 100} width={48} height={100} rx={8} />)}<path className="body clear" d={`${line(...hull)}Z`} />
        <path className="span dash" d={line([CX, base], [CX, base - H - 66])} /><path className="span" d={line([CX, base - rc], turn(0, H + 60))} /><circle className="here" cx={CX} cy={base - rc} r={8} /><circle className="here" cx={cg[0]} cy={cg[1]} r={7} /><text x={cg[0] + 14} y={cg[1] + 6}>重心</text><text x={CX + 18} y={base - rc + 6}>侧倾中心</text><Span from={[CX, base - H - 36]} to={[cg[0], base - H - 36]} /><text x={(CX + cg[0]) / 2} y={base - H - 48} textAnchor="middle" className="edge">重心移出去</text></Show>
      <Mark s="hb" on={one} at={[CX - 152, base - 34]}><Span from={[CX - 164, base]} to={[CX - 164, base - rc]} /><path className="span dash" d={line([CX - 172, base - rc], [CX, base - rc])} /></Mark>
      <Mark s="h" on={one} at={[60, base - 170]} anchor="middle"><Span from={[80, base]} to={[80, base - H]} /></Mark>
      <Mark s="h" on={one} at={[CX - 176, base - 220]} anchor="end" after={<> − <Letter s={of("hb")} /></>}><Span from={[CX - 164, base - rc]} to={[CX - 164, base - H]} /><path className="span dash" d={line([72, base - H], [CX, base - H])} /></Mark>
      <Mark s="ph" on={one} at={[CX + 12, base - rc - 118]}><Turn at={[CX, base - rc]} r={104} from={Math.PI / 2} to={Math.PI / 2 - Q} /></Mark>
      <Mark s="Kxf" on={one} anchor="middle" before="(" after={<> + <Letter s={of("Kxr")} />) <It>φ</It> 往回扳</>} at={[CX, base + 70]}>{null}</Mark>
      <Show on={two}><text x={L} y={86} className="dim">全经过弹簧：只按刚度分</text><rect className="front" x={X(0)} y={104} width={W * l} height={46} /><rect className="rear" x={X(l)} y={104} width={W * (1 - l)} height={46} /><text className="in" x={X(l) - 12} y={134} textAnchor="end">前轴</text><text className="in" x={X(1) - 12} y={134} textAnchor="end">后轴</text>
        <text x={L} y={296} className="dim">两头先各拿走一份，再分</text><rect className="passed" x={X(0)} y={314} width={W * q[0]!} height={66} /><rect className="front" x={X(q[0]!)} y={314} width={W * l * left} height={66} /><rect className="rear" x={X(cut)} y={314} width={W * (1 - l) * left} height={66} /><rect className="passed" x={X(1 - q[1]!)} y={314} width={W * q[1]!} height={66} />
        <path className="line a" d={line([X(l), 98], [X(l), 396])} /><path className="line b" d={line([X(cut), 304], [X(cut), 440])} /></Show>
      <Mark s="lamp" on={two} at={[X(l / 2), 196]} anchor="middle" after={` = ${quote("lamP")}`}><Span from={[X(0), 168]} to={[X(l), 168]} /></Mark>
      <Mark s="Qf" on={two} at={[X(0) - 2, 414]}>{null}</Mark><Mark s="Qr" on={two} at={[X(1) + 2, 414]} anchor="end">{null}</Mark>
      <Mark s="lam" on={two} at={[X(cut / 2), 474]} anchor="middle" after={` = ${quote("lam")}`}><Span from={[X(0), 446]} to={[X(cut), 446]} /></Mark>
      <Show on={two}><text x={L} y={540} className="dim">蓝：原来的分界　红：不经过弹簧的，和现在的分界</text></Show>
    </Art>
  );
}

/** even：完整计算，三种弯，三种侧倾中心 */
export function Even() {
  const X = (b: number) => 60 + ((b + 0.045) / 0.24) * 600, none = both(0), rows = [["慢弯 20 m", 20, quote("z20"), quote("s20"), quote("e20")], ["中速弯 55 m", 55, quote("z55"), quote("s55"), quote("e55")], ["快弯 130 m", 130, quote("z130"), quote("s130"), quote("e130")]] as const;
  return (
    <Art label={`弯中的平衡。${rows.map(([name, , z, s, e]) => `${name}：摆臂不传 ${z}，这辆车 ${s}，前轴抬到算出来的高度 ${e}`).join("；")}`}>
      <text x={X(0) - 14} y={26} textAnchor="end">← 车尾先滑</text><text x={X(0) + 14} y={26}>车头先滑 →</text><path className="line soft" d={line([X(0), 8], [X(0), 480])} />
      {rows.map(([name, R, z, s, e], i) => { const y = 122 + i * 140, a = full(none, {}, R).balance, b = full(STOCK, {}, R).balance, c = full(EVEN, {}, R).balance; return (
        <g key={R}><text x={X(0) + 14} y={y - 60} className="dim">{name}</text><path className="base" d={line([40, y], [680, y])} />
          <Vec className="soft" from={[X(a), y]} to={[X(b) + 9, y]} /><path className="line" d={line([X(a), y - 20], [X(a), y + 20])} /><circle className="now" cx={X(c)} cy={y} r={9} /><circle className="was" cx={X(b)} cy={y} r={7} />
          <text x={X(b) - 10} y={y + 40} textAnchor="middle">{s}</text><text x={X(a) - 10} y={y - 22} textAnchor="end">{z}</text><text x={c < 0 && c > -0.01 ? X(0) + 10 : X(c) + 18} y={y + 40}>{e}</text></g>); })}
      <g><path className="line" d={line([54, 516], [54, 540])} /><text x={70} y={534} className="dim">摆臂不传</text><circle className="was" cx={260} cy={528} r={7} /><text x={276} y={534} className="dim">这辆车</text><circle className="now" cx={440} cy={528} r={8} /><text x={458} y={534} className="dim">前轴抬到 {quote("even")}</text></g>
    </Art>
  );
}

const BARS = { hard: { "arb.f": STEPS.f, "arb.r": 1 }, soft: { "arb.f": 1, "arb.r": STEPS.r } }, TOP = REF.cgHeight;
/** 这辆车前后不一样高，画在按重量平均的那个高度上 */
export const MEAN = STOCK.f * REF.frontWeight + STOCK.r * (1 - REF.frontWeight);
/** high：两个侧倾中心一起抬高。先看车身歪多少，再看两根杆还能调多少 */
export function High() {
  const L = 84, B = 480, X = (h: number) => L + ((h + 0.05) / (TOP + 0.05)) * 590, Yr = (deg: number) => B - (deg / 1.25) * 380, Yl = (l: number) => B - ((l - 0.46) / 0.18) * 380, run = (f: (h: number) => number, from: number) => line(...Array.from({ length: 49 }, (_, i): P2 => { const h = from + ((TOP - from) * i) / 48; return [X(h), f(h)]; }));
  const roll = (h: number) => Yr(degree(splitOf(both(h)).roll)), lam = (setup: object) => (h: number) => Yl(splitOf(both(h), setup).share), hard = lam(BARS.hard), soft = lam(BARS.soft), pts = [[-0.05, quote("rollLow")], [0, quote("roll0")], [0.2, quote("rollHigh")], [TOP, quote("rollTop")]] as const, spans = [[0, quote("swing0")], [MEAN, quote("swingNow")], [0.2, quote("swingHigh")]] as const;
  return (
    <Art label="横轴是前后侧倾中心一起抬到多高。越高，1 g 时车身歪得越少，但不到零。两根防倾杆能调出的 λ 范围越来越窄，到重心高度时只剩一个数">
      <g className="axis"><path className="base" d={line([L - 14, B], [680, B])} />{[0, 100, 200, 300, 430].map((v) => <g key={v}><path d={line([X(v / 1000), B], [X(v / 1000), 90])} /><text x={X(v / 1000)} y={B + 26} textAnchor="middle">{v}</text></g>)}<text x={680} y={B + 62} textAnchor="end">前后侧倾中心的高度（mm），最右边是重心</text></g>
      <Show on={one}><text x={L - 14} y={50} className="dim">1 g 时，车身歪多少</text><path className="line" d={run(roll, -0.05)} />{pts.map(([h, id]) => <g key={id}><circle className="here" cx={X(h)} cy={roll(h)} r={7} /><text x={h === TOP ? 680 : X(h) - (h < 0 ? 12 : 0)} y={roll(h) + (h === 0 ? 40 : h === TOP ? 34 : -18)} textAnchor={h === TOP ? "end" : h < 0 ? "start" : "middle"}>{id}</text></g>)}<circle className="was" cx={X(MEAN)} cy={Yr(degree(splitOf().roll))} r={7} /><text x={X(MEAN) + 12} y={roll(MEAN) - 14}>这辆车 {quote("roll")}</text>
        <text x={680} y={B - 34} textAnchor="end" className="dim">剩下的主要是轮胎压扁的</text></Show>
      <Show on={two}><text x={L - 14} y={50} className="dim">两根防倾杆能把 <Letter s={of("lam")} /> 调到哪里</text><path className="can" d={`${run(hard, 0)}${line(...Array.from({ length: 49 }, (_, i): P2 => { const h = TOP - (TOP * i) / 48; return [X(h), soft(h)]; })).replace("M", "L")}Z`} /><path className="line soft" d={run(hard, 0)} /><path className="line soft" d={run(soft, 0)} /><path className="line" d={run(lam({}), 0)} />
        <path className="mark" d={line([X(0), Yl(REF.frontWeight)], [680, Yl(REF.frontWeight)])} /><text x={X(0) + 8} y={Yl(REF.frontWeight) + 26} className="dim">前轴压着的重量占 {REF.frontWeight.toFixed(2)}</text>
        {spans.map(([h, id]) => <g key={id}><Span from={[X(h), hard(h)]} to={[X(h), soft(h)]} /><text x={X(h) + (h ? 8 : -10)} y={hard(h) + (soft(h) - hard(h)) * (h === MEAN ? 0.46 : 0.4)} textAnchor={h ? "start" : "end"}>{id}</text></g>)}<text x={680} y={hard(TOP) - 60} textAnchor="end">{quote("swingTop")}</text>
        <text x={X(0.03)} y={hard(0) - 8}>前杆最硬，后杆最软</text><text x={X(0.02)} y={soft(0) + 94}>前杆最软，后杆最硬</text></Show>
    </Art>
  );
}

/** 四种高度各是多少，排成一行 */
const Four = ({ name, items, on }: { name: string; items: readonly (readonly [string, number, string])[]; on: (t: number) => number }) => { const max = Math.max(...items.map((x) => x[1])); return (
  <Show on={on}><text x={40} y={468} className="dim">{name}</text>{items.map(([where, size, say], i) => { const x = 40 + i * 168; return <g key={where}><rect className="track" x={x} y={516} width={140} height={14} /><rect className={i === 1 ? "front" : "rear"} x={x} y={516} width={(size / max) * 140} height={14} /><text x={x} y={506}>{say}</text><text x={x} y={556} className="dim">{where}</text></g>; })}</Show>
); };
const riseOf = (hc: Heights) => jackOf("r", simple(hc).limit, hc).rise;
export function Lift() {
  const at = ["在地面", "这辆车", `都 ${quote("high")}`, `和重心同高`] as const, hc = [both(0), STOCK, both(0.2), both(TOP)] as const;
  return (
    <Art label="从车后面看。外侧的摆臂把车身往上推 ηF外，内侧的往下拉 ηF内，外侧大，合起来往上。车轮跳起时，接地点横着挪 η 倍的高度">
      <LiftTop one={one} two={two} />
      <Four on={one} name="极限时车尾被抬高" items={([quote("rise0"), quote("riseNow"), quote("riseHigh"), quote("riseTop")] as const).map((say, i) => [at[i]!, riseOf(hc[i]!), say])} />
      <Four on={two} name="后轮跳 30 mm，横着蹭" items={([quote("scrub0"), quote("scrubNow"), quote("scrubHigh"), quote("scrubTop")] as const).map((say, i) => [at[i]!, hc[i]!.r, say])} />
    </Art>
  );
}

/** 平面里的四连杆：车轮抬 up 格以后，两个球头在哪里 */
export function linkage(low: P2, lowBall: P2, high: P2, highBall: P2, up: number): { a: P2; b: P2 } {
  const long = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1]), l = long(low, lowBall), u = long(high, highBall), k = long(lowBall, highBall), y = lowBall[1] - up, a: P2 = [low[0] + Math.sqrt(l * l - (y - low[1]) ** 2), y];
  const d = long(a, high), x = (k * k - u * u + d * d) / (2 * d), h = Math.sqrt(k * k - x * x), e: P2 = [(high[0] - a[0]) / d, (high[1] - a[1]) / d];
  return { a, b: [a[0] + e[0] * x - e[1] * h, a[1] + e[1] * x + e[0] * h] };
}
export const PAIRS = { same: { low: [40, 330], lowBall: [180, 330], high: [40, 190], highBall: [180, 190] }, ours: { low: [400, 330], lowBall: [540, 330], high: [444, 206], highBall: [532, 190] } } as { [k in "same" | "ours"]: { low: P2; lowBall: P2; high: P2; highBall: P2 } };
const UP = 46;
/** design：平行的和不平行的；车身高低变了；下摆臂受的力 */
export function Design() {
  const X = 360, foot: P2 = [650, 440], far = X - 34, K = 3.2, heights = [["高 20 mm", drawnHeight(0.02), quote("up20")], ["默认", drawnHeight(), quote("drawn")], ["低 20 mm", drawnHeight(-0.02), quote("low20")]] as const, now = squeeze(), pull = now.force - jackOf("f", simple().limit).outer;
  return (
    <Art label="左：两根一样长又平行的摆臂，车轮抬起后仍和车身平行；右：上短下长、上面斜的摆臂，车轮抬起后顶部往车内倒。后两屏：车身高低变了，侧倾中心跟着变多少；外侧前轮的下摆臂受多大的力">
      <Show on={one}>{(["same", "ours"] as const).map((id) => { const p = PAIRS[id], to = linkage(p.low, p.lowBall, p.high, p.highBall, UP), lean0 = Math.atan2(p.highBall[0] - p.lowBall[0], p.lowBall[1] - p.highBall[1]), lean = Math.atan2(to.b[0] - to.a[0], to.a[1] - to.b[1]) - lean0, wheel = (o: P2, q: number) => `${line(...([[8, 70], [8, -210], [68, -210], [68, 70]] as P2[]).map(([x, y]): P2 => [o[0] + x * Math.cos(q) - y * Math.sin(q), o[1] + x * Math.sin(q) + y * Math.cos(q)]))}Z`; return (
        <g key={id}><path className="line a" d={wheel(p.lowBall, 0)} /><path className="line a" d={line(p.low, p.lowBall) + line(p.high, p.highBall)} /><path className="line b" d={wheel(to.a, lean)} /><path className="arm" d={line(p.low, to.a) + line(p.high, to.b)} />{[p.low, p.high, to.a, to.b].map((q, i) => <circle key={i} className="joint" cx={q[0]} cy={q[1]} r={5} />)}
          <text x={p.low[0] - 10} y={470}>{id === "same" ? "一样长又平行" : "上短下长，不平行"}</text><text x={p.low[0] - 10} y={502} className="dim">{id === "same" ? "抬起来，还是直的" : "抬起来，顶部往车内倒"}</text></g>); })}<text x={30} y={560} className="dim">蓝：抬起以前　红：抬起以后。都画得比真的多</text></Show>
      <Show on={(t) => during(t, 1)}><path className="base" d={line([40, 440], [690, 440])} /><path className="mark" d={line([X, 110], [X, 452])} /><text x={X} y={476} textAnchor="middle" className="dim">车的中线</text><text x={foot[0]} y={476} textAnchor="middle" className="dim">接地点</text><rect className="tyre" x={624} y={150} width={52} height={290} rx={8} />
        {heights.map(([name, h, id], i) => { const y = 440 - h * 1000 * K; return <g key={id}><path className={i === 1 ? "line" : "line soft"} d={line(foot, [far, y - (h * 1000 * K * (X - far)) / 290])} /><circle className="here" cx={X} cy={y} r={7} /><text x={X - 46} y={y + 5} textAnchor="end">{name}：{id}</text></g>; })}
        <text x={40} y={540} className="dim">圆点是侧倾中心。竖着画高了</text></Show>
      <Strut on={(t) => since(t, 2)} F={quote("outF")} N={quote("outN")} push={quote("force")} pull={`${(pull / 1000).toFixed(0)} kN`} />
    </Art>
  );
}

/** ride：前后都降 10 mm，重心和侧倾中心各低了多少。降的部分画大三倍 */
export function Ride() {
  const was = lowered(0), now = lowered(10), base = 500, K = 0.9, Y = (m: number) => base - m * 1000 * K, big = (a: number, b: number) => a + (b - a) * 3, cols = [{ x: 210, h: was.h, hc: was.hc, name: "原来", c: "a" }, { x: 450, h: big(was.h, now.h), hc: big(was.hc, now.hc), name: "前后都降 10 mm", c: "b" }] as const;
  return (
    <Art label={`前后都降 10 毫米：重心低了 ${((was.h - now.h) * 1000).toFixed(0)} 毫米，侧倾中心低了 ${((was.hc - now.hc) * 1000).toFixed(0)} 毫米，中间的力臂几乎没变`}>
      <path className="base" d={line([60, base], [660, base])} /><path className="span dash" d={line([210, Y(was.h)], [600, Y(was.h)]) + line([210, Y(was.hc)], [600, Y(was.hc)])} />
      {cols.map(({ x, h, hc, name, c }) => <g key={c}><path className={`line ${c} bold`} d={line([x, Y(h)], [x, Y(hc)])} /><circle className="here" cx={x} cy={Y(h)} r={8} /><circle className={c === "a" ? "was" : "now"} cx={x} cy={Y(hc)} r={8} /><text x={x} y={base + 32} textAnchor="middle">{name}</text><text x={x - 18} y={(Y(h) + Y(hc)) / 2} textAnchor="end">力臂</text></g>)}
      <text x={192} y={Y(was.h) - 6} textAnchor="end">重心</text><text x={192} y={Y(was.hc) - 4} textAnchor="end">侧倾中心</text>
      <Vec from={[560, Y(was.h)]} to={[560, Y(big(was.h, now.h))]} /><text x={576} y={Y(was.h) + 26}>低 {signed((was.h - now.h) * 1000)} mm</text><Vec from={[560, Y(was.hc)]} to={[560, Y(big(was.hc, now.hc))]} /><text x={576} y={Y(was.hc) + 34}>低 {signed((was.hc - now.hc) * 1000)} mm</text>
      <text x={60} y={580} className="dim">降的那一点画成三倍</text>
    </Art>
  );
}
