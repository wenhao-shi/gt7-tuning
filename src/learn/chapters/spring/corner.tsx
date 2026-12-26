import type { ReactNode } from "react";
import { A, Art, It, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play } from "../../kit/Play.tsx";
import { path, since, until } from "../../kit/scrub.ts";
import { G, REF, WHEELBASE } from "../../model/reference.ts";
import { brakeLoad, cornerMass, hertzOf, wheelRateOf } from "./model.ts";
import { hertz } from "./rates.ts";

/* 一角车身：离开平衡多远、每秒晃几次、每 1 g 移动多远。再把车的侧面放进来：刹车、前后各晃多快 */
const { Mark, of } = kit("spring"), TAU = 2 * Math.PI;
export const coil = (a: P2, b: P2, r: number, n = 10) => line(a, ...Array.from({ length: n - 1 }, (_, i): P2 => { const u = (i + 1) / n; return [a[0] + (b[0] - a[0]) * u + (i % 2 ? r : -r), a[1] + (b[1] - a[1]) * u]; }), b);
const mm = (x: number) => (x * 1000).toFixed(0);

/** 车轮和地面不动，上面是一块车身。y 是车身底边，w 是它一半的宽 */
const GROUND = 520, WHEEL = 48, FOOT = GROUND - 2 * WHEEL - 8, REST = 300;
function Body({ x, y, w = 118, h = 104 }: { x: (t: number) => number; y: (t: number) => number; w?: number; h?: number }) {
  return (
    <>
      <A className="thin" d={(t: number) => line([x(t) - 120, GROUND], [x(t) + 120, GROUND])} /><A as="circle" className="face" cx={x} cy={GROUND - WHEEL} r={WHEEL} /><A className="frame" d={(t: number) => line([x(t), GROUND - WHEEL], [x(t), FOOT], [x(t) - 22, FOOT], [x(t) + 22, FOOT])} />
      <A className="coil" d={(t: number) => coil([x(t), FOOT], [x(t), y(t)], 17)} />
      <A className="body solid" d={(t: number) => `${line([x(t) - w, y(t)], [x(t) - w, y(t) - h * 0.62], [x(t) - w * 0.3, y(t) - h], [x(t) + w, y(t) - h], [x(t) + w * 0.92, y(t) - h * 0.66], [x(t) + w, y(t) - h * 0.33], [x(t) + w * 0.92, y(t)])}Z`} />
    </>
  );
}

/** corner：离开平衡位置 z，弹簧就往回拉 k_w z；放开以后，一秒里几个来回 */
export function Corner() {
  const up = 52, x = (t: number) => path(t, [300, 170]), y = () => REST - up, hz = hertzOf("f"), first = (t: number) => until(t, 0), then = (t: number) => since(t, 1), L = 400, R = 690, X = (s: number) => L + s * (R - L), Y = (z: number) => REST - z * up;
  const wave = line(...Array.from({ length: 161 }, (_, i): P2 => [X(i / 160), Y(Math.cos((TAU * hz * i) / 160))]));
  return (
    <Art label="一角车身压在弹簧上，离开平衡位置 z，弹簧多出来的力是 k_w 乘 z，指回平衡位置；放开以后在平衡位置上下晃，一秒里的来回数就是频率">
      <Body x={x} y={y} />
      <A className="span dash" d={(t: number) => line([x(t) - 160, REST], [path(t, [540, R]), REST])} /><Show on={first}><text x={462} y={REST + 34} className="dim">停着的位置</text></Show><Show on={then}><text x={24} y={REST + 24} className="dim say-more">停着的位置</text></Show>
      <Mark s="z" at={(t) => [path(t, [462, 318]), REST - up / 2 + 5]}><Span from={(t) => [path(t, [448, 304]), REST]} to={(t) => [path(t, [448, 304]), REST - up]} /></Mark>
      <Show on={first}><text x={482} y={REST - up / 2 + 5}>往上为正</text></Show>
      <Mark s="kw" on={first} anchor="end" after={<It> z</It>} at={[206, REST - up + 36]}><Vec from={[222, REST - up + 6]} to={[222, REST - up + 78]} /></Mark>
      <Show on={first}><text x={206} y={REST + 34} textAnchor="end" className="dim">比停着时<tspan x={206} dy="1.25em">多出来的力</tspan></text></Show>
      <Mark s="ms" on={first} anchor="middle" at={[300, REST - up - 44]} after={` = ${cornerMass("f").toFixed(0)} kg`}><circle className="here" cx={300} cy={REST - up - 28} r={5} /></Mark>
      <Mark s="kw" on={first} at={[340, 372]} say="这根弹簧折算到车轮处">{null}</Mark>
      <Show on={then}><path className="line" d={wave} /><path className="span dash" d={line([288, REST - up], [L, REST - up])} /><text x={R} y={REST + up + 92} textAnchor="end" className="dim">放开以后过了多久</text></Show>
      <Mark s="fq" before="1/" on={then} anchor="middle" at={[X(0.5 / hz) + 12, REST - up - 26]} say="一个来回"><Span from={[X(0), REST - up - 16]} to={[X(1 / hz), REST - up - 16]} /></Mark>
      <Show on={then}><Span from={[X(0), REST + up + 34]} to={[X(1), REST + up + 34]} /><text x={X(0.5)} y={REST + up + 60} textAnchor="middle">1 秒里 {hz.toFixed(2)} 个来回</text></Show>
    </Art>
  );
}

/* ---------- 车的侧面，车头朝左 ---------- */
const K = 132, FRONT = 178, ROAD = 420, TYRE = 0.335, SHELL: P2[] = [[-0.86, 0.3], [-0.88, 0.52], [-0.45, 0.72], [0.45, 0.86], [1.05, 1.2], [1.75, 1.23], [2.6, 0.98], [3.42, 0.94], [3.5, 0.6], [3.42, 0.3]];
/** 前轴处抬高 f、后轴处抬高 r 格时，车身上离前轴 x 米、离地 y 米的一点 */
export const side = (f: number, r: number, road = ROAD) => (x: number, y: number): P2 => { const u = x / WHEELBASE, turn = (f - r) / (WHEELBASE * K); return [FRONT + x * K + turn * y * K, road - y * K - f * (1 - u) - r * u]; };
export function Side({ f, r, road = ROAD, ghost }: { f: (t: number) => number; r: (t: number) => number; road?: number; ghost?: boolean }) {
  return (
    <>
      {[0, WHEELBASE].map((x) => <circle key={x} className="face" cx={FRONT + x * K} cy={road - TYRE * K} r={TYRE * K} />)}<path className="thin" d={line([30, road], [690, road])} />
      {ghost && <path className="span dash" d={`${line(...SHELL.map(([x, y]) => side(0, 0, road)(x, y)))}Z`} />}
      <A className="body clear" d={(t: number) => `${line(...SHELL.map(([x, y]) => side(f(t), r(t), road)(x, y)))}Z`} />
    </>
  );
}

/** sag：竖直 1 g 时车身移动 z_1；刹车 1 g 时前轴多压多少，车头沉多少 */
export function Sag() {
  const one = (t: number) => until(t, 0), two = (t: number) => since(t, 1), z1 = 1 / (TAU * hertzOf("f")) ** 2 * G, drop = z1 * 3500, dive = brakeLoad() / wheelRateOf("f"), nose = -dive * 2200, cg: P2 = [FRONT + (1 - REF.frontWeight) * WHEELBASE * K, ROAD - REF.cgHeight * K], far = FRONT + WHEELBASE * K, y = REST + drop;
  return (
    <Art label="冲过坡底，车身往上加速 1 g，弹簧要多出 m_s g 的力，车身比停着时低 z_1；刹车 1 g，地面往后拉 m g，重心高 h，前轮多压，后轮少压，车头沉下去">
      <Show on={one}>
        <Body x={() => 330} y={() => y} />
        <path className="span dash" d={`${line([212, REST], [212, REST - 64], [295, REST - 104], [448, REST - 104], [438, REST - 69], [448, REST - 34], [438, REST])}Z`} />
        <path className="span dash" d={line([448, REST], [540, REST])} /><path className="span dash" d={line([448, y], [540, y])} /><text x={224} y={REST - 116} className="dim">停着的位置</text>
      </Show>
      <Mark s="zg" on={one} at={[534, REST + drop / 2 + 5]} after={<> = {mm(z1)} mm<tspan className="say-more">，画大了</tspan></>}><Span from={[522, REST]} to={[522, y]} /></Mark>
      <Mark s="g" on={one} anchor="end" at={[150, REST - 10]} before="往上加速 1 "><Vec from={[166, REST + 50]} to={[166, REST - 60]} /></Mark>
      <Mark s="ms" on={one} at={[392, y + 40]} after={<><It>g</It> 弹簧多出这么大的力</>}><Vec from={[376, FOOT - 4]} to={[376, y + 6]} /></Mark>
      <Show on={two}><Side f={() => nose} r={() => -nose * 0.6} ghost /><text x={FRONT - 118} y={ROAD - 232} className="dim">虚线是没刹车的时候；车头往下的动作画大了</text>
        <text x={FRONT + 12} y={ROAD + 38}>每个前轮多压 <It>mgh</It>/2<It>L</It></text><Vec from={[FRONT, ROAD + 56]} to={[FRONT, ROAD + 6]} /><text x={far - 12} y={ROAD + 38} textAnchor="end" className="say-more">每个后轮少压同样多</text><Vec from={[far, ROAD + 6]} to={[far, ROAD + 56]} />
        <text x={FRONT - 118} y={ROAD - 206} className="dim">前弹簧压短，车头沉 {mm(dive)} mm</text></Show>
      <Mark s="m" on={two} anchor="middle" after={<><It>g</It><tspan className="say-more"> 地面往后拉</tspan></>} at={[(FRONT + cg[0]) / 2 + 16, ROAD - 16]}><Vec from={[FRONT + 52, ROAD - 6]} to={[cg[0] - 18, ROAD - 6]} /></Mark>
      <Mark s="h" on={two} at={[cg[0] + 14, cg[1] + 4]} say="重心离地"><Span from={[cg[0], ROAD - 6]} to={cg} /><circle className="here" cx={cg[0]} cy={cg[1]} r={6} /></Mark>
      <Mark s="L" on={two} anchor="middle" at={[(FRONT + far) / 2, ROAD + 106]} say="前后车轮中心之间"><Span from={[FRONT, ROAD + 82]} to={[far, ROAD + 82]} /></Mark>
    </Art>
  );
}

/* ---------- 会晃的 ---------- */
/** 从压下去的地方放开，t 秒时在哪里：−1 是最低，1 是最高。没有减振器 */
export const bounce = (hz: number) => (t: number) => -Math.cos(TAU * hz * t);
export const MASSES = [200, 300, 400] as const, SPAN = 1;
/** 停着时压缩多少、晃多大，画面里都放大同样的倍数：每米几格 */
const SCALE = 2300, SWING = 0.008, GRAY = ["line faint", "line soft", "line"] as const;
/** 三块车身，各晃各的。k 是车轮处的刚度 N/m */
function Three({ x0, name, k }: { x0: number; name: ReactNode; k: (mass: number) => number }) {
  const floor = 300, free = 172, W = 272, X = (i: number) => x0 + 46 + i * 92, y = (mass: number) => free + ((mass * G) / k(mass)) * SCALE, T0 = x0 + 4, TX = (t: number) => T0 + (t / SPAN) * (W - 6), TY = (z: number) => 438 - z * 40, same = MASSES.every((m) => Math.abs(hertz(k(m), m) - hertz(k(200), 200)) < 1e-9);
  return (
    <g>
      <text x={x0} y={24}>{name}</text>
      <path className="faint" d={line([x0, free], [x0 + W, free])} /><path className="thin" d={line([x0, floor], [x0 + W, floor])} />
      {MASSES.map((mass, i) => { const hz = hertz(k(mass), mass), tall = mass * 0.21, at = (t: number) => y(mass) - bounce(hz)(t) * SWING * SCALE; return (
        <g key={mass}><A className="coil" d={(t: number) => coil([X(i), floor], [X(i), at(t)], 12, 8)} /><A as="rect" className="mass" x={X(i) - 36} width={72} height={tall} y={(t: number) => at(t) - tall} />
          <A as="text" className="on" textAnchor="middle" x={X(i)} y={(t: number) => at(t) - tall / 2 + 6}>{mass}<tspan className="say-more"> kg</tspan></A><text x={X(i)} y={floor + 24} textAnchor="middle" className="dim">{(k(mass) / 1000).toFixed(0)}<tspan className="say-more"> N/mm</tspan></text><text x={X(i)} y={floor + 48} textAnchor="middle">{hz.toFixed(2)}<tspan className="say-more"> Hz</tspan></text></g>); })}
      <path className="thin" d={line([T0, TY(0)], [TX(SPAN), TY(0)])} />
      {MASSES.map((mass, i) => { const z = bounce(hertz(k(mass), mass)); return same && i ? null : <path key={mass} className={same ? "line" : GRAY[i]} d={line(...Array.from({ length: 141 }, (_, j): P2 => [TX((j / 140) * SPAN), TY(z((j / 140) * SPAN))]))} />; })}
      {MASSES.map((mass, i) => { const z = bounce(hertz(k(mass), mass)); return same && i ? null : <A key={mass} as="circle" className="here" r={5} cx={TX} cy={(t: number) => TY(z(t))} />; })}
      {same ? <text x={x0 + W / 2} y={514} textAnchor="middle" className="dim">三条线重合成一条</text> : MASSES.map((mass, i) => <g key={mass}><path className={GRAY[i]} d={line([X(i) - 40, 509], [X(i) - 18, 509])} /><text x={X(i) - 12} y={514} className="dim">{mass}<tspan className="say-more"> kg</tspan></text></g>)}
    </g>
  );
}
/** 车的两头各晃各的，下面是一把赫兹的尺子 */
function Ends() {
  const f = hertzOf("f"), r = hertzOf("r"), up = 15, road = 292, X = (hz: number) => 60 + hz * 118, y = 440, far = FRONT + WHEELBASE * K, side = (a: number, hz: number, s: "ff" | "fr", name: string) => (
    <g className="def" data-s={of(s)}><A className="arrow both" d={(t: number) => line([a, road - 196], [a, road - 196 - bounce(hz)(t) * up])} /><A as="circle" className="here" r={6} cx={a} cy={(t: number) => road - 196 - bounce(hz)(t) * up} /><text x={a} y={road - 232} textAnchor="middle">{name}</text></g>);
  return (
    <>
      <Side f={(t) => bounce(f)(t) * up} r={(t) => bounce(r)(t) * up} road={road} />
      <path className="span dash" d={line([FRONT - 40, road - 196], [FRONT + 40, road - 196])} /><path className="span dash" d={line([far - 40, road - 196], [far + 40, road - 196])} />{side(FRONT, f, "ff", "车头")}{side(far, r, "fr", "车尾")}
      <rect className="rear" x={X(0.5)} y={y - 12} width={X(1.5) - X(0.5)} height={24} /><rect className="face" x={X(1.5)} y={y - 12} width={X(2) - X(1.5)} height={24} /><path className="front" d={`M${X(3)} ${y - 12}H${X(5)}l16 12l-16 12H${X(3)}Z`} /><path className="base" d={line([X(0), y + 12], [X(5), y + 12])} />
      <text x={X(0.95)} y={y - 24} textAnchor="middle">一般轿车</text><path className="span dash" d={line([X(1.75), y - 14], [X(1.75), y - 58])} /><text x={X(1.75)} y={y - 66} textAnchor="middle">轿车类赛车、中等下压力的方程式</text><text x={X(4.1)} y={y - 24} textAnchor="middle">下压力大的赛车</text>
      {[0, 1, 2, 3, 4, 5].map((n) => <text key={n} x={X(n)} y={y + 36} textAnchor="middle" className="dim">{n}</text>)}<text x={X(5) + 20} y={y + 36} className="dim">Hz</text>
      {([["ff", f], ["fr", r]] as const).map(([s, hz]) => <Mark key={s} s={s} anchor="middle" at={[X(hz), y + 86]} after={` = ${hz.toFixed(2)}`}><path className="even edge" d={line([X(hz), y - 16], [X(hz), y + 64])} /><path className="even" d={line([X(hz), y - 16], [X(hz), y + 64])} /></Mark>)}
    </>
  );
}
/** cars 在某一刻的样子。外面的 At 说读到第几屏，Play 的钟说放到第几秒 */
export const CarsArt = () => (
  <Art h={560} label="左边三块轻重不同的车身，弹簧一样硬，越重晃得越慢；右边频率一样，压缩一样多，动得一模一样。再往后是一辆车，车头和车尾各有各的频率">
    <Show on={(t) => until(t, 0)}><InTime><Three x0={30} name="弹簧一样硬" k={() => wheelRateOf("f")} /><Three x0={418} name="频率一样" k={(m) => m * (TAU * hertzOf("f")) ** 2} /></InTime></Show>
    <Show on={(t) => since(t, 1)}><InTime><Ends /></InTime></Show>
  </Art>
);
export const Cars = () => <Play name="压一下再放开" length={SPAN} rest={0.4} slow={5} hold={0.7}><CarsArt /></Play>;
