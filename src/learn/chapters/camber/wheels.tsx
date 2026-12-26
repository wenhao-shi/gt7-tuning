import { A, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { during, path, since, until } from "../../kit/scrub.ts";
import type { Axle } from "../../../engine/index.ts";
import { centreAt } from "../links/index.ts";
import { times } from "./lean.ts";
import { DEG, EDGE, leanAt, most, rollOf, SET, STOCK } from "./model.ts";

/* 从车后面看一根轴，车往左拐：左边是内侧轮，右边是外侧轮，车身往右歪。朝弯内（往左）倒是正 */
const { Mark, quote } = kit("camber");
type Num = (t: number) => number;
/** 画出来的角度是真的几倍，所有的角都一样 */
export const BIG = 4;
const rad = (deg: number) => deg * DEG, UP = Math.PI / 2;
/** 从接地点往上 r，顶部朝左倒 deg 度（画出来的） */
const up = ([x, y]: P2, deg: number, r: number): P2 => [x - r * Math.sin(rad(deg)), y - r * Math.cos(rad(deg))];
/** 一个车轮，绕接地点倒 */
export const Tyre = ({ at, deg, w = 54, h = 176, className = "patch" }: { at: P2; deg: Num; w?: number; h?: number; className?: string }) => <A as="rect" className={className} x={at[0] - w / 2} y={at[1] - h} width={w} height={h} rx={12} transform={(t: number) => `rotate(${(-deg(t)).toFixed(2)} ${at[0]} ${at[1]})`} />;
const SHELL: P2[] = [[-118, 0], [-118, 40], [-104, 66], [-72, 74], [-50, 122], [-36, 130], [36, 130], [50, 122], [72, 74], [104, 66], [118, 40], [118, 0]];
/** 车身绕底边中点歪 deg 度 */
const Body = ({ at: [x, y], deg, k = 1 }: { at: P2; deg: Num; k?: number }) => <A className="body solid" d={`${line(...SHELL.map(([X, Y]): P2 => [x + k * X, y - k * Y]))}Z`} transform={(t: number) => `rotate(${deg(t).toFixed(2)} ${x} ${y})`} />;
/** 弯心在左边，也是倾斜的正方向 */
const Inward = ({ x = 360, y = 40, children = "弯心" }: { x?: number; y?: number; children?: string }) => <><Vec from={[x + 46, y]} to={[x - 46, y]} /><text x={x - 60} y={y + 7} textAnchor="end">{children}</text></>;

const ROLL = rollOf("f", EDGE).roll / DEG, LOST = rollOf("f", EDGE).lost / DEG, NOW = { out: leanAt("f", EDGE).out / DEG, in: leanAt("f", EDGE).in / DEG };

/** angles：同一个车轮的三个角。先从竖直线量，再从车身上的直线量，再从竖直线量 */
export function Angles() {
  const g = 486, IN: P2 = [150, g], OUT: P2 = [570, g], roll: Num = (t) => path(t, [0, ROLL, ROLL]) * BIG, out: Num = (t) => path(t, [SET.f, NOW.out, NOW.out]) * BIG, inn: Num = (t) => path(t, [-SET.f, NOW.in, NOW.in]) * BIG;
  const a: Num = (t) => until(t, 0), b: Num = (t) => during(t, 1), c: Num = (t) => since(t, 2), R = 236, sides = [[IN, inn, -1], [OUT, out, 1]] as const;
  return (
    <Art label="从车后面看前轴。停着时两个车轮的顶部都朝车身倒 χ₀，从竖直线量；过弯时车身歪 φ，相对车身几乎没变；相对路面，外侧轮只剩一点朝弯内，内侧轮朝弯外倒得更多">
      <path className="thin" d={line([20, g], [700, g])} /><Body at={[360, 442]} deg={roll} />
      {sides.map(([at, deg], i) => <g key={i}><Tyre at={at} deg={deg} /><A className="span" d={(t: number) => line(at, up(at, deg(t), R + 34))} /></g>)}
      {/* 量的起点：竖直线，或者和车身一起歪过去的线 */}
      <Show on={(t) => a(t) + c(t)}>{sides.map(([at], i) => <path key={i} className="span dash" d={line(at, up(at, 0, R + 34))} />)}</Show>
      <Show on={b}>{sides.map(([at], i) => <path key={i} className="span dash" d={line(at, up(at, -ROLL * BIG, R + 34))} />)}</Show>
      {sides.map(([at, , side], i) => <Mark key={i} s="cs" on={a} anchor="middle" at={[at[0] - side * 30, g - R - 48]}><Turn at={at} r={R} from={UP} to={UP + side * rad(SET.f * BIG)} /></Mark>)}
      <Show on={a}><text x={150} y={g + 44} textAnchor="middle">顶部朝车身</text><text x={570} y={g + 44} textAnchor="middle">顶部朝车身</text></Show>
      <Mark s="ph" on={(t) => since(t, 1)} at={[372, 222]}><path className="span dash" d={line([360, 442], [360, 236])} /><path className="span" d={line([360, 442], up([360, 442], -ROLL * BIG, 206))} /><Turn at={[360, 442]} r={190} from={UP} to={UP - rad(ROLL * BIG)} /></Mark>
      <Show on={b}>{sides.map(([at, , side], i) => <g key={i}><Turn at={at} r={R} from={UP - rad(ROLL * BIG)} to={UP + rad((side > 0 ? NOW.out : NOW.in) * BIG)} /><text x={at[0] - side * 18} y={g - R - 48} textAnchor="middle">{quote(side > 0 ? "bodyOut" : "bodyIn")}</text></g>)}
        <text x={150} y={g + 44} textAnchor="middle">内侧</text><text x={570} y={g + 44} textAnchor="middle">外侧</text></Show>
      <Show on={c}><Inward y={56}>弯心，正</Inward><text x={150} y={g + 44} textAnchor="middle">内侧：朝弯外</text><text x={570} y={g + 44} textAnchor="middle">外侧：朝弯内</text>
        {sides.map(([at, , side], i) => <path key={i} className="faint" d={line(up(at, side * SET.f * BIG, 180), up(at, side * SET.f * BIG, R + 90))} />)}</Show>
      {sides.map(([at, , side], i) => { const k = side > 0 ? "out" : "in"; return <g key={i}>
        <Mark s={side > 0 ? "co" : "ci"} on={c} anchor={side > 0 ? "start" : "end"} at={side > 0 ? [at[0] + 12, g - R + 20] : [at[0] - 10, g - R + 20]}><Turn at={at} r={R} from={UP} to={UP + rad(NOW[k] * BIG)} /></Mark>
        <Mark s="cl" on={c} anchor="middle" at={up(at, (side * SET.f + NOW[k]) * BIG / 2, R + 92)}><Turn at={at} r={R + 68} from={UP + rad(side * SET.f * BIG)} to={UP + rad(NOW[k] * BIG)} /></Mark></g>; })}
    </Art>
  );
}

/** back：上，车身歪的角度分成两份；下，外侧轮抬起，绕 O 往回转。长度按这辆车的比例，转过的角画大了 */
export function Back() {
  const { flat, roll } = rollOf("f", EDGE), B = 7, x0 = 90, x1 = 630, y = 214, len = x1 - x0, fl = Math.tan(flat * B) * len, ro = Math.tan(roll * B) * len;
  const O = centreAt(), S = 168, foot: P2 = [606, 548], far = foot[0] - S / O.tilt, high = foot[1] - (S * O.push) / O.tilt, turn = 9, lift = 58, half = (S * 1.7) / 2;
  return (
    <Art label="上：从地面量到轮胎压扁后的线是 φt，从它量到车身是悬挂动的那一份，加起来是 φ。下：外侧车轮相对车身抬起，绕瞬心 O 转，顶部朝车身倒回来；接地点到 O 的水平距离是 xO">
      <text x={20} y={30}>车身歪的角度，分成两份</text>
      <path className="span dash" d={line([x0, y - ro / 2], [x1 + 14, y - ro / 2])} /><path className="line soft" d={line([x0, y - ro / 2], [x1, y - ro / 2 + fl])} /><path className="line" d={line([x0, y - ro / 2], [x1, y - ro / 2 + ro])} />
      <Mark s="pt" at={[430, y - ro / 2 - 14]} anchor="end" before="轮胎压扁了 "><Turn at={[x0, y - ro / 2]} r={290} from={0} to={-Math.atan(fl / len)} /></Mark>
      <Mark s="ph" at={[x0 + 490, y + ro / 2 + 24]} anchor="end" before="车身歪了 "><Turn at={[x0, y - ro / 2]} r={510} from={0} to={-Math.atan(ro / len)} /></Mark>
      <text x={20} y={316}>外侧轮收进去，绕 <It>O</It> 转回来</text>
      <path className="thin" d={line([20, foot[1]], [710, foot[1]])} /><path className="line soft" d={line([far, high], foot)} /><path className="line soft" d={line([far, high], [foot[0] - 20, foot[1] - 88])} /><circle className="here" cx={far} cy={high} r={6} /><text x={far + 4} y={high - 18}><It>O</It></text>
      <Tyre at={foot} deg={() => 0} w={34} h={0.66 * S} className="ghost" /><Tyre at={[foot[0] + 4, foot[1] - lift]} deg={() => turn} w={34} h={0.66 * S} />
      <path className="span dash" d={line([foot[0] + 4, foot[1] - lift], [foot[0] + 4, foot[1] - lift - 158])} /><path className="span" d={line([foot[0] + 4, foot[1] - lift], up([foot[0] + 4, foot[1] - lift], turn, 158))} /><Turn at={[foot[0] + 4, foot[1] - lift]} r={146} from={UP} to={UP + rad(turn)} />
      <Span from={[foot[0] + 46, foot[1]]} to={[foot[0] + 46, foot[1] - lift]} /><text x={foot[0] + 56} y={foot[1] - lift / 2 + 8}>抬起</text><text x={foot[0] + 14} y={foot[1] - lift - 166}>扳回来</text>
      <Mark s="xO" at={[(far + foot[0]) / 2 - 90, foot[1] + 40]} anchor="middle"><Span from={[far, foot[1] + 16]} to={[foot[0], foot[1] + 16]} /></Mark>
      <Mark s="T" at={[foot[0] - half / 2, foot[1] - 30]} anchor="middle" after="/2"><Span from={[foot[0] - half, foot[1] - 18]} to={[foot[0], foot[1] - 18]} /></Mark>
      <path className="span dash" d={line([foot[0] - half, foot[1]], [foot[0] - half, 360])} /><text x={foot[0] - half} y={350} textAnchor="middle" className="dim">车身中线</text>
    </Art>
  );
}

/** both：两个轮子离最好的倾斜各差多少；然后外倾变大，两边各亏多少牛 */
export function Both() {
  const g = 380, IN: P2 = [170, g], OUT: P2 = [550, g], F = most("f"), a: Num = (t) => until(t, 0), b: Num = (t) => since(t, 1), best = STOCK.best / DEG, unit = 250 / F.out;
  const x0 = 90, x1 = 690, yb = 400, X = (c: number) => x0 + ((x1 - x0) * c) / 6, Y = (n: number) => yb - (n / 520) * 340, part = (force: number, sign: 1 | -1) => (set: number) => STOCK.more * force * ((best + LOST - sign * set) / best) ** 2, out = part(F.out, 1), inn = part(F.in, -1), sum = (s: number) => out(s) + inn(s), curve = (f: (s: number) => number) => line(...Array.from({ length: 61 }, (_, i): P2 => [X(i / 10), Y(f(i / 10))]));
  const top = ((best + LOST) * (F.out - F.in)) / (F.out + F.in);
  return (
    <Art label="极限时，外侧前轮离最好的倾斜只差一点，内侧前轮差很多；外侧轮能出的力是内侧的八倍左右。外倾变大，外侧亏得少，内侧亏得多，加起来在 3.2 度最少">
      <Show on={a}>
        <path className="thin" d={line([20, g], [700, g])} /><Inward y={40}>弯心，正</Inward>
        {([[IN, NOW.in], [OUT, NOW.out]] as const).map(([at, deg], i) => <g key={i}><Tyre at={at} deg={() => deg * BIG} /><path className="span" d={line(at, up(at, deg * BIG, 250))} /><path className="span dash" d={line(at, up(at, best * BIG, 250))} /><Turn at={at} r={226} from={UP + rad(deg * BIG)} to={UP + rad(best * BIG)} /></g>)}
        <text x={IN[0] - 10} y={g - 262} textAnchor="middle">还差很多</text><text x={OUT[0] - 40} y={g - 262} textAnchor="middle">只差一点</text>
        <text x={IN[0]} y={g + 40} textAnchor="middle">内侧</text><text x={OUT[0]} y={g + 40} textAnchor="middle">外侧</text>
      </Show>
      <Mark s="Fo" on={a} anchor="end" at={[OUT[0] - F.out * unit - 14, g + 92]}><Vec from={[OUT[0], g + 86]} to={[OUT[0] - F.out * unit, g + 86]} /></Mark>
      <Mark s="Fi" on={a} anchor="end" at={[IN[0] - F.in * unit - 14, g + 92]}><Vec from={[IN[0], g + 86]} to={[IN[0] - F.in * unit, g + 86]} /></Mark>
      <Show on={a}><text x={360} y={g + 150} textAnchor="middle" className="dim">立直时最多能出的侧向力，长短是真的</text></Show>
      <Show on={b}>
        <path className="thin" d={`M${x0} 40V${yb}H${x1}`} />{[0, 2, 4, 6].map((s) => <text key={s} className="dim" x={X(s)} y={yb + 30} textAnchor="middle">{s}°</text>)}{[200, 400].map((n) => <text key={n} className="dim" x={x0 - 10} y={Y(n) + 7} textAnchor="end">{n}</text>)}
        <text x={20} y={24}>比两个轮子都在最好处，少抓几牛</text>
        <path className="line soft" d={curve(out)} /><path className="line soft" d={curve(inn)} /><path className="line" d={curve(sum)} />
        <text x={X(5.3)} y={Y(inn(5.3)) + 42} textAnchor="middle" className="dim">内侧</text><text x={X(0.85)} y={Y(out(0.85)) + 36} textAnchor="end" className="dim">外侧</text><text x={X(1.1)} y={Y(sum(1.1)) - 14}>加起来</text><circle className="here" cx={X(top)} cy={Y(sum(top))} r={7} />
        <path className="span dash" d={line([X(top), Y(sum(top))], [X(top), 552])} /><path className="span dash" d={line([X(best + LOST), Y(0)], [X(best + LOST), 486])} />
      </Show>
      <Mark s="cb" on={b} anchor="middle" at={[X(best / 2), 466]}><Span from={[X(0), 478]} to={[X(best), 478]} /></Mark>
      <Mark s="cl" on={b} at={[X(best + LOST) + 14, 485]}><Span from={[X(best), 478]} to={[X(best + LOST), 478]} /></Mark>
      <Mark s="cx" on={b} at={[X(top) + 14, 552]} say="打过折的"><Span from={[X(0), 545]} to={[X(top), 545]} /></Mark>
      <Show on={b}><Vec from={[X(best + LOST), 512]} to={[X(top), 512]} /><text x={X(best + LOST) + 14} y={519} className="dim">内侧轮打的折</text></Show>
    </Art>
  );
}

/** car：前后两根轴，每个轮子立直时能出多少；倒了以后各多出、少出多少 */
export function CarAxles() {
  const a: Num = (t) => until(t, 0), b: Num = (t) => since(t, 1), unit = 200 / most("f").out, wide = 300 / 240;
  return (
    <Art label="前轴的内侧轮快离地了，能出的力只有外侧的八分之一；后轴的内侧轮还有外侧的三成。倒了以后，前轴赚的比亏的多，后轴亏的比赚的多">
      {(["f", "r"] as Axle[]).map((ax, row) => {
        const g = 200 + row * 300, F = most(ax), x = leanAt(ax, EDGE), gain = { out: F.out * (times(STOCK, x.out) - 1), in: F.in * (times(STOCK, x.in) - 1) }, xs = { in: 250, out: 560 }, name = ax === "f" ? "前轴" : "后轴";
        return <g key={ax}><text x={20} y={g - 70}>{name}</text><path className="thin" d={line([110, g], [700, g])} />
          {(["in", "out"] as const).map((k) => <g key={k}><Tyre at={[xs[k], g]} deg={() => (x[k] / DEG) * BIG} w={36} h={118} />
            <Show on={a}><Vec from={[xs[k], g + 24]} to={[xs[k] - F[k] * unit, g + 24]} /><text x={xs[k] + 16} y={g + 32}>{Math.round(F[k] / 100) / 10} kN</text></Show>
            <Show on={b}><Vec from={[xs[k], g + 24]} to={[xs[k] - gain[k] * wide * 0.35, g + 24]} /><text x={gain[k] > 0 ? xs[k] + 16 : xs[k] - 16} y={g + 32} textAnchor={gain[k] > 0 ? "start" : "end"}>{gain[k] > 0 ? "多" : "少"} {Math.abs(gain[k]).toFixed(0)} N</text></Show></g>)}
          <Show on={a}><text x={20} y={g - 34} className="dim">装 {quote(ax === "f" ? "bestF" : "bestR")}</text></Show><Show on={b}><text x={20} y={g - 34} className="dim">{quote(ax === "f" ? "gainF" : "gainR")}</text></Show></g>;
      })}
      <text x={250} y={36} textAnchor="middle">内侧</text><text x={560} y={36} textAnchor="middle">外侧</text>
    </Art>
  );
}
