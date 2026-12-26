import { A, Art, It, line, Show, Span, usePx, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { InTime, Play } from "../../kit/Play.tsx";
import { during, since } from "../../kit/scrub.ts";
import { Corner, mid, REST, to, wave, type F } from "./corner.tsx";
import { FRONT, OWN } from "./model.ts";

/* 一个质量压在一根弹簧上；三种力随位置画出来 */
const { Mark } = kit("damper"), T1 = (2 * Math.PI) / OWN, it = (s: string) => <It>{s}</It>;

/** corner：没有减振器，永远晃下去 */
export function OneMass() {
  const s = { x: 196, y: 540, k: 1.12 }, X = 44, z: F = (t) => -Math.cos(OWN * t), up: F = (t) => X * z(t), cy = to(s, 0, mid.body)[1], x0 = 400, x1 = 690, full = 230;
  return (
    <Play name="从最低处松手" length={2 * T1} rest={T1 * 0.4} slow={6} hold={0}>
      <Art label="车身是一个质量，压在一根弹簧上，车轮不动。车身离开停稳的位置 z，弹簧就往回推 k_w 乘 z；能量在弹簧和车身的速度之间来回倒，永远不停">
        <InTime>
          <path className="span dash" d={line([18, cy], [700, cy])} /><text className="dim" x={x1} y={cy + 74} textAnchor="end">停稳的位置，z = 0</text>
          <Corner spot={s} z={up} fixed damper={false} />
          <path className="ground" d={line(to(s, -120, REST.wheel), to(s, 120, REST.wheel))} />
          <text className="on" x={s.x} y={to(s, 0, mid.wheel)[1] + 6} textAnchor="middle">车轮不动</text>
          <Mark s="ms" anchor="middle" at={(t) => [s.x, to(s, 0, mid.body + up(t))[1] + 6]} say={`${FRONT.ms.toFixed(0)} kg`} />
          <Mark s="z" anchor="end" at={(t) => [40, cy - (s.k * up(t)) / 2 + 6]}><Vec from={[52, cy]} to={(t) => [52, cy - s.k * up(t)]} /></Mark>
          <Mark s="kw" after={it(" z")} at={(t) => { const p = to(s, 62, REST.body + up(t)); return [p[0] + 12, p[1] + 48]; }}>
            <Vec from={(t) => { const p = to(s, 62, REST.body + up(t) - 40); return [p[0], p[1] + (up(t) > 0 ? -34 : 34)]; }} to={(t) => { const p = to(s, 62, REST.body + up(t) - 40); return [p[0], p[1] + (up(t) > 0 ? -34 : 34) - z(t) * -64]; }} />
          </Mark>
          <path className="line soft" d={wave((t) => X * z(t), x0, x1, 2 * T1, cy, s.k)} /><A as="circle" className="here" r={6} cx={(t: number) => x0 + ((x1 - x0) * t) / (2 * T1)} cy={(t: number) => cy - s.k * up(t)} /><text className="dim" x={x1} y={cy - 66} textAnchor="end">时间 →</text>
          <text x={x0} y={372}>弹簧里的能量</text><rect className="track" x={x0} y={384} width={full} height={16} /><A as="rect" className="front" x={x0} y={384} height={16} width={(t: number) => full * z(t) ** 2} />
          <text x={x0} y={448}>车身速度里的能量</text><rect className="track" x={x0} y={460} width={full} height={16} /><A as="rect" className="front" x={x0} y={460} height={16} width={(t: number) => full * (1 - z(t) ** 2)} />
          <text className="dim" x={x0} y={520}>两条加起来，一直一样长</text>
        </InTime>
      </Art>
    </Play>
  );
}

/** 一圈上的小箭头，说明往哪边走 */
function Way({ at, dir }: { at: P2; dir: P2 }) { const s = 11 * usePx(), n = Math.hypot(...dir), [u, v] = [dir[0] / n, dir[1] / n], [x, y] = [at[0] + (u * s) / 2, at[1] + (v * s) / 2]; return <g className="arrow"><path className="tip" d={`M${x} ${y}L${x - u * s - v * s * 0.45} ${y - v * s + u * s * 0.45}L${x - u * s + v * s * 0.45} ${y - v * s - u * s * 0.45}Z`} /></g>; }

/** loops：弹簧、干摩擦、和速度成正比，来回一趟各围出多大面积；旁边是弹簧里存着的，和收走几成 */
export function Loops() {
  const cx = 226, cy = 214, X = 158, f = (u: number) => 0.5 * u + 0.62 * u ** 3 + 0.16 * Math.sin(5 * u);
  const a: F = (t) => during(t, 0), c: F = (t) => since(t, 1), F0 = 50, ux = 170, uX = 118, uy = 128, uH = 90, dy = 420, sat = (u: number): P2 => [ux + uX * u, uy - uH * f(u)], C = 104, sx = 470, sy = 196, sX = 150, sH = 120, bar = 200, box = (k: number) => <rect className={k < 1 ? "loop small" : "loop"} x={ux - uX * k} y={dy - F0} width={2 * uX * k} height={2 * F0} />, oval = (k: number) => <ellipse className={k < 1 ? "loop small" : "loop"} cx={cx} cy={cy} rx={X * k} ry={C * k} />;
  const Bars = ({ on: seen, big, small, say }: { on: F; big: number; small: number; say: string }) => <Show on={seen}><text x={sx} y={300}>每个来回收走几成</text>{([["大晃", big], ["小一半", small]] as const).map(([name, v], i) => <g key={name}><rect className="track" x={sx} y={336 + i * 62} width={bar} height={16} /><rect className="front" x={sx} y={336 + i * 62} width={bar * v} height={16} /><text className="dim" x={sx} y={330 + i * 62}>{name}</text></g>)}<text x={sx} y={452}>{say}</text></Show>;
  return (
    <Art label="横着是车身的位置，竖着是力。只看位置的力，来回走同一条线，面积是零；干摩擦围出长方形；和速度成正比的力围出椭圆，大晃小晃都收走同样几成">
      {[uy, dy].map((y) => <Show key={y} on={a}><path className="thin" d={`M${ux - uX - 24} ${y}H${ux + uX + 30}M${ux} ${y + 96}V${y - 100}`} /><text className="dim" x={ux + 10} y={y - 84}>力</text></Show>)}
      <Mark s="z" on={a} at={[ux + uX + 38, uy + 6]} /><Mark s="z" on={a} at={[ux + uX + 38, dy + 6]} />
      <Show on={a}>
        <path className="line" d={line(...Array.from({ length: 61 }, (_, i) => sat(-1 + i / 30)))} />
        <path className="ringlit" d={`${line([sat(0.6)[0], uy], sat(0.6), sat(0.7), [sat(0.7)[0], uy])}Z`} />
        <text x={sx - 80} y={34}>只看位置的力</text><text className="dim" x={sx - 80} y={92}>往上走这一小段</text><text x={sx - 80} y={122}>+{it("F")}({it("z")}) d{it("z")}</text><text className="dim" x={sx - 80} y={166}>往下走同一小段</text><text x={sx - 80} y={196}>−{it("F")}({it("z")}) d{it("z")}</text>
        <path className="thin" d="M40 272H690" />
        {box(1)}{box(0.5)}<Way at={[ux + uX * 0.75, dy + F0]} dir={[1, 0]} /><Way at={[ux - uX * 0.75, dy - F0]} dir={[-1, 0]} />
        <text x={sx - 80} y={326}>干摩擦：每个来回收走几成</text>{([["大晃", 0.35], ["小一半", 0.7]] as const).map(([name, v], i) => <g key={name}><text className="dim" x={sx - 80} y={376 + i * 66}>{name}</text><rect className="track" x={sx - 80} y={386 + i * 66} width={bar} height={16} /><rect className="front" x={sx - 80} y={386 + i * 66} width={bar * v} height={16} /></g>)}
      </Show>
      <Mark s="Fo" on={a} at={[ux + 18, dy - F0 / 2 + 8]}><Span from={[ux + 10, dy]} to={[ux + 10, dy - F0]} /></Mark>
      <Mark s="X" on={a} anchor="middle" at={[ux + uX / 2, dy + 136]}><Span from={[ux, dy + 104]} to={[ux + uX, dy + 104]} /><path className="span dash" d={line([ux + uX, dy], [ux + uX, dy + 104])} /></Mark>
      <Show on={c}><path className="thin" d={`M${cx - X - 34} ${cy}H${cx + X + 34}M${cx} ${cy + 148}V${cy - 148}`} /><text className="dim" x={cx + 10} y={cy - 142}>力</text></Show>
      <Mark s="z" on={c} at={[cx + X + 26, cy + 30]}><Vec className="soft" from={[cx + X + 10, cy]} to={[cx + X + 44, cy]} /></Mark>
      <Show on={c}>{oval(1)}{oval(0.5)}<Way at={[cx, cy + C]} dir={[1, 0]} /><Way at={[cx, cy - C]} dir={[-1, 0]} /></Show>
      <Mark s="cw" on={c} after={<> {it("ω")} {it("X")}</>} at={[cx + 24, cy - C * 0.62]}><Span from={[cx + 14, cy]} to={[cx + 14, cy - C]} /></Mark>
      <Mark s="Wo" on={c} at={[cx - 84, cy - 50]} anchor="middle" />
      <Mark s="X" on={c} anchor="middle" at={[cx + X / 2, cy + 160]}><Span from={[cx, cy + 128]} to={[cx + X, cy + 128]} /><path className="span dash" d={line([cx + X, cy], [cx + X, cy + 128])} /></Mark>
      {/* 弹簧里存着的 */}
      <Show on={c}><path className="thin" d={`M${sx} ${sy}H${sx + sX + 24}M${sx} ${sy}V${sy - sH - 20}`} /><path className="line" d={line([sx, sy], [sx + sX, sy - sH])} /><path className="ringlit" d={`${line([sx, sy], [sx + sX, sy - sH], [sx + sX, sy])}Z`} /><path className="span dash" d={line([sx + sX, sy], [sx + sX, sy - sH])} /><text className="dim" x={sx + sX + 8} y={sy - sH / 2}>{it("k")}<tspan className="it sub" dy="0.25em">w</tspan><tspan dy="-0.2em"> {it("X")}</tspan></text><text className="dim" x={sx} y={sy - sH - 30}>弹簧的力</text></Show>
      <Mark s="Eo" on={c} at={[sx + sX * 0.62, sy - 18]} /><Mark s="X" on={c} anchor="middle" at={[sx + sX / 2, sy + 42]}><Span from={[sx, sy + 14]} to={[sx + sX, sy + 14]} /></Mark>
      <Bars on={c} big={0.6} small={0.6} say="大小一样" />
      {/* 一个来回有多久 */}
      <Show on={c}><path className="thin" d="M60 520H690" /><path className="line soft" d={wave((t) => Math.cos(2 * Math.PI * t), 60, 690, 3, 520, 34)} /><text className="dim" x={690} y={574} textAnchor="end">时间 →</text></Show>
      <Mark s="om" on={c} before="2π/" anchor="middle" at={[165, 590]} say="一个来回几秒"><Span from={[60, 562]} to={[270, 562]} /></Mark>
    </Art>
  );
}
