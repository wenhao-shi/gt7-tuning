import type { ReactNode } from "react";
import { Art, Letter, line, Show, Span, usePx, Vec, type P2 } from "../../kit/draw.tsx";
import { pct } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { Band, first, HOME, lean, Mark, Mini, of, only, Road, Tags } from "./map.tsx";
import { carOf, cellsOf, lapOf, saved, WAYS, worth, type Set, type Who } from "./model.ts";

const { quote } = kit("choose");
export const PHASE = ["入弯", "弯中", "出弯"], CORNERS3 = ["低速弯", "中速弯", "高速弯"], say = (b: number) => pct(b / 100);
export const signed = (x: number) => (Math.abs(x) < 0.5 ? "0" : `${x > 0 ? "+" : "−"}${Math.abs(x).toFixed(0)}`);

/** 列头：一个弯，亮着的是现在这一段 */
const Bend = ({ x, y, part }: { x: number; y: number; part: number }) => { const q = (a: number): P2 => [x + 14 - 26 * Math.cos(a), y + 12 - 26 * Math.sin(a)], arc = (a: number, b: number) => Array.from({ length: 9 }, (_, i) => q(a + ((b - a) * i) / 8)), road = [[[x - 12, y + 30], ...arc(0, 0.45)], arc(0.45, 1.12), [...arc(1.12, Math.PI / 2), [x + 34, y - 14]]] as P2[][]; return <g>{road.map((p, i) => <path key={i} className={i === part ? "bend lit" : "bend"} d={line(...p)} />)}</g>; };
/** 九格的格子：三种弯一行一种，三个阶段一列一个。格子里画什么由 children 说，(cx, cy) 是格子的正中 */
export function Nine({ x = 0, y, w = 720, h, side = 96, bend = true, names = true, children }: { x?: number; y: number; w?: number; h: number; side?: number; bend?: boolean; names?: boolean; children: (i: number, cx: number, cy: number, wide: number) => ReactNode }) {
  const col = (w - side) / 3;
  return (
    <g>
      {names && PHASE.map((p, i) => <g key={p}>{bend && <Bend x={x + side + col * (i + 0.5) - 42} y={y - 34} part={i} />}<text className="dim" x={x + side + col * (i + 0.5) + (bend ? 6 : 0)} y={y - 16} textAnchor={bend ? "start" : "middle"}>{p}</text></g>)}
      {CORNERS3.map((c, r) => <g key={c}><path className="thin" d={line([x, y + h * r], [x + w, y + h * r])} />{names && <text className="dim" x={x} y={y + h * (r + 0.5) + 6}>{c}</text>}{[0, 1, 2].map((p) => <g key={p}>{children(3 * r + p, x + side + col * (p + 0.5), y + h * (r + 0.5), col)}</g>)}</g>)}
    </g>
  );
}
const TABLE = () => ({ B: [quote("B0"), quote("B1"), quote("B2"), quote("B3"), quote("B4"), quote("B5"), quote("B6"), quote("B7"), quote("B8")], w: [quote("w0"), quote("w1"), quote("w2"), quote("w3"), quote("w4"), quote("w5"), quote("w6"), quote("w7"), quote("w8")] });
/** nine：参考车的九格，加上省下的毫秒落在哪一格 */
export function Cells() {
  const b = cellsOf(carOf()), { B, w } = TABLE();
  return (
    <Art h={600} label={`参考车的九格。${CORNERS3.map((c, r) => PHASE.map((p, i) => `${c}${p} ${B[3 * r + i]}，省 ${w[3 * r + i]} 毫秒`).join("；")).join("；")}`}><NineCars b={b} B={B} w={w} /></Art>
  );
}
function NineCars({ b, B, w }: { b: number[]; B: string[]; w: string[] }) {
  const lift = Math.max(13, 9.5 * usePx());
  return <Nine y={90} h={150}>{(i, x, y) => <g><Mini x={x - 62} y={y} long={96} warn={first(b[i]!)} turn={lean(b[i]!)} /><text x={x - 12} y={y - lift + 7}>{B[i]}</text><text className="dim" x={x - 12} y={y + lift + 9}>{w[i]} 毫秒</text></g>}</Nine>;
}

/** 每个弯省下几毫秒：刹车算进后一个弯，和九格的分法一样 */
export function byCorner(cells: Uint8Array, each: ArrayLike<number>, at = HOME) {
  const out = Array<number>(at.parts.length).fill(0);
  at.parts.forEach((p, k) => { const next = (k + 1) % at.parts.length; for (let i = p.from; i < p.to; i++) out[i >= p.from + p.long && cells[i]! % 3 === 0 ? next : k]! += each[i]!; });
  return out;
}
/** 一根轴的一条：数写在条的后面 */
const Pole = ({ x, y, ms, axle, k }: { x: number; y: number; ms: number; axle: "f" | "r"; k: number }) => <g><rect className={axle === "f" ? "front" : "rear"} x={Math.min(x, x + ms * k)} y={y - 7} width={Math.max(2, Math.abs(ms) * k)} height={14} /><text x={x + Math.max(2, ms * k) + 8} y={y + 6}>{Math.round(ms) < 0 ? signed(ms) : ms.toFixed(0)}</text></g>;
const POLES: P2[] = [[546, 424], [446, 424], [330, 330], [330, 215], [140, 215], [140, 424]];
/** whose：每次只让一根轴的抓地多 1%；然后拿一格讲 g 和 w */
export function Whose() {
  const f = byWhich("front"), r = byWhich("rear"), P = HOME.P, fast = HOME.parts[4]!, a = fast.from + 92, b = fast.from + fast.long - 92, c = P((a + b) / 2), px = usePx();
  return (
    <Art h={600} label={`只让一根轴的抓地多 1%。整圈：前轴 ${f.all.toFixed(0)} 毫秒，后轴 ${signed(r.all)} 毫秒。每个弯：${HOME.parts.map((p, i) => `${p.name} 前 ${f.at[i]!.toFixed(0)}、后 ${signed(r.at[i]!)}`).join("，")}`}>
      <Road at={HOME} /><Show on={only(0)}><Pairs f={f.at} r={r.at} /></Show>
      <Show on={only(1)}><Tags at={HOME} lit={[4]} small />{[3, 4].map((k) => { const p = HOME.parts[k]!; return <Band key={k} at={HOME} from={p.from + 92} to={p.from + p.long - 92} width={12} />; })}<text className="dim" x={c[0] + 62} y={c[1] + 34}>一格：高速弯弯中</text></Show>
      <Mark s="ga" on={only(1)} at={[186, 318]}><rect className="front" x={130} y={300} width={40} height={100} /><rect className="more" x={130} y={286} width={40} height={14} /><Span from={[178, 286]} to={[178, 300]} /></Mark>
      <Show on={only(1)}><text x={150} y={400 + 24 * Math.max(1, px * 0.8)} textAnchor="middle">前轴的极限</text><Vec from={[236, 394]} to={[300, 394]} /></Show>
      <Show on={only(1)}><path className="line a" d={line([316, 384], [570, 384])} /><path className="line b" d={line([316, 400], [532, 400])} /><text className="dim" x={316} y={370}>跑一圈的时间</text></Show>
      <Mark s="wi" on={only(1)} at={[316, 422 + 14 * Math.max(1, px * 0.8)]} before="短了 " after={<> · <Letter s={of("ga")} /> 毫秒</>}><Span from={[532, 412]} to={[570, 412]} /></Mark>
    </Art>
  );
}
const byWhich = (k: "front" | "rear") => { const w = worth(carOf(), k); return { all: w.all, at: byCorner(cellOf(), w.each) }; };
const cellOf = () => lapOf(carOf()).cell;
function Pairs({ f, r }: { f: number[]; r: number[] }) {
  const gap = Math.max(11, 9 * usePx());
  return <g>{HOME.parts.map((p, i) => { const [x, y] = POLES[i]!, k = 1.5; return <g key={i}><text className="dim" x={x} y={y - gap * 2 - 4}>{p.name}</text><Pole x={x} y={y - gap + 4} ms={f[i]!} axle="f" k={k} /><Pole x={x} y={y + gap + 4} ms={r[i]!} axle="r" k={k} /></g>; })}</g>;
}

/** 从正中往两边长的条：右边快了，左边慢了。单位毫秒 */
const Gain = ({ ms, x, y, k, text = true }: { ms: number; x: number; y: number; k: number; text?: boolean }) => <g><path className="mark" d={line([x, y - 22], [x, y + 22])} /><rect className="more" x={ms < 0 ? x + ms * k : x} y={y - 9} width={Math.max(1.5, Math.abs(ms) * k)} height={18} />{text && <text x={ms < 0 ? x + 10 : x - 10} y={y + 6} textAnchor={ms < 0 ? "start" : "end"}>{signed(ms)}</text>}</g>;
/** twist：防倾杆拧到头，九格各快了还是慢了 */
export function Twist() {
  const c = saved(carOf(), carOf(WAYS.shift.set)).cells;
  return (
    <Art h={600} label={`前杆 D1、后杆 D7，和原来比，九格各省几毫秒：${CORNERS3.map((n, r) => PHASE.map((p, i) => `${n}${p} ${signed(c[3 * r + i]!)}`).join("，")).join("；")}`}>
      <text className="dim" x={0} y={560}>← 慢了</text><text className="dim" x={720} y={560} textAnchor="end">快了 →</text>
      <Nine y={90} h={140}>{(i, x, y, w) => <Gain ms={c[i]!} x={x} y={y} k={(w / 2 - 12) / 80} />}</Nine>
    </Art>
  );
}

/** 一格里的箭头：往右是往推头那边，往左是往甩尾那边。点是没有动 */
export const Push = ({ by, x, y, k, most, tone = "b" }: { by: number; x: number; y: number; k: number; most: number; tone?: string }) => { const l = Math.min(most, 10 + Math.abs(by) * k); return Math.abs(by) < 0.055 ? <circle className="still" cx={x} cy={y} r={3} /> : <Vec className={tone} from={[x - (Math.sign(by) * l) / 2, y]} to={[x + (Math.sign(by) * l) / 2, y]} />; };
/** 一张小九格：动一样东西，九格各往哪边走 */
export function Pushes({ x, y, w, h, set, who = "ref", title, under, k = 13 }: { x: number; y: number; w: number; h: number; set: Set; who?: Who; title: string; under?: string; k?: number }) {
  const was = cellsOf(carOf({}, who)), now = cellsOf(carOf(set, who));
  return <g><text x={x} y={y - 42}>{title}</text>{under && <text className="dim" x={x + w} y={y - 42} textAnchor="end">{under}</text>}<Nine x={x} y={y} w={w} h={h} side={0} names={false}>{(i, cx, cy, wide) => <Push by={now[i]! - was[i]!} x={cx} y={cy} k={k} most={wide - 12} />}</Nine>
    {PHASE.map((p, i) => <text key={p} className="dim" x={x + (w / 3) * (i + 0.5)} y={y - 10} textAnchor="middle">{p}</text>)}</g>;
}
export const FOUR: { name: string; set: Set }[] = [{ name: "前下压力 +10%", set: { "aero.f": 110 } }, { name: "加速灵敏 36→5", set: { "diff.accel": 5 } }, { name: "制动 70→68%", set: { "brake.front": 68 } }, { name: "前杆软一档", set: { "arb.f": 2 } }];
/** pushes：四个滑块，各推哪几格 */
export function Four() {
  return (
    <Art h={600} label={FOUR.map(({ name, set }) => { const was = cellsOf(carOf()), now = cellsOf(carOf(set)); return `${name}：${CORNERS3.map((c, r) => PHASE.map((p, i) => `${c}${p} ${pct((now[3 * r + i]! - was[3 * r + i]!) / 100).slice(0, -1)} 点`).join("，")).join("；")}`; }).join("。")}>
      {FOUR.map((f, i) => <g key={f.name}><Pushes x={86 + (i % 2) * 332} y={i < 2 ? 78 : 372} w={296} h={56} set={f.set} title={f.name} /></g>)}
      {[78, 372].map((y) => CORNERS3.map((c, r) => <text key={c + y} className="dim" x={0} y={y + 56 * (r + 0.5) + 6}>{c.slice(0, 2)}</text>))}
      <text className="dim" x={86} y={588}>← 往甩尾</text><text className="dim" x={714} y={588} textAnchor="end">往推头 →</text>
    </Art>
  );
}
