import { useContext } from "react";
import { At } from "../../kit/Beside.tsx";
import { A, arc, Art, It, Letter, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play, Says } from "../../kit/Play.tsx";
import { during, ramp } from "../../kit/scrub.ts";
import { PACE, PART, QUARTER, rolls, RW, SPIN_RATE, T, TIGHT } from "./turn.ts";

/* 从上面看：两条路，和差速器正中间的小齿轮。整章都是左转，弯心在左，车头朝上 */
const { Mark, of } = kit("diff");
type Num = (t: number) => number;
const deg = (rad: number) => (rad * 180) / Math.PI;

/** 从上面看的一个轮子，里面一根根毛：点是毛根，跟着轮子走；另一头踩着地。bend 是毛根往后落下几格，负的是往前 */
function Tread({ x, y, w = 72, h = 190, bend }: { x: number; y: number; w?: number; h?: number; bend: number }) {
  return <g><rect className="patch" x={x - w / 2} y={y - h / 2} width={w} height={h} rx={12} />{[-0.36, -0.2, -0.04, 0.12, 0.28].flatMap((v) => [-0.3, 0, 0.3].map((u) => { const X = x + u * w, Y = y + v * h; return <g key={`${u}${v}`}><path className="hair" d={line([X, Y], [X, Y + bend])} /><circle className="root" cx={X} cy={Y + bend} r={3.4} /></g>; }))}</g>;
}

/** paths：转一个直角弯；把路拉直，比送出的胎面；最后看地面给两个轮子的力 */
export function Paths() {
  const at = useContext(At), on = (i: number): Num => () => during(at.t, i), C: P2 = [86, 520], K = 80, r = (s: number) => (TIGHT + (s * T) / 2) * K, put = (s: number, a: number): P2 => [C[0] + r(s) * Math.cos(a), C[1] - r(s) * Math.sin(a)], turned = (t: number) => (t * PACE) / TIGHT;
  const M = 400, x0 = 210, cx = 104;
  return (
    <Play name="转一个直角弯" length={QUARTER} rest={QUARTER} steps={[0]}>
      <Art h={650} label="从上面看一个左转的直角弯，内侧后轮的圆弧短，外侧的长；拉直以后，两个轮子送出的胎面一样长，内侧的路比它短，外侧的比它长；于是地面把内侧轮往前推，把外侧轮往后拖">
        <InTime>
          <Show on={on(0)}>
            <text x={430} y={40} className="dim">从上面看，向左转</text>
            <path className="faint" d={line(C, [C[0] + r(1), C[1]])} /><path className="faint" d={line(C, [C[0], C[1] - r(1)])} /><circle className="dot" cx={C[0]} cy={C[1]} r={5} /><text x={C[0] - 10} y={C[1] + 30} textAnchor="middle" className="dim">弯心</text>
            <path className="line soft" d={arc(C, r(-1), 0, Math.PI / 2)} /><path className="line" d={arc(C, r(1), 0, Math.PI / 2)} />
            {([-1, 1] as const).flatMap((s) => Array.from({ length: Math.floor(rolls(s)) }, (_, i) => { const a = ((i + 1) * Math.PI) / 2 / rolls(s), [x, y] = put(s, a), ux = Math.cos(a), uy = -Math.sin(a), far = s * 30; return <g key={`${s}${i}`}><path className="line" d={line([x - 11 * ux, y - 11 * uy], [x + 11 * ux, y + 11 * uy])} /><text x={x + far * ux} y={y + far * uy + 6} textAnchor="middle" className="dim">{i + 1}</text></g>; }))}
            <A className="frame" d={(t: number) => line(put(-1, turned(t)), put(1, turned(t)))} />
            {([-1, 1] as const).map((s) => <A key={s} as="rect" className="patch" x={-11} y={-28} width={22} height={56} rx={4} transform={(t: number) => `translate(${put(s, turned(t)).map((v) => v.toFixed(1)).join(" ")}) rotate(${(-deg(turned(t))).toFixed(2)})`} />)}
            <text x={430} y={84}>外侧转了 <Says>{(t) => rolls(1, turned(t)).toFixed(1)}</Says> 圈</text><text x={430} y={124}>内侧转了 <Says>{(t) => rolls(-1, turned(t)).toFixed(1)}</Says> 圈</text>
          </Show>
          <Mark s="R" on={on(0)} anchor="middle" at={[C[0] + 160, 594]} say="弯心到两轮正中"><Span from={[C[0], 566]} to={[C[0] + TIGHT * K, 566]} /></Mark>
          <Mark s="T" on={on(0)} at={[C[0] + r(1) + 14, 610]} say="两轮相隔"><Span from={[C[0] + r(-1), 604]} to={[C[0] + r(1), 604]} /></Mark>

          {([-1, 1] as const).map((s, i) => { const y = i ? 440 : 160, go = x0 + M * (1 + s * PART), end = x0 + M; return (
            <g key={s}>
              <Show on={on(1)}>
                <text x={20} y={y - 92}>{i ? "外侧：路比胎面长" : "内侧：路比胎面短"}</text>
                <circle className="face" cx={cx} cy={y} r={RW * 160} /><path className="thin" d={line([30, y + RW * 160], [180, y + RW * 160])} />
                <rect className="front" x={x0} y={y - 48} width={M} height={36} /><text className="in" x={end - 10} y={y - 23} textAnchor="end">1 m</text>
                <rect className="rear" x={x0} y={y + 6} width={go - x0} height={36} /><text className="on" x={go - 10} y={y + 31} textAnchor="end">{(1 + s * PART).toFixed(2)} m</text>
                <path className="span dash" d={line([end, y - 56], [end, y + 84]) + line([go, y + 2], [go, y + 84])} />
              </Show>
              <Mark s="om" on={on(1)} at={[cx + 60, y - 56]}><Turn at={[cx, y]} r={RW * 160 + 14} from={(145 * Math.PI) / 180} to={(40 * Math.PI) / 180} /></Mark>
              <Mark s="rw" on={on(1)} at={[cx + 10, y + 34]}><Span from={[cx, y]} to={[cx, y + RW * 160]} /></Mark>
              <Mark s="om" inside on={on(1)} before="送出 " after={<Letter s={of("rw")} />} at={[x0 + 10, y - 23]} />
              <g className="plain"><Mark s="v" on={on(1)} before="走 " after={<> (1 {i ? "+" : "−"} <It>T</It>/2<It>R</It>)</>} at={[x0 + 10, y + 31]} /></g>
              <Mark s={i ? "sxo" : "sxi"} on={on(1)} anchor="end" at={[Math.min(go, end) - 14, y + 80]} after={` = ${i ? "−" : "+"}${PART.toFixed(2)}`}><Vec from={[go, y + 72]} to={[end, y + 72]} /></Mark>
            </g>); })}

          <Show on={on(2)}>
            <text x={20} y={30} className="dim">从上面看，车头朝上，没有给油</text>
            <path className="frame" d={line([210, 300], [510, 300])} /><Tread x={210} y={300} bend={22} /><Tread x={510} y={300} bend={-22} />
            <text x={210} y={438} textAnchor="middle" className="dim">内侧：转得太多</text><text x={510} y={184} textAnchor="middle" className="dim">外侧：转得不够</text>
            <Turn at={[360, 300]} r={82} from={(150 * Math.PI) / 180} to={(28 * Math.PI) / 180} /><text x={360} y={266} textAnchor="middle">往弯外拧</text>
            <path className="span dash" d={line([210, 456], [210, 586]) + line([510, 540], [510, 586])} />
          </Show>
          <Mark s="Fxi" on={on(2)} anchor="middle" before="往前推 " at={[210, 116]}><Vec from={[210, 300]} to={[210, 134]} /></Mark>
          <Mark s="Fxo" on={on(2)} anchor="middle" before="往后拖 " at={[510, 508]}><Vec from={[510, 300]} to={[510, 470]} /></Mark>
          <Mark s="T" on={on(2)} anchor="middle" at={[360, 612]} say="这两个力相隔多远"><Span from={[210, 578]} to={[510, 578]} /></Mark>
        </InTime>
      </Art>
    </Play>
  );
}

/** 小齿轮和半轴齿轮的节圆半径（格子数），照零件的尺寸 27 比 16.9 */
const PINION = 74, SIDE = 118, MID = 280, GO = 180;
/** 小齿轮的轴走完 GO 格要几秒 */
export const PASS = GO / SIDE / SPIN_RATE;
/** 第 t 秒，各走了几格：k 是 −1 内侧半轴的齿、0 小齿轮的轴、1 外侧半轴的齿 */
export const gone = (k: -1 | 0 | 1, t: number) => SIDE * SPIN_RATE * t * (1 + k * PART);
/** gears：小齿轮和它两边的半轴齿轮，从小齿轮的轴向看。第一屏看力，第二屏看各走多快 */
export function Gears() {
  const at = useContext(At), force: Num = () => during(at.t, 0), move: Num = () => during(at.t, 1), low = () => 90 * ramp(at.t, 0.3, 0.7), spin = () => ramp(at.t, 0.3, 0.7);
  const y = (k: -1 | 0 | 1) => (t: number) => MID + low() - spin() * gone(k, t), roll = (t: number) => (spin() * gone(1, t) - spin() * gone(0, t)) / PINION, L = 360 - PINION, R = 360 + PINION, bottom = MID + 90;
  return (
    <Play name="掉头，走得像小跑" length={PASS} rest={PASS} slow={9} steps={[1]}>
      <Art h={600} label="从上面看后轴正中间：小齿轮夹在两根半轴的齿轮中间。壳体从中间推它，两边各顶回来一半；它自己一转，内侧半轴慢多少，外侧半轴就快多少">
        <InTime>
          <text x={20} y={30} className="dim">从上面看，车头朝上</text>
          {([-1, 1] as const).map((s) => { const x = s < 0 ? L - 26 : R; return (
            <g key={s}>
              <rect className="patch" x={s < 0 ? 24 : 662} y={MID - 78} width={34} height={156} rx={8} /><rect className="rear" x={s < 0 ? 58 : R + 26} y={MID - 11} width={L - 26 - 58} height={22} />
              <rect className="face" x={x} y={MID - SIDE} width={26} height={2 * SIDE} rx={4} />
              {Array.from({ length: 14 }, (_, i) => <A key={i} className="tooth" d={(t: number) => { const h = 2 * SIDE, Y = MID - SIDE + ((((i * h) / 14 - spin() * gone(s, t)) % h) + h) % h; return line([x + 3, Y], [x + 23, Y]); }} />)}
              <text x={s < 0 ? 24 : 696} y={MID + 116} textAnchor={s < 0 ? "start" : "end"} className="dim">{s < 0 ? "内侧半轴" : "外侧半轴"}</text>
            </g>); })}
          <A as="g" transform={(t: number) => `translate(360 ${y(0)(t).toFixed(1)}) rotate(${(-deg(roll(t))).toFixed(2)})`}>
            <circle className="pinion" r={PINION} />{Array.from({ length: 10 }, (_, i) => <path key={i} className="tooth" d={line([(PINION - 20) * Math.cos((i * Math.PI) / 5), (PINION - 20) * Math.sin((i * Math.PI) / 5)], [PINION * Math.cos((i * Math.PI) / 5), PINION * Math.sin((i * Math.PI) / 5)])} />)}<circle className="hub" r={9} />
          </A>
          <Show on={force}>
            <Vec from={[360, MID]} to={[360, MID - 128]} /><text x={352} y={MID + 42} textAnchor="middle">壳体推</text>
            {[L, R].map((x) => <Vec key={x} from={[x, MID]} to={[x, MID + 64]} />)}<text x={300} y={MID + 154} textAnchor="end">顶回一半</text><text x={424} y={MID + 154}>顶回一半</text>
          </Show>
          <Mark s="Md" on={force} anchor="middle" at={[360, 74]} say="发动机送进壳体的，往前转是正"><Turn at={[372, MID]} r={42} ry={186} from={(-62 * Math.PI) / 180} to={(80 * Math.PI) / 180} /></Mark>
          <Mark s="Mi" on={force} anchor="middle" at={[150, MID - 74]}><Turn at={[150, MID]} r={16} ry={56} from={(-62 * Math.PI) / 180} to={(80 * Math.PI) / 180} /></Mark>
          <Mark s="Mo" on={force} anchor="middle" at={[570, MID - 74]}><Turn at={[570, MID]} r={16} ry={56} from={(-62 * Math.PI) / 180} to={(80 * Math.PI) / 180} /></Mark>
          <Show on={move}><path className="span dash" d={line([200, bottom], [520, bottom])} /><text x={360} y={bottom + 130} textAnchor="middle" className="dim">从这条线一起出发，看各走多远</text><A className="span" d={(t: number) => line([230, y(-1)(t)], [490, y(1)(t)])} /></Show>
          <Mark s="omi" on={move} anchor="end" at={[246, bottom + 38]} before="慢 "><Vec from={[230, bottom]} to={(t) => [230, y(-1)(t)]} /></Mark>
          <Mark s="om" on={move} anchor="middle" at={[360, 120]} before="壳体 "><Vec from={[360, bottom]} to={(t) => [360, y(0)(t)]} /></Mark>
          <Mark s="omo" on={move} at={[474, bottom + 38]} before="快 "><Vec from={[490, bottom]} to={(t) => [490, y(1)(t)]} /></Mark>
        </InTime>
      </Art>
    </Play>
  );
}
