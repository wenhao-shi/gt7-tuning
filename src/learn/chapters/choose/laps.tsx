import { Art, Letter, line, Show, Span, usePx, Vec, type P2 } from "../../kit/draw.tsx";
import { Read, Reads } from "../../kit/controls.tsx";
import { num, once } from "../../kit/format.ts";
import { hands } from "../../state.ts";
import { Axes, Band, along, HOME, Mark, of, only, place, Road, Tags } from "./map.tsx";
import { cornerOf, sprint, TRACK } from "./lap.ts";
import { carOf, corner, lapOf, worth } from "./model.ts";
import { mainStraight } from "./numbers.ts";

const { use } = hands("choose"), P = HOME.P, KMH = 1 / 3.6;
const ms = (x: number) => `${x.toFixed(0)} 毫秒`;

/** loop：一圈是一小段一小段加起来的；然后只看弯里 */
export function Loop() {
  const { time, parts } = lapOf(carOf()), at = 1130, two = HOME.parts[4]!, mid = two.from + two.long / 2, R = cornerOf("fast").radius * HOME.k, edge = P(mid), heart = P(mid, R);
  return (
    <Art h={600} label={`赛道的俯视图，一圈 ${time.toFixed(1)} 秒。六个弯里各花 ${parts.map((p, i) => `${HOME.parts[i]!.name} ${p.corner.toFixed(1)} 秒`).join("，")}`}>
      <Road at={HOME} />
      <Show on={only(0)}><Tags at={HOME} />
        <text x={P(0)[0] - 8} y={P(0)[1] - 22} textAnchor="end">起点 <Letter s={of("s")} /> = 0</text><text className="dim" x={P(2450)[0]} y={P(2450)[1] + 34} textAnchor="middle">{TRACK.at(-1)!.after} m 直道</text>
        <path className="slice" d={along(HOME, at, at + 26)} /><text x={P(at + 13)[0]} y={P(at + 13)[1] + 54} textAnchor="middle">一小段 d<Letter s={of("s")} /></text><path className="thin lead" d={line([P(at + 13)[0], P(at + 13)[1] + 8], [P(at + 13)[0], P(at + 13)[1] + 34])} />
      </Show>
      <Mark s="s" on={only(0)} at={[P(780, 12)[0] - 14, P(780)[1] + 8]} anchor="end"><path className="span" d={along(HOME, 0, at, 12)} /><path className="span" d={line(P(0, 5), P(0, 19)) + line(P(at, 5), P(at, 19))} /></Mark>
      <Mark s="v" on={only(0)} at={[P(at + 60)[0] - 6, P(at)[1] - 24]} anchor="middle"><Vec from={P(at + 26, -13)} to={P(at + 130, -13)} /></Mark>
      <Mark s="tl" on={only(0)} at={[250, 300]} anchor="middle" after={` = ${num(time, 1)} 秒`} />

      <Show on={only(1)}><Tags at={HOME} say={(i) => `${parts[i]!.corner.toFixed(1)} 秒`} /></Show>
      <Mark s="t" on={only(1)} at={[heart[0] + 40, heart[1] + 50]} after={` = ${parts[4]!.corner.toFixed(1)} 秒`}><Band at={HOME} from={two.from} to={two.from + two.long} width={8} /></Mark>
      <Mark s="R" on={only(1)} at={[edge[0] + 16, (edge[1] + heart[1]) / 2 + 34]}><Span from={heart} to={edge} /></Mark>
      <Mark s="n" on={only(1)} at={[P(two.from + 8, 40)[0] + 16, P(two.from + 8, 40)[1] + 6]} after=" 个 g"><Vec from={P(two.from + 8, 8)} to={P(two.from + 8, 62)} /></Mark>
    </Art>
  );
}

/** 出弯快这么多 km/h，图里才看得清 */
const MORE = 40;
/** 800 m 直道跑两次：第二次出弯快 40 km/h。时间都从同一条加速曲线上数 */
export const twice = once(() => {
  const { v } = lapOf(carOf()), L = TRACK.at(-1)!.after, v0 = v[v.length - L]!, v1 = v[0]!, run = (from: number) => { const r = sprint(carOf(), from, v1, L); let t = 0; return { ...r, line: r.v.map((x, i) => { if (i) t += (2 * r.ds) / (x + r.v[i - 1]!); return [t, x] as const; }) }; };
  const a = run(v0), b = run(v0 + MORE * KMH), k = a.line.findIndex(([, x]) => x >= v0 + MORE * KMH), [t0, x0] = a.line[k - 1]!, [t1, x1] = a.line[k]!, skip = t0 + ((t1 - t0) * (v0 + MORE * KMH - x0)) / (x1 - x0), top = (r: typeof a) => r.line.reduce((best, p) => (p[1] > best[1] ? p : best));
  return { a, b, skip, v0, v1, end: skip + b.time, topA: top(a), late: skip + b.time - a.time };
});
/** carry：同一条直道，出弯快了 δv。横轴是时间，曲线下面的面积是走过的路 */
export function Carry() {
  const { a, b, skip, v0, topA, late } = twice(), stop = a.time, X = (t: number) => 84 + t * 37, Y = (v: number) => 480 - (v / KMH / 270) * 390, low = 480, v2 = v0 + MORE * KMH, tone = 14 * usePx();
  const curve = (r: typeof a, from = 0, after = 0) => line(...r.line.filter(([t], i) => from + t >= after && (i % 5 === 0 || i === r.line.length - 1)).map(([t, v]): P2 => [X(from + t), Y(v)])), start = a.line.filter(([t]) => t <= skip), rise = mainStraight().a;
  const between: P2[] = [...a.line.filter(([t]) => t >= topA[0]).map(([t, v]): P2 => [X(t), Y(v)]), ...b.line.filter(([t]) => t + skip >= topA[0]).map(([t, v]): P2 => [X(skip + t), Y(v)]).reverse()];
  const last = HOME.parts[5]!;
  return (
    <Art h={600} label={`800 米直道跑两次。出弯快 ${MORE} km/h，等于从加速曲线靠后 ${skip.toFixed(1)} 秒的地方开始；到末端要用最快的车速把跳过的路补上，多花 ${late.toFixed(1)} 秒`}>
      <Axes x={[84, 700]} y={[low, 90]} xs={[0, 4, 8, 12, 16].map((t) => [X(t), String(t)])} ys={[100, 200].map((v) => [Y(v * KMH), String(v)])} side="车速（km/h）" /><text className="dim" x={450} y={low + 60} textAnchor="middle">时间（秒）</text>
      <Small lit={[last.from + last.long, last.to]} />
      <path className="area" d={`${line([X(0), low], ...start.map(([t, v]): P2 => [X(t), Y(v)]), [X(skip), low])}Z`} />
      <Show on={only(1)}><path className="area" d={`${line(...between)}Z`} /></Show>
      {/* 加速的那一段两次走在同一条线上，只画蓝的；第一次踩刹车以后才分开 */}<path className="line b" d={curve(b, skip, topA[0])} /><path className="line a" d={curve(a)} />
      <circle className="was" cx={X(0)} cy={Y(v0)} r={7} /><circle className="now" cx={X(skip)} cy={Y(v2)} r={7} />
      <Mark s="vo" at={[X(0) + 10, Y(v0 / 2)]}><Span from={[X(0) + 2, low]} to={[X(0) + 2, Y(v0)]} /></Mark>
      <Show on={only(0)}>
        <g className="def" data-s={of("v")}><Span from={[X(skip) + 14, Y(v0)]} to={[X(skip) + 14, Y(v2)]} /><text x={X(skip) + 24} y={(Y(v0) + Y(v2)) / 2 + 8}>δ<Letter s={of("v")} /></text></g><path className="faint" d={line([X(0), Y(v0)], [X(skip) + 14, Y(v0)])} />
        <text className="dim" x={X(skip) + 24} y={low - 14}>没走的路，长 <Letter s={of("vo")} />·δ<Letter s={of("v")} />/<Letter s={of("a")} /></text>
      </Show>
      <Mark s="a" on={only(0)} at={[X(0) + 4, Y(v0 + rise * skip) - 34]} before="坡度 "><path className="line" d={line([X(0), Y(v0)], [X(skip), Y(v0 + rise * skip)])} /></Mark>
      <Show><Span from={[X(0), low + 44]} to={[X(skip), low + 44]} /></Show>
      <Show on={only(0)}><text x={X(skip) + 12} y={low + 60}>少花 δ<Letter s={of("v")} />/<Letter s={of("a")} /> 秒</text></Show>
      <Show on={only(1)}><text x={(X(0) + X(skip)) / 2} y={low + 44 + tone + 12} textAnchor="middle">少花</text>
        <Span from={[X(stop), low + 44]} to={[X(stop + late), low + 44]} /><text x={X(stop + late / 2)} y={low + 44 + tone + 12} textAnchor="middle">多花</text>
        <text className="dim" x={X(topA[0]) - 36} y={low - 130} textAnchor="end">两块一样大：</text><text className="dim" x={X(topA[0]) - 36} y={low - 130 + 30} textAnchor="end">跳过的路在这里补</text></Show>
      <Mark s="vp" on={only(1)} at={[X(topA[0]) - 14, Y(topA[1] / 2) - 96]} anchor="end"><Span from={[X(topA[0]), low]} to={[X(topA[0]), Y(topA[1])]} /></Mark>
    </Art>
  );
}
/** 角上的小地图：正在讲赛道的哪一段 */
const CORNER = { x: 270, y: 24, k: 0.17 };
const TINY = place(TRACK, CORNER.x, CORNER.y, CORNER.k);
export const Small = ({ lit }: { lit: [number, number] }) => <g><Road at={TINY} plain /><path className="band" strokeWidth={4} d={along(TINY, ...lit)} /></g>;

const both = (parts: { corner: number; straight: number }[]) => parts.map((p) => p.corner + p.straight);
/** 带子有多宽（格）：和写着的毫秒数成正比，三样东西用同一把尺 */
export const wideOf = (x: number) => Math.max(0, x) * 0.32;
/** where：一样东西好 1%，省下的时间在赛道的哪里 */
export function Where() {
  const what = use((s) => s.what), { parts } = worth(carOf(), what), all = both(parts);
  return (
    <div className="sheet"><Art h={600} label={`${{ grip: "抓地多", power: "功率多", drag: "阻力少" }[what]} 1%，每个弯连同后面的直道：${all.map((x, i) => `${HOME.parts[i]!.name} 省 ${ms(x)}`).join("，")}`}>
      <Road at={HOME} />{HOME.parts.map((p, i) => <g key={i}><Band at={HOME} from={p.from + 4} to={p.from + p.long} width={wideOf(all[i]!)} className="in" /><Band at={HOME} from={p.from + p.long} to={p.to - 4} width={wideOf(all[i]!)} /></g>)}
      <Tags at={HOME} say={(i) => ms(all[i]!)} />
      <Split parts={parts} />
    </Art></div>
  );
}
export const WhereReads = () => { const { all } = worth(carOf(), use((s) => s.what)); return <Reads><Read name="一圈省">{ms(all)}</Read></Reads>; };
/** 赛道中间的空地：弯里和直道各省多少 */
function Split({ parts }: { parts: { corner: number; straight: number }[] }) {
  const px = usePx(), c = parts.reduce((t, p) => t + p.corner, 0), s = parts.reduce((t, p) => t + p.straight, 0), row = Math.max(40, 34 * px), left = 120, y = 250 - row / 2, long = (x: number) => x * 1.5;
  return <g>{([["弯里", c, "in"], ["直道", s, ""]] as const).map(([name, x, cls], i) => <g key={name}><text x={left} y={y + i * row * 1.5}>{name}省 {ms(x)}</text><rect className={`total ${cls}`} x={left} y={y + i * row * 1.5 + 9} width={Math.max(1, long(x))} height={12} /></g>)}</g>;
}

/** each：每次只让一个弯的抓地多 1%，重跑一圈 */
export function Each() {
  const all = TRACK.map((_, i) => corner(i)), whole = worth(carOf(), "grip").parts[5]!.straight, own = all[5]!.parts[5]!.straight, last = HOME.parts[5]!, a = last.from + last.long, cut = a + (last.to - a) * (own / whole), y = P(a)[1];
  return (
    <Art h={600} label={`每次只让一个弯的抓地多 1%，一圈省：${all.map((x, i) => `${HOME.parts[i]!.name} ${ms(x.all)}`).join("，")}。800 米直道上省的 ${ms(whole)} 里，只有 ${ms(own)} 是它前面那个弯带来的`}>
      <Road at={HOME} />{HOME.parts.map((p, i) => <Band key={i} at={HOME} from={p.from} to={p.from + p.long} width={wideOf(all[i]!.all)} className={i === 4 ? "" : "quiet"} />)}
      <Tags at={HOME} say={(i) => ms(all[i]!.all)} lit={[4]} />
      <text x={P(HOME.parts[4]!.from + 100)[0] + 60} y={P(HOME.parts[4]!.from + 100)[1] + 50}>高速 2 最值钱</text>
      <text className="dim" x={P(a)[0] + 4} y={y - 78}>{TRACK[5]!.after} m 直道省 {whole.toFixed(0)}</text>
      <Span from={[P(a)[0], y - 26]} to={[P(cut)[0] - 3, y - 26]} /><Span from={[P(cut)[0] + 3, y - 26]} to={[P(last.to)[0], y - 26]} />
      <text x={P(a)[0] + 4} y={y - 44}>中速 2 带来 {own.toFixed(0)}</text><text x={P(last.to)[0] - 4} y={y - 44} textAnchor="end">刹得更晚 {(whole - own).toFixed(0)}</text>
    </Art>
  );
}
