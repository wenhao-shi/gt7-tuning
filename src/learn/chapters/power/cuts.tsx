import { Art, It, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { num, once } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { since, until } from "../../kit/scrub.ts";
import { CORNERS } from "../../../library/index.ts";
import { REF } from "../../model/reference.ts";
import { Axes, frame } from "./axes.tsx";
import { biteRpm, chokedFlow, HOLES, PER_AIR, powerAt, REDLINE } from "./engine.ts";
import { between, labEven, OUT, RES, topKmh } from "./lab.ts";
import { cornerG, edgeAt, evenLength, K, KG, kgPerPercent, POWER, pushAt, topOf, WAYS, WHEEL } from "./model.ts";
import { TO, tuneOf } from "./start.ts";

/* 减功率的两种办法、小孔，减功率和加配重 */
const { Mark } = kit("power");
const first = (t: number) => until(t, 0), second = (t: number) => since(t, 1);

/* ---------- ways ---------- */
/** 进气管的剖面，空气从左往右。门是油门，板是限制器 */
function Pipe({ y, door, hole, lit }: { y: number; door: number; hole: number; lit: "door" | "plate" }) {
  const r = 62, x0 = 70, x1 = 560, open = r * Math.sqrt(hole), at = 190, turn = 400, n = Math.round(5 * door * hole + 0.4);
  return (
    <g>
      <path className="pipe" d={line([x0, y - r], [x1, y - r]) + line([x0, y + r], [x1, y + r])} />
      {Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) - 0.5 : 0, wide = y + u * r * 1.5, near = y + u * open * 1.5; /* 油门斜着，空气从它上下两边的缝里过 */ const by = y + Math.sign(u) * (r * (1 - door) + Math.abs(u) * 1.5 * r * door);
        return <path key={i} className="flowline" d={`M${x0} ${wide}C${at - 60} ${wide} ${at - 40} ${near} ${at} ${near}S${at + 60} ${wide} ${at + 90} ${wide}C${turn - 60} ${wide} ${turn - 60} ${by} ${turn} ${by}S${turn + 70} ${wide} ${x1 - 16} ${wide}`} />; })}
      {[-1, 1].map((s) => <rect key={s} className={lit === "plate" ? "partlit" : "partgrey"} x={at - 5} width={10} y={s < 0 ? y - r : y + open} height={Math.max(0, r - open)} />)}
      <path className={lit === "door" ? "partline" : "partlinegrey"} d={line([turn - r * Math.sin(Math.acos(1 - door)), y - r * (1 - door)], [turn + r * Math.sin(Math.acos(1 - door)), y + r * (1 - door)])} /><circle className="pin" cx={turn} cy={y} r={5} />
      <Vec from={[x1 - 6, y]} to={[x1 + 60, y]} className="soft" />
    </g>
  );
}
export const Ways = () => (
  <Art label="两根进气管的剖面。输出调整把油门关小，孔不变；限制器在进气口盖一块有孔的板，油门照样全开">
    <text x={70} y={74}>输出调整：油门关小一点</text><Pipe y={164} door={0.68} hole={1} lit="door" />
    <text x={70} y={326}>限制器：进气口盖一块有孔的板</text><Pipe y={416} door={1} hole={0.45} lit="plate" />
    <text x={190} y={258} textAnchor="middle" className="dim">进气口</text><text x={400} y={258} textAnchor="middle" className="dim">油门</text><text x={190} y={510} textAnchor="middle" className="dim">孔</text><text x={400} y={510} textAnchor="middle" className="dim">油门全开</text><text x={650} y={258} textAnchor="end" className="dim">到气缸</text><text x={650} y={510} textAnchor="end" className="dim">到气缸</text>
  </Art>
);

/* ---------- hole ---------- */
/** 气流速度是当地声速的 x 倍时，每平方米过多少空气；外面的密度和声速都是 1。绝热，不计摩擦 */
export const flux = (x: number) => x / (1 + 0.2 * x * x) ** 3;
export function Hole() {
  const f = frame({ x: [90, 660], y: [510, 330], xs: [0, 1.8], ys: [0, 0.7] }), y = 156, r = 74, h = 34, at = 350, scale = 440 / 5e5;
  const both = (t: number) => until(t, 1), last = (t: number) => since(t, 2);
  return (
    <Art label="空气穿过进气口上的小孔。气流越快，每平方米过得越多，到声速为止；再快反而少了">
      <Show on={both}>
        <path className="pipe" d={line([90, y - r], [660, y - r]) + line([90, y + r], [660, y + r])} />{[-1, 1].map((s) => <rect key={s} className="partlit" x={at - 6} width={12} y={s < 0 ? y - r : y + h} height={r - h} />)}
        {[-0.9, -0.45, 0, 0.45, 0.9].map((u) => <path key={u} className="flowline" d={`M90 ${y + u * 66}C250 ${y + u * 66} 290 ${y + u * 28} ${at} ${y + u * 28}S460 ${y + u * 40} 660 ${y + u * 58}`} />)}
        <Axes of={f} xt={[0, 0.5, 1.5]} yt={[0, 0.2, 0.4, 0.6]} name="孔里的气流是声速的几倍，u ÷ c" side="每平方米每秒过多少空气" />
        <path className="line" d={f.curve(flux)} /><path className="mark" d={line([f.X(1), 510], [f.X(1), f.Y(flux(1))])} /><circle className="here" cx={f.X(1)} cy={f.Y(flux(1))} r={6} />
      </Show>
      <Mark s="c" on={both} anchor="middle" before={<><It>u</It> = </>} at={[f.X(1), 537]} />
      <Mark s="u" on={first} at={[at + 40, y - r - 14]} say="孔里多快"><path className="span" d={line([at + 60, y - r - 8], [at + 50, y - 5])} /><Vec from={[at + 8, y]} to={[at + 80, y]} /></Mark>
      <Mark s="dn" on={first} anchor="end" at={[at - 74, y + r + 34]} say="孔里每立方米多少空气"><path className="span" d={line([at - 68, y + r + 22], [at - 4, y + 14])} /></Mark>
      <Mark s="pr" on={first} at={[at + 60, y + r + 34]} say="孔里的气压"><path className="span" d={line([at + 54, y + r + 22], [at + 4, y + 20])} /></Mark>
      <Mark s="Ah" on={(t) => since(t, 1) * until(t, 1)} at={[at + 26, y + r + 32]} say="孔的面积，两个孔就加起来"><Span from={[at, y - h]} to={[at, y + h]} /><path className="span" d={line([at + 20, y + r + 20], [at + 3, y + 22])} /></Mark>
      <Mark s="md" on={(t) => since(t, 1) * until(t, 1)} at={[560, y - r - 14]} say="每秒"><path className="span" d={line([596, y - r - 8], [596, y - 5])} /><Vec from={[540, y]} to={[650, y]} /></Mark>
      <Show on={(t) => since(t, 1) * until(t, 1)}><text x={f.X(1)} y={f.Y(flux(1)) - 16} textAnchor="middle">最多 {flux(1).toFixed(2)}</text></Show>
      <Show on={first}><text x={f.X(0.42)} y={f.Y(0.52)} textAnchor="end" className="dim">越快越多</text><text x={f.X(1.5)} y={f.Y(0.3)} textAnchor="middle" className="dim">再快也不多</text></Show>
      <Show on={last}>
        {[230, 470].map((x) => <g key={x}><circle className="ringpart" cx={x} cy={170} r={100} /><circle className="open" cx={x} cy={170} r={69} /><Span from={[x - 69, 170]} to={[x + 69, 170]} /><text x={x} y={158} textAnchor="middle">34.5 mm</text></g>)}
        <text x={90} y={350} className="dim">这两个孔最多放过的空气，值多少功率</text><rect className="limitbar" x={90} y={364} width={chokedFlow(HOLES) * PER_AIR * scale} height={34} /><text x={100 + chokedFlow(HOLES) * PER_AIR * scale} y={387}>{num((chokedFlow(HOLES) * PER_AIR) / 1e3)} kW</text>
        <text x={90} y={446} className="dim">这台发动机的最大功率</text><rect className="front" x={90} y={460} width={POWER * scale} height={34} /><text x={100 + POWER * scale} y={483}>{num(POWER / 1e3)} kW</text>
      </Show>
    </Art>
  );
}

/* ---------- race：碰到上限以后能待多久；跑起来差多少 ---------- */
export function Race() {
  const f = frame({ x: [76, 680], y: [500, 90], xs: [1500, 7900], ys: [0, 420e3] }), bite = biteRpm(TO), cap = powerAt(REDLINE, tuneOf("restrictor"));
  const rows = [
    { name: "3000 转的功率", v: [powerAt(3000), powerAt(3000, tuneOf("output")), powerAt(3000, tuneOf("restrictor"))], say: (x: number) => `${num(x / 1e3)} kW` },
    { name: "50 → 100 km/h", v: [OUT(100), OUT(TO), RES(TO)].map((c) => between(c, 50, 100)), say: (x: number) => `${num(x, 2)} 秒` },
    { name: "100 → 200 km/h", v: [OUT(100), OUT(TO), RES(TO)].map((c) => between(c, 100, 200)), say: (x: number) => `${num(x, 2)} 秒` },
    { name: "最高车速", v: [OUT(100), OUT(TO), RES(TO)].map(topKmh), say: (x: number) => `${num(x)} km/h` },
  ], Z = (x: number) => 60 + x * 320;
  return (
    <Art label="限制器让功率从四千多转起一直是平的。换成七成功率以后，两种办法加速和最高车速都差不多，只有低转速和一挡不同">
      <Show on={first}>
        <Axes of={f} xt={[2000, 3000, 4000, 5000, 6000, 7000]} yt={[0, 1e5, 2e5, 3e5, 4e5]} show={(x) => String(x / 1e3)} name="发动机转速（转/分）" side="功率 P（kW）" />
        <path className="line b" d={f.curve((n) => powerAt(n, tuneOf("restrictor")), bite, REDLINE)} /><path className="line a" d={f.curve((n) => powerAt(n), 1500, REDLINE)} />
        <Span from={[f.X(bite), f.Y(cap) + 34]} to={[f.X(REDLINE), f.Y(cap) + 34]} /><text x={(f.X(bite) + f.X(REDLINE)) / 2} y={f.Y(cap) + 62} textAnchor="middle">一直在上限</text>
        <text x={f.X(5600)} y={f.Y(powerAt(5600)) - 18} textAnchor="end">没有限制器</text><text x={f.X(6250)} y={f.Y(cap) - 14} textAnchor="middle">装了限制器</text>
      </Show>
      <Show on={second}>
        {rows.map(({ name, v, say }, i) => { const y = 70 + i * 122; return (
          <g key={name}><text x={60} y={y - 14}>{name}</text>
            {[1, 2].map((j) => <g key={j}><rect className={j === 1 ? "front" : "more"} x={Z(0)} y={y + (j - 1) * 30} width={Z(v[j]! / v[0]!) - Z(0)} height={24} /><text x={v[j]! / v[0]! < 0.98 ? Z(1) + 10 : Z(v[j]! / v[0]!) + 10} y={y + 18 + (j - 1) * 30}>{say(v[j]!)}</text></g>)}
            <path className="line a" d={line([Z(1), y - 6], [Z(1), y + 62])} /><text x={Z(1)} y={y - 14} textAnchor="middle" className="dim">原始 {say(v[0]!)}</text></g>); })}
        <text x={60} y={562} className="dim">灰：输出调整。红：限制器</text>
      </Show>
    </Art>
  );
}

/* ---------- fair：每千瓦推的公斤数一样，空气不一样 ---------- */
/** 现在的加速度，几个 g */
export const pace = ({ power, kg }: { power: number; kg: number }) => (kmh: number) => (pushAt(power, kmh / 3.6) - K * (kmh / 3.6) ** 2) / (REF.mass + kg);
export function Fair() {
  const xs: P2 = [100, 270], f = frame({ x: [76, 680], y: [206, 70], xs, ys: [0, 8] }), g = frame({ x: [76, 680], y: [510, 290], xs, ys: [0, 0.35] }), a = pace(WAYS.power), b = pace(WAYS.ballast), was = pace({ power: WHEEL, kg: 0 }), lead = (k: number) => b(k) - a(k), v = 240;
  return (
    <Art label="两种办法的加速度随车速变，两条线几乎重合。下面把差别单独放大：加配重的车一直快一点，越快领先越多">
      <Axes of={f} xt={[]} yt={[0, 4, 8]} name="" side="加速度（m/s²）" />
      <path className="line soft" d={f.curve(a)} /><path className="line" d={f.curve(b)} /><path className="line a" d={f.curve(was)} />
      <text x={f.X(154)} y={f.Y(was(154)) - 10}>没动过</text><text x={f.X(106)} y={f.Y(1.2)}>减功率，加配重</text>
      <Axes of={g} xt={[100, 140, 180, 220, 260]} yt={[0, 0.1, 0.2, 0.3]} name="车速（km/h）" side="放大看：加配重的车多几 m/s²" />
      <path className="workarea on" d={g.area(lead, 100, 270)} /><path className="line" d={g.curve(lead)} />
      <Span from={[g.X(v), g.Y(0)]} to={[g.X(v), g.Y(lead(v))]} /><text x={g.X(v) - 12} y={g.Y(0.05)} textAnchor="end">越快，领先越多</text>
    </Art>
  );
}

/* ---------- leg：那一段路 ---------- */
export function Leg() {
  const O: P2 = [170, 250], R = 100, x1 = 650, y = O[1] - R, speeds = [0, KG].map((kg) => Math.sqrt(cornerG(kg) * 9.81 * 55) * 3.6), Z = (k: number) => 200 + ((k - 90) / 10) * 420;
  return (
    <Art label="从上面看一段路：先转一个半径 55 米的直角弯，再是长 S 的直道，最后刹车。弯里加了配重的车慢一点">
      <path className="roadway" d={`M${O[0] - R} ${O[1] + 70}V${O[1]}A${R} ${R} 0 0 1 ${O[0]} ${y}H${x1}V${y + 70}`} /><path className="roadline" d={`M${O[0] - R} ${O[1] + 70}V${O[1]}A${R} ${R} 0 0 1 ${O[0]} ${y}H${x1}V${y + 70}`} />
      <Span from={O} to={[O[0] - R * 0.707, O[1] - R * 0.707]} /><text x={O[0] + 14} y={O[1] + 6}>55 m</text><circle className="here" cx={O[0]} cy={O[1]} r={4} />
      <Mark s="S" at={[(O[0] + x1) / 2, y + 64]} anchor="middle" say="直道多长"><Span from={[O[0], y + 38]} to={[x1 - 22, y + 38]} /></Mark>
      <Vec from={[O[0] + 40, y]} to={[O[0] + 140, y]} /><text x={O[0] + 150} y={y - 32} className="dim">踩到底</text><Vec from={[x1 - 110, y]} to={[x1 - 40, y]} /><text x={x1 - 40} y={y - 32} textAnchor="end" className="dim">刹回弯里的车速</text>
      <text x={60} y={388}>弯里最多多快</text>
      {[["减功率", speeds[0]!, "front"], ["加配重", speeds[1]!, "rear"]].map(([name, k, c], i) => <g key={name}><text x={186} y={430 + i * 56} textAnchor="end">{name}</text><rect className={c as string} x={Z(90)} y={410 + i * 56} width={Z(k as number) - Z(90)} height={30} /><text x={Z(k as number) + 10} y={431 + i * 56}>{(k as number).toFixed(1)}{i ? "" : "，没变"}</text></g>)}
      <text x={Z(90)} y={532} className="dim">从 90 km/h 画起，差别放大了</text>
    </Art>
  );
}

/* ---------- even：三种弯，三种直道 ---------- */
const NAME = ["低速弯", "中速弯", "高速弯"], evens = once(() => CORNERS.map(({ radius }) => ({ radius, mine: evenLength(radius), lab: labEven(radius) }))), LENGTHS = [300, 600, 1000, 1500], prices = once(() => LENGTHS.map((straight) => kgPerPercent({ radius: 55, straight })));
export function Even() {
  const Z = (m: number) => 150 + (m / 1500) * 480, f = frame({ x: [76, 680], y: [500, 110], xs: [200, 1600], ys: [0, 25] }), tens = (x: number) => num(Math.round(x / 10) * 10);
  return (
    <Art label="三种弯后面，两种办法一样亏的直道有多长，小模型和实验室。直道越长，百分之一的功率值越多公斤">
      <Show on={first}>
        <text x={60} y={84} className="dim">比它短，减功率；比它长，加配重</text>
        {evens().map(({ radius, mine, lab }, i) => { const y = 116 + i * 124; return <g key={radius}><text x={136} y={y + 42} textAnchor="end">{NAME[i]}</text><rect className="front" x={Z(0)} y={y} width={Z(mine) - Z(0)} height={30} /><text x={Z(mine) + 10} y={y + 21}>{tens(mine)} m</text><rect className="rear" x={Z(0)} y={y + 36} width={Z(lab) - Z(0)} height={30} /><text x={Z(lab) + 10} y={y + 57}>{tens(lab)} m</text></g>; })}
        <text x={150} y={520} className="dim">浅灰：这一页的小模型。深灰：实验室</text>
      </Show>
      <Show on={second}>
        <Axes of={f} xt={LENGTHS} yt={[0, 5, 10, 15, 20, 25]} name="中速弯后面的直道（m）" side="1% 功率值多少配重（kg）" />
        <path className="workarea" d={`${line(...LENGTHS.map((x, i): P2 => [f.X(x), f.Y(prices()[i]!)]), [f.X(1500), 500], [f.X(300), 500])}Z`} /><path className="line" d={line(...LENGTHS.map((x, i): P2 => [f.X(x), f.Y(prices()[i]!)]))} />
        {LENGTHS.map((x, i) => <g key={x}><circle className="here" cx={f.X(x)} cy={f.Y(prices()[i]!)} r={6} /><text x={f.X(x)} y={f.Y(prices()[i]!) - 18} textAnchor="middle">{prices()[i]!.toFixed(0)} kg</text></g>)}
        <text x={f.X(330)} y={f.Y(21.5)}>要加的更多：减功率</text><text x={f.X(1000)} y={f.Y(6)} textAnchor="middle">要加的更少：加配重</text>
      </Show>
    </Art>
  );
}

/* ---------- zones：一根车速轴，三段 ---------- */
export function Zones() {
  const top = topOf(WHEEL) * 3.6, vc = edgeAt(0) * 3.6, eight = 0.8 * top, Z = (k: number) => 50 + (k / 300) * 620, y = 270, H = 74;
  const parts = [{ a: 0, b: vc, c: "zone1", name: "后轮", say: "减功率不亏", more: "加功率没用" }, { a: vc, b: eight, c: "zone2", name: "发动机", say: "看功率", more: "除以重量" }, { a: eight, b: top, c: "zone3", name: "空气", say: "少功率", more: "更疼" }];
  return (
    <Art label={`车速从零到最高分三段：${vc.toFixed(0)} 以下后轮说了算，再往上发动机说了算，${eight.toFixed(0)} 以上一半多的功率在推空气`}>
      <text x={50} y={196} className="dim">直着开、满功率，被谁拦着</text>
      {parts.map(({ a, b, c, name, say, more }) => <g key={name}><rect className={c} x={Z(a)} y={y} width={Z(b) - Z(a) - 3} height={H} /><text className={c === "zone3" ? "in" : undefined} x={(Z(a) + Z(b)) / 2} y={y + H / 2 + 6} textAnchor="middle">{name}</text><text x={(Z(a) + Z(b)) / 2} y={y + H + 72} textAnchor="middle">{say}</text><text x={(Z(a) + Z(b)) / 2} y={y + H + 104} textAnchor="middle">{more}</text></g>)}
      <Mark s="vc" at={[Z(vc), y - 22]} anchor="middle" after={` = ${vc.toFixed(0)}`}><path className="span" d={line([Z(vc) - 1.5, y - 14], [Z(vc) - 1.5, y + H + 8])} /></Mark>
      <Mark s="vt" at={[Z(top), y - 22]} anchor="middle" after={` = ${top.toFixed(0)}`}><path className="span" d={line([Z(top) - 1.5, y - 14], [Z(top) - 1.5, y + H + 8])} /></Mark>
      <text x={Z(eight)} y={y - 22} textAnchor="middle" className="dim">八成</text><path className="span dash" d={line([Z(eight) - 1.5, y - 14], [Z(eight) - 1.5, y + H + 8])} />
      <text x={Z(0)} y={y + H + 28} className="dim">0</text><text x={Z(top)} y={y + H + 28} textAnchor="end" className="dim">km/h</text>
    </Art>
  );
}
