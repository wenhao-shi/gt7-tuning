import { useEffect, useRef } from "react";
import { ITEMS } from "../library/index.ts";
import { partOf, readBench, settingOf } from "./bench.ts";
import { useLab } from "./store.ts";
import { Key } from "./Timeline.tsx";

const W = 306, H = 190, L = 34, R = 10, T = 10, B = 36;

/** 受力规律图。横轴是变形，纵轴是力，圆点是试验台此刻的状态 */
function ForceChart() {
  const { a, b, item, bench } = useLab();
  const part = partOf(item), { chart, tag } = part.bench, { x: X, y: Y } = chart, dots = useRef<Record<string, SVGCircleElement | null>>({});
  const x = (v: number) => L + (v / X.max) * (W - L - R), y = (v: number) => H - B - (v / Y.max) * (H - T - B);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      for (const k of ["a", "b"] as const) {
        const p = readBench(k), d = dots.current[k];
        d?.setAttribute("cx", String(x(Math.min(Math.abs(p.x) * X.scale, X.max))));
        d?.setAttribute("cy", String(y(Math.min(Math.abs(p.force) * Y.scale, Y.max))));
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [item]);
  const setting = { a: settingOf(a, item, bench.axle), b: settingOf(b, item, bench.axle) };
  const line = (k: "a" | "b") => {
    const law = part.law(bench.axle, setting[k]);
    let d = "", px = 0, py = 0;
    for (let i = 0; i <= 60; i++) {
      const vx = (i / 60) * X.max, vy = law(vx / X.scale) * Y.scale;
      // 超出图框时在上边缘截断
      if (vy > Y.max) { d += `L${x(px + ((vx - px) * (Y.max - py)) / (vy - py))},${y(Y.max)}`; break; }
      d += `${i ? "L" : "M"}${x(vx)},${y(vy)}`; px = vx; py = vy;
    }
    return d;
  };
  const ticks = (max: number, d: number) => Array.from({ length: Math.round(max / d) + 1 }, (_, i) => i * d);
  return (
    <figure>
      <figcaption className="mb-1 flex items-center justify-between text-xs">
        <span>{chart.title}</span>
        <span className="flex gap-3 text-dim"><Key which="a" /><Key which="b" /></span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
        aria-label={`${chart.caption}。原始 ${tag(bench.axle, setting.a).title}，改后 ${tag(bench.axle, setting.b).title}`}>
        <g fontSize="10" fill="var(--color-dim)" fontFamily="var(--font-num)">
          {ticks(Y.max, Y.tick).map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--color-line)" />
              <text x={L - 6} y={y(v) + 3.5} textAnchor="end">{v}</text>
            </g>
          ))}
          {ticks(X.max, X.tick).map((v) => <text key={v} x={x(v)} y={H - B + 15} textAnchor="middle">{v}</text>)}
        </g>
        <text x={(L + W - R) / 2} y={H - 5} fontSize="10" fill="var(--color-dim)" textAnchor="middle">
          {chart.caption}
        </text>
        <path d={line("a")} stroke="var(--color-a)" strokeWidth="2" strokeDasharray="5 3" fill="none" />
        <path d={line("b")} stroke="var(--color-b)" strokeWidth="2" fill="none" />
        {(["a", "b"] as const).map((k) => (
          <circle key={k} ref={(n) => { dots.current[k] = n; }} r="5" fill={`var(--color-${k})`} stroke="var(--color-ink)" strokeWidth="2" />
        ))}
      </svg>
    </figure>
  );
}

/** 有固定档位的零件：每一档的数值 */
function Steps() {
  const { a, b, item, bench } = useLab(), steps = partOf(item).bench.steps;
  if (!steps) return null;
  const list = steps.list(bench.axle), max = Math.max(...list.map((s) => s.value));
  const sa = settingOf(a, item, bench.axle), sb = settingOf(b, item, bench.axle);
  return (
    <div className="mt-5">
      <h3 className="text-xs">{steps.title}</h3>
      <ol className="mt-2 flex h-28 items-end gap-1.5">
        {list.map(({ setting, name, value }) => {
          const on = setting === sb ? "b" : setting === sa ? "a" : null;
          return (
            <li key={name} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-[11px]"
              aria-label={`${name}：${value.toFixed(0)}${setting === sa ? "，原始" : ""}${setting === sb ? "，改后" : ""}`}>
              <span className="font-num">{value.toFixed(0)}</span>
              <span className="w-full max-w-6 rounded-t" style={{ height: `${(value / max) * 70}%`, background: on ? `var(--color-${on})` : "#59616f" }} />
              <span className={on ? "" : "text-dim"}>{name}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function BenchPanel() {
  const { a, b, item, bench, setBench } = useLab(), { controls, text } = ITEMS[item], spec = partOf(item).bench, man = spec.load;
  const fa = spec.facts(bench.axle, settingOf(a, item, bench.axle)), fb = spec.facts(bench.axle, settingOf(b, item, bench.axle));
  const seg = (on: boolean) => `flex-1 rounded px-2 py-1.5 text-xs ${on ? "bg-text text-ink" : "bg-raised hover:bg-line"}`;
  return (
    <section className="mt-5 border-t border-line pt-4">
      <h2 className="text-sm font-semibold">单件试验台</h2>
      <div className="mt-2 flex gap-1.5" role="group" aria-label="前后轴">
        {controls.map((c) => (
          <button key={c.key} aria-pressed={bench.axle === c.axle} className={seg(bench.axle === c.axle)} onClick={() => setBench({ axle: c.axle })}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5" role="group" aria-label="加载方式">
        <button aria-pressed={!bench.follow} className={seg(!bench.follow)} onClick={() => setBench({ follow: false })}>手动加载</button>
        <button aria-pressed={bench.follow} className={seg(bench.follow)} onClick={() => setBench({ follow: true })}>跟随过弯</button>
      </div>
      {bench.follow ? (
        <p className="mt-3 text-xs leading-relaxed text-dim">
          {text.bench.followDetail}
        </p>
      ) : (
        <div className="mt-3">
          <div className="flex items-baseline justify-between">
            <label htmlFor="load" className="text-sm">{man.label}</label>
            <span className="text-xs text-dim"><span className="font-num text-base text-text">{bench.load[item]}</span> {man.unit}</span>
          </div>
          <input id="load" type="range" className="slider block" min={man.min} max={man.max} step={man.step} value={bench.load[item]}
            style={{ "--fill": "#F2F4F8", "--progress": `${((bench.load[item] - man.min) / (man.max - man.min)) * 100}%` } as React.CSSProperties}
            onChange={(e) => setBench({ load: { ...bench.load, [item]: Number(e.target.value) } })} />
        </div>
      )}
      <div className="mt-4"><ForceChart /></div>
      <table className="mt-3 w-full text-xs">
        <thead><tr className="text-dim">
          <th><span className="sr-only">项目</span></th>
          <th className="pb-1 text-right font-normal"><Key which="a" /></th><th className="pb-1 text-right font-normal"><Key which="b" /></th>
        </tr></thead>
        <tbody>
          {fa.map((p, i) => (
            <tr key={p.name} className="border-t border-line">
              <th className="py-1.5 text-left font-normal text-dim">{p.name}</th>
              <td className="font-num text-right">{p.value}</td><td className="font-num text-right">{fb[i].value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Steps />
      <p className="mt-4 text-sm leading-relaxed">
        {text.bench.note}
      </p>
    </section>
  );
}
