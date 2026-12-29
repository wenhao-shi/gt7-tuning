import { Art, line, Show, Vec } from "../../kit/draw.tsx";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { once, pct, pts } from "../../kit/format.ts";
import { during } from "../../kit/scrub.ts";
import { REF } from "../../model/reference.ts";
import { edge, OPEN } from "./model.ts";
import { STOCK } from "./numbers.ts";
import { cells, effect, engineEffect, lab } from "./sweep.ts";

/* 放回整车以后的几张图 */

const SPOTS = [20, 30, 40, 55, 70, 90, 130], effects = once(() => ({ line: Array.from({ length: 23 }, (_, i) => { const R = 20 + i * 5; return [R, effect(R)] as const; }), dots: SPOTS.map((R) => [R, engineEffect(R)] as const) }));
/** where：装上离合片以后，平衡在不同的弯里变多少 */
export function Where() {
  const X = (R: number) => 90 + (R - 15) * 5.1, Y = (b: number) => 330 - b * 4400;
  return (
    <Art h={600} label={`车宽 ${REF.track} m。急弯往转向不足走，快弯往转向过度走`}>
      <rect className="zone" x={X(40)} y={Y(0.06)} width={X(110) - X(40)} height={Y(-0.04) - Y(0.06)} />
      <g className="axis">{[-0.04, -0.02, 0, 0.02, 0.04, 0.06].map((b) => <g key={b}><path d={line([X(15), Y(b)], [X(135), Y(b)])} /><text x={X(15) - 10} y={Y(b) + 6} textAnchor="end">{pts(b, 0)}</text></g>)}{[20, 40, 60, 80, 100, 120].map((R) => <text key={R} x={X(R)} y={Y(-0.04) + 32} textAnchor="middle">{R}</text>)}<text x={X(15)} y={Y(0.06) - 22}>装上离合片，平衡变几个百分点</text><text x={X(135)} y={Y(-0.04) + 62} textAnchor="end">弯的半径（m）</text></g>
      <path className="even" d={line([X(15), Y(0)], [X(135), Y(0)])} /><path className="line b" d={line(...effects().line.map(([R, b]): [number, number] => [X(R), Y(b)]))} />{effects().dots.map(([R, b]) => <circle key={R} className="here" cx={X(R)} cy={Y(b)} r={6} />)}
      <text x={X(134)} y={Y(0.045)} textAnchor="end">↑ 往转向不足</text><text x={X(17)} y={Y(-0.027)}>↓ 往转向过度</text>
      <text x={X(75)} y={Y(-0.025)} textAnchor="middle" className="dim">界线会移</text><text x={X(75)} y={Y(-0.033)} textAnchor="middle" className="dim">40 到 110 m</text>
    </Art>
  );
}

interface Move { name: string; open: number; now: number; say: [string, string]; /** 这一组的名字，写在前面 */ head?: string }
/** 几行：空心是开放式，红点是装上离合片，中间一根箭头 */
function Moves({ rows, x, zero, step = 46, top = 74 }: { rows: Move[]; x: (v: number) => number; zero?: number; step?: number; top?: number }) {
  let y = top; const ys = rows.map((r) => { if (r.head) y += 40; const at = y; y += step; return at; });
  return <>{zero !== undefined && <path className="even" d={line([x(zero), top - 6], [x(zero), y - 20])} />}{rows.map(({ name, open, now, say, head }, i) => { const Y = ys[i]!, a = x(open), b = x(now), s = Math.sign(b - a) || 1; return (
    <g key={i}>{head && <text x={20} y={Y - 32}>{head}</text>}<text x={20} y={Y + 6} className="dim">{name}</text>
      {Math.abs(b - a) > 24 && <Vec className="b" from={[a + 7 * s, Y]} to={[b - 7 * s, Y]} />}<circle className="hollow" cx={a} cy={Y} r={7} /><circle className="now" cx={b} cy={Y} r={8} />
      <text x={a - 15 * s} y={Y + 6} textAnchor={s > 0 ? "end" : "start"} className="dim clear">{say[0]}</text><text x={b + 15 * s} y={Y + 6} textAnchor={s > 0 ? "start" : "end"} className="clear">{say[1]}</text></g>); })}</>;
}
/** phases：实验室的九格，离合片拿掉和装上 */
export function Phases({ say }: { /** 正文登记过的数，先开放式后原始 */ say: Record<"entry" | "mid" | "exit", readonly [string, string][]> }) {
  const all = lab(), x = (b: number) => 372 + b * 1040;
  const rows = (["entry", "mid", "exit"] as const).flatMap((p) => ["20 m", "55 m", "130 m"].map((name, i): Move => ({ name, open: all[p].open[i]!, now: all[p].now[i]!, say: say[p][i]!, head: i ? undefined : { entry: "入弯，松着油门", mid: "弯中，匀速", exit: "出弯，给着油" }[p] })));
  return <Art h={640} label={`平衡。${rows.map((r) => `${r.head ?? ""}${r.name}：开放式 ${r.say[0]}，装上离合片 ${r.say[1]}`).join("；")}`}><text x={357} y={30} textAnchor="end" className="dim">← 转向过度</text><text x={387} y={30} className="dim">不足 →</text><Moves rows={rows} x={x} zero={0} /></Art>;
}
/** ends：两根轴各在几个 g 用满 */
export function Ends({ say }: { say: readonly [string, string][] }) {
  const edges = once2(), x = (g: number) => 250 + (g - 1.08) * 1070, names = [["匀速", "前轴"], ["", "后轴"], ["一边拐弯，一边加速 0.5 g", "前轴"], ["", "后轴"]] as const;
  return (
    <Art h={470} label={names.map(([, n], i) => `${i < 2 ? "匀速" : "加速 0.5 g"} ${n}：开放式 ${say[i]![0]}，装上离合片 ${say[i]![1]}`).join("；")}>
      <g className="axis">{[1.1, 1.2, 1.3, 1.4].map((g) => <g key={g}><path d={line([x(g), 60], [x(g), 400])} /><text x={x(g)} y={428} textAnchor="middle">{g.toFixed(1)}</text></g>)}<text x={x(1.42)} y={460} textAnchor="end">横向几个 g 时用满，越靠右越晚</text></g>
      <Moves rows={names.map(([head, name], i) => ({ name, head: head || undefined, open: edges[i]![0], now: edges[i]![1], say: [say[i]![0], say[i]![1]] }))} x={x} step={62} top={70} />
    </Art>
  );
}
const once2 = once(() => ([[0, "f"], [0, "r"], [0.5, "f"], [0.5, "r"]] as const).map(([a, axle]) => [OPEN, STOCK].map((h) => edge(axle, { R: 55, a }, h)) as [number, number]));

type Slider = "diff.brake" | "diff.accel" | "diff.initial";
const GRID = [5, 12, 20, 28, 40, 50, 60];
/** 一个滑块从最小拖到最大，一格的平衡怎么走。原始那一级也取一个点 */
export const curveOf = (key: Slider, phase: "entry" | "mid" | "exit", corner: 0 | 1 | 2) => [...new Set([...GRID, DEFAULT_SETUP[key]])].sort((a, b) => a - b).map((v) => [v, cells(phase, v === DEFAULT_SETUP[key] ? {} : { [key]: v })[corner]!] as const);
interface Trace { phase: "entry" | "mid" | "exit"; corner: 0 | 1 | 2; name: string; /** 正在讲的 */ lit?: boolean; /** 名字写在线的上面还是下面 */ up?: boolean; /** 两头的数写在点的上面。平时名字在上，数就在下 */ over?: boolean }
const STEPS: { key: Slider; name: string; traces: Trace[] }[] = [
  { key: "diff.brake", name: "减速灵敏度（级）", traces: [{ phase: "entry", corner: 0, name: "慢弯入弯", lit: true, up: true }, { phase: "entry", corner: 1, name: "中速弯入弯", up: true }, { phase: "exit", corner: 1, name: "中速弯出弯，不动", up: true }] },
  { key: "diff.accel", name: "加速灵敏度（级）", traces: [{ phase: "mid", corner: 0, name: "慢弯弯中", lit: true, up: true, over: true }, { phase: "exit", corner: 1, name: "中速弯出弯", lit: true, up: true, over: true }, { phase: "entry", corner: 0, name: "慢弯入弯，几乎不动", up: true }] },
  { key: "diff.initial", name: "初始扭矩（级）", traces: [{ phase: "entry", corner: 0, name: "慢弯入弯", lit: true }, { phase: "entry", corner: 1, name: "中速弯入弯" }, { phase: "exit", corner: 1, name: "中速弯出弯，几乎不动", up: true }] },
];
/** levels：三个滑块，一屏一个 */
export function Levels() {
  const X = (v: number) => 90 + v * 9.6, Y = (b: number) => 409 - b * 1030;
  return (
    <Art h={630} label="三个滑块从最小到最大，平衡怎么变：减速灵敏度管入弯，加速灵敏度管弯中和出弯，初始扭矩主要管慢弯入弯">
      <g className="axis">{[-0.1, 0, 0.1, 0.2, 0.3].map((b) => <g key={b}><path d={line([X(0), Y(b)], [X(62), Y(b)])} /><text x={X(0) - 10} y={Y(b) + 6} textAnchor="end">{pct(b, 0)}</text></g>)}{[5, 20, 40, 60].map((v) => <text key={v} x={X(v)} y={574} textAnchor="middle">{v}</text>)}<text x={X(0)} y={30}>平衡：正的转向不足，负的转向过度</text></g>
      <path className="even" d={line([X(0), Y(0)], [X(62), Y(0)])} />
      {STEPS.map(({ key, name, traces }, i) => { const was = DEFAULT_SETUP[key]; return (
        <Show key={key} on={(t) => during(t, i)}>
          <g className="axis"><text x={X(62)} y={607} textAnchor="end">{name}</text></g>
          <path className="line a" d={line([X(was), Y(0.3)], [X(was), Y(-0.13)])} /><text x={X(was)} y={Y(0.3) - 10} textAnchor="middle">原始 {was} 级</text>
          {traces.map(({ phase, corner, name, lit, up, over = !up }) => { const pts = curveOf(key, phase, corner), first = pts[0]!, last = pts.at(-1)!, mid = pts.find(([v]) => v === was)!, off = up ? -18 : 32; return (
            <g key={name}><path className={lit ? "line b" : "line soft"} d={line(...pts.map(([v, b]): [number, number] => [X(v), Y(b)]))} />
              <text x={was > 44 ? X(26) : X(was) + 14} y={Math[up ? "min" : "max"](...pts.filter(([v]) => (was > 44 ? v <= 40 : v >= was)).map(([, b]) => Y(b))) + off} className={lit ? "" : "dim"}>{name}</text>
              {lit && <><circle className="now" cx={X(5)} cy={Y(first[1])} r={7} /><circle className="now" cx={X(60)} cy={Y(last[1])} r={7} /><circle className="was" cx={X(was)} cy={Y(mid[1])} r={7} /><text x={X(5) + 2} y={Y(first[1]) + (over ? -16 : 32)} textAnchor="middle">{pct(first[1])}</text><text x={X(60)} y={Y(last[1]) + (over ? -16 : 32)} textAnchor="middle">{pct(last[1])}</text></>}
            </g>); })}
        </Show>); })}
    </Art>
  );
}
