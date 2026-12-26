import { Art, Letter, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { once, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { during } from "../../kit/scrub.ts";
import { band, peakRpm, powerAt, REDLINE, torqueAt } from "../power/index.ts";
import { Axes, cog, FEW, map, ROAD } from "./axes.tsx";
import { ceiling, curveOf, hole, push, STEP } from "./lines.ts";
import { pick, RATIOS, rpmIn, STOCK_BOX, TEETH } from "./model.ts";

/* 从转速到推力：为什么要换比例，比例怎么定，一条曲线摆在六个位置，缺口在哪里，什么时候换 */
const { Mark } = kit("gearbox"), step = (i: number) => (t: number) => during(t, i), k0 = (x: number) => (x ? `${x / 1e3}` : "0"), BAND = once(() => band(0.95)), [R1, R2, R3] = [RATIOS[0]!, RATIOS[1]!, RATIOS[2]!];

/** need：发动机直接连着车轮，只有一小段车速合用 */
export function Need() {
  const g = map([0, 300], [0, 8000], 470, 70), [lo, hi] = BAND(), tip = STOCK_BOX[5]!, rpm = (v: number) => (v / tip) * REDLINE, back = (n: number) => (n / REDLINE) * tip;
  return (
    <Art label={`发动机只有一对固定的齿轮连着车轮时，转速和车速成正比。好用的一段转速只对应 ${back(lo).toFixed(0)} 到 ${back(hi).toFixed(0)} 公里每小时，而要跑的是 72 到 274`}>
      <rect className="good" x={g.X(0)} y={g.Y(hi)} width={g.X(300) - g.X(0)} height={g.Y(lo) - g.Y(hi)} />
      <Axes g={g} xs={FEW} ys={[0, 2000, 4000, 6000]} name={ROAD} side="发动机转速（转/分）" />
      <text x={g.X(0) + 10} y={g.Y((lo + hi) / 2) + 8}>好用的转速</text>
      <path className="line soft" d={line([g.X(0), g.Y(0)], [g.X(tip), g.Y(REDLINE)])} /><path className="line b fat" d={line([g.X(back(lo)), g.Y(lo)], [g.X(back(hi)), g.Y(hi)])} />
      <path className="span dash" d={[lo, hi].map((n) => line([g.X(back(n)), g.Y(n)], [g.X(back(n)), g.Y(0)])).join("")} />
      <text x={g.X((back(lo) + back(hi)) / 2)} y={g.Y(1500)} textAnchor="middle">只有这一段合用</text>
      <Mark s="omr" at={[g.X(150), g.Y(REDLINE) + 24]} anchor="end" say="红线，再高就断油"><path className="limit" d={line([g.X(0), g.Y(REDLINE)], [g.X(300), g.Y(REDLINE)])} /></Mark>
      <Span from={[g.X(72), 560]} to={[g.X(274), 560]} /><text x={g.X(173)} y={592} textAnchor="middle">要跑的车速</text>
      <text className="dim" x={g.X(95)} y={g.Y(rpm(95)) - 24} textAnchor="end">直接连死</text>
    </Art>
  );
}

/** chain：一对齿轮怎么把转速降下来；再接上终传和后轮 */
export function Chain() {
  const a = step(0), b = step(1), n = Math.round(TEETH * R1), r1 = 80, r2 = r1 * R1, c1: P2 = [112, 270], c2: P2 = [112 + r1 + r2, 270];
  const y1 = 128, y2 = 268, gx = 236, small = 32, wx = 556, ground = 440;
  return (
    <Art label={`一挡的一对齿轮，小的 ${TEETH} 个齿，大的 ${n} 个齿，小的转 ${R1} 圈大的才转一圈；再经过终传，带着后轮转`}>
      <Show on={a}><path className="cog other" d={cog(...c1, r1, TEETH, 0)} /><path className="cog" d={cog(...c2, r2, n, Math.PI + Math.PI / n)} /><circle className="dot" cx={c1[0]} cy={c1[1]} r={4} /><circle className="dot" cx={c2[0]} cy={c2[1]} r={4} />
        <text x={c1[0]} y={c1[1] + r1 + 62} textAnchor="middle">{TEETH} 个齿</text><text x={c2[0]} y={c2[1] + 80} textAnchor="middle">{n} 个齿</text><text className="dim" x={c1[0]} y={c1[1] + r1 + 98} textAnchor="middle">接发动机</text><text className="dim" x={c2[0]} y={c2[1] + 116} textAnchor="middle">接后轮</text></Show>
      <Mark s="om" on={a} at={[c1[0], c1[1] - r1 - 64]} anchor="middle"><Turn at={c1} r={r1 + 34} from={2.5} to={0.75} /></Mark>
      <Mark s="om" on={a} after={<> ÷ {<Ik />}</>} at={[c2[0], c2[1] - 66]} anchor="middle"><Turn at={c2} r={r2 * 0.5} from={0.6} to={2.5} /></Mark>
      <Mark s="ik" on={a} after={` = ${n} ÷ ${TEETH} ≈ ${(n / TEETH).toFixed(1)}`} at={[360, 572]} anchor="middle" />

      <Show on={b}>
        <rect className="solid" x={40} y={y1 - 44} width={88} height={88} /><text x={84} y={y1 + 7} textAnchor="middle" className="on">发动机</text><path className="shaftline" d={line([128, y1], [gx, y1])} /><path className="shaftline" d={line([gx, y2], [wx - 58, y2])} />
        <rect className="gearb" x={gx - 13} y={y1 - small} width={26} height={small * 2} /><rect className="gearb" x={gx - 13} y={y1 + small} width={26} height={(y2 - y1 - small) * 2} />
        <circle className="tyre" cx={wx} cy={y2} r={ground - y2} /><circle className="face" cx={wx} cy={y2} r={50} /><path className="face" d={`${line([wx - 50, y2 - 16], [wx - 50, y2 + 16], [wx - 72, y2 + 8], [wx - 72, y2 - 8])}Z`} /><circle className="dot" cx={wx} cy={y2} r={4} /><path className="ground" d={line([350, ground], [710, ground])} />
      </Show>
      <Mark s="om" on={b} at={[182, y1 - 22]} anchor="middle" />
      <Mark s="om" on={b} at={[314, y2 - 22]} anchor="middle" after={<> ÷ <Ik /></>} />
      <Mark s="ik" on={b} at={[gx - 30, y2 + 8]} anchor="end" say="这一对" />
      <Mark s="if" on={b} at={[wx, y2 - 76]} anchor="middle" say="最后一级" />
      <Mark s="rw" on={b} at={[wx + 12, y2 + 116]}><Span from={[wx, y2]} to={[wx, ground]} /></Mark>
      <Mark s="v" on={b} at={[wx + 60, 56]}><Vec from={[wx + 50, 50]} to={[wx - 70, 50]} /></Mark>
      <Mark s="v" on={b} before="后轮每秒转 " after={<> ÷ <L s="rw" /></>} at={[wx + 150, 500]} anchor="end" />
      <Show on={b}><text className="dim" x={wx + 150} y={544} textAnchor="end">单位 rad/s</text></Show>
    </Art>
  );
}
const L = ({ s }: { s: "rw" | "ik" }) => <Letter s={`gearbox/${s}`} />, Ik = () => <L s="ik" />;

/** place：扭矩曲线变成推力曲线，高几倍就窄几倍；再看它碰着的那条双曲线 */
export function Place() {
  const a = step(0), b = step(1), g = map([0, 300], [0, 20e3], 500, 60), one = STOCK_BOX[0]!, three = STOCK_BOX[2]!, i = map([0, 8000], [0, 700], 216, 92, 440, 690), top = (tip: number) => curveOf(tip).reduce((p, q) => (q[1] > p[1] ? q : p)), t1 = top(one), t3 = top(three), hit = (tip: number) => (tip * peakRpm()) / REDLINE, v3 = hit(three), f3 = push(three, v3), at = 118, ft = push(three, at);
  return (
    <Art label="同一条扭矩曲线，在一挡变成又高又窄的推力曲线，在三挡变成又矮又宽的。六个挡的推力曲线都碰着同一条双曲线">
      <Axes g={g} xs={FEW} ys={[0, 5e3, 10e3, 15e3]} name={ROAD} side="后轮推力（kN）" sayY={k0} />
      <Show on={a}>
        <path className="line soft" d={g.at(curveOf(one))} /><path className="line b" d={g.at(curveOf(three))} /><text x={g.X(38)} y={g.Y(t1[1]) - 14}>1 挡</text><text x={g.X(82)} y={g.Y(t3[1]) + 40} textAnchor="middle">3 挡</text>
        <path className="thin" d={line([440, 92], [440, 216], [690, 216])} /><path className="line" d={i.draw(torqueAt, 1500, REDLINE)} />
      </Show>
      <Mark s="M" on={a} at={[440, 74]} say="发动机的扭矩" />
      <Mark s="om" on={a} at={[690, 250]} anchor="end" before="发动机转速 "><Vec className="soft" from={[440, 216]} to={[i.X(4300), 216]} /></Mark>
      <Mark s="X" on={a} at={[g.X(at) + 10, g.Y(ft / 2) + 8]} say="这个车速推多少"><Span from={[g.X(at), g.Y(0)]} to={[g.X(at), g.Y(ft)]} /></Mark>
      <Mark s="v" on={a} at={[g.X(at) - 10, g.Y(0) - 14]} anchor="end" />
      <Show on={b}><path className="line" d={g.draw(ceiling, 73, 300)} />{STOCK_BOX.map((tip, k) => <g key={k}><path className={k === 2 ? "line b" : "line soft"} d={g.at(curveOf(tip))} /><circle className="here" cx={g.X(hit(tip))} cy={g.Y(push(tip, hit(tip)))} r={5} /></g>)}
        <path className="span dash" d={line([g.X(0), g.Y(f3)], [g.X(v3), g.Y(f3)], [g.X(v3), g.Y(0)])} /><rect className="good" x={g.X(0)} y={g.Y(f3)} width={g.X(v3) - g.X(0)} height={g.Y(0) - g.Y(f3)} /></Show>
      <Mark s="X" on={b} at={[g.X(0) + 12, g.Y(f3) - 10]} /><Mark s="v" on={b} at={[g.X(v3) + 10, g.Y(0) - 14]} />
      <Mark s="Pw" on={b} at={[g.X(92), g.Y(17e3)]} say="功率一直最大，面积处处一样" before={<><L2 s="X" /> × <L2 s="v" /> = </>} />
      <Mark s="P" on={b} at={[400, 176]} say="发动机"><rect className="front" x={400} y={186} width={280} height={22} /></Mark>
      <Mark s="Pw" on={b} at={[400, 244]} say="地面" after={<> = <L2 s="et" /> <L2 s="P" /></>}><rect className="front" x={400} y={254} width={280 * 0.9} height={22} /></Mark>
      <Mark s="et" on={b} at={[662, 273]} />
    </Art>
  );
}
const L2 = ({ s }: { s: "X" | "v" | "P" | "et" }) => <Letter s={`gearbox/${s}`} />;

const SEEN = Array.from({ length: 405 }, (_, i) => 72 + i * 0.5), SHARE = once(() => SEEN.map((v): P2 => [v, pick(STOCK_BOX, v).share]));
/** left：六个挡接起来，离“功率一直最大”只差几个小缺口 */
export function Left() {
  const f = map([0, 300], [0, 1], 178, 58), g = map([0, 300], [0.9, 1], 500, 260), all = SHARE(), fill = (m: typeof f) => `${m.at(all)}${line([m.X(all.at(-1)![0]), m.Y(1)], [m.X(72), m.Y(1)]).replace("M", "L")}Z`;
  return (
    <Art label="每个车速，变速箱把最大功率的几成送到地面。完整的一格里几乎看不出缺口；放大十倍才看得见五个小坑，每个在换挡的地方">
      <Axes g={f} ys={[0, 0.5, 1]} side="送出最大功率的几成" sayY={(y) => share(y)} /><path className="fillsoft" d={`${f.at(all)}${line([f.X(all.at(-1)![0]), f.Y(0)], [f.X(72), f.Y(0)]).replace("M", "L")}Z`} /><path className="lost" d={fill(f)} /><path className="line" d={f.at(all)} />
      <Axes g={g} xs={FEW} ys={[0.9, 0.95, 1]} name={ROAD} side="只看最上面一成，放大十倍" sayY={(y) => share(y)} /><path className="lost" d={fill(g)} /><path className="line" d={g.at(all)} />
      {[0, 1, 2, 3, 4].map((k) => { const h = hole(STOCK_BOX, k); return <text key={k} className="dim" x={g.X(h.v)} y={g.Y(1 - h.short) + 32} textAnchor="middle">{k + 1}→{k + 2}</text>; })}
    </Art>
  );
}

/** cross：同一个车速，两个挡各让发动机转多快；功率一样大的地方就换 */
export function Cross() {
  const g = map([90, 180], [240, 400], 330, 70), two = STOCK_BOX[1]!, three = STOCK_BOX[2]!, P = (tip: number) => (v: number) => powerAt(rpmIn(tip, v)) / 1e3, h = hole(STOCK_BOX, 1), n = h.rpm, p = P(two)(h.v), top = (tip: number) => (tip * peakRpm()) / REDLINE;
  const Ruler = ({ tip, y, name, lit }: { tip: number; y: number; name: string; lit: boolean }) => <g className="axis"><path className="base" d={line([g.X(Math.max(90, (tip * 4000) / REDLINE)), y], [g.X(Math.min(180, tip)), y])} />{[4000, 5000, 6000, 7000].filter((r) => (tip * r) / REDLINE >= 90).map((r) => <g key={r}><path className="base" d={line([g.X((tip * r) / REDLINE), y - 7], [g.X((tip * r) / REDLINE), y + 7])} />{Math.abs((tip * r) / REDLINE - h.v) > 17 && <text x={g.X((tip * r) / REDLINE)} y={y + 30} textAnchor="middle">{r}</text>}</g>)}<text className={lit ? "red" : undefined} x={g.X(180)} y={y - 12} textAnchor="end">{name}</text></g>;
  return (
    <Art label={`二挡和三挡的功率随车速的变化，在每小时 ${h.v.toFixed(0)} 公里相交。那里二挡让发动机转 ${n.toFixed(0)} 转，三挡只要 ${(n / STEP).toFixed(0)} 转`}>
      <Axes g={g} xs={[100, 120, 140, 160, 180]} ys={[250, 300, 350, 400]} name={ROAD} side="功率（kW，不从零开始）" />
      <path className="line soft" d={g.draw(P(two), 90, two * 0.9999)} /><path className="line b" d={g.draw(P(three), 90, three * 0.9999)} /><text x={g.X(97)} y={g.Y(P(two)(97)) + 26}>2 挡</text><text x={g.X(97) + 24} y={g.Y(P(three)(100)) + 26}>3 挡</text>
      {[two, three].map((tip) => <circle key={tip} className="peakdot" cx={g.X(top(tip))} cy={g.Y(P(tip)(top(tip)))} r={5} />)}
      <Mark s="P" at={[g.X(h.v) + 6, g.Y(p) - 34]} anchor="start" after=" 一样大"><path className="span dash" d={line([g.X(h.v), g.Y(p) - 30], [g.X(h.v), 540])} /><circle className="here" cx={g.X(h.v)} cy={g.Y(p)} r={7} /></Mark>
      <Ruler tip={two} y={428} name="2 挡时的转速" lit={false} /><Ruler tip={three} y={520} name="3 挡时的转速" lit />
      <Mark s="om" at={[g.X(h.v), 458]} anchor="middle" after={` = ${Math.round(n / 10) * 10}`}><circle className="here" cx={g.X(h.v)} cy={428} r={5} /></Mark>
      <Mark s="om" at={[g.X(h.v), 550]} anchor="middle" after={<> ÷ <Letter s="gearbox/sp" /> = {Math.round(n / STEP / 10) * 10}</>}><circle className="here" cx={g.X(h.v)} cy={520} r={5} /></Mark>
      <Mark s="sp" at={[LEFTY, 592]} after={` = ${R2.toFixed(2)} ÷ ${R3.toFixed(2)} ≈ ${STEP.toFixed(2)}`} />
    </Art>
  );
}
const LEFTY = 84;

