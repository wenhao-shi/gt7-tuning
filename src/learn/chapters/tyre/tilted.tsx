import { useContext } from "react";
import { At } from "../../kit/Beside.tsx";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { A, Art, Letter, line, Show, Span, Turn, Vec, type Live, type P2 } from "../../kit/draw.tsx";
import { degree, pct, pts, radian } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play } from "../../kit/Play.tsx";
import { during, ramp } from "../../kit/scrub.ts";
import { hands } from "../../state.ts";
import { Car, HT, LF, LR, Mark, of, Way } from "./car.tsx";
import { BENDS } from "./numbers.ts";
import { start } from "./start.ts";
import { stairs } from "./tilt.ts";
import { slanted } from "./trials.ts";

/* 第二步的图：车头和车轮斜着 */
const { m } = kit("tyre"), { use, put } = hands("tyre"), only = (from: number, to = from) => (t: number) => during(t, from, to);
/** 从 p 朝 a 的方向走 d。a 从正上方量起，往左（弯心）为正，弧度 */
const go = ([x, y]: P2, a: number, d: number): P2 => [x - Math.sin(a) * d, y - Math.cos(a) * d], up = (a: number) => Math.PI / 2 + a;

/** nose：路在车下面流过去，车头一直往弯里多指几度。角度画大了，它们之间的关系是真的 */
export function Nose() {
  const k = 84, O: P2 = [404, 318], R = 700, C: P2 = [O[0] - R, O[1]], be = radian(13), alf = radian(24), front = go(O, be, LF * k), back = go(O, be, -LR * k);
  /** 这一点绕着弯心走，正往哪边去 */
  const heads = (p: P2) => -Math.atan2(p[1] - C[1], p[0] - C[0]), gf = heads(front), gr = heads(back), de = gf + alf - be, ticks = Array.from({ length: 17 }, (_, i) => (i - 8) * 0.075), LONG = 0.5;
  const ray = (p: P2, a: number, d: number, soft = false) => <path className={soft ? "span dash" : "span"} d={line(p, go(p, a, d))} />, edge = (r: number) => line(...Array.from({ length: 41 }, (_, i): P2 => { const a = -0.5 + i / 40; return [C[0] + r * Math.cos(a), C[1] - r * Math.sin(a)]; }));
  return (
    <Play name="一直绕着弯走" length={LONG} rest={0} slow={6} hold={0}>
      <Art label="从上面看，车绕着左边的弯心走。车头一直比走的方向往弯里多指 β；前轮又比车身多转 δ。角度画大了">
        <clipPath id="tyre-nose"><rect x={0} y={0} width={720} height={600} /></clipPath>
        <g clipPath="url(#tyre-nose)">
          {[R - 205, R + 205].map((r) => <path key={r} className="kerb" d={edge(r)} />)}
          <InTime><A as="g" transform={(t: number) => `rotate(${((t / LONG) * degree(0.075)).toFixed(3)} ${C[0]} ${C[1]})`}>{ticks.map((a) => <path key={a} className="kerb tick" d={[R - 205, R + 205].map((r) => line([C[0] + (r - 7) * Math.cos(a), C[1] - (r - 7) * Math.sin(a)], [C[0] + (r + 7) * Math.cos(a), C[1] - (r + 7) * Math.sin(a)])).join("")} />)}</A></InTime>
        </g>
        <Way /><Car at={O} k={k} turn={degree(be)} steer={degree(de)} />
        <Show on={only(0)}>
          {ray(O, 0, 196, true)}{ray(back, be, 172)}{ray(back, gr, 172, true)}{ray(O, be, 196)}
          <text x={O[0] + 12} y={O[1] - 178} className="dim">重心走的方向</text>
        </Show>
        <Mark s="be" on={only(0)} anchor="end" at={[O[0] - 46, O[1] - 184]} say="车头多指"><Turn at={O} r={168} from={up(0)} to={up(be)} /></Mark>
        <Mark s="alr" on={only(0)} at={[back[0] + 34, back[1] - 148]}><Turn at={back} r={140} from={up(gr)} to={up(be)} /></Mark>
        <Mark s="lr" on={only(0)} at={[back[0] + 124, back[1] - 40]}><Span from={go(go(O, be, 0), be - Math.PI / 2, 108)} to={go(back, be - Math.PI / 2, 108)} /></Mark>
        <Mark s="R" on={only(0)} anchor="start" at={[24, O[1] - 14]} before="离弯心 "><path className="span dash" d={line([0, O[1]], O)} /></Mark>
        <Show on={only(1)}>
          {ray(front, gf, 168, true)}{ray(front, be, 168)}{ray(front, gf + alf, 168)}
          <text x={front[0] + 14} y={front[1] - 158}>车身</text><text x={go(front, gf + alf, 176)[0]} y={go(front, gf + alf, 176)[1] + 2} textAnchor="end">前轮</text>
        </Show>
        <Mark s="alf" on={only(1)} anchor="end" at={[go(front, gf + alf * 0.8, 112)[0] - 30, go(front, gf + alf * 0.8, 112)[1] + 34]} before="从走的方向量 "><Turn at={front} r={96} from={up(gf)} to={up(gf + alf)} /></Mark>
        <Mark s="de" on={only(1)} anchor="middle" at={[go(front, be + de / 2, 150)[0], go(front, be + de / 2, 150)[1] - 4]}><Turn at={front} r={132} from={up(be)} to={up(be + de)} /></Mark>
      </Art>
    </Play>
  );
}

/** tug：前轮比车身多转 δ，外侧前轮往后拽得多。先看车头怎么被拽出去，再量两根力臂 */
export function Tug() {
  const at = useContext(At), k = 96, O: P2 = [380, 318], de = radian(22), OUT = 232, IN = 34, LONG = 2.6;
  /** 车头被拽出去多少度；前轴补上的那一份出来了几成 */
  const swung = (t: number) => (at.t > 0.5 ? 0 : -13 * (ramp(t, 0.4, 1.2) - ramp(t, 1.7, 2.4))), more = (t: number) => (at.t > 0.5 ? 1 : ramp(t, 1.35, 1.75));
  const spot = (x: number, y: number) => (t: number): P2 => { const a = radian(swung(t)); return [O[0] + x * k * Math.cos(a) + y * k * Math.sin(a), O[1] - x * k * Math.sin(a) + y * k * Math.cos(a)]; };
  const outer = spot(HT, -LF), inner = spot(-HT, -LF), mid = spot(0, -LF), push = (p: (t: number) => P2, a: number, d: number) => (t: number) => go(p(t), a + radian(swung(t)), d), side = de + Math.PI / 2;
  const back = (p: (t: number) => P2, d: number) => push(p, Math.PI, d * Math.sin(de)), both = only(0, 1);
  return (
    <Play name="前轴先不补，再补上" length={LONG} rest={1.25} slow={1} steps={[0]}>
      <Art label="从上面看，前轮往弯里转了 δ。外侧前轮的侧向力大，有一份朝后，把车头往弯外拽；前轴多出一份力，才把车头拉回来">
        <Way />
        <InTime>
          <A as="g" transform={(t: number) => `rotate(${(-swung(t)).toFixed(2)} ${O[0]} ${O[1]})`}><Car at={O} k={k} steer={degree(de)} /></A>
          <Show on={both}>
            <Mark s="Ffo" at={(t) => { const p = push(outer, side, OUT)(t); return [p[0] + 12, p[1] + 34]; }} anchor="start"><Vec from={outer} to={push(outer, side, OUT)} /></Mark>
            <Mark s="Ffi" at={(t) => { const p = push(inner, side, IN)(t); return [p[0] - 6, p[1] + 26]; }} anchor="end"><Vec from={inner} to={push(inner, side, IN)} /></Mark>
            <Vec className="b" from={outer} to={back(outer, OUT * 1.25)} /><Vec className="b" from={inner} to={back(inner, IN * 1.25)} />
          </Show>
          <A as="text" x={(t: number) => outer(t)[0] + 34} y={(t: number) => outer(t)[1] + 84}>往后拽</A>
          <Show on={(t) => (at.t > 0.5 ? 0 : ramp(-swung(t), 2, 8) * (1 - more(t)))}><Turn at={O} r={216} from={1.72} to={1.2} /><text x={700} y={78} textAnchor="end">车头被拽向弯外</text></Show>
          <Show on={(t) => more(t)}><Mark s="Fe" at={(t) => { const p = push(mid, Math.PI / 2, 210)(t); return [p[0] - 8, p[1] - 30]; }} anchor="end" say="前轴补的"><Vec from={(t) => push(mid, Math.PI / 2, 116)(t)} to={(t) => push(mid, Math.PI / 2, 116 + 100 * more(t))(t)} /></Mark></Show>
        </InTime>
        <Mark s="de" on={only(1)} at={[outer(0)[0] + 30, outer(0)[1] - 78]}><path className="span dash" d={line(outer(0), go(outer(0), 0, 112))} /><path className="span" d={line(outer(0), go(outer(0), de, 112))} /><Turn at={outer(0)} r={92} from={up(0)} to={up(de)} /></Mark>
        <Mark s="T" on={only(1)} anchor="middle" at={[O[0] + (HT * k) / 2, O[1] + 8]} after="/2"><Span from={[O[0], O[1] + 24]} to={[O[0] + HT * k, O[1] + 24]} /><path className="span dash" d={line([O[0] + HT * k, O[1] + 24], outer(0))} /></Mark>
        <Mark s="L" on={only(1)} anchor="end" at={[O[0] - 162, O[1] + 40]}><Span from={[O[0] - 150, mid(0)[1]]} to={[O[0] - 150, O[1] + LR * k]} /></Mark>
        <Mark s="Fe" on={only(1)} at={[O[0] + 122, O[1] + LR * k + 8]} before="后轴少出 "><path className="span dash" d={line([O[0], O[1] + LR * k], [O[0] + 114, O[1] + LR * k])} /></Mark>
      </Art>
    </Play>
  );
}

/** tip：从车里看，弯心偏前一点，所以人往弯外甩，也往后靠 */
export function Tip() {
  const k = 96, O: P2 = [400, 318], be = radian(17), long = 250, tip = go(O, Math.PI / 2 - be, long), LONG = 1, far = (t: number) => ramp(t, 0.05, 0.75) * 104, ball = (t: number) => go(O, -Math.PI / 2 - be, far(t));
  return (
    <Play name="座位上的一个球" length={LONG} rest={0.8} slow={2}>
      <Art label="从车里看，加速度指着弯心，弯心在左边、偏前一点。加速度有一小份朝着车头，座位上的球就往弯外滚，也往后滚">
        <Way /><Car at={O} k={k} dot={false} />
        <path className="span dash" d={line(O, [O[0] - 270, O[1]])} /><path className="span dash" d={line([tip[0], O[1]], tip)} />
        <Mark s="n" anchor="end" at={[tip[0] - 4, tip[1] - 14]} after={<Letter s={of("g")} />} say="指着弯心"><Vec from={O} to={tip} /></Mark>
        <Mark s="ab" anchor="end" at={[tip[0] - 14, (tip[1] + O[1]) / 2 + 8]}><Vec className="b" from={[tip[0], O[1]]} to={[tip[0], tip[1] + 2]} /></Mark>
        <Mark s="be" at={[O[0] - 168, O[1] + 34]} anchor="middle"><Turn at={O} r={150} from={Math.PI} to={Math.PI - be} /></Mark>
        <text x={O[0] - 278} y={O[1] + 34} className="dim">正侧面</text>
        <InTime>
          <A className="span dash" d={(t: number) => line(O, ball(t))} /><circle className="seat" cx={O[0]} cy={O[1]} r={11} /><A as="circle" className="here" r={11} cx={(t: number) => ball(t)[0]} cy={(t: number) => ball(t)[1]} />
        </InTime>
        <text x={O[0] + 128} y={O[1] + 52}>往弯外甩，</text><text x={O[0] + 128} y={O[1] + 82}>也往后靠</text>
      </Art>
    </Play>
  );
}

/* slant ———— 弯有多急、轮胎斜到几度才用满 */
export const SlantKnobs = () => (
  <div className="sliders">
    <Range name={<>弯的半径 {m`\vR`}</>} of={of("R")} value={use((s) => s.radius)} from={start.radius} min={20} max={130} step={5} show={(x) => `${x} m`} onChange={(radius) => put({ radius })} />
    <Range name={<>全部在滑的角度 {m`\vas`}</>} of={of("as")} value={use((s) => s.soft)} from={start.soft} min={5} max={9} step={0.5} show={(x) => `${x.toFixed(1)}°`} onChange={(soft) => put({ soft })} />
  </div>
);
const deg = (rad: number) => `${degree(rad).toFixed(1).replace(/^-(?=0\.0)/, "").replace("-", "−")}°`;
/** 车头朝哪边斜、斜多少。朝弯里，载荷往后搬；朝弯外，往前搬 */
export const facing = (nose: number) => (Math.abs(degree(nose)) < 0.05 ? "0.0°" : `往弯${nose > 0 ? "里" : "外"} ${deg(Math.abs(nose))}`);
export function SlantReads() {
  const now = slanted(use((s) => s)), was = slanted(start);
  return <Reads><Read name={<>车头斜 {m`\vbe`}</>} was={`原始 ${facing(was.nose)}`}>{facing(now.nose)}</Read><Read name={<>前轮再斜 {m`\vde`}</>} was={`原始 ${deg(was.steer)}`}>{deg(now.steer)}</Read><Read name={<>前轴、后轴用满</>} was={`原始 ${was.f.toFixed(2)}、${was.r.toFixed(2)}`}>{now.f.toFixed(2)} g、{now.r.toFixed(2)} g</Read></Reads>;
}
/** 角度画大几倍 */
const TIMES = 4;
export function Slant() {
  const now = slanted(use((s) => s)), was = slanted(start), [ref, w] = useWidth(), X = (v: number) => 4 + ((v + 0.04) / 0.22) * (w - 12);
  const O: P2 = [330, 196], k = 62, aim = (s: typeof now, tone: string) => { const a = s.nose * TIMES, p = go(O, a, LF * k); return <g key={tone}><path className={`line ${tone}`} d={line(go(O, a, -LR * k - 60), go(p, a, 74))} /><path className={`line ${tone}`} d={line(go(p, a + s.steer * TIMES, -30), go(p, a + s.steer * TIMES, 74))} /></g>; };
  const rows = [["后轮还要推车", "from", "push"], ["外侧前轮拽车头", "push", "tugged"], ["车头斜，载荷前后搬", "tugged", "all"]] as const, H = 48, top = 34;
  return (
    <>
      <div className="sheet tilt"><Art h={360} label={`前轴用满时，车头斜 ${facing(now.nose)}，前轮再斜 ${deg(now.steer)}；原始是 ${facing(was.nose)} 和 ${deg(was.steer)}`}>
        <Way /><Car at={O} k={k} turn={degree(now.nose * TIMES)} steer={degree(now.steer * TIMES)} dot={false} />{aim(now, "b")}{aim(was, "a")}
        <path className="span dash" d={line([O[0], O[1] + 150], [O[0], 14])} /><text x={O[0] + 12} y={28} className="dim">走的方向</text>
        <text x={500} y={150} className="dim">角度放大 {TIMES} 倍</text>
      </Art></div>
      <p className="key"><i className="a" />原始的车头和前轮<i className="b" />现在的</p>
      <div ref={ref} className="stairs">
        <svg width={w} height={top + H * 4 + 4} viewBox={`0 0 ${w} ${top + H * 4 + 4}`} role="img" aria-label={`平衡一步一步走到 ${pct(now.all)}，原始是 ${pct(was.all)}`}>
          <path className="mark" d={`M${X(0)} 18V${top + H * 4}`} /><text x={X(0) - 8} y={12} textAnchor="end" className="dim">← 甩尾</text><text x={X(0) + 8} y={12} className="dim">推头 →</text>
          {rows.map(([name, a, b], i) => { const y = top + i * H, at = (s: typeof now) => [Math.min(X(s[a]), X(s[b])), Math.max(2, Math.abs(X(s[b]) - X(s[a])))] as const, [x, long] = at(now), [x0, long0] = at(was); return (
            <g key={name}><text x={X(0) + 8} y={y + 13}>{name}<tspan dx={10}>{pts(now[b] - now[a])}</tspan></text><rect className="move b" x={x} y={y + 20} width={long} height={15} /><rect className="line a" x={x0} y={y + 20} width={long0} height={15} /></g>); })}
          <text x={X(0) + 8} y={top + 3 * H + 13}>加起来<tspan dx={10}>{pct(now.all)}</tspan></text><path className="line b" d={`M${X(now.all)} ${top + 3 * H + 16}v24`} /><path className="line a" d={`M${X(was.all)} ${top + 3 * H + 16}v24`} />
        </svg>
      </div>
    </>
  );
}

/** sum：三个弯，两步各走多远，停在哪里 */
export function Sum() {
  const X = (v: number) => 150 + v * 100 * 31, chain = (from: Live<P2>, to: Live<P2>, tone = "") => <Vec className={tone} from={from} to={to} />;
  return (
    <Art label="三个弯都一样：后轮还要推车把平衡拉向甩尾，车头和车轮斜着把它推向推头，推得更远">
      <path className="mark" d={line([X(0), 52], [X(0), 540])} /><text x={X(0) - 12} y={34} textAnchor="end" className="dim">← 甩尾</text><text x={X(0) + 12} y={34} className="dim">推头 →</text>
      {BENDS.map(([name, radius], i) => { const s = stairs({ radius }), y = 92 + i * 164; return (
        <g key={name}>
          <text x={X(0) + 12} y={y}>{name}<tspan className="dim">{` ${radius} m`}</tspan></text>
          <path className="line soft" d={line([X(s.from), y + 16], [X(s.from), y + 44])} />{chain([X(s.from), y + 30], [X(s.push), y + 30])}<text x={X(s.from) + 14} y={y + 37}>后轮还要推车 {pts(s.push - s.from)}</text>
          <path className="span dash" d={line([X(s.push), y + 30], [X(s.push), y + 78])} />{chain([X(s.push), y + 78], [X(s.all), y + 78], "b")}<text x={X(0) + 12} y={y + 112}>车头和车轮斜着 {pts(s.all - s.push)}</text>
          <path className="line b" d={line([X(s.all), y + 62], [X(s.all), y + 94])} /><text x={X(s.all) + 12} y={y + 85}>{pct(s.all)}</text>
        </g>); })}
    </Art>
  );
}
