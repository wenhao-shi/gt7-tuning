import { A, arc, Art, It, line, Show, Span, Sub, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { during, path, since, until } from "../../kit/scrub.ts";
import { plain, limits } from "../../model/car.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { grip, slipUse } from "../../model/tyre.ts";
import { need } from "./bend.ts";
import { Axes, HALF, LF, LR, Mark, plot, RearCar, Tag, TopCar, Way, type Num } from "./car.tsx";
import { target } from "./start.ts";

/* 整车的定义图。左转；从后面看和从上面看都一样，弯心在左，外侧在右 */
const a = TYRE.mu0 * (1 + TYRE.s), b = (TYRE.mu0 * TYRE.s) / TYRE.N0, W = REF.mass * G, WF = W * REF.frontWeight, WR = W - WF, ONE = plain(REF, 0).moved(1);

/** question：同一个弯，两种滑法 */
export function Question() {
  const road = (x: number) => arc([x - 250, 420], 330, -0.1, 0.95), put = (x: number, turn: number, out: number): P2 => [x - 250 + (330 + out) * Math.cos(turn), 420 - (330 + out) * Math.sin(turn)];
  const push = put(190, 0.5, 48), swing = put(530, 0.5, 8);
  return (
    <Art h={560} label="从上面看同一个左转弯。一辆车头往弯外推，转得不够；另一辆车尾往弯外甩，转过了头">
      <Way />
      {[190, 530].map((x) => <path key={x} className="span dash" d={road(x)} />)}
      <TopCar at={push} k={33} turn={12} /><TopCar at={swing} k={33} turn={56} />
      <Vec from={[push[0] + 26, push[1] - 52]} to={[push[0] + 84, push[1] - 40]} /><Vec from={[swing[0] + 58, swing[1] + 20]} to={[swing[0] + 106, swing[1] + 66]} />
      <text x={190} y={510} textAnchor="middle">车头先滑：往弯外推</text><text x={530} y={510} textAnchor="middle">车尾先滑：往弯外甩</text>
      <text x={190} y={540} textAnchor="middle" className="dim">虚线是想走的路</text><text x={530} y={540} textAnchor="middle" className="dim">转过了头</text>
    </Art>
  );
}

/** circle：v、R、a_y、F；再把 F 和车重放在一起比出 n */
export function Circle() {
  const C: P2 = [70, 400], R = 440, at = (t: number): P2 => [path(t, [510, 500]), path(t, [400, 280])], k: Num = (t) => path(t, [48, 88]), one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1), n = need(100), O: P2 = [250, 470], far: P2 = [C[0] + R * Math.cos(0.62), C[1] - R * Math.sin(0.62)];
  return (
    <Art label="从上面看一辆左转的车：沿半径 R 的圆弧以速度 v 走，横向加速度和侧向力都指向弯心；四块接地面的侧向力加起来，除以车重，就是 n">
      <Way />
      <Show on={one}><path className="span dash" d={arc(C, R, -0.35, 0.85)} /><circle className="dot" cx={C[0]} cy={C[1]} r={4} /><text x={C[0]} y={C[1] + 28} textAnchor="middle">弯心</text></Show>
      <TopCar at={at} k={k} />
      <Mark s="R" on={one} anchor="middle" at={[(C[0] + far[0]) / 2 - 62, (C[1] + far[1]) / 2 - 24]} say="弯心到重心"><Span from={C} to={far} /></Mark>
      <Mark s="v" on={one} at={[522, 222]} say="车速"><Vec from={[510, 400]} to={[510, 205]} /></Mark>
      <Mark s="F" on={one} anchor="middle" at={[360, 390]}><Vec from={[506, 400]} to={[340, 400]} /></Mark>
      <Mark s="ay" on={one} anchor="middle" at={[360, 448]}><Vec className="soft" from={[440, 474]} to={[340, 474]} /></Mark>
      <Mark s="m" on={one} at={[566, 406]} say="整车质量" />
      <Mark s="F" on={two} anchor="end" at={[318, 170]} before="四支箭头加起来是 ">{[-LF, LR].map((y) => [-1, 1].map((s) => <Vec key={`${y}${s}`} from={[500 + s * 75 - 6, 280 + y * 88]} to={[500 + s * 75 - 6 - 78, 280 + y * 88]} />))}</Mark>
      <Mark s="F" on={two} anchor="middle" at={[O[0] - 70 * n / 1.4, O[1] - 14]}><Vec from={O} to={[O[0] - 90 * n, O[1]]} /></Mark>
      <Mark s="g" on={two} at={[O[0] + 12, O[1] + 66]} before={<It>m</It>} say="四个轮子一共压着地面的力"><Vec from={O} to={[O[0], O[1] + 90]} /></Mark>
      <Mark s="n" on={two} anchor="end" at={[O[0] - 24, O[1] + 66]} after={<> = <It>F</It> ÷ <It>mg</It></>} />
    </Art>
  );
}

/** shift：一根轴，左右各压多少；平方以后多出多少 */
export function Shift() {
  const x = 360, y = 235, k = 0.7, base = 110, D: Num = (t) => path(t, [42, 42, base]), L = x - HALF * k, O = x + HALF * k, zero: Num = (t) => during(t, 0), sq: Num = (t) => since(t, 1), mid: Num = (t) => during(t, 1), end: Num = (t) => since(t, 2), top = 320;
  const box = (cx: number, size: number) => `M${cx - size / 2} ${top}h${size}v${size}h${-size}Z`;
  return (
    <Art label="从车后面看一根轴：外侧轮压着 W/2+Δ，内侧轮压着 W/2−Δ。以压力为边长画正方形，两块加起来比原来多 2Δ²；内侧轮离地时，全压在外侧一个轮子上">
      <Way /><RearCar x={x} y={y} k={k} lift={(t) => path(t, [0, 0, 2.2])} />
      <Mark s="W" on={zero} at={[x + 14, 62]} say="这根轴一共压着"><Vec from={[x, 40]} to={[x, 112]} /></Mark>
      <Mark s="W" on={zero} anchor="end" at={[L - 16, y + 60]} before="内侧轮 " after={<>/2 − <It>Δ</It></>}><Vec from={[L, y + 8 + base - 42]} to={[L, y + 6]} /></Mark>
      <Mark s="W" on={zero} at={[O + 16, y + 60]} before="外侧轮 " after={<>/2 + <It>Δ</It></>}><Vec from={[O, y + 8 + base + 42]} to={[O, y + 6]} /></Mark>
      <Show on={zero}>{[L, O].map((X) => <path key={X} className="line a" d={line([X - 34, y + 8 + base], [X + 34, y + 8 + base])} />)}<text x={x} y={y + base + 13} textAnchor="middle" className="dim">停着时 <It>W</It>/2</text></Show>
      <Mark s="D" on={zero} at={[O + 44, y + base + 36]} before="多压 "><Span from={[O + 30, y + 8 + base]} to={[O + 30, y + 8 + base + 42]} /></Mark>
      <Mark s="D" on={zero} anchor="end" at={[L - 44, y + base - 8]} before="少压 "><Span from={[L - 30, y + 8 + base - 42]} to={[L - 30, y + 8 + base]} /></Mark>
      <Show on={sq}>
        {[-1, 1].map((s) => <A key={s} className="square" d={(t: number) => box(s < 0 ? L : O, Math.max(0, base + s * D(t)))} />)}
        {[L, O].map((X) => <path key={X} className="square was" d={box(X, base)} />)}
      </Show>
      <Mark s="W" on={mid} anchor="middle" at={[L, top + base + 28]} before="(" after={<>/2−<It>Δ</It>)²</>} /><Mark s="W" on={mid} anchor="middle" at={[O, top + base + 42 + 28]} before="(" after={<>/2+<It>Δ</It>)²</>} />
      <Mark s="D" on={mid} anchor="middle" at={[x, 556]} before="两块红的加起来，比两块蓝的多 2" after="²" />
      <Mark s="W" on={end} anchor="middle" at={[O, top + 170]} before="全压在外侧：" after="²" /><Show on={end}><text x={L} y={top + 146} textAnchor="middle">内侧轮刚好离地</text><text x={x} y={574} textAnchor="middle">一块红的，是两块蓝的加起来的两倍</text></Show>
    </Art>
  );
}

/** bodies：从后面看一次力矩，从上面看一次，从侧面看一次重量 */
export function Bodies() {
  const x = 360, y = 380, up = (REF.cgHeight / (REF.track / 2)) * HALF, cg: P2 = [x, y - up], rear: Num = (t) => until(t, 1), first: Num = (t) => until(t, 0), press: Num = (t) => during(t, 1), top: Num = (t) => during(t, 2), side: Num = (t) => since(t, 3);
  const k = 118, C: P2 = [330, 310], f = C[1] - LF * k, r = C[1] + LR * k, s = 130, gx = 190 + LF * s, gy = 330, back = 190 + (LF + LR) * s, weigh = 160;
  return (
    <Art label="从车后面看：侧向力在地面，比重心低 h，要把车往弯外掀；左右压力的差相隔 T，把它顶住。从上面看：前后两根轴的侧向力离重心 l_f 和 l_r。从侧面看：重量按同样的比例分给前后">
      <Show on={rear}><RearCar x={x} y={y} /><circle className="dot" cx={cg[0]} cy={cg[1]} r={5} /></Show>
      <Show on={rear}><Way /><text x={x - 14} y={cg[1] - 6} textAnchor="end">重心</text></Show>
      <Mark s="h" on={rear} at={[x + 14, y - up / 2 + 6]}><Span from={cg} to={[x, y]} /></Mark>
      <Mark s="F" on={rear} anchor="middle" at={[x, y + 32]} say="四个轮子加起来">{[-1, 1].map((d) => <Vec key={d} from={[x + d * HALF + 34, y + 9]} to={[x + d * HALF - 46, y + 9]} />)}</Mark>
      <Mark s="F" on={rear} at={[x + 104, 118]} after={<It>h</It>} say="往弯外掀"><Turn at={cg} r={190} from={(108 * Math.PI) / 180} to={(62 * Math.PI) / 180} /></Mark>
      <Show on={press}><g className="def" data-s="whole/T"><Turn at={cg} r={222} from={(62 * Math.PI) / 180} to={(108 * Math.PI) / 180} /><text x={x - 82} y={66} textAnchor="end">(<It>Δ</It><Sub>f</Sub>+ <It>Δ</It><Sub>r</Sub>)<It>T</It>　顶住它</text></g></Show>
      <Mark s="Df" on={press} at={[x - HALF + 14, y + 66]} before="少压 " after={<> + <It>Δ</It><Sub>r</Sub></>}><Vec from={[x - HALF, y + 24]} to={[x - HALF, y + 82]} /></Mark>
      <Mark s="Dr" on={press} anchor="end" at={[x + HALF - 14, y + 66]} before={<>多压 <It>Δ</It><Sub>f</Sub> + </>}><Vec from={[x + HALF, y + 82]} to={[x + HALF, y + 24]} /></Mark>
      <Mark s="T" on={press} anchor="middle" at={[x, y + 134]} say="左右轮胎中线到中线"><Span from={[x - HALF, y + 108]} to={[x + HALF, y + 108]} /></Mark>
      <Show on={top}><Way /><TopCar at={C} k={k} /><path className="span dash" d={line([C[0], C[1]], [570, C[1]])} /><text x={C[0] - 14} y={C[1] + 6} textAnchor="end">重心</text></Show>
      <Mark s="Ff" on={top} anchor="end" at={[150, f - 14]} say="前轴两个轮子"><Vec from={[212, f]} to={[212 - 260 * REF.frontWeight, f]} /></Mark>
      <Mark s="Fr" on={top} anchor="end" at={[150, r - 14]} say="后轴两个轮子"><Vec from={[212, r]} to={[212 - 260 * (1 - REF.frontWeight), r]} /></Mark>
      <Mark s="lf" on={top} at={[514, (C[1] + f) / 2 + 6]} say="重心到前轴"><Span from={[500, f]} to={[500, C[1]]} /></Mark><Mark s="lr" on={top} at={[514, (C[1] + r) / 2 + 6]} say="重心到后轴"><Span from={[500, C[1]]} to={[500, r]} /></Mark>
      <Show on={side}>
        <text x={30} y={34} className="dim">从左边看，车头朝左，停着</text>
        <path className="thin" d={line([90, 392], [640, 392])} />
        <path className="body solid" d={`${line([82, 372], [88, 330], [240, 306], [320, 252], [450, 250], [560, 300], [632, 306], [636, 372])}Z`} />
        {[190, back].map((X) => <circle key={X} className="face" cx={X} cy={350} r={42} />)}<circle className="dot" cx={gx} cy={gy} r={5} />
        <path className="span dash" d={line([gx, gy], [gx, 500])} />
      </Show>
      <Mark s="g" on={side} at={[gx + 14, 200]} before={<It>m</It>} say="整车重量，作用在重心"><Vec from={[gx, gy - 6 - weigh]} to={[gx, gy - 6]} /></Mark>
      <Mark s="Wf" on={side} at={[204, 450]} say="前轴"><Vec from={[190, 398 + weigh * REF.frontWeight]} to={[190, 396]} /></Mark><Mark s="Wr" on={side} at={[back + 14, 450]} say="后轴"><Vec from={[back, 398 + weigh * (1 - REF.frontWeight)]} to={[back, 396]} /></Mark>
      <Mark s="lf" on={side} anchor="middle" at={[(190 + gx) / 2, 532]}><Span from={[190, 508]} to={[gx, 508]} /></Mark><Mark s="lr" on={side} anchor="middle" at={[(gx + back) / 2, 532]}><Span from={[gx, 508]} to={[back, 508]} /></Mark>
      <Mark s="L" on={side} anchor="middle" at={[(190 + back) / 2, 582]} say="前后轮中心相隔"><Span from={[190, 556]} to={[back, 556]} /></Mark>
    </Art>
  );
}

/** 图里举例用的 λ。这辆车自己的还没有算 */
export const SHOWN = 0.65;
/** 能出的力，除以压着的重量。high 把重心高乘上几倍 */
const supply = (axle: "f" | "r", n: number, high: number) => { const w = axle === "f" ? WF : WR, d = (axle === "f" ? SHOWN : 1 - SHOWN) * ONE * high * n; return a - (b * w) / 2 - (2 * b * d ** 2) / w; };
/** 要出的力等于能出的力 */
export const full = (axle: "f" | "r", high: number) => { let lo = 0, hi = 2; for (let i = 0; i < 40; i++) { const n = (lo + hi) / 2; if (n < supply(axle, n, high)) lo = n; else hi = n; } return lo; };

/** limits：λ 是怎么分的；前轴的极限；后轴的极限和 B；重心放到地面 */
export function Limits() {
  const split: Num = (t) => until(t, 0), chart: Num = (t) => since(t, 1), both: Num = (t) => since(t, 2), high: Num = (t) => path(t, [1, 1, 1, 0]), k = 0.66, y = 300, F = 182, B = 538, bar: P2 = [60, 660], cut = bar[0] + SHOWN * (bar[1] - bar[0]);
  const X = (n: number) => 90 + n * 350, Y = (v: number) => 470 - v * 230, down = (axle: "f" | "r") => (t: number) => { const n = full(axle, high(t)); return line([X(n), Y(n)], [X(n), 470]); };
  const dot = (axle: "f" | "r") => <A as="circle" className="here" r={6} cx={(t: number) => X(full(axle, high(t)))} cy={(t: number) => Y(full(axle, high(t)))} />;
  return (
    <Art label="前后两根轴各搬一份载荷，前轴那份占一共的 λ；再把要出的力和能出的力画在一起，前轴在 n_f 用满，后轴在 n_r 用满，差几成就是 B">
      <Show on={split}><Way /><RearCar x={F} y={y} k={k} /><RearCar x={B} y={y} k={k} /><text x={F} y={y + 110} textAnchor="middle">前轴</text><text x={B} y={y + 110} textAnchor="middle">后轴</text></Show>
      {([["Df", F, SHOWN], ["Dr", B, 1 - SHOWN]] as const).map(([s, cx, part]) => { const L = 100 * part, l = cx - HALF * k, r = cx + HALF * k; return (
        <g key={s}><Mark s={s} on={split} before="少压 " at={[l + 14, y + 40]}><Vec from={[l, y + 6]} to={[l, y + 8 + L]} /></Mark><Mark s={s} on={split} anchor="end" before="多压 " at={[r - 14, y + 40]}><Vec from={[r, y + 8 + L]} to={[r, y + 6]} /></Mark></g>); })}
      <Show on={split}><rect className="front" x={bar[0]} y={484} width={cut - bar[0]} height={28} /><rect className="rear" x={cut} y={484} width={bar[1] - cut} height={28} /></Show>
      <Mark s="lam" on={split} anchor="middle" at={[(bar[0] + cut) / 2, 460]} say="前轴搬的，占一共搬的几成"><Span from={[bar[0], 473]} to={[cut, 473]} /></Mark>
      <Mark s="Do" on={split} anchor="middle" at={[360, 558]} say={`1 g 时两根轴一共搬 ${ONE.toFixed(0)} N`}><Span from={[bar[0], 528]} to={[bar[1], 528]} /></Mark>
      <Show on={chart}>
        <Axes x={[90, X(1.6)]} y={[470, Y(1.75)]} xs={[[X(0), "0"], [X(0.5), "0.5"], [X(1), "1"]]} ys={[[Y(0.5), "0.5"], [Y(1), "1"], [Y(1.5), "1.5"]]} name="" side="侧向力 ÷ 这根轴压着的重量" />
        <path className="line faint" d={line([X(0), Y(0)], [X(1.6), Y(1.6)])} /><text x={X(0.62)} y={Y(0.62) + 34}>要出的：几个 g 就是几倍</text>
        <A className="line" d={(t: number) => plot((n) => [X(n), Y(supply("f", n, high(t)))], 0, 1.6)} />{dot("f")}<A className="span dash" d={down("f")} />
      </Show>
      <Show on={(t) => during(t, 1, 2)}><text x={X(0.25)} y={Y(supply("f", 0.25, 1)) + 34}>前轴能出的</text></Show>
      <Show on={both}><A className="line soft" d={(t: number) => plot((n) => [X(n), Y(supply("r", n, high(t)))], 0, 1.6)} />{dot("r")}<A className="span dash" d={down("r")} /></Show>
      <Show on={(t) => during(t, 2)}><text x={X(0.75)} y={Y(1.5) - 14} className="dim">后轴能出的</text></Show>
      <Mark s="nf" on={(t) => during(t, 1, 2)} anchor="end" at={[X(full("f", 1)) + 2, 498]} />
      <Mark s="nr" on={(t) => during(t, 2)} at={[X(full("r", 1)) + 2, 498]} />
      <Mark s="B" on={(t) => during(t, 2)} anchor="middle" at={[X((full("f", 1) + full("r", 1)) / 2), 552]} say="后轴比前轴晚几成"><Span from={[X(full("f", 1)), 520]} to={[X(full("r", 1)), 520]} /></Mark>
      <Show on={(t) => during(t, 1)}><text x={X(1.6)} y={552} textAnchor="end" className="dim">横向加速度，几个 g</text></Show>
      <Show on={(t) => since(t, 3)}><text x={X(0.12)} y={Y(1.6)}>没有载荷可搬：两条线都平了</text><text x={X(full("f", 0))} y={506} textAnchor="middle">几乎同时用满</text></Show>
    </Art>
  );
}

/** missing：λ 还空着 */
export function Missing() {
  const X = (l: number) => 60 + l * 600, at = target();
  return (
    <Art h={420} label={`λ 从 0 到 1。平衡点在 ${at.toFixed(2)}，比它小车尾先滑，比它大车头先滑。这辆车在哪里还不知道`}>
      <Mark s="lam" at={[60, 130]} say="载荷转移里，前轴分走几成"><rect className="rear" x={X(0)} y={160} width={600} height={40} /></Mark>
      <path className="even edge" d={line([X(at), 150], [X(at), 300])} /><path className="even" d={line([X(at), 150], [X(at), 300])} />
      <text x={X(0)} y={228} className="dim">0</text><text x={X(1)} y={228} textAnchor="end" className="dim">1</text>
      <text x={X(at) - 14} y={270} textAnchor="end">← 车尾先滑</text><text x={X(at) + 14} y={270}>车头先滑 →</text><text x={X(at)} y={330} textAnchor="middle">平衡点 {at.toFixed(2)}：两头一起用满</text>
      {[0.25, 0.75].map((l) => <text key={l} x={X(l)} y={187} textAnchor="middle" className="in">？</text>)}<text x={360} y={384} textAnchor="middle">这辆车自己在哪一边？</text>
    </Art>
  );
}

/** rubber：两个轮子同一个角度用满；μ 随 N 下降；F_max 弯下来 */
export function Rubber() {
  const x0 = 90, x1 = 670, y0 = 480, y1 = 80, one: Num = (t) => until(t, 0), two: Num = (t) => during(t, 1), three: Num = (t) => since(t, 2);
  const A1 = (d: number) => x0 + (d / 10) * (x1 - x0), F = (v: number) => y0 - (v / 9000) * (y0 - y1), N = (n: number) => x0 + (n / 7600) * (x1 - x0), M = (v: number) => y0 - (v / 1.9) * (y0 - y1), H = (v: number) => y0 - (v / 13000) * (y0 - y1);
  const mu = (n: number) => a - b * n, N0 = TYRE.N0, out = WF / 2 + 2000, inn = WF / 2 - 2000, wheel = (n: number) => (d: number): P2 => [A1(d), F(slipUse(TYRE, (d * Math.PI) / 180) * grip(TYRE, n))], full = (TYRE.full * 180) / Math.PI, big = 6000;
  return (
    <Art label="压得重和压得轻的两个轮子在同一个侧偏角用满；摩擦系数随载荷沿直线下降；一个轮子最多能出的侧向力随载荷增加，但越来越慢">
      <Show on={one}><Axes x={[x0, x1]} y={[y0, y1]} xs={[0, 2, 4, 6, 10].map((d) => [A1(d), `${d}°`])} ys={[2, 4, 6, 8].map((v) => [F(v * 1000), `${v}`])} name="侧偏角 α" side="一个轮子的侧向力（kN）" />
        <path className="line" d={plot(wheel(out), 0, 10)} /><path className="line soft" d={plot(wheel(inn), 0, 10)} /><text x={A1(7.7)} y={F(grip(TYRE, out)) - 14} textAnchor="end">外侧轮，压得重</text><text x={A1(7.7)} y={F(grip(TYRE, inn)) - 14} textAnchor="end">内侧轮，压得轻</text></Show>
      <Mark s="as" on={one} anchor="middle" at={[A1(full), y0 + 26]}><path className="span dash" d={line([A1(full), y0], [A1(full), y1 + 10])} /></Mark>
      <Show on={(t) => since(t, 1)}><Axes x={[x0, x1]} y={[y0, y1]} xs={[0, 2000, 4000, 6000].map((n) => [N(n), `${n}`])} ys={[]} name="一个轮子的载荷 N（牛）" side="" /></Show>
      <Show on={two}><g className="axis">{[0.5, 1, 1.5].map((v) => <g key={v}><path d={line([x0, M(v)], [x1, M(v)])} /><text x={x0 - 10} y={M(v) + 5} textAnchor="end">{v}</text></g>)}</g><path className="line" d={line([N(0), M(a)], [N(7400), M(mu(7400))])} />
        {[1000, big].map((n) => <g key={n}><circle className="here" cx={N(n)} cy={M(mu(n))} r={5} /><text x={N(n)} y={M(mu(n)) + (n > N0 ? 34 : -16)} textAnchor="middle">{mu(n).toFixed(2)}</text></g>)}</Show>
      <Mark s="mu" on={two} at={[x0, y1 - 16]} say="最大侧向力 ÷ 载荷" /><Mark s="a" on={two} at={[N(0) + 10, M(a) - 12]}><circle className="here" cx={N(0)} cy={M(a)} r={5} /></Mark>
      <Mark s="muz" on={two} at={[x0 + 10, M(TYRE.mu0) + 26]}><path className="span dash" d={line([x0, M(TYRE.mu0)], [N(2 * N0), M(TYRE.mu0)])} /></Mark>
      <Mark s="Nz" on={two} at={[N(N0) + 10, y0 - 14]} say="参考载荷"><path className="span dash" d={line([N(N0), M(TYRE.mu0)], [N(N0), y0])} /></Mark>
      <Mark s="s" on={two} anchor="end" at={[x1 + 8, M(TYRE.mu0) - 16]} before="再多一个参考载荷，少 " after={<><It>μ</It><Sub>0</Sub></>}><Span from={[N(2 * N0), M(TYRE.mu0)]} to={[N(2 * N0), M(mu(2 * N0))]} /></Mark>
      <Mark s="b" on={two} at={[x0 + 14, M(1.12)]} before="斜率：每多压 1 N 少 " />
      <Show on={three}><g className="axis">{[3, 6, 9, 12].map((v) => <g key={v}><path d={line([x0, H(v * 1000)], [x1, H(v * 1000)])} /><text x={x0 - 10} y={H(v * 1000) + 5} textAnchor="end">{v}</text></g>)}<text x={x0} y={y1 - 16}>最多能出的侧向力（kN）</text></g>
        <path className="line faint" d={line([N(0), H(0)], [N(7400), H(a * 7400)])} /><path className="line" d={plot((n) => [N(n), H(grip(TYRE, n))], 0, 7400)} /></Show>
      <Tag s="Fax" on={three} at={[N(4300), H(grip(TYRE, 4300)) + 42]} />
      <Mark s="a" on={three} anchor="end" at={[N(5000) - 14, H(a * 5000) - 10]} after={<It>N</It>} say="摩擦系数不变的话" />
      <Mark s="b" on={three} anchor="start" at={[N(big) + 12, H((a * big + grip(TYRE, big)) / 2) + 6]} after={<><It>N</It>²</>}><Span from={[N(big), H(a * big)]} to={[N(big), H(grip(TYRE, big))]} /></Mark>
      <Mark s="N" on={three} at={[N(big) + 10, y0 - 14]}><path className="span dash" d={line([N(big), H(grip(TYRE, big))], [N(big), y0])} /></Mark>
    </Art>
  );
}
