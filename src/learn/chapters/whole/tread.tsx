import { A, Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { during, path, ramp, since } from "../../kit/scrub.ts";
import { Mark, plot, Way, type Num } from "./car.tsx";

/*
 * 从上面看一个轮子，车往上开、正在左转。坐在轮子上看：毛根直着往后退，毛尖跟着地面斜着往后退，所以毛尖落在毛根的左边，靠弯内。
 * 左边的力和刷毛共用一根从前到后的尺子。单位是 μN/ℓ：想要的力 6tu，上限 6u(1−u)。
 */
const TOP = 100, LONG = 400, CX = 500, ROOT = 545, AXIS = 390, UNIT = 125, HAIR = 42, T0 = 0.4, AT = 0.6;
const Y = (u: number) => TOP + LONG * u, want = (s: number, u: number) => 6 * s * u, most = (u: number) => 6 * u * (1 - u);
/** 图里的侧偏角，画大了 */
const TILT = Math.atan((6 * T0 * HAIR) / LONG);
const rows = Array.from({ length: 11 }, (_, i) => i / 10);

/** tread：侧偏角、刷毛、一根刷毛的力、压力、哪里滑、加起来、全部滑 */
export function Tread() {
  const s: Num = (t) => path(t, [T0, T0, T0, T0, T0, T0, 1]), slid: Num = (t) => ramp(t, 3.3, 3.8), hair = (t: number, u: number) => HAIR * (want(s(t), u) * (1 - slid(t)) + Math.min(want(s(t), u), most(u)) * slid(t));
  const only = (from: number, to = from): Num => (t) => during(t, from, to), left = (v: number, u: number): P2 => [AXIS - UNIT * v, Y(u)], edge: Num = (t) => 1 - s(t), reach = (t: number) => Math.min(1, 300 / (6 * s(t) * UNIT)), dir = (r: number): P2 => [CX + r * Math.sin(TILT), 300 - r * Math.cos(TILT)], q0 = want(T0, AT);
  return (
    <Art label="从上面看一个轮子和接地面：轮子朝着的方向和真正走的方向差 α；刷毛从前到后越歪越多；压力中间大两头小；后端先滑，滑的一截占 t">
      <Way />
      <rect className="tyre" x={425} y={30} width={150} height={540} rx={46} /><rect className="contact" x={435} y={TOP} width={130} height={LONG} rx={14} />
      <A as="rect" className="sliding" x={435} width={130} y={(t: number) => Y(edge(t))} height={(t: number) => LONG * s(t)} opacity={(t: number) => slid(t)} />
      <Show on={only(0)}><path className="span dash" d={line([CX, 300], [CX, 44])} /><text x={CX - 16} y={24} textAnchor="end">轮子朝着的方向</text><Vec from={[CX, 300]} to={dir(262)} /><text x={dir(262)[0] + 16} y={54}>真正走的方向</text><text x={590} y={420} className="dim">接地面</text></Show>
      <Mark s="al" on={only(0)} anchor="middle" at={[CX + 27, 92]}><Turn at={[CX, 300]} r={190} from={Math.PI / 2} to={Math.PI / 2 - TILT} /></Mark>
      <Mark s="F" on={only(0)} at={[262, 288]} say="地面推轮胎的力"><Vec from={[425, 300]} to={[262, 300]} /></Mark>
      <Show on={(t) => since(t, 1)}>
        {rows.map((u) => <g key={u}><A className="hair" d={(t: number) => line([ROOT, Y(u)], [ROOT - hair(t, u), Y(u)])} /><circle className="root" cx={ROOT} cy={Y(u)} r={4} /><A as="circle" className="tip0" r={4} cx={(t: number) => ROOT - hair(t, u)} cy={Y(u)} /></g>)}
      </Show>
      <Show on={only(1)}>
        <text x={210} y={104} textAnchor="middle" className="dim">从车后面看其中三根</text>
        <path className="plate" d={line([50, 210], [380, 210])} /><text x={50} y={192}>轮胎：毛根长在上面</text><path className="thin" d={line([50, 380], [380, 380])} /><text x={50} y={450}>地面：毛尖踩住不动</text>
        {[["前端", 0], ["中间", 0.5], ["后端", 1]].map(([name, u], i) => { const x = 90 + i * 105, off = Number(u) * 60; return <g key={name}><path className="hair" d={line([x + off, 210], [x, 380])} /><circle className="root" cx={x + off} cy={210} r={5} /><circle className="tip0" cx={x} cy={380} r={5} /><text x={x} y={410} textAnchor="middle" className="dim">{name}</text></g>; })}
        <Vec from={[150, 148]} to={[50, 148]} /><text x={162} y={154}>把轮子往弯内拉</text><text x={590} y={Y(0) + 5} className="dim">前端</text><text x={590} y={Y(1) + 5} className="dim">后端</text><text x={590} y={Y(0.5)} className="dim">越往后越歪</text>
      </Show>
      {/* 从前到后的尺子，和每米胎面的力 */}
      <Show on={(t) => since(t, 2)}><path className="base" d={line([AXIS, Y(0)], [AXIS, Y(1)])} /></Show>
      <Show on={only(2)}>{rows.slice(1).map((u) => <Vec key={u} className="soft" from={left(0, u)} to={left(want(T0, u), u)} />)}<text x={AXIS} y={78} textAnchor="end">每米胎面出多少力</text></Show>
      <Mark s="q" on={only(2)} anchor="end" at={[left(q0, AT)[0] - 12, Y(AT) + 6]}><Vec from={left(0, AT)} to={left(q0, AT)} /></Mark>
      <Mark s="k" on={only(2)} at={[40, 548]} after={<> = <It>q</It> ÷ 歪开的距离</>} />
      <Mark s="ell" on={only(2)} at={[583, Y(AT) + 62]} after={<><It>u</It> tan <It>α</It></>}><path className="thin lead" d={line([ROOT + 2, Y(AT) + 10], [584, Y(AT) + 40])} /><Span from={[ROOT, Y(AT) + 9]} to={[ROOT - HAIR * q0, Y(AT) + 9]} /></Mark>
      <Mark s="ell" on={only(2)} at={[606, Y(AT / 2)]} after={<It>u</It>}><Span from={[594, Y(0)]} to={[594, Y(AT)]} /></Mark>
      <Mark s="ell" on={only(2)} anchor="end" at={[694, Y(0.86)]}><Span from={[704, Y(0)]} to={[704, Y(1)]} /></Mark>
      <Mark s="u" on={(t) => since(t, 2)} at={[584, Y(0) - 14]} after=" = 0 前端" /><Mark s="u" on={(t) => since(t, 2)} at={[584, Y(1) + 28]} after=" = 1 后端" />
      <Show on={only(3)}><path className="area" d={`${plot((u) => left(most(u), u), 0, 1)}Z`} /></Show>
      <Show on={(t) => since(t, 3)}><path className="line soft" d={plot((u) => left(most(u), u), 0, 1)} /></Show>
      <Mark s="p" on={only(3)} anchor="end" at={[left(1.5, 0.5)[0] - 16, Y(0.5) + 6]} say="每米胎面压着多少" /><Mark s="N" on={only(3)} anchor="end" at={[AXIS - 24, Y(0.5) + 6]} before="面积 = " />
      <Show on={(t) => since(t, 4)}>
        <A className="area" d={(t: number) => `${plot((u) => left(Math.min(want(s(t), u), most(u)), u), 0, Math.max(0.001, edge(t)))}L${AXIS} ${Y(edge(t))}L${AXIS} ${Y(0)}Z`} /><A className="area slid" d={(t: number) => `${plot((u) => left(most(u), u), edge(t), 1)}L${AXIS} ${Y(edge(t))}Z`} />
        <A className="line" d={(t: number) => line(left(0, 0), left(want(s(t), edge(t)), edge(t)))} /><A className="line faint" opacity={(t: number) => 1 - ramp(t, 5.1, 5.5)} d={(t: number) => line(left(want(s(t), edge(t)), edge(t)), left(want(s(t), reach(t)), reach(t)))} />
      </Show>
      <Show on={only(4, 5)}><text x={AXIS - 14} y={Y(0.5)} textAnchor="end">粘住</text><text x={AXIS - 14} y={Y(0.78)} textAnchor="end">在滑</text></Show>
      <Mark s="mu" on={only(4)} anchor="end" at={[left(most(0.16), 0.16)[0] - 14, Y(0.16)]} after={<It>p</It>} say="摩擦的上限" />
      <Mark s="q" on={only(4)} at={[60, 548]} say="刷毛想出的力" />
      <Mark s="t" on={only(4, 5)} at={[610, Y(1 - T0 / 2) + 6]} say="在滑的一截"><Span from={[594, Y(1 - T0)]} to={[594, Y(1)]} /></Mark>
      <Mark s="F" on={only(5)} at={[40, 262]} after=" = 总面积"><Vec from={[180, 280]} to={[40, 280]} /></Mark>
      <Mark s="as" on={(t) => since(t, 6)} at={[40, 200]} before={<><It>α</It> = </>} /><Mark s="mu" on={(t) => since(t, 6)} at={[40, 262]} before={<><It>F</It> = </>} after={<It>N</It>}><Vec from={[180, 280]} to={[40, 280]} /></Mark>
      <Show on={(t) => since(t, 6)}><text x={AXIS - 14} y={Y(0.5) + 6} textAnchor="end">整块在滑</text><text x={590} y={Y(0.5)}><It>t</It> = 1</text></Show>
    </Art>
  );
}
