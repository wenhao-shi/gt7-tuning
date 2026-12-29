import { Art, Letter, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { pct, pts, radian, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { during } from "../../kit/scrub.ts";
import { balance } from "../../model/car.ts";
import { at as stock } from "../../model/gap.ts";
import { REF, TYRE } from "../../model/reference.ts";
import { Axes, Car, Limits, LF, LR, Mark, of, Piece, plot, Way } from "./car.tsx";
import { coastEdge, edge, ends, spare, wheels } from "./drive.ts";
import { atExit, atSteady, why } from "./exit.ts";
import { airDrag, dragArea, termFor } from "./model.ts";
import { after, before, byAngle, EASED, real, small, softer, stages, top } from "./numbers.ts";

const { quote } = kit("tyre"), only = (from: number, to = from) => (t: number) => during(t, from, to), n0 = (x: number) => x.toFixed(0);

/** 从左边看的车，车头朝左。脚下 y 是地面，x 是重心的位置，k 是一米几格 */
const Side = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g>
    <path className="body solid" d={`M${x - 2.35 * k} ${y - 0.2 * k}Q${x - 2.35 * k} ${y - 0.62 * k} ${x - 1.7 * k} ${y - 0.72 * k}L${x - 0.75 * k} ${y - 0.85 * k}Q${x - 0.2 * k} ${y - 1.25 * k} ${x + 0.35 * k} ${y - 1.24 * k}Q${x + 1 * k} ${y - 1.2 * k} ${x + 1.55 * k} ${y - 0.9 * k}L${x + 2.15 * k} ${y - 0.86 * k}V${y - 0.2 * k}Z`} />
    {[-LF, LR].map((a) => <circle key={a} className="tyre" cx={x + a * k} cy={y - 0.33 * k} r={0.33 * k} />)}<path className="thin tied" d={line([x - 2.7 * k, y], [x + 2.6 * k, y])} />
  </g>
);

/** scrub：一个斜着滚的前轮；空气；整辆车往前和往后的力 */
export function Scrub() {
  const A = radian(22), C: P2 = [430, 250], F: P2 = [C[0] - 250 * Math.cos(A), C[1] + 250 * Math.sin(A)], nose = (r: number): P2 => [C[0] - r * Math.sin(A), C[1] - r * Math.cos(A)];
  const K = 88, O: P2 = [390, 310], tr = radian(12), tf = radian(20), front: P2 = [O[0] - LF * K * Math.sin(tr), O[1] - LF * K * Math.cos(tr)], back: P2 = [O[0] + LR * K * Math.sin(tr), O[1] + LR * K * Math.cos(tr)];
  const pull = (p: P2, a: number, len: number): P2 => [p[0] - len * Math.cos(a), p[1] + len * Math.sin(a)], ff = pull(front, tf, 210), fr = pull(back, tr, 230), push: P2 = [back[0] - 170 * Math.sin(tr), back[1] - 170 * Math.cos(tr)];
  return (
    <Art label="一个斜着滚的前轮，侧向力垂直于轮子，有一份朝后；空气也往后拖；整辆车靠两个后轮往前推来抵消">
      <Show on={only(0)}><Way />
        <rect className="tyre" x={C[0] - 48} y={C[1] - 125} width={96} height={250} rx={28} transform={`rotate(-22 ${C[0]} ${C[1]})`} />
        <path className="span dash" d={line(C, nose(225))} /><text x={nose(225)[0] - 8} y={nose(225)[1] - 2} textAnchor="end">轮子朝着的方向</text><Vec className="soft" from={C} to={[C[0], 50]} /><text x={C[0] + 14} y={62} className="dim">真正走的方向</text>
        <path className="span dash" d={line([F[0], C[1]], F, [C[0], F[1]])} /><path className="span dash" d={line(C, [F[0], C[1]])} />
      </Show>
      <Mark s="al" on={only(0)} anchor="middle" at={[C[0] - 34, 72]}><Turn at={C} r={160} from={Math.PI / 2} to={Math.PI / 2 + A} /></Mark>
      <Mark s="F" on={only(0)} at={[F[0] - 10, F[1] + 36]} say="侧向力，垂直于轮子"><Vec from={C} to={F} /></Mark>
      <Mark s="Fd" on={only(0)} at={[C[0] + 60, C[1] + 170]} before="拖拽 " after={<> = <Letter s={of("F")} /> sin <Letter s={of("al")} /></>}><Vec className="b" from={C} to={[C[0], F[1]]} /></Mark>

      <Show on={only(1)}><Side x={400} y={330} k={104} />{[150, 205, 260].map((y) => <Vec key={y} className="soft" from={[20, y]} to={[110, y]} />)}</Show>
      <Mark s="v" on={only(1)} at={[20, 122]} before="空气迎面来 " /><Mark s="Fa" on={only(1)} at={[480, 150]} say="整辆车的，朝后"><Vec className="b" from={[400, 180]} to={[560, 180]} /></Mark>
      <Mark s="ra" on={only(1)} at={[130, 446]} say="1 m³ 空气有多重"><path className="cube" d={line([50, 420], [100, 420], [100, 470], [50, 470], [50, 420], [68, 402], [118, 402], [100, 420]) + line([118, 402], [118, 452], [100, 470])} /></Mark>
      <Mark s="Ad" on={only(1)} at={[50, 550]} after={<> = <Letter s={of("Fa")} /> ÷ ½ <Letter s={of("ra")} /> <Letter s={of("v")} />²</>} />

      <Show on={only(2)}><Way /><Car at={O} k={K} turn={12} steer={8} dot={false} />
        {([[front, tf, ff], [back, tr, fr]] as [P2, number, P2][]).map(([p, a, f]) => <g key={p[1]}><path className="span dash" d={line(p, [f[0], p[1]])} /><Vec className="b" from={[f[0], p[1]]} to={f} /><path className="span dash" d={line(p, [p[0], p[1] - 140])} />{a === tf && <path className="span dash" d={line(p, [p[0] - 140 * Math.sin(a), p[1] - 140 * Math.cos(a)])} />}</g>)}
      </Show>
      <Mark s="Ff" on={only(2)} anchor="end" at={[ff[0] + 70, ff[1] + 30]} say="两个前轮一共"><Vec from={front} to={ff} /></Mark><Mark s="Fr" on={only(2)} anchor="end" at={[fr[0] + 60, fr[1] + 38]} say="两个后轮一共"><Vec from={back} to={fr} /></Mark>
      <Mark s="alf" on={only(2)} anchor="middle" at={[front[0] - 24, front[1] - 146]}><Turn at={front} r={120} from={Math.PI / 2} to={Math.PI / 2 + tf} /></Mark><Mark s="alr" on={only(2)} at={[back[0] + 8, back[1] - 128]}><Turn at={back} r={120} from={Math.PI / 2} to={Math.PI / 2 + tr} /></Mark>
      <Mark s="P" on={only(2)} anchor="end" at={[push[0] - 12, push[1] + 44]}><Vec from={back} to={push} /></Mark><Mark s="Fa" on={only(2)} at={[566, 300]} say="空气"><Vec className="b" from={[550, 250]} to={[550, 330]} /></Mark>
    </Art>
  );
}

/** product：前轴的拖拽是一块面积 */
export function Product() {
  const a = wheels(1), b = wheels(1.3), O: P2 = [150, 490], kx = 470 / b.Ff, ky = 340 / Math.sin(b.alf), box = (w: typeof a): [number, number] => [w.Ff * kx, Math.sin(w.alf) * ky], [aw, ah] = box(a), [bw, bh] = box(b);
  return (
    <Art label={`前轴：横向 1.0 g 时拖拽 ${n0(a.front)} 牛，1.3 g 时 ${n0(b.front)} 牛。宽只多三成，高差不多翻倍`}>
      <rect className="area now" x={O[0]} y={O[1] - bh} width={bw} height={bh} /><rect className="line b" x={O[0]} y={O[1] - bh} width={bw} height={bh} /><rect className="line a" x={O[0]} y={O[1] - ah} width={aw} height={ah} />
      <text x={O[0] + 16} y={O[1] - bh + 36}>1.3 g：拖拽 {n0(b.front)} N</text><text x={O[0] + 16} y={O[1] - ah + 36}>1.0 g：拖拽 {n0(a.front)} N</text>
      <Mark s="Ff" anchor="middle" at={[O[0] + bw / 2, O[1] + 54]} before="宽：" after={`，多 ${share(b.Ff / a.Ff - 1)}`}><Span from={[O[0], O[1] + 18]} to={[O[0] + bw, O[1] + 18]} /></Mark>
      <Mark s="alf" at={[20, O[1] - bh - 30]} before="高：sin " after={`，是 ${(Math.sin(b.alf) / Math.sin(a.alf)).toFixed(1)} 倍`}><Span from={[O[0] - 20, O[1]]} to={[O[0] - 20, O[1] - bh]} /></Mark>
    </Art>
  );
}

/** soft：用满的角度从 5° 到 9°；不省略角度以后的平衡 */
export function Soft() {
  const X = (d: number) => 100 + ((d - 4.5) / 5) * 570, Y = (v: number) => 90 - v * 100 * 56, B = (v: number) => 90 + (v * 100 + 1) * 72, rows = [["推车之前", balance(before()), "a"], ["小模型", balance(after()), ""], ["角度全带进去", real().r / real().f - 1, "b"]] as const;
  return (
    <Art label="全部滑动的角度从 5 度到 9 度，推车让平衡往转向过度多走 2.9 到 6.4 个点；不省略角度时平衡大约多 1 个点">
      <Show on={only(0)}>
        <Axes x={[100, 680]} y={[482, 90]} xs={[5, 6, 7, 8, 9].map((d) => [X(d), `${d}°`])} ys={[0, 2, 4, 6].map((v) => [Y(-v / 100), v ? `−${v}` : "0"])} side="推车让平衡变几个点" />
        <path className="line" d={plot((d) => [X(d), Y(byAngle(d))], 5, 9, 8)} />{[5, 8, 9].map((d) => <g key={d}><circle className="here" cx={X(d)} cy={Y(byAngle(d))} r={7} /><text x={X(d) + 14} y={Y(byAngle(d)) + (d === 9 ? 8 : -14)}>{d === 8 ? "本书用的 " : ""}{pts(byAngle(d))}</text></g>)}
        <text x={120} y={462} className="dim">越往下越偏甩尾</text>
      </Show>
      <Mark s="as" on={only(0)} anchor="end" at={[680, 548]} before="斜到 " after=" 才全部在滑" />
      <Show on={only(1)}>
        <g className="axis">{[0, 2, 4, 6].map((v) => <g key={v}><path d={line([B(v / 100), 100], [B(v / 100), 430])} /><text x={B(v / 100)} y={462} textAnchor="middle">{v ? `+${v}%` : "0"}</text></g>)}<path className="base" d={line([B(-0.01), 430], [B(0.07), 430])} /></g>
        <path className="mark" d={line([B(0), 80], [B(0), 430])} /><text x={B(0)} y={62} textAnchor="middle" className="dim">两头一起</text><text x={B(0.07)} y={62} textAnchor="end" className="dim">车头先滑 →</text>
        {rows.map(([name, v, tone], i) => { const y = 150 + i * 100; return <g key={name}><path className="thin" d={line([B(0), y], [B(v), y])} /><path className={`line ${tone}`} d={line([B(v), y - 24], [B(v), y + 24])} /><text x={i ? B(v) + 14 : B(v) - 14} y={y + 7} textAnchor={i ? "start" : "end"}>{name} {pct(v)}</text></g>; })}
      </Show>
      <Mark s="B" on={only(1)} anchor="end" at={[B(0.07), 508]} before="平衡 " />
    </Art>
  );
}

/** pitch：加速时载荷从前轴搬到后轴 */
export function Pitch() {
  const k = 128, x = 365, y = 330, f = x - LF * k, r = x + LR * k, up = y - REF.cgHeight * k;
  return (
    <Art label="从侧面看，车往左加速：推力在地面，重心离地 h，前轴少压 Δx，后轴多压 Δx，前后轮相隔轴距 L">
      <Side x={x} y={y} k={k} /><circle className="dot" cx={x} cy={up} r={7} />
      <Mark s="ax" at={[x - 190, up - 104]} say="车往这边加速"><Vec from={[x - 90, up - 76]} to={[x - 200, up - 76]} /></Mark>
      <Mark s="h" at={[x + 34, up + 38]}><path className="span dash" d={line([x, up], [x + 28, up])} /><Span from={[x + 20, up]} to={[x + 20, y]} /></Mark>
      <Mark s="m" anchor="end" at={[r - 16, y + 48]} before="推力 " after={<Letter s={of("ax")} />}><Vec from={[r, y + 12]} to={[r - 150, y + 12]} /></Mark>
      <Mark s="Dx" at={[f - 100, y + 122]} before="少压 "><Vec className="b" from={[f, y + 24]} to={[f, y + 88]} /></Mark><Mark s="Dx" at={[r - 30, y + 122]} before="多压 "><Vec className="b" from={[r, y + 88]} to={[r, y + 24]} /></Mark>
      <Mark s="L" anchor="middle" at={[(f + r) / 2, y + 196]} say="前后车轮中心相隔"><Span from={[f, y + 158]} to={[r, y + 158]} /></Mark>
    </Art>
  );
}

/** trade：两次各让出 5%，换来的加速 */
export function Trade() {
  const X = (a: number) => 100 + a * 1400, Y = (n: number) => 480 - (n - 1.15) * 1700, steps = [top(), EASED(), 0.9 * top()], gain = [0, ...steps.slice(1).map((n) => spare(n))];
  return (
    <Art label={`横向让出 5%，换来 ${quote("gain")} 的加速；再让 5%，只多换来 ${quote("gain2")}`}>
      <Axes x={[100, 680]} y={[480, 90]} xs={[0, 0.1, 0.2, 0.3, 0.4].map((a) => [X(a), String(a)])} ys={[1.2, 1.3].map((n) => [Y(n), n.toFixed(1)])} name="向前的加速度（g）" side="横向加速度（g）" />
      <path className="line soft" d={plot((a) => [X(a), Y(ends(a).f)], 0, 0.41, 30)} /><path className="line" d={plot((a) => [X(a), Y(ends(a).r)], 0, 0.315, 40)} />
      <text x={X(0.41)} y={Y(ends(0.3).f) - 14} textAnchor="end" className="dim">前轴用满</text><text x={X(0.315)} y={Y(1.165)}>后轴用满</text>
      {[1, 2].map((i) => <g key={i}><path className="span dash" d={line([X(gain[i - 1]!), Y(steps[i - 1]!)], [X(gain[i - 1]!), Y(steps[i]!)])} /><Vec className="b" from={[X(gain[i - 1]!), Y(steps[i]!)]} to={[X(gain[i]!), Y(steps[i]!)]} /><text x={X(gain[i - 1]!) + (i === 1 ? 14 : -8)} y={Y(steps[i]!) + 34} textAnchor={i === 1 ? "start" : "end"}>{i === 1 ? `换来 ${quote("gain")}` : `再换 ${quote("gain2")}`}</text></g>)}
      <circle className="was" cx={X(0)} cy={Y(top())} r={7} /><text x={X(0) + 18} y={Y(top()) - 36}>不加速时的极限</text>
    </Art>
  );
}

const CAUSES = [["slipDrag", "后轮还要推车"], ["slant", "车头和车轮斜着"], ["pedal", "加速"], ["airDrag", "空气阻力"], ["yaw", "车头要停下转动"], ["diff", "差速器"], ["downforce", "下压力"]] as const;
/** 从零线往两边伸的几条，名字写在条的上面 */
function Bars({ label, from, to, sides, rows, gap }: { label: string; from: number; to: number; sides: [string, string]; rows: { name: string; v: number; say: string; hot?: boolean }[]; /** 每行多高 */ gap: number }) {
  const X = (v: number) => 20 + ((v - from) / (to - from)) * 680, top = 60;
  return (
    <Art h={top + rows.length * gap + 20} label={label}>
      <text x={X(0) - 12} y={26} textAnchor="end" className="dim">← {sides[0]}</text><text x={X(0) + 12} y={26} className="dim">{sides[1]} →</text><path className="mark" d={line([X(0), 40], [X(0), top + rows.length * gap])} />
      {rows.map(({ name, v, say, hot }, i) => { const y = top + i * gap, left = v < 0; return <g key={name}><text x={X(0) + (left ? -10 : 10)} y={y + 22} textAnchor={left ? "end" : "start"}>{name}<tspan dx={14}>{say}</tspan></text><Piece x={Math.min(X(0), X(v))} y={y + 34} w={Math.abs(X(v) - X(0))} h={26} tone={hot ? "b" : "dark"} /></g>; })}
    </Art>
  );
}
/** exit：出弯那一格，每次关掉一件事 */
export const Exit = () => <Bars label="实验室的中速弯出弯，每件事让平衡变几个百分点" from={-0.17} to={0.11} gap={74} sides={["甩尾", "推头"]} rows={CAUSES.map(([id, name], i) => ({ name, v: why()[id], say: pts(why()[id]), hot: ["slipDrag", "pedal", "airDrag"].includes(id) }))} />;

/** leave：匀速和出弯，后轴都用满时要推多少、侧面亏多少 */
export function Leave() {
  const e = atExit(), s = atSteady(), air = airDrag(dragArea(stock()), s.v2), k = 640 / e.total, b = 640 / e.total;
  const bar = (y: number, parts: [number, string][]) => { let x = 40; return parts.map(([v, tone]) => { const at = x; x += v * k; return <Piece key={tone} x={at} y={y} w={v * k - 2} h={48} tone={tone} />; }); }, end = 40 + (e.scrub + e.air) * k;
  return (
    <Art label={`匀速用满时后轮推 ${n0(s.total)} 牛，出弯推 ${n0(e.total)} 牛，其中加速占一半；侧面少掉的从 ${n0(s.lost)} 牛变成 ${n0(e.lost)} 牛`}>
      <text x={40} y={50}>匀速，后轮要推 {n0(s.total)} N</text>{bar(66, [[s.total - air, ""], [air, "pale"]])}
      <text x={40} y={172}>出弯，要推 {n0(e.total)} N</text>{bar(188, [[e.scrub, ""], [e.air, "pale"], [e.speedUp, "b"]])}
      <text x={40} y={270} className="dim">轮胎拖拽</text><text x={end - 6} y={270} textAnchor="end" className="dim">空气</text><text x={680} y={270} textAnchor="end">加速</text>
      <path className="base" d={line([40, 330], [680, 330])} />
      <text x={40} y={388}>匀速，侧面少掉 {n0(s.lost)} N</text><Piece x={40} y={402} w={s.lost * b} h={34} tone="dark" /><text x={40} y={494}>出弯，侧面少掉 {n0(e.lost)} N</text><Piece x={40} y={508} w={e.lost * b} h={34} tone="b" />
    </Art>
  );
}

/** coast：松开油门以后，两根轴的极限 */
export const Coast = () => (
  <Art label="匀速变成整脚松油门：前轴的极限高了一大截，后轴只高一点，变成后轴先用满">
    <Limits top={110} from={1.32} to={1.45} marks={[1.35, 1.4, 1.45]} rows={[{ id: "nf", name: "前轴", was: edge(0, "f"), now: coastEdge("f") }, { id: "nr", name: "后轴", was: edge(0, "r"), now: coastEdge("r") }]} />
    <text x={0} y={480} className="dim">蓝虚线：匀速</text><text x={0} y={516} className="dim">红线：整脚松油门</text>
  </Art>
);

/** knobs：中速弯的三段，原始和调过以后 */
export function Knobs() {
  const all = stages(), xs = [140, 320, 490], Y = (v: number) => 260 - v * 1250, when = ["entry", "mid", "exit"] as const, trail = (s: (typeof all)["stock"]) => line(...when.map((w, i): P2 => [xs[i]!, Y(s[w])]));
  const curve = (key: "best" | "lock" | "wing", on: number, name: string, shift: [number, number, number], names: [number, number]) => { const s = all[key], said = { best: [quote("bestIn"), quote("bestMid"), quote("bestOut")], lock: [quote("lockIn"), quote("lockMid"), quote("lockOut")], wing: [quote("wingIn"), quote("wingMid"), quote("wingOut")] }; return <Show on={only(on)}><path className="line b" d={trail(s)} />{when.map((w, i) => <g key={w}><circle className="now" cx={xs[i]} cy={Y(s[w])} r={6} />{(on === 0 || key === "wing" || i === 2) && <text x={xs[i]! + [0, 8, 12][i]!} y={Y(s[w]) + shift[i]!} textAnchor={i ? "start" : "middle"}>{said[key][i]}{i === 2 && on === 1 && (key === "lock" ? " 差速器" : " 下压力")}</text>}</g>)}{name && <text x={names[0]} y={names[1]}>{name}</text>}</Show>; };
  return (
    <Art label="中速弯入弯、弯中、出弯的平衡，原始是蓝虚线，调过以后是红线">
      <g className="axis">{when.map((w, i) => <path key={w} d={line([xs[i]!, 90], [xs[i]!, 530])} />)}<path className="base" d={line([80, Y(0)], [690, Y(0)])} /></g>
      {["入弯", "弯中", "出弯"].map((t, i) => <text key={t} x={xs[i]} y={70} textAnchor="middle">{t}</text>)}<text x={700} y={Y(0) - 14} textAnchor="end" className="dim">推头 ↑</text><text x={700} y={Y(0) + 34} textAnchor="end" className="dim">甩尾 ↓</text>
      {curve("best", 0, "弹簧和防倾杆到头", [-18, -18, -10], [230, 112])}{curve("lock", 1, "", [0, 0, -14], [0, 0])}{curve("wing", 1, "", [-18, -24, 34], [0, 0])}
      <path className="line a" d={trail(all.stock)} />{when.map((w, i) => <g key={w}><circle className="was" cx={xs[i]} cy={Y(all.stock[w])} r={6} /><text className="blue" x={xs[i]! - 14} y={Y(all.stock[w]) + (i === 1 ? 30 : 8)} textAnchor="end">{[quote("stockIn"), quote("stockMid"), quote("mid")][i]}</text></g>)}
    </Art>
  );
}

/** other：换轮胎、换驱动轮以后的平衡 */
export const Other = () => <Bars label="同一个小模型的平衡：后轮推、换更软的轮胎、改成前轮推" from={-0.035} to={0.18} gap={120} sides={["甩尾", "推头"]} rows={([["后轮推，原来的轮胎", balance(after())], ["后轮推，更软的轮胎", balance(softer())], ["前轮推", balance(small(termFor(TYRE.full, "f")))]] as const).map(([name, v], i) => ({ name, v, say: pct(v), hot: i === 2 }))} />;
