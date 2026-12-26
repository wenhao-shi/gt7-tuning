import { Art, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { pct } from "../../kit/format.ts";
import { Axes, Mark, Mini, only } from "./map.tsx";
import { carOf, ends, WAYS, type Set } from "./model.ts";

const fast = (set: Set = {}) => { const e = ends(carOf(set), "fast"); return { ...e, n: Math.min(e.f, e.r) }; };
const say = (b: number) => pct(b / 100);

/** axles：高速弯弯中，两根轴各能撑到几个 g。纵轴不从零起 */
export function Axles() {
  const e = fast(), Y = (g: number) => 480 - ((g - 1.5) / 0.27) * 380, low = 480, f: P2 = [300, 380], r: P2 = [440, 520], end = 700;
  return (
    <Art h={600} label={`高速弯弯中，前轴 ${e.f.toFixed(2)} g 用满，后轴 ${e.r.toFixed(2)} g 用满。整辆车停在后轴那里，平衡 ${say(e.B)}`}>
      <Axes x={[250, end]} y={[low, 90]} xs={[]} ys={[1.5, 1.6, 1.7].map((g) => [Y(g), g.toFixed(1)])} side="横向几个 g" />
      <Mini x={96} y={300} long={190} warn="r" /><text className="dim" x={96} y={440} textAnchor="middle">后轴先用满</text>
      <rect className="front" x={f[0]} y={Y(e.f)} width={80} height={low - Y(e.f)} /><rect className="rear" x={r[0]} y={Y(e.r)} width={80} height={low - Y(e.r)} />
      <text x={340} y={low + 30} textAnchor="middle">前轴</text><text x={480} y={low + 30} textAnchor="middle">后轴</text>
      <Mark s="nf" at={[340, Y(e.f) - 14]} anchor="middle"><path className="line" d={line([f[0], Y(e.f)], [f[1], Y(e.f)])} /></Mark>
      <Mark s="nr" at={[480, Y(e.r) - 14]} anchor="middle"><path className="line" d={line([r[0], Y(e.r)], [r[1], Y(e.r)])} /></Mark>
      <Mark s="n" at={[end, Y(e.r) - 12]} anchor="end" before="整辆车 "><path className="line" d={line([250, Y(e.r)], [end, Y(e.r)])} /></Mark>
      <path className="faint" d={line([f[1], Y(e.f)], [590, Y(e.f)])} />
      <Mark s="B" at={[588, (Y(e.f) + Y(e.r)) / 2 + 6]} after={` = ${say(e.B)}`}><Span from={[574, Y(e.f)]} to={[574, Y(e.r)]} /></Mark>
      <Vec from={[340, Y(e.f) - 44]} to={[340, Y(e.f) - 84]} className="soft" /><text className="dim" x={356} y={Y(e.f) - 62}>前轴再好，也没有用</text>
      <Vec from={[480, Y(e.r) + 74]} to={[480, Y(e.r) + 18]} /><text x={534} y={Y(e.r) + 54}>后轴好一点，</text><text x={534} y={Y(e.r) + 84}>整辆车就快一点</text>
    </Art>
  );
}

const KEYS = ["help", "shift", "weaken"] as const, SET = { help: "后下压力 120%", shift: "前杆 D6，后杆 D1", weaken: "前下压力 80%" };
/** price：同一个毛病三种治法。先看每种办法动了哪根轴的极限，再看平衡好一点、极限高多少 */
export function Price() {
  const was = fast(), Y = (g: number) => 430 - ((g - 1.55) / 0.19) * 330, low = 430, mid = [156, 388, 620];
  const X = (b: number) => 100 + ((b + 7.5) / 10) * 590, Z = (n: number) => 480 - ((n - 1.575) / 0.155) * 380, path = (k: (typeof KEYS)[number]) => WAYS[k].path.map((s) => fast(s));
  const tone = { help: "line b", shift: "line", weaken: "line soft" } as const;
  return (
    <Art h={600} label={`高速弯弯中。${KEYS.map((k) => { const e = fast(WAYS[k].set); return `${WAYS[k].name}：前轴 ${e.f.toFixed(2)} g，后轴 ${e.r.toFixed(2)} g，平衡 ${say(e.B)}`; }).join("；")}。原来前轴 ${was.f.toFixed(2)} g，后轴 ${was.r.toFixed(2)} g`}>
      <Show on={only(0)}>
        <Axes x={[60, 716]} y={[low, 90]} xs={[]} ys={[1.6, 1.65, 1.7].map((g) => [Y(g), g.toFixed(2)])} side="　　横向几个 g" />
        {KEYS.map((k, i) => { const e = fast(WAYS[k].set), c = mid[i]!; return (
          <g key={k}>
            {([["f", c - 62], ["r", c + 6]] as const).map(([a, x]) => { const v = e[a], w = was[a]; return <g key={a}><rect className={a === "f" ? "front" : "rear"} x={x} y={Y(Math.min(v, w))} width={56} height={low - Y(Math.min(v, w))} />{Math.abs(v - w) > 0.003 && <Vec className="b" from={[x + 28, Y(w)]} to={[x + 28, Y(v)]} />}<path className="line b" d={line([x, Y(v)], [x + 56, Y(v)])} /><path className="line a" d={line([x, Y(w)], [x + 56, Y(w)])} /><text className="in" x={x + 28} y={low - 12} textAnchor="middle">{a === "f" ? "前" : "后"}</text></g>; })}
            <text x={c} y={low + 34} textAnchor="middle">{WAYS[k].name}</text><text className="dim" x={c} y={low + 66} textAnchor="middle">{SET[k]}</text>
            <text x={c} y={low + 104} textAnchor="middle">平衡 {say(e.B)}</text><text x={c} y={low + 136} textAnchor="middle">极限 {Math.abs(e.n / was.n - 1) < 0.003 ? "没有动" : pct(e.n / was.n - 1)}</text>
          </g>); })}
      </Show>
      <Show on={only(1)}>
        <Axes x={[100, 690]} y={[480, 90]} xs={[-6, -4, -2, 0, 2].map((b) => [X(b), pct(b / 100, 0)])} ys={[1.6, 1.65, 1.7].map((n) => [Z(n), n.toFixed(2)])} side="　这个弯最多几个 g" name="高速弯弯中的平衡" />
        <path className="mark" d={line([X(0), 480], [X(0), 90])} />
        {[1, 0.5].map((price) => <path key={price} className="faint" d={line([X(was.B), Z(was.n)], [X(0), Z(was.n * (1 - (price * was.B) / 100))])} />)}
        {KEYS.map((k) => <path key={k} className={tone[k]} d={line(...path(k).map((e): P2 => [X(e.B), Z(e.n)]))} />)}
        <circle className="was" cx={X(was.B)} cy={Z(was.n)} r={7} />
        <text x={X(-3.3)} y={Z(1.683)} textAnchor="end">{WAYS.help.name}</text><text x={X(-3.7) + 14} y={Z(1.6226) + 24}>{WAYS.shift.name}</text><text className="dim" x={X(-3.6)} y={Z(1.587)}>{WAYS.weaken.name}</text>
        <text className="dim" x={X(0) + 10} y={Z(1.612)}>过了零，</text><text className="dim" x={X(0) + 10} y={Z(1.6)}>换前轴</text>
      </Show>
    </Art>
  );
}
