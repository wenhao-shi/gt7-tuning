import { GT3 } from "../../../library/index.ts";
import { Art, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { share } from "../../kit/format.ts";
import { during } from "../../kit/scrub.ts";
import { bestGap, downAreas, FLOOR, narrowing } from "./floor.ts";
import { areaOf } from "./model.ts";
import { start } from "./start.ts";
import { Axes, plot, SideCar, spot, WHEEL } from "./side.tsx";

/* 定义图：车底的窄缝；下压力面积、车高和前后分配 */
const { Mark, of } = kit("air"), at = (i: number) => (t: number) => during(t, i), L = ({ s }: { s: Parameters<typeof of>[0] }) => <Letter s={of(s)} />;
const { best, fade } = GT3.wing.value, mm = (x: number) => (x * 1000).toFixed(0);

/** 缝高 H 时，从车头 0 到车尾 1，每一处的空气有多厚 m。两头都和出口一样高，中间是缝 */
export const thickAt = (u: number, H: number) => { const s = (t: number) => t * t * (3 - 2 * t); return u < 0.2 ? FLOOR.exit + (H - FLOOR.exit) * s(u / 0.2) : u > 0.66 ? H + (FLOOR.exit - H) * s((u - 0.66) / 0.34) : H; };
export const NARROW: P2 = [0.2, 0.66];

/** slot：没有摩擦的缝；摩擦拖住多少；两样合起来在哪里最小 */
export function Slot() {
  const g = 340, k = 1250, x0 = 60, x1 = 650, H = 0.048, X = (u: number) => x0 + u * (x1 - x0), roof = (f: number) => plot((u) => [X(u), g - f * k * thickAt(u, H)], 0, 1), a = X(NARROW[0]), b = X(NARROW[1]), mid = (a + b) / 2, top = g - k * H;
  const both = (t: number) => during(t, 0, 1), PX = (h: number) => 80 + (h / 0.12) * 600, PY = (v: number) => 490 - v * 400, out = (h: number) => (h / FLOOR.exit) ** 2, drag = (h: number) => (FLOOR.rub * FLOOR.long) / h, all = (h: number) => 1 / narrowing(h), star = bestGap();
  return (
    <Art label="从侧面看车底，车头在左：空气从左边进来，挤过高 H、长 L_u 的窄缝，从高 H_e 的出口出去；空气擦着底板被拖住；出口的一份随 H 变大，摩擦的一份随 H 变小，加起来在 H* 最小">
      <Show on={both}>
        <text x={x0} y={40} className="dim">车头在左边<tspan className="say-more">　从侧面看，上下画高了</tspan></text>
        <path className="ground" d={line([x0 - 30, g], [x1 + 40, g])} /><path className="floorline" d={roof(1)} />
        <Mark s="H" at={[mid - 46, g - 22]} anchor="end"><Span from={[mid - 34, g]} to={[mid - 34, top]} /></Mark>
        <Mark s="He" at={[x1 - 2, g - k * FLOOR.exit - 18]} anchor="middle"><Span from={[x1 + 10, g]} to={[x1 + 10, g - k * FLOOR.exit]} /></Mark>
        <Mark s="Lu" at={[mid, g + 62]} anchor="middle"><Span from={[a, g + 28]} to={[b, g + 28]} /></Mark>
      </Show>
      <Show on={at(0)}>
        {[0.25, 0.75].map((f) => <path key={f} className="line soft" d={roof(f)} />)}
        <Mark s="v" at={[x0 - 20, g - 88]}><Vec from={[x0 - 28, g - 70]} to={[x0 + 24, g - 70]} /></Mark><Mark s="v" at={[x1 - 74, g - 88]}><Vec from={[x1 - 78, g - 70]} to={[x1 - 26, g - 70]} /></Mark>
        <Mark s="w" at={[mid, top - 24]} anchor="middle" after={<> = <L s="v" /> <L s="He" /> ÷ <L s="H" /></>}><Vec from={[mid - 20, g - 30]} to={[mid - 20 + (52 * FLOOR.exit) / H, g - 30]} /></Mark>
        <text x={360} y={500} textAnchor="middle">缝窄一半，空气快一倍</text>
      </Show>
      <Show on={at(1)}>
        <Mark s="Cf" at={[mid, top - 24]} anchor="middle" after={<> · ½<L s="ra" /><L s="w" />²</>}>{[0.3, 0.55, 0.8, 1.05].map((u) => { const x = a + (b - a) * u * 0.92; return <Vec key={u} from={[x, top + 9]} to={[x - 46, top + 9]} />; })}</Mark>
        <Mark s="w" at={[mid + 122, g - 16]}><Vec from={[mid + 6, g - 22]} to={[mid + 110, g - 22]} /></Mark>
        <text x={360} y={474} textAnchor="middle">底板往回拖空气，每平方米这么大的力</text><text x={360} y={514} textAnchor="middle" className="dim">缝越窄，同样的拖拽要由越少的空气来扛</text>
      </Show>
      <Show on={at(2)}>
        <Axes x={[80, 680]} y={[490, 90]} xs={[0, 20, 40, 60, 80, 100, 120].map((h) => [PX(h / 1000), `${h}`])} ys={[0, 0.5, 1].map((v) => [PY(v), `${v}`])} name="底板离地 H（mm）" side="式子分母里的两份；越小，空气越快" />
        <path className="line soft" d={plot((h) => [PX(h), PY(out(h))], 0, 0.12)} /><path className="line faint2" d={plot((h) => [PX(h), PY(drag(h))], 0.008, 0.12)} /><path className="line" d={plot((h) => [PX(h), PY(all(h))], 0.0083, 0.1155)} />
        <text x={PX(0.092)} y={PY(0.5) + 26} >出口</text><text x={PX(0.092)} y={PY(0.085) - 14}>摩擦</text><text x={PX(0.068)} y={PY(0.68)} textAnchor="end">合起来</text>
        <Mark s="Hb" anchor="middle" at={[PX(star), PY(all(star)) - 44]} after={` ${mm(star)} mm`}><path className="span dash" d={line([PX(star), 490], [PX(star), PY(all(star))])} /><circle className="here" cx={PX(star)} cy={PY(all(star))} r={6} /></Mark>
      </Show>
    </Art>
  );
}

/** measure：风洞里称出面积；底板前后离地多高；总量和前轴的一份各怎么跟着变 */
export function Measure() {
  const k = 96, y = 270, p = spot(380, y, k), A = areaOf(), side = (a: number) => Math.sqrt(a) * 100, q = spot(360, 170, 100), deep = 330, still = { f: start.gap / 1000, r: 0.09 }, under = (z: number): P2 => [q(z, 0)[0], deep - 1000 * (still.f + ((still.r - still.f) * (z - WHEEL.f)) / (WHEEL.r - WHEEL.f))], areas = downAreas(0.06, 0.09), eta = areas.f / (areas.f + areas.r), E0 = 60, E1 = 660;
  const X = (h: number) => 80 + (h / 0.14) * 600, Y = (v: number) => 480 - v * 370, one = (a: "f" | "r") => (h: number) => 1 / (1 + fade[a] * (h - best[a]) ** 2), peak = narrowing(bestGap()) - 1;
  return (
    <Art label="车放在风洞里，两根轴下面各有一个秤，称出空气多压的 Z_f 和 Z_r；除以风的一份得到面积 A_f 和 A_r。底板在前轴处离地 H_f，在后轴处离地 H_r。前后各有一个最好的高度">
      <Show on={at(0)}>
        <SideCar x={380} y={y} k={k} ground={0} /><Mark s="v" at={[24, 130]} after={<tspan className="say-more"> 吹过来的风</tspan>}>{[150, 185, 220].map((h) => <Vec key={h} from={[24, h]} to={[92, h]} />)}</Mark>
        {(["f", "r"] as const).map((a) => { const x = p(WHEEL[a], 0)[0], s = side(A[a]); return <g key={a}>
          <rect className="scale" x={x - 60} y={y + 2} width={120} height={16} />
          <Mark s={a === "f" ? "Zf" : "Zr"} at={[x, y + 48]} anchor="middle" before="秤上多出 " />
          <Mark s={a === "f" ? "Af" : "Ar"} at={[x, y + 74 + 130]} anchor="middle" after={` ${A[a].toFixed(1)} m²`}><rect className="slab" x={x - s / 2} y={y + 134 - s / 2 + 64} width={s} height={s} /></Mark>
        </g>; })}
        <Mark s="A" at={[380, 580]} anchor="middle" after={<> = <L s="Af" /> + <L s="Ar" /> = {(A.f + A.r).toFixed(1)} m²</>} />
      </Show>
      <Show on={at(1)}>
        <SideCar x={360} y={170} k={100} />
        <text x={14} y={deep + 6} className="dim">车底放大</text><path className="ground" d={line([130, deep], [640, deep])} /><path className="floorline" d={line(under(-1.9), under(1.75))} />
        {(["f", "r"] as const).map((a) => { const x = q(WHEEL[a], 0)[0]; return <Mark key={a} s={a === "f" ? "Hf" : "Hr"} at={[x + 14, deep - 20]} say={a === "f" ? "前轴处" : "后轴处"}><path className="span dash" d={line([x, 135], [x, deep - still[a] * 1000])} /><Span from={[x, deep]} to={[x, deep - still[a] * 1000]} /></Mark>; })}
        <text x={E0} y={394} className="dim">空气一共压的，前后怎么分</text>
        <rect className="front" x={E0} y={452} width={(E1 - E0) * eta} height={36} /><rect className="rear" x={E0 + (E1 - E0) * eta} y={452} width={(E1 - E0) * (1 - eta)} height={36} />
        <Mark s="et" at={[E0 + ((E1 - E0) * eta) / 2, 432]} anchor="middle" after={` 前轴占 ${share(eta)}`}><Span from={[E0, 442]} to={[E0 + (E1 - E0) * eta, 442]} /></Mark>
        <text x={360} y={536} textAnchor="middle">车头低、车尾高：<L s="et" /> 变大</text>
      </Show>
      <Show on={at(2)}>
        <Axes x={[80, 680]} y={[480, 60]} xs={[0, 20, 40, 60, 80, 100, 120, 140].map((h) => [X(h / 1000), `${h}`])} ys={[0, 0.5, 1].map((v) => [Y(v), `${v}`])} name="底板离地（mm）" side="剩下最好时的几成" />
        <path className="line faint" d={plot((h) => [X(h), Y(Math.max(0, narrowing(Math.max(h, 1e-4)) - 1) / peak)], 0.001, 0.12, 120)} />
        <path className="line" d={plot((h) => [X(h), Y(one("f")(h))], 0.01, 0.14)} /><path className="line soft" d={plot((h) => [X(h), Y(one("r")(h))], 0.01, 0.14)} />
        <Mark s="Hf" at={[X(best.f) - 8, Y(1) - 14]} anchor="middle" after={` ${mm(best.f)}`}><circle className="here" cx={X(best.f)} cy={Y(1)} r={6} /></Mark><Mark s="Hr" at={[X(best.r) + 22, Y(1) - 14]} anchor="middle" after={` ${mm(best.r)}`}><circle className="here" cx={X(best.r)} cy={Y(1)} r={6} /></Mark>
        {(["f", "r"] as const).map((a) => <circle key={a} className="hollow" cx={X(still[a])} cy={Y(one(a)(still[a]))} r={6} />)}
        <text x={X(0.14)} y={Y(one("f")(0.14)) + 32} textAnchor="end">只动前面</text><text x={X(0.14)} y={Y(one("r")(0.14)) + 36} textAnchor="end">只动后面</text><text x={X(0.09)} y={Y(0.25)} className="dim">只算一条缝</text>
      </Show>
    </Art>
  );
}
