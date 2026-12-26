import { Art, Letter, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { during } from "../../kit/scrub.ts";
import { cog } from "./axes.tsx";
import { APART, FIRST_WIDE, PAIRS } from "./bench.ts";
import { RATIOS, STEEL, TEETH, tooth } from "./model.ts";

/* 一对齿轮互相推多大力，一个齿怎么扛，为什么箱子是这个样子 */
const { Mark } = kit("gearbox"), step = (i: number) => (t: number) => during(t, i), L = ({ s }: { s: "Ft" | "mo" | "ro" | "da" | "ik" }) => <Letter s={`gearbox/${s}`} />, R1 = RATIOS[0]!;

/** 放大的一个齿：宽的一头长在齿轮上。x 是齿根正中，y 是齿根，m 是模数画成几格，往后退的方向画齿宽 */
export const profile = (x: number, y: number, m: number): P2[] => [[x - m, y], [x - 0.42 * m, y - 2.25 * m], [x + 0.42 * m, y - 2.25 * m], [x + m, y]];
export const solid = (x: number, y: number, m: number, back: P2) => { return `${line(...profile(x, y, m))}Z${depth(x, y, m, [0, 0], back)}`; };
/** 一个齿往里伸的那几条边，从 from 画到 to */
export const depth = (x: number, y: number, m: number, from: P2, to: P2) => { const at = ([dx, dy]: P2) => profile(x, y, m).map(([a, b]): P2 => [a + dx, b + dy]), p = at(from), q = at(to); return `${line(p[1]!, q[1]!, q[2]!, p[2]!)}${line(q[2]!, q[3]!, p[3]!)}`; };

/** mesh：两个齿轮各推各的；一个齿当成一头长牢的短梁 */
export function Mesh() {
  const a = step(0), b = step(1), k = 3.8, r1 = (72 / (1 + R1)) * k, r2 = 72 * k - r1, c1: P2 = [300, 90], c2: P2 = [300, 90 + r1 + r2], n = Math.round(TEETH * R1), hit = c1[1] + r1, m = 88, x = 330, y = 340, back: P2 = [120, -76], tip = y - 2.25 * m, sx = 190, sy = 474;
  return (
    <Art label="小齿轮在上，大齿轮在下，在咬合处互相推，力一样大、方向相反。放大的一个齿像一根短梁，力压在齿尖，齿根两面的应力最大">
      <Show on={a}><path className="cog" d={cog(...c2, r2, n, -Math.PI / 2)} /><path className="cog other" d={cog(...c1, r1, TEETH, Math.PI / 2 + Math.PI / TEETH)} /><circle className="dot" cx={c1[0]} cy={c1[1]} r={4} /><circle className="dot" cx={c2[0]} cy={c2[1]} r={4} /></Show>
      <Mark s="M" on={a} at={[c1[0] - r1 - 60, c1[1] - 34]} anchor="end" say="发动机拧它"><Turn at={c1} r={r1 + 24} from={1.9} to={3.5} /></Mark>
      <Mark s="ro" on={a} at={[c1[0] + 12, c1[1] + r1 * 0.6]}><Span from={c1} to={[c1[0], hit]} /></Mark>
      <Mark s="Ft" on={a} at={[c1[0] + 140, hit + 8]} say="推大齿轮"><Vec from={[c1[0], hit]} to={[c1[0] + 130, hit]} /></Mark>
      <Mark s="Ft" on={a} at={[c1[0] - 140, hit + 8]} anchor="end"><Vec className="soft" from={[c1[0], hit]} to={[c1[0] - 130, hit]} /></Mark>
      <Mark s="da" on={a} at={[618, (c1[1] + c2[1]) / 2 + 60]} say="两轴"><path className="span dash" d={line([c1[0] + 8, c1[1]], [606, c1[1]]) + line([c2[0] + 8, c2[1]], [606, c2[1]])} /><Span from={[606, c1[1]]} to={[606, c2[1]]} /></Mark>
      <Show on={a}><text x={c2[0]} y={c2[1] + 38} textAnchor="middle"><L s="da" /> − <L s="ro" /> = <L s="ik" /> <L s="ro" /></text></Show>

      <Show on={b}><path className="cog flatjoin" d={solid(x, y, m, back)} /><path className="ground" d={line([x - m - 70, y], [x - m, y]) + line([x + m, y], [x + m + 30, y])} /></Show>
      <Mark s="Ft" on={b} at={[x - 0.42 * m - 50, tip - 14]} anchor="middle"><Vec from={[x - 0.42 * m - 94, tip + 6]} to={[x - 0.42 * m - 4, tip + 6]} /></Mark>
      <Mark s="ht" on={b} at={[x - m - 62, y - m]} anchor="end" after={<> ≈ 2.25 <L s="mo" /></>}><path className="span dash" d={line([x - 0.42 * m, tip], [x - m - 60, tip])} /><Span from={[x - m - 50, y]} to={[x - m - 50, tip]} /></Mark>
      <Mark s="wt" on={b} at={[x + 0.42 * m + back[0] + 12, tip + back[1] - 14]}><Span from={[x + 0.42 * m, tip - 14]} to={[x + 0.42 * m + back[0], tip + back[1] - 14]} /></Mark>
      <Mark s="tt" on={b} at={[x + m + 14, y + 38]} after={<> ≈ 2 <L s="mo" /></>}><Span from={[x - m, y + 30]} to={[x + m, y + 30]} /></Mark>
      <Show on={b}><path className="span dash" d={line([x - m, y + 40], [x - m, sy]) + line([x + m, y + 40], [x + m, sy])} /><path className="body" d={line([x - m, sy], [x + m, sy])} />{[-1, -0.66, -0.33, 0.33, 0.66, 1].map((u) => <Vec key={u} from={u < 0 ? [x + u * m, sy] : [x + u * m, sy - u * 58]} to={u < 0 ? [x + u * m, sy + u * 58] : [x + u * m, sy]} className={Math.abs(u) === 1 ? "" : "soft"} />)}<text className="dim" x={x + m + 14} y={sy + 34}>另一面被压</text></Show>
      <Mark s="si" on={b} at={[x - m - 12, sy - 26]} anchor="end" say="这一面被拉" />
      <Show on={b}><path className="cog other" d={cog(640, 456, 46, TEETH, 0)} /></Show>
      <Mark s="mo" on={b} at={[704, 552]} anchor="end" before="直径 = 12 "><Span from={[640 - 46, 456]} to={[640 + 46, 456]} /></Mark>
    </Art>
  );
}

const mpa = (x: number) => Math.round(x / 1e7) * 10;
/** widths：这一页开头那只箱子的六对齿轮，和扭矩、钢材怎么改它的宽窄 */
export function Widths() {
  const k = 1430, X = (z: number) => 360 + z * k, up = 104, low = up + APART * k, rows = [{ s: "实验室那只，1 挡", v: tooth(R1).stress }, { s: "实验室那只，6 挡", v: tooth(RATIOS[5]!).stress }, { s: "上面这只，每个挡", v: tooth(R1, APART, FIRST_WIDE).stress }], y0 = 446, B = (v: number) => 292 + (v / 2.2e9) * 330;
  return (
    <Art label={`从侧面看的箱子，两轴相距 ${APART * 1e3} 毫米，六对齿轮从一挡到六挡一个比一个窄。实验室那只的一挡齿根 ${mpa(rows[0]!.v)} 兆帕，上面这只 ${mpa(rows[2]!.v)}，好钢的上限 ${mpa(STEEL)}`}>
      <path className="shaftline" d={line([92, up], [628, up]) + line([92, low], [628, low])} />
      {PAIRS.map((p, i) => <g key={i}><rect className="gearb" x={X(p.z - p.wide / 2)} y={up - p.a * k} width={p.wide * k} height={2 * p.a * k} /><rect className="gearb" x={X(p.z - p.wide / 2)} y={low - p.b * k} width={p.wide * k} height={2 * p.b * k} /><text x={X(p.z)} y={low + 146} textAnchor="middle">{i + 1}</text></g>)}
      <Mark s="da" at={[652, (up + low) / 2 + 6]}><Span from={[640, up]} to={[640, low]} /></Mark>
      <Mark s="wt" anchor="middle" at={[X(PAIRS[0]!.z), up - 64]}><Span from={[X(PAIRS[0]!.z - PAIRS[0]!.wide / 2), up - 50]} to={[X(PAIRS[0]!.z + PAIRS[0]!.wide / 2), up - 50]} /></Mark>
      {rows.map(({ s, v }, i) => <g key={s}><text x={280} y={y0 + i * 44 + 17} textAnchor="end">{s}</text><rect className={v > STEEL * 1.01 ? "bar over" : "front"} x={B(0)} y={y0 + i * 44} width={B(v) - B(0)} height={22} /><text x={B(v) + 10} y={y0 + i * 44 + 17}>{mpa(v)}</text></g>)}
      <Mark s="si" at={[B(STEEL), 592]} anchor="middle" before="好钢的上限 " after={` = ${mpa(STEEL)} MPa`}><path className="line" d={line([B(STEEL), y0 - 10], [B(STEEL), 562])} /></Mark>
    </Art>
  );
}
