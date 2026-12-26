import { createContext, useContext, type ReactNode } from "react";
import { At } from "../../kit/Beside.tsx";
import { A, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play } from "../../kit/Play.tsx";
import { during, makeScrub, since, until, type Scrub } from "../../kit/scrub.ts";
import { pushRolled } from "./model.ts";

/*
 * 从车后面看一根轴。整车往左转，所以右边的车轮在外侧，侧向力都朝左。
 * 几张图用同一套位置。摆臂的斜度画得比真的大：真的 η 是 0.053，这里是 0.26，不然连线几乎贴着地。
 */
const { Mark } = kit("links"), CX = 360, HALF = 220, GROUND = 400;
/** 离接地点往车内 across、离地 up，都是格子数。s 是 1 时右边（外侧），−1 时左边（内侧） */
export const at = (s: number, across: number, up: number): P2 => [CX + s * (HALF - across), GROUND - up];
export const FAR = 500, HIGH = 130, ETA = HIGH / FAR, HC = HALF * ETA;
export const LOW = { ball: [26, HIGH], pivot: [142, HIGH] } as const, UP = { ball: [34, 232], pivot: [111, 232 - ((232 - HIGH) / (FAR - 34)) * 77] } as const;
type Num = (t: number) => number;
const HULL: P2[] = [[-84, 104], [-84, 150], [-114, 200], [-128, 268], [-96, 280], [-68, 344], [-52, 354], [52, 354], [68, 344], [96, 280], [128, 268], [114, 200], [84, 150], [84, 104]];
const Ground = ({ from = 40, to = 680 }: { from?: number; to?: number }) => <path className="thin" d={line([from, GROUND], [to, GROUND])} />;
const Body = () => <path className="body solid" d={`${line(...HULL.map(([x, up]): P2 => [CX + x, GROUND - up]))}Z`} />;

/** 绕 O 转过 turn（弧度）以后，这一点在哪里 */
const about = (s: number, [across, up]: readonly [number, number], turn: number): P2 => {
  const [x, y] = at(s, across, up), [ox, oy] = at(s, FAR, HIGH), c = Math.cos(turn), k = -s * Math.sin(turn), dx = x - ox, dy = y - oy;
  return [ox + dx * c - dy * k, oy + dx * k + dy * c];
};
/** 一侧的车轮和两根摆臂。turn 是车轮绕 O 转过多少 */
function Side({ s, turn = () => 0, quiet }: { s: 1 | -1; turn?: Num; quiet?: boolean }) {
  const box: P2[] = [[-26, 4], [-26, 286], [-18, 294], [18, 294], [26, 286], [26, 4], [22, 0], [-22, 0]];
  return (
    <>
      <A className="tyre" d={(t: number) => `${line(...box.map((p) => about(s, p, turn(t))))}Z`} />
      {[LOW, UP].map((arm, i) => <g key={i}><A className={quiet ? "arm quiet" : "arm"} d={(t: number) => line(about(s, arm.ball, turn(t)), at(s, arm.pivot[0], arm.pivot[1]))} />
        <A as="circle" className="joint" cx={(t: number) => about(s, arm.ball, turn(t))[0]} cy={(t: number) => about(s, arm.ball, turn(t))[1]} r={5} /><circle className="joint" cx={at(s, arm.pivot[0], arm.pivot[1])[0]} cy={at(s, arm.pivot[0], arm.pivot[1])[1]} r={5} /></g>)}
    </>
  );
}
/** 两根摆臂的延长线，在 O 相交 */
const Reach = ({ s }: { s: 1 | -1 }) => <path className="reach" d={line(at(s, ...LOW.pivot), at(s, FAR, HIGH)) + line(at(s, ...UP.pivot), at(s, FAR, HIGH))} />;
const Dot = ({ p }: { p: P2 }) => <circle className="here" cx={p[0]} cy={p[1]} r={7} />;
/** 地面，和高度往哪边量 */
const Zero = ({ x = 44, anchor = "start" }: { x?: number; anchor?: "start" | "end" }) => <text x={x} y={GROUND + 34} textAnchor={anchor} className="dim">地面是 0</text>;

/** Play 里面要同时看两样：读到第几屏，和放到第几秒 */
const StepOf = createContext<Scrub>(makeScrub());
export const WithStep = ({ children }: { children: ReactNode }) => <StepOf value={useContext(At)}>{children}</StepOf>;

/** point：车轮此刻绕着 O 转；再从接地点量 O 在哪里，接地点往外挪多少 */
export function Point() {
  return (
    <Play name="车轮上下走" length={2} rest={0.5} hold={0} steps={[0]}><InTime><PointArt /></InTime></Play>
  );
}
/** 时间让车轮上下走，读到第二屏就停回原位 */
function PointArt() {
  // InTime 里面的 At 是钟；读到第几屏由外面的 Steps 传进来
  const step = useContext(StepOf), one: Num = () => until(step.t, 0), two: Num = () => since(step.t, 1), turn: Num = (t) => 0.085 * Math.sin(Math.PI * t) * until(step.t, 0);
  const O = at(1, FAR, HIGH), foot = at(1, 0, 0), ring = (p: readonly [number, number]) => line(...Array.from({ length: 17 }, (_, i) => about(1, p, (i / 8 - 1) * 0.13)));
  return (
    <Art label="从车后面看右侧车轮。两根摆臂的延长线交于 O，车轮上下走时，两个球头和接地点都绕着 O 走圆弧。O 离接地点 x_O 远、y_O 高；接地点每升高 1，往外挪 η">
      <Ground /><Body /><Side s={1} turn={turn} /><Reach s={1} />
      <path className="line soft" d={line(foot, O)} />
      <Show on={one}>{[LOW.ball, UP.ball, [0, 0] as const].map((p, i) => <path key={i} className="line faint" d={ring(p)} />)}
        <A as="circle" className="here" cx={(t: number) => about(1, [0, 0], turn(t))[0]} cy={(t: number) => about(1, [0, 0], turn(t))[1]} r={6} />
        <text x={foot[0] + 40} y={foot[1] + 26} textAnchor="middle">接地点</text></Show>
      <Dot p={O} />
      <Mark s="O" on={one} at={[O[0] - 6, O[1] - 20]} anchor="middle" say="车轮此刻绕着它转">{null}</Mark><Mark s="O" on={two} at={[O[0] - 6, O[1] - 20]} anchor="middle">{null}</Mark>
      <Mark s="xO" on={two} at={[(O[0] + foot[0]) / 2 - 40, GROUND + 72]} anchor="middle" say="往车内量"><Span from={[O[0], GROUND + 44]} to={[foot[0], GROUND + 44]} /></Mark>
      <Mark s="yO" on={two} at={[O[0] - 14, GROUND - 56]} anchor="end"><Span from={[O[0], GROUND]} to={[O[0], O[1] + 10]} /></Mark>
      <Mark s="eta" on={two} at={[foot[0] + 40, GROUND - 106]} say="往外挪"><Vec from={foot} to={[foot[0] + 100 * ETA, GROUND - 100]} /><path className="span dash" d={line(foot, [foot[0], GROUND - 100], [foot[0] + 100 * ETA, GROUND - 100])} /></Mark>
      <Show on={two}><text x={foot[0] - 36} y={GROUND - 46} textAnchor="end">抬高 1</text></Show>
    </Art>
  );
}
/** 图 work 里箭头的长度，和图 centre 里柱子的高度：都满足 N外 = S外 + ηF外、N内 = S内 − ηF内，左右两边的 Δ 一样 */
export const WHEELS = [{ s: 1, N: "Nout", F: "Fout", S: "Sout", n: 104, f: 116, p: 74 }, { s: -1, N: "Nin", F: "Fin", S: "Sin", n: 50, f: 46, p: 62 }] as const;
export const PILES = { rest: 100, S: { out: 129, in: 56 }, arms: { out: 25, in: 10 } } as const;
/** work：两个车轮各受三个力，接地点都往外挪；再看外侧轮的两个力对 O 的力臂 */
export function Work() {
  const one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1), O = at(1, FAR, HIGH), foot = at(1, 0, 0);
  const wheels = WHEELS;
  return (
    <Art label="从车后面看，车往左转。每个车轮受三个力：地面往上的 N，指向弯心的 F，弹簧和杆往下的 S。车轮抬起时两边的接地点都往外挪：外侧和 F 反着，内侧和 F 同向。再看 N 对 O 的力臂是 x_O，F 的力臂是 y_O">
      <Ground /><Body /><Show on={one}><Side s={-1} /></Show><Side s={1} />
      {wheels.map(({ s, N, F, S, n, f, p }) => { const [x] = at(s, 0, 0), edge = s > 0 ? "start" as const : "end" as const; return (
        <g key={s}>
          <Mark s={N} on={s > 0 ? undefined : one} at={[x + 14, GROUND + 4 + n]}><Vec from={[x, GROUND + 6 + n]} to={[x, GROUND + 6]} /></Mark>
          <Mark s={F} on={s > 0 ? undefined : one} at={s > 0 ? [x - f - 8, GROUND + 26] : [x - f - 6, GROUND + 26]} anchor={s > 0 ? "end" : "middle"}><Vec from={[x, GROUND]} to={[x - f, GROUND]} className="thick" /></Mark>
          <Mark s={S} on={one} at={[x + s * 12, GROUND - 330]} anchor={edge}><Vec from={[x, GROUND - 300 - p]} to={[x, GROUND - 300]} /></Mark>
          <Show on={one}><Vec from={[x + s * 34, GROUND - 12]} to={[x + s * (34 + 70 * ETA), GROUND - 82]} className="b" /></Show>
          <Mark s="z" before={<It>d</It>} on={one} at={[x + s * 56, GROUND - 92]} anchor={edge}>{null}</Mark>
        </g>); })}
      <Show on={one}><text x={CX} y={GROUND + 72} textAnchor="middle">← 弯心在这一边</text><text x={700} y={GROUND - 150} textAnchor="end" className="edge">外侧</text><text x={20} y={GROUND - 150}>内侧</text><text x={CX} y={GROUND + 150} textAnchor="middle" className="dim">红箭头：车轮抬起时，接地点挪的方向</text></Show>
      <Show on={two}><Reach s={1} /><Dot p={O} /></Show>
      <Mark s="O" on={two} at={[O[0] - 6, O[1] - 20]} anchor="middle" />
      <Mark s="xO" on={two} at={[(O[0] + foot[0]) / 2, GROUND + 162]} anchor="middle" before={<><It>N</It> 的力臂 </>}><Span from={[O[0], GROUND + 134]} to={[foot[0], GROUND + 134]} /></Mark>
      <Mark s="yO" on={two} at={[O[0] + 14, GROUND - 48]} before={<><It>F</It> 的力臂 </>}><Span from={[O[0], GROUND]} to={[O[0], O[1] + 10]} /></Mark>
      <Show on={two}><Turn at={O} r={56} from={-0.75} to={0.6} /><text x={CX} y={26} textAnchor="middle" className="dim">弹簧和杆只顶两个力矩之差</text></Show>
    </Art>
  );
}

/** centre：Δ 分成两份；连线走到中线有多高；这个高度把重心高分成两截 */
export function Centre() {
  const one: Num = (t) => until(t, 0), two: Num = (t) => during(t, 1), three: Num = (t) => since(t, 2), { rest, S, arms } = PILES, rc: P2 = [CX, GROUND - HC], cg: P2 = [CX, GROUND - 304], base = GROUND + 158, top = (y: number) => base - y;
  return (
    <Art label="从车后面看一根轴。外侧轮压地面的力是弹簧和杆那一份加上摆臂那一份，内侧轮是弹簧和杆那一份减去摆臂那一份。接地点到 O 的连线，走到车的中线时高 h_c，这一点叫侧倾中心。重心高 h 被它分成两截">
      <Ground /><Body /><Side s={-1} /><Side s={1} />
      <Show on={one}><path className="span dash" d={line([90, top(rest)], [630, top(rest)])} /><path className="base" d={line([90, base], [630, base])} /><text x={378} y={top(rest) + 30} className="dim">不过弯时</text>
        <rect className="held" x={556} y={top(S.out)} width={48} height={S.out} /><rect className="passed" x={556} y={top(S.out + arms.out)} width={48} height={arms.out} />
        <rect className="held" x={116} y={top(S.in - arms.in)} width={48} height={S.in - arms.in} /><rect className="lost" x={116} y={top(S.in)} width={48} height={arms.in} />
        <text x={CX} y={base + 34} textAnchor="middle" className="dim">浅灰：经过弹簧和杆　红：摆臂直接传的</text></Show>
      <Mark s="D" on={one} before="多压 " at={[544, top((rest + S.out + arms.out) / 2) + 5]} anchor="end"><Vec from={[618, top(rest)]} to={[618, top(S.out + arms.out)]} /></Mark>
      <Mark s="D" on={one} before="少压 " at={[176, top((rest + S.in - arms.in) / 2) + 5]}><Vec from={[102, top(rest)]} to={[102, top(S.in - arms.in)]} /></Mark>
      <Show on={two}>{([1, -1] as const).map((s) => <g key={s}><Reach s={s} /><path className="line" d={line(at(s, 0, 0), at(s, FAR, HIGH))} /></g>)}</Show>
      <Mark s="O" on={two} at={[at(1, FAR, 0)[0] - 6, GROUND - HIGH - 20]} anchor="middle"><Dot p={at(1, FAR, HIGH)} /></Mark><Mark s="O" on={two} at={[at(-1, FAR, 0)[0] + 6, GROUND - HIGH - 20]} anchor="middle"><Dot p={at(-1, FAR, HIGH)} /></Mark>
      <Show on={(t) => since(t, 1)}><path className="mark" d={line([CX, GROUND - 366], [CX, GROUND + 8])} /><circle className="here" cx={rc[0]} cy={rc[1]} r={8} /></Show>
      <Mark s="hc" on={two} at={[CX + 40, GROUND - 20]}><Vec from={[CX + 24, GROUND]} to={[CX + 24, GROUND - HC]} /></Mark>
      <Show on={two}><text x={CX - 14} y={GROUND - 6} textAnchor="end">侧倾中心</text><Zero /></Show>
      <Mark s="T" on={two} after="/2" at={[CX + HALF / 2, GROUND + 68]} anchor="middle"><Span from={[CX, GROUND + 40]} to={[CX + HALF, GROUND + 40]} /></Mark>
      <Show on={three}><Dot p={cg} /><text x={CX - 18} y={cg[1] + 5} textAnchor="end">重心</text><Zero /></Show>
      <Mark s="F" on={three} at={[CX + 136, cg[1] + 6]}><Vec from={cg} to={[CX + 124, cg[1]]} /></Mark>
      <Mark s="hc" on={three} at={[CX + 44, GROUND - 20]} say="摆臂顶住"><path className="line b" d={line([CX, GROUND], rc)} /><Span from={[CX + 28, GROUND]} to={[CX + 28, rc[1]]} /></Mark>
      <Mark s="hc" on={three} before={<><It>h</It> − </>} at={[CX + 44, GROUND - 168]} say="弹簧和杆顶"><Span from={[CX + 28, rc[1]]} to={[CX + 28, cg[1]]} /></Mark>
      <Show on={three}><text x={CX - 18} y={rc[1] - 8} textAnchor="end">侧倾中心</text>{([1, -1] as const).map((s) => <path key={s} className="line faint" d={line(at(s, 0, 0), rc)} />)}
        <Vec from={at(1, 0, 0)} to={at(1, 84, 0)} /><Vec from={at(-1, 0, 0)} to={at(-1, -52, 0)} /><text x={CX} y={GROUND + 60} textAnchor="middle">地面给的侧向力，加起来也是 <It>F</It></text></Show>
    </Art>
  );
}

/** 车身歪 1° 以后，两侧连线的斜度。和前面几张图放大同样的倍数 */
export const BIG = ETA / pushRolled(0, "out"), TILTED = { out: pushRolled(Math.PI / 180, "out") * BIG, in: pushRolled(Math.PI / 180, "in") * BIG };
/** 车身歪了：外侧的连线变平，内侧的变陡 */
export function Rolled({ on }: { on: Num }) {
  const Q = Math.PI / 60, turn = ([x, up]: P2): P2 => { const y = up - HC; return [CX + x * Math.cos(Q) + y * Math.sin(Q), GROUND - HC + x * Math.sin(Q) - y * Math.cos(Q)]; };
  return (
    <Show on={on}><Ground /><path className="body solid" d={`${line(...HULL.map(turn))}Z`} />{([1, -1] as const).map((s) => <rect key={s} className="tyre" x={CX + s * HALF - 26} y={GROUND - 294} width={52} height={294} rx={8} />)}
      {([1, -1] as const).map((s) => { const k = s > 0 ? TILTED.out : TILTED.in; return <g key={s}><path className="line b" d={line(at(s, 0, 0), at(s, 330, 330 * k))} /><path className="line a" d={line(at(s, 0, 0), at(s, 330, 330 * ETA))} /></g>; })}
      <path className="mark" d={line([CX, GROUND - 366], [CX, GROUND + 8])} />
      <text x={at(1, 0, 0)[0]} y={GROUND + 30} textAnchor="middle">外侧，出力多</text><text x={at(-1, 0, 0)[0]} y={GROUND + 30} textAnchor="middle">内侧，出力少</text></Show>
  );
}
export const Etas = ({ on }: { on: Num }) => <><Mark s="eta" on={on} after=" 变小" anchor="middle" at={[at(1, 100, 0)[0], GROUND + 72]} /><Mark s="eta" on={on} after=" 变大" anchor="middle" at={[at(-1, 100, 0)[0], GROUND + 72]} /></>;

/** lift 的上半：两侧摆臂推车身的力不一样大；车轮跳起，接地点横着挪 */
export function LiftTop({ one, two }: { one: Num; two: Num }) {
  const up = 60, moved = (s: 1 | -1, p: P2): P2 => [at(s, p[0], p[1])[0] + s * up * ETA, at(s, p[0], p[1])[1] - up], F = { out: 100, in: 40 };
  return (
    <>
      <Ground /><Body />
      <Show on={one}><Side s={-1} /><Side s={1} />{([1, -1] as const).map((s) => <Vec key={s} from={at(s, 0, 0)} to={[at(s, 0, 0)[0] - (s > 0 ? F.out : F.in), GROUND]} />)}</Show>
      <Mark s="Fout" on={one} at={[at(1, F.out, 0)[0] - 4, GROUND + 34]} anchor="middle" /><Mark s="Fin" on={one} at={[at(-1, -F.in, 0)[0], GROUND + 34]} anchor="middle" />
      <Mark s="eta" on={one} after={<It>F外</It>} at={[CX + 114, GROUND - 60]} anchor="middle"><Vec className="b" from={[CX + 66, GROUND - 40]} to={[CX + 66, GROUND - 104]} /></Mark>
      <Mark s="eta" on={one} after={<It>F内</It>} at={[CX - 116, GROUND - 60]} anchor="middle"><Vec className="b" from={[CX - 66, GROUND - 90]} to={[CX - 66, GROUND - 64]} /></Mark>
      <Mark s="U" on={one} at={[CX + 16, GROUND - 176]} say="合起来往上"><Vec from={[CX, GROUND - 130]} to={[CX, GROUND - 216]} /></Mark>
      <Show on={two}><Side s={-1} quiet /><g><path className="line a" d={`${line([at(1, 26, 0)[0], GROUND - 4], [at(1, 26, 0)[0], GROUND - 290], [at(1, -26, 0)[0], GROUND - 290], [at(1, -26, 0)[0], GROUND - 4])}Z`} /><path className="line b" d={`${line(moved(1, [26, 4]), moved(1, [26, 290]), moved(1, [-26, 290]), moved(1, [-26, 4]))}Z`} /></g>
        <path className="arm" d={line(moved(1, [LOW.ball[0], LOW.ball[1]]), at(1, ...LOW.pivot)) + line(moved(1, [UP.ball[0], UP.ball[1]]), at(1, ...UP.pivot))} />
        <Vec from={at(1, 0, 0)} to={moved(1, [0, 0])} /><Span from={[at(1, 60, 0)[0], GROUND]} to={[at(1, 60, 0)[0], GROUND - up]} /><text x={at(1, 72, 0)[0]} y={GROUND - up / 2 + 5} textAnchor="end">跳 30 mm</text>
        <path className="span dash" d={line([at(1, 0, 0)[0], GROUND], [at(1, 0, 0)[0], GROUND + 24]) + line(moved(1, [0, 0]), [moved(1, [0, 0])[0], GROUND + 24])} /></Show>
      <Mark s="eta" on={two} before="横着蹭 " after=" × 30 mm" at={[at(1, 0, 0)[0] + 8, GROUND + 60]} anchor="middle"><Span from={[at(1, 0, 0)[0], GROUND + 24]} to={[moved(1, [0, 0])[0], GROUND + 24]} /></Mark>
    </>
  );
}
/** 下摆臂受多大的力：外侧车轮这一头的四个力 */
export function Strut({ on, F, N, push, pull }: { on: Num; F: string; N: string; push: string; pull: string }) {
  const L = at(1, ...LOW.ball), U = at(1, ...UP.ball), foot = at(1, 0, 0);
  return (
    <Show on={on}><Ground /><Side s={1} />
      <Vec from={foot} to={[foot[0] - 150, foot[1]]} /><text x={foot[0] - 156} y={GROUND + 36} textAnchor="middle">侧向力 {F}</text><Vec from={[foot[0], GROUND + 116]} to={[foot[0], GROUND + 6]} /><text x={foot[0] - 12} y={GROUND + 90} textAnchor="end">载荷 {N}</text>
      <Vec className="b" from={[L[0] - 186, L[1] + 24]} to={[L[0] - 6, L[1] + 24]} /><text x={L[0] - 192} y={L[1] + 30} textAnchor="end">下摆臂顶出去 {push}</text><Vec className="b" from={[U[0] - 8, U[1] - 24]} to={[U[0] - 44, U[1] - 24 + 8]} /><text x={U[0] - 56} y={U[1] - 22} textAnchor="end">上摆臂拉回来 {pull}</text></Show>
  );
}
