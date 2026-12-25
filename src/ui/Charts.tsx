import { useEffect, useMemo, useRef, useState } from "react";
import type { BumpRun, DampingPoint, Pose, Replay } from "../engine/index.ts";
import { BUMPS, CHANNELS, CHARTS, ITEMS, MEASURES, type ChannelId, type Setup, type TuningItem } from "../library/index.ts";
import { channel, type Solved } from "../assembly/index.ts";
import { line } from "./background.ts";
import type { Jobs } from "./job.ts";
import { useLab, type Lab } from "./lab.ts";
import { onFrame, shown } from "./playback.ts";
import { BUMP_FIGURES, num } from "./words.ts";

/** 画布的内部尺寸。横向拉伸到实际宽度，线宽不变 */
const W = 300, H = 74;
/** 曲线最多分成这么多段，每段只留最高和最低点，尖峰不会漏掉 */
const BINS = 220;

type Series = readonly (readonly [s: number, v: number])[];
const series = (id: ChannelId, x: Solved, run: Replay<Pose>): Series => run.frames.map((f) => [f.s, channel(id, x.car, f)]);
function thin(all: Series): Series {
  if (all.length <= BINS * 2) return all;
  const size = all.length / BINS;
  return Array.from({ length: BINS }, (_, i) => {
    const part = all.slice(Math.floor(i * size), Math.floor((i + 1) * size));
    const lo = part.reduce((m, p) => (p[1] < m[1] ? p : m)), hi = part.reduce((m, p) => (p[1] > m[1] ? p : m));
    return lo[0] < hi[0] ? [lo, hi] : [hi, lo];
  }).flat();
}
/** 上下限先按原始定，改后超出了才放宽，所以拖动时曲线在动而不是刻度在动 */
function rangeOf(id: ChannelId, a: Series, b: Series): [number, number] {
  if (id === "gripF" || id === "gripR") return [0, 100];
  const ends = (x: Series) => x.reduce(([lo, hi], [, v]) => [Math.min(lo, v), Math.max(hi, v)], [Infinity, -Infinity]);
  const [lo, hi] = ends(a), [low, high] = ends(b), pad = Math.max((hi - lo) * 0.2, 2 * 10 ** -CHANNELS[id].digits);
  return [Math.min(lo - pad, low), Math.max(hi + pad, high)];
}

function Wheel() {
  const a = useRef<SVGGElement>(null), b = useRef<SVGGElement>(null);
  useEffect(() => onFrame(() => {
    const now = shown(), { base, now: solved } = useLab.getState();
    // 向左为正，画面上左转是逆时针
    a.current!.setAttribute("transform", `rotate(${-channel("steer", base.car, now.a)})`);
    b.current!.setAttribute("transform", `rotate(${-channel("steer", solved.car, now.b)})`);
  }), []);
  const rim = "M-17 -13 Q-22 -13 -22 -5 V6 Q-22 14 -14 14 H14 Q22 14 22 6 V-5 Q22 -13 17 -13";
  return <svg className="wheel" viewBox="-28 -28 56 56" aria-hidden="true"><g ref={a} data-which="a"><path d={rim} /></g><g ref={b} data-which="b"><path d={`${rim}M-22 0H-8M22 0H8M-8 -5H8V6H-8Z`} /></g></svg>;
}

/** 正在看的那段回放，原始和改后各一份 */
const runsOf = ({ base, now, mode, corner, bump }: Lab): Replay<Pose>[] => (mode === "corner" ? [base.run(corner), now.run(corner)] : [base.bump(bump), now.bump(bump)]);
/**
 * 一条曲线。横轴是里程，竖线是此刻；数字和竖线每帧直接写进 DOM。
 * 回放自己去取，不当参数传：开发版的 React 会逐项比较新旧参数，读到每一帧的 margin，那是读到才算的，拖动时一次要多占几十毫秒
 */
function Chart({ id }: { id: ChannelId }) {
  const lab = useLab(), { base, now } = lab, [a, b] = runsOf(lab), { name, unit, digits } = CHANNELS[id], el = useRef<HTMLElement>(null);
  const before = useMemo(() => thin(series(id, base, a)), [id, base, a]), after = useMemo(() => thin(series(id, now, b)), [id, now, b]);
  const [lo, hi] = rangeOf(id, before, after), end = after.at(-1)![0];
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H, path = (x: Series) => x.map(([s, v]) => `${((s / end) * W).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const draw = useRef(() => {});
  useEffect(() => {
    const [was, is, cursor] = ["s", "b", ".cursor"].map((q) => el.current!.querySelector(q)!), [da, db] = cursor.querySelectorAll(".dot-line");
    draw.current = () => {
      const at = shown(), va = channel(id, base.car, at.a), vb = channel(id, now.car, at.b);
      was.textContent = num(va, digits); is.textContent = num(vb, digits);
      cursor.setAttribute("transform", `translate(${(at.b.s / end) * W} 0)`);
      da.setAttribute("d", `M0 ${y(va)}h0`); db.setAttribute("d", `M0 ${y(vb)}h0`);
    };
    draw.current();
  });
  useEffect(() => onFrame(() => draw.current()), []);
  return (
    <figure ref={el} className="chart">
      <figcaption><span>{name}</span>{id === "steer" && <Wheel />}<s /><b /><em>{unit}</em></figcaption>
      <svg viewBox={`0 -4 ${W} ${H + 8}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={`M0 ${H}H${W}`} className="axis" />
        <polyline points={path(before)} data-which="a" /><polyline points={path(after)} className="halo" /><polyline points={path(after)} data-which="b" />
        <g className="cursor"><path d={`M0 -4V${H + 4}`} /><path className="dot-line" data-which="a" /><path className="dot-line" data-which="b" /></g>
      </svg>
    </figure>
  );
}

/** 压到的那一侧（右侧）前后两个车轮里更糟的一个 */
const worst = (four: readonly number[]) => Math.max(four[1], four[3]);
function Figures({ a, b }: { a: BumpRun; b: BumpRun }) {
  const text = (v: number | undefined, digits: number) => (v === undefined ? "一直在晃" : num(v, digits));
  return (
    <div className="figures">
    <dl className="measures">
      {BUMP_FIGURES.map(({ id, of }) => {
        const { name, unit, digits } = MEASURES[id], is = of(b);
        // 粗糙路面没有尽头，原始的车也不会停下来，这一行说明不了什么
        if (is === undefined && of(a) === undefined) return null;
        return <div key={id}><dt>{name}</dt><dd>{is !== undefined && <s>{text(of(a), digits)}</s>}<b>{text(is, digits)}</b>{is !== undefined && <em>{unit}</em>}</dd></div>;
      })}
    </dl>
    <p>冲击和接地力的尖峰偏大：轮胎按只有一个点着地算。</p>
    </div>
  );
}

const KEYS = ["bump.f", "bump.r", "rebound.f", "rebound.r"] as const;
/** 四个阻尼比的平均。整条曲线是把四个一起乘上同一个倍数，所以用它当横轴，两套设定才能画在一起 */
const average = (s: Setup) => KEYS.reduce((sum, k) => sum + s[k], 0) / KEYS.length;
/** 锯齿路肩上这条曲线没有最低点，讲不了“太小太大都不好”，改画压上路肩的 */
const sweepOn = (bump: number) => (BUMPS[bump].id === "teeth" ? BUMPS.findIndex((b) => b.id === "kerb") : bump);
/** 停手多久才重算这条曲线 ms */
const REST = 120;
/** 阻尼的 U 形曲线：太小晃个不停，太大把颠簸传给车身。圆点是现在的设定 */
function Sweep() {
  const { setup, base, bump: road } = useLab(), bump = sweepOn(road), [found, setFound] = useState<{ setup: Setup; bump: number; out: Jobs["sweep"]["out"] }>(), sweeps = useMemo(() => line("sweep"), []);
  useEffect(() => {
    const timer = setTimeout(() => sweeps.ask({ setup, bump }, (out) => setFound({ setup, bump, out })), REST);
    return () => { clearTimeout(timer); sweeps.drop(); };
  }, [setup, bump, sweeps]);
  useEffect(() => sweeps.close, [sweeps]);
  const ready = found?.bump === bump ? found : undefined;
  const lines = ready && ([["a", ready.out.a, average(base.setup)], ["b", ready.out.b, average(ready.setup)]] as [string, DampingPoint[], number][])
    .map(([which, points, mean]) => ({ which, points: points.map((p) => ({ here: p.scale === 1, x: Math.log(p.scale * mean), v: worst(p.variation) * 100 })) }));
  const all = lines?.flatMap((l) => l.points) ?? [], [x0, x1] = [Math.min(...all.map((p) => p.x)), Math.max(...all.map((p) => p.x))];
  const [v0, v1] = [Math.min(...all.map((p) => p.v)), Math.max(...all.map((p) => p.v))];
  const at = (p: { x: number; v: number }) => [4 + ((p.x - x0) / (x1 - x0)) * (W - 8), H - 4 - ((p.v - v0) / Math.max(v1 - v0, 0.1)) * (H - 8)];
  return (
    <figure className="chart sweep" aria-busy={!ready}>
      <figcaption><span>{bump !== road && `${BUMPS[bump].name}时，`}阻尼多大最稳</span>{bump === road && <em>越低越稳</em>}</figcaption>
      <svg viewBox={`0 -4 ${W} ${H + 8}`} preserveAspectRatio="none" role="img" aria-label="四个阻尼一起加大时，接地力波动先变小再变大。圆点是现在的设定">
        <path d={`M0 ${H}H${W}`} className="axis" />
        {lines?.map(({ which, points }) => <polyline key={which} points={points.map((p) => at(p).join()).join(" ")} data-which={which} />)}
        {lines?.map(({ which, points }) => { const [cx, cy] = at(points.find((p) => p.here)!); return <path key={which} className="mark" data-which={which} d={`M${cx} ${cy}h0`} />; })}
      </svg>
      <p><span>← 阻尼小</span><span>阻尼大 →</span></p>
    </figure>
  );
}

/** 下面一排图。过弯和过颠簸用同一套，只是曲线不同 */
export function Charts() {
  const { base, now, waiting, item, mode, bump } = useLab(), { chart } = ITEMS[item] as TuningItem;
  if (mode === "bump") {
    const a = base.bump(bump), b = now.bump(bump);
    return <div className="charts" aria-busy={waiting}><Figures a={a} b={b} />{item === "damping" && <Sweep />}{CHARTS.bump.map((id) => <Chart key={id} id={id} />)}</div>;
  }
  return <div className="charts" aria-busy={waiting}>{[...CHARTS.corner, ...(chart ? [chart] : [])].map((id) => <Chart key={id} id={id} />)}</div>;
}
