import { AIR_DENSITY } from "../../../engine/index.ts";
import { Art, arc, It, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { once, share } from "../../kit/format.ts";
import { during } from "../../kit/scrub.ts";
import { gripTimes, limitWith, loadTimes, pressed, STOCK, WEIGHT } from "./model.ts";
import { Axes, plot, SideCar, spot, WHEEL } from "./side.tsx";

/* 定义图：空气压的和重量，压强和流线。t 是读到第几屏 */
const { Mark, of } = kit("air");
const at = (i: number) => (t: number) => during(t, i), Z = pressed(STOCK, 200), ALL = loadTimes(Z) - 1, GRIP = gripTimes(Z) - 1;
/** 图里的字母，不带尺寸线 */
const L = ({ s }: { s: Parameters<typeof of>[0] }) => <Letter s={of(s)} />;

/** load：每根轴压着多少；要出的和能出的；多压的越来越多时，极限往哪边走 */
const lines = once(() => (["air", "iron"] as const).map((kind) => Array.from({ length: 21 }, (_, i): P2 => [i / 20, limitWith(i / 20, kind)])));
export function Load() {
  const k = 105, p = spot(360, 300, k), px = 0.0155, tip = 172, bar = 420 / WEIGHT.r, X0 = 96;
  const X = (z: number) => 80 + z * 600, Y = (n: number) => 500 - (n - 1) * 290, [air, iron] = lines(), end = (l: P2[]) => l.at(-1)!, now = { air: limitWith(ALL, "air"), iron: limitWith(ALL, "iron"), was: limitWith(0, "air") };
  return (
    <Art label="从左边看一辆车：前后每根轴各有自己的重量 W 和空气多压的 Z，两个相除是 ζ；加铁块时要出的侧向力也变多，加空气时不变；极限随 ζ 的变化，空气往上走，铁块往下走">
      <Show on={at(0)}>
        <SideCar x={360} y={300} k={k} />
        {(["f", "r"] as const).map((a, i) => { const x = p(WHEEL[a], 0)[0], y = 346 + i * 96; return <g key={a}>
          <Mark s={a === "f" ? "Wf" : "Wr"} at={[x - 24, tip - 64]} anchor="end" say=""><Vec className="soft" from={[x - 13, tip - WEIGHT[a] * px]} to={[x - 13, tip]} /></Mark>
          <Mark s={a === "f" ? "Zf" : "Zr"} at={[x + 24, tip - 22]} say="空气多压的"><Vec from={[x + 13, tip - Z[a] * px]} to={[x + 13, tip]} /></Mark>
          <text x={X0 - 12} y={y + 32} textAnchor="end">{a === "f" ? "前轴" : "后轴"}</text>
          <Mark s={a === "f" ? "Wf" : "Wr"} inside at={[X0 + 10, y + 20]} after=" 自己的重量"><rect className="front" x={X0} y={y} width={WEIGHT[a] * bar} height={28} /></Mark>
          <Mark s={a === "f" ? "Zf" : "Zr"} inside at={[X0 + 10, y + 51]} after=" 空气"><rect className="fresh" x={X0} y={y + 31} width={Z[a] * bar} height={28} /></Mark>
          <Mark s={a === "f" ? "zf" : "zr"} at={[X0 + Z[a] * bar + 14, y + 52]} after={<> = <L s={a === "f" ? "Zf" : "Zr"} /> ÷ <L s={a === "f" ? "Wf" : "Wr"} /> = {share(Z[a] / WEIGHT[a])}</>} />
        </g>; })}
      </Show>
      <Show on={at(1)}>
        {([["iron", 180, "加铁块", 1 + ALL, "不够了"], ["air", 540, "加空气", 1, "有富余"]] as const).map(([kind, x, name, need, end]) => { const y = 186, H = 160, base = 520, b: [string, number, number][] = [["要出的", need, x - 82], ["能出的", 1 + GRIP, x + 12]]; return <g key={kind}>
          <SideCar x={x} y={y} k={58} ground={0.15} /><text x={x} y={34} textAnchor="middle">{name}</text>
          {kind === "iron" ? <><rect className="iron" x={x - 24} y={y - 52} width={52} height={28} /><Mark s="z" anchor="middle" at={[x, 74]} after={<><L s="W" /> 的重量</>}><Vec from={[x, 84]} to={[x, y - 54]} /></Mark></>
            : <Mark s="Z" anchor="middle" at={[x, 74]} after={<> = <L s="z" /><L s="W" /></>}><Vec from={[x - 80, 84]} to={[x - 80, y - 46]} /><Vec from={[x + 72, 84]} to={[x + 72, y - 60]} /></Mark>}
          {b.map(([what, v, bx]) => <g key={what}><rect className="front" x={bx} y={base - H} width={70} height={H} />{v > 1 && <rect className="more" x={bx} y={base - H * v} width={70} height={H * (v - 1)} />}
            <text x={bx + 35} y={base - H * v - 12} textAnchor="middle">{v > 1 ? `+${share(v - 1)}` : "不变"}</text><text x={bx + 35} y={base + 28} textAnchor="middle" className="dim">{what}</text></g>)}
          <path className="line a" d={line([x - 98, base - H], [x + 98, base - H])} /><text x={x} y={base + 68} textAnchor="middle">{end}</text>
        </g>; })}
      </Show>
      <Show on={at(2)}>
        <Axes x={[80, 680]} y={[500, 80]} xs={[0, 0.25, 0.5, 0.75, 1].map((z) => [X(z), `${z}`])} ys={[1, 1.4, 1.8, 2.2].map((n) => [Y(n), n.toFixed(1)])} name="多压自己重量的几成 ζ" side="最多几个 g" />
        <path className="line a" d={line([X(0), Y(now.was)], [X(1), Y(now.was)])} /><path className="line" d={line(...air!.map(([z, n]): P2 => [X(z), Y(n)]))} /><path className="line soft" d={line(...iron!.map(([z, n]): P2 => [X(z), Y(n)]))} />
        <Mark s="z" at={[X(ALL) + 10, 484]} after={` = ${ALL.toFixed(2)}`}><path className="span dash" d={line([X(ALL), 500], [X(ALL), 100])} /></Mark>
        <text x={X(0.8) - 14} y={Y(limitWith(0.8, "air")) - 10} textAnchor="end">空气压的</text><text x={X(1)} y={Y(end(iron!)[1]) - 26} textAnchor="end" className="dim">真的加重</text>
        {([["air", -14, "end"], ["iron", 32, "end"]] as const).map(([kind, dy, a]) => <g key={kind}><circle className="here" cx={X(ALL)} cy={Y(now[kind])} r={6} /><text x={X(ALL) - 10} y={Y(now[kind]) + dy} textAnchor={a}>{now[kind].toFixed(2)} g</text></g>)}
      </Show>
    </Art>
  );
}

/** 一段越来越窄的空气：x 处的半高 */
const half = (x: number, wide: number, thin: number) => { const u = Math.min(1, Math.max(0, (x - 60) / 600)); return wide + (thin - wide) * u * u * (3 - 2 * u); };
const tube = (cy: number, wide: number, thin: number) => [-1, 1].map((s) => plot((x) => [x, cy + s * half(x, wide, thin)], 60, 660));
/** 一块斜着的板，两面的箭头都垂直指向板面 */
function Plate({ c, up, down }: { c: P2; up: number; down: number }) {
  const a = 0.2, u: P2 = [Math.cos(a), -Math.sin(a)], n: P2 = [Math.sin(a), Math.cos(a)], on = (s: number, off: number): P2 => [c[0] + u[0] * s + n[0] * off, c[1] + u[1] * s + n[1] * off];
  return <g><path className="slab" d={`${line(on(-105, -5), on(105, -5), on(105, 5), on(-105, 5))}Z`} />{[-84, -42, 0, 42, 84].map((s) => <g key={s}><Vec from={on(s, -10 - up)} to={on(s, -9)} /><Vec className="soft" from={on(s, 10 + down)} to={on(s, 9)} /></g>)}</g>;
}
/** flow：压强朝哪推；沿着流线；横着流线；窄的地方快 */
export function Flow() {
  const cy = 260, A = 250, B = 390, ha = half(A, 150, 62), hb = half(B, 150, 62), O: P2 = [360, 60], r = 300, th = 34, q = 0.62, c = 86, f = 34;
  return (
    <Art label="压强总是垂直压在板面上，两面不一样大才有合力；沿着流线，后面的压强推得比前面重，空气越来越快；横着流线，外侧的压强比内侧高，把空气往圆心推；同一股空气，窄的地方快">
      <Show on={at(0)}>
        <text x={180} y={40} textAnchor="middle">空气不动</text><text x={540} y={40} textAnchor="middle">空气在流</text>
        <Mark s="Pz" at={[180, 84]} anchor="middle" after=" 两面一样"><Plate c={[180, 180]} up={46} down={46} /></Mark>
        <Mark s="P" at={[540, 84]} anchor="middle" after=" 高"><Plate c={[540, 180]} up={52} down={22} /></Mark>
        <text x={540} y={266} textAnchor="middle"><L s="P" /> 低</text>
        <text x={180} y={316} textAnchor="middle" className="dim">抵消了</text><text x={540} y={316} textAnchor="middle" className="dim">合起来往下推</text>
        <SideCar x={230} y={506} k={56} ground={0} /><Mark s="v" at={[22, 418]} after=" 迎面来">{[442, 472].map((y) => <Vec key={y} from={[22, y]} to={[84, y]} />)}</Mark>
        <g className="def" data-s={of("ra")}><path className="body" d={`${line([500, 430], [500 + c, 430], [500 + c, 430 + c], [500, 430 + c])}Z${line([500, 430], [500 + f, 430 - f], [500 + c + f, 430 - f], [500 + c, 430])}${line([500 + c + f, 430 - f], [500 + c + f, 430 + c - f], [500 + c, 430 + c])}`} /><text x={560} y={548} textAnchor="middle"><L s="ra" />：1 m³ 重 {AIR_DENSITY} kg</text></g>
      </Show>
      <Show on={at(1)}>
        <text x={60} y={40} className="dim">从侧面看，空气往右流</text>
        {tube(cy, 150, 62).map((d) => <path key={d} className="line soft" d={d} />)}
        <path className="body" d={`${plot((x) => [x, cy - half(x, 150, 62)], A, B, 20)}L${B} ${cy + hb}${line([B, cy + hb], [A, cy + ha]).replace("M", "L")}Z`} />
        <Mark s="P" at={[A - 58, cy - 16]} anchor="middle"><Vec from={[A - 110, cy]} to={[A - 5, cy]} /></Mark>
        <Mark s="P" at={[B + 14, cy - 16]} after={<> + d<L s="P" /></>}><Vec from={[B + 66, cy]} to={[B + 5, cy]} /></Mark>
        <Mark s="w" at={[(A + B) / 2, cy + 50]} anchor="middle"><Vec from={[A + 30, cy + 22]} to={[B - 30, cy + 22]} /></Mark>
        <Mark s="S" at={[A - 12, cy - ha - 26]} anchor="middle" before="截面积 "><Span from={[A, cy - ha]} to={[A, cy + ha]} /></Mark>
        <Span from={[A, cy + ha + 26]} to={[B, cy + ha + 26]} /><text x={(A + B) / 2} y={cy + ha + 60} textAnchor="middle">d<It>x</It></text>
        <text x={360} y={560} textAnchor="middle">后面推得重，前面顶得轻：越流越快</text>
      </Show>
      <Show on={at(2)}>
        {[r - 70, r - th, r + th, r + 70].map((R) => <path key={R} className="line soft" d={arc(O, R, -Math.PI / 2 - 0.85, -Math.PI / 2 + 0.85)} />)}
        <circle className="dot" cx={O[0]} cy={O[1]} r={4} /><text x={O[0] + 14} y={O[1] + 6}>圆心</text>
        <Mark s="rc" at={[O[0] - r * 0.5 * Math.sin(q) - 14, O[1] + r * 0.5 * Math.cos(q)]} anchor="end"><Span from={O} to={[O[0] - r * Math.sin(q), O[1] + r * Math.cos(q)]} /></Mark>
        <path className="body" d={`${arc(O, r - th, -Math.PI / 2 - 0.12, -Math.PI / 2 + 0.12)}${arc(O, r + th, -Math.PI / 2 + 0.12, -Math.PI / 2 - 0.12).replace("M", "L")}Z`} />
        <Mark s="P" at={[374, O[1] + r + th + 66]} after=" 高"><Vec from={[360, O[1] + r + th + 108]} to={[360, O[1] + r + th + 5]} /></Mark>
        <Mark s="P" at={[374, O[1] + r - th - 11]} after=" 低"><Vec className="soft" from={[360, O[1] + r - th - 58]} to={[360, O[1] + r - th - 5]} /></Mark>
        <g><Span from={[318, O[1] + r - th - 4]} to={[318, O[1] + r + th - 3]} /><text x={308} y={O[1] + r + 6} textAnchor="end">d<L s="rc" /></text></g>
        <Mark s="w" at={[520, O[1] + r - 44]} ><Vec from={arcAt(O, r, 0.2)} to={arcAt(O, r, 0.52)} /></Mark>
        <text x={360} y={570} textAnchor="middle">外侧推得比内侧重：流线往圆心弯</text>
      </Show>
      <Show on={at(3)}>
        <text x={60} y={40} className="dim">从侧面看，空气往右流</text>
        {tube(cy, 150, 60).map((d) => <path key={d} className="line soft" d={d} />)}
        {([[110, 40, "大", "慢"], [610, 40, "小", "快"]] as const).map(([x, , size, pace]) => { const h = half(x, 150, 60), long = (60 * 60) / h * 1.9; return <g key={x}>
          <Mark s="S" at={[x, cy - h - 20]} anchor="middle" after={` ${size}`}><Span from={[x, cy - h]} to={[x, cy + h]} /></Mark>
          <Mark s="w" at={[x < 360 ? x + 16 : x - 16 - long / 2, x < 360 ? cy - 18 : cy - 18]} anchor={x < 360 ? "start" : "middle"} after={` ${pace}`}><Vec from={x < 360 ? [x + 14, cy] : [x - 16 - long, cy]} to={x < 360 ? [x + 14 + long, cy] : [x - 16, cy]} /></Mark>
        </g>; })}
        <text x={360} y={520} textAnchor="middle">每秒流过的一样多：<L s="S" /> 小，<L s="w" /> 就大</text>
      </Show>
    </Art>
  );
}
const arcAt = (O: P2, r: number, a: number): P2 => [O[0] + r * Math.sin(a), O[1] + r * Math.cos(a)];
