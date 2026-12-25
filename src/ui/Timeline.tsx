import { useEffect, useRef, useState } from "react";
import { DEG, sample, type Frame } from "../engine/index.ts";
import { clock, duration, timeAt, useCorner, useLab } from "./store.ts";

const PHASES = ["直道制动", "入弯", "弯心", "出弯", "直道加速"];
const pct = (x: number) => `${Math.round(Math.min(x, 1) * 100)}%`;
/** 一根轴里更紧张的那个车轮用了多少 */
const busiest = ({ wheels: w }: Frame, first: 0 | 2) => Math.max(w[first].use, w[first + 1].use);

/** 唯一推进时钟的地方。数字直接写进 DOM，不触发 React 重渲染。 */
export function Timeline() {
  const cmp = useLab((s) => s.cmp);
  const corner = useCorner();
  const [playing, setPlaying] = useState(clock.playing);
  const [rate, setRate] = useState(clock.rate);
  const range = useRef<HTMLInputElement>(null);
  const cells = useRef<Record<string, HTMLElement | null>>({});
  const total = duration(cmp);
  const m = cmp.path.marks;
  const cuts = [0, timeAt(cmp, m.turnIn), timeAt(cmp, m.mid), timeAt(cmp, m.exit), timeAt(cmp, m.end), total];

  useEffect(() => {
    clock.t = Math.min(clock.t, total);
    let last = performance.now(), id = 0;
    const put = (k: string, v: string) => {
      const n = cells.current[k];
      if (n && n.textContent !== v) n.textContent = v;
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (clock.playing) clock.t = clock.t + dt * clock.rate > total ? 0 : clock.t + dt * clock.rate;
      const r = range.current;
      if (r) {
        r.value = String(clock.t);
        r.style.setProperty("--progress", `${(clock.t / total) * 100}%`);
      }
      const i = cuts.findLastIndex((c) => clock.t >= c);
      const phase = PHASES[Math.min(i, 4)];
      if (r) r.setAttribute("aria-valuetext", `${phase}，${clock.t.toFixed(1)} 秒`);
      const a = sample(cmp.a, clock.t), b = sample(cmp.b, clock.t);
      for (const [k, f] of [["a", a], ["b", b]] as const) {
        put(`${k}roll`, `${Math.abs(f.roll / DEG).toFixed(2)}°`);
        put(`${k}f`, pct(busiest(f, 0)));
        put(`${k}r`, pct(busiest(f, 2)));
      }
      const gap = b.s - a.s;
      put("gap", Math.abs(gap) < 0.1 ? "两车几乎并排" : `改后${gap > 0 ? "领先" : "落后"} ${Math.abs(gap).toFixed(1)} 米`);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [cmp]);

  const jump = (t: number) => {
    clock.t = t + 0.001;
    clock.playing = false;
    setPlaying(false);
  };
  const cell = (k: string) => (
    <td className="font-num py-0.5 pl-4 text-right tabular-nums" ref={(n) => { cells.current[k] = n; }} />
  );
  return (
    <section style={{ gridArea: "time" }} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3" aria-label="过弯进度">
      <button
        onClick={() => { clock.playing = !clock.playing; setPlaying(clock.playing); }}
        className="grid size-11 shrink-0 place-items-center rounded-full bg-text text-ink hover:bg-white"
        aria-label={playing ? "暂停" : "播放"}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
          {playing ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M4 1.5 14 8 4 14.5z" />}
        </svg>
      </button>
      <div className="min-w-60 flex-1">
        <input
          ref={range} type="range" min={0} max={total} step={0.01} defaultValue={0}
          className="slider block" style={{ "--fill": "#F2F4F8" } as React.CSSProperties}
          aria-label="过弯进度"
          onInput={(e) => {
            clock.t = Number(e.currentTarget.value);
            clock.playing = false;
            setPlaying(false);
          }}
        />
        <div className="relative h-5 text-xs text-dim">
          {PHASES.map((p, i) => (
            <button key={p} onClick={() => jump(cuts[i])}
              className="absolute truncate border-l border-line pl-1.5 text-left hover:text-text"
              style={{ left: pct(cuts[i] / total), width: `${((cuts[i + 1] - cuts[i]) / total) * 100}%` }}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <label className="shrink-0 text-xs text-dim">
        <span className="sr-only">播放速度</span>
        <select value={rate}
          onChange={(e) => { clock.rate = Number(e.target.value); setRate(clock.rate); }}
          className="rounded border border-line bg-panel px-2 py-1.5 text-text">
          <option value={0.25}>0.25 倍速</option>
          <option value={0.5}>0.5 倍速</option>
          <option value={1}>实时</option>
        </select>
      </label>
      <div className="shrink-0 text-xs">
        <table>
          <thead className="text-dim">
            <tr><th /><th className="pl-4 text-right font-normal">侧倾</th>
              <th className="pl-4 text-right font-normal">前轮用量</th>
              <th className="pl-4 text-right font-normal">后轮用量</th></tr>
          </thead>
          <tbody>
            {(["a", "b"] as const).map((k) => (
              <tr key={k}>
                <th className="text-left font-normal"><Key which={k} /></th>
                {cell(`${k}roll`)}{cell(`${k}f`)}{cell(`${k}r`)}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-1 text-dim">
          {corner.name}：<span className="text-text" ref={(n) => { cells.current.gap = n; }} />
        </p>
      </div>
    </section>
  );
}

/** 图例：A 蓝色虚线，B 红色实线 */
export function Key({ which, label = true }: { which: "a" | "b"; label?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <svg width="18" height="4" aria-hidden>
        <line x1="0" x2="18" y1="2" y2="2" strokeWidth="3"
          stroke={which === "a" ? "var(--color-a)" : "var(--color-b)"}
          strokeDasharray={which === "a" ? "5 3" : undefined} />
      </svg>
      {label && (which === "a" ? "原始" : "改后")}
    </span>
  );
}
