import "./bench.css";
import { useEffect, useRef } from "react";
import { VIEWS } from "../../assembly/view.ts";
import type { Axle } from "../../engine/index.ts";
import type { Bench, ChartAxis, PartId } from "../../parts/index.ts";
import { useLab } from "../lab.ts";
import { minus } from "../words.ts";
import { Chart, Steps } from "./Chart.tsx";
import { Rigs } from "./Rigs.tsx";
import { benchFor, canFollow, itemOf, MAGNIFY, NAME, partOf, readNow, useBench, useTick, type Which } from "./state.ts";

const SIDES: Which[] = ["a", "b"], AXLE: Record<Axle, string> = { f: "前轴", r: "后轴" };

/** 两边此刻的读数。数字直接写 DOM */
function Readout({ part, axle, a, b }: { part: PartId; axle: Axle; a: Bench; b: Bench }) {
  const out = useRef<Partial<Record<Which, HTMLDivElement | null>>>({});
  useTick(() => SIDES.forEach((k) => {
    const el = out.current[k];
    if (!el) return;
    const bench = k === "a" ? a : b, { x, force, actual } = readNow(k, part, axle), real = actual ? bench.actual : undefined, { chart: { sides, x: X, y: Y } } = bench;
    const side = sides && Math.abs(x * X.scale) > X.max / 500 ? `${sides[x < 0 ? 0 : 1]} ` : "", digits = X.max >= 200 ? 0 : X.max < 10 ? 2 : 1;
    // 分两侧起了名字的（回弹、压缩）用名字表示方向，没起名字的写负号
    const show = (v: number, { min = 0, scale }: ChartAxis, d: number) => ((min < 0 && !sides ? v : Math.abs(v)) * scale).toFixed(d).replace(/^-(0\.?0*)$/, "$1").replace("-", "−");
    const text = [real?.name ?? Y.name ?? "", show(force, Y, Y.unit === "%" ? 1 : Y.max >= 100 ? 0 : 2), `${X.name ? `${X.name} ` : ""}${side}${show(x, X, digits)}${X.unit === "°" ? "" : " "}${X.unit}`, minus((real ? real.note(x, force) : bench.note?.(x)) ?? "")];
    el.querySelectorAll("[data-out]").forEach((n, i) => { if (n.textContent !== text[i]) n.textContent = text[i]; });
  }));
  return (
    <div className="bench-out">
      {SIDES.map((k) => {
        const { tag, chart: { y } } = k === "a" ? a : b;
        return (
          <div key={k} data-which={k} ref={(n) => { out.current[k] = n; }}>
            <h3><b>{NAME[k]}</b> <span className="bench-title">{tag.title}</span></h3>{tag.detail && <span>{tag.detail}</span>}
            <p><span data-out /> <span className="bench-force"><b data-out /> {y.unit}</span></p><span data-out /><span data-out />
          </div>
        );
      })}
    </div>
  );
}

function Load({ item, bench }: { item: string; bench: Bench }) {
  const { load } = bench, value = useBench((s) => s.load[item]) ?? load.start;
  return (
    <label className="bench-load">
      <span>{load.label}</span><span><b>{minus(String(value))}</b> {load.unit}</span>
      <input type="range" min={load.min} max={load.max} step={load.step} value={value} aria-valuetext={`${value} ${load.unit}`}
        style={{ "--at": `${((value - load.min) / (load.max - load.min)) * 100}%` } as React.CSSProperties}
        onChange={(e) => { const v = e.target.valueAsNumber; useBench.setState((s) => ({ load: { ...s.load, [item]: v } })); }} />
    </label>
  );
}

/** 数值太长时只在括号前换行 */
const Value = ({ text }: { text: string }) => text.split(/(?=（)/).map((s) => <span key={s}>{s}</span>);

const Pill = ({ on, ...p }: React.ComponentProps<"button"> & { on: boolean }) => <button type="button" className="bench-pill" aria-pressed={on} {...p} />;

/**
 * 单件试验台：同一个零件的原始与改后并排受力。不认识具体零件，只按 Bench 和 PartView 画。
 * 填满父元素、自己滚动，排版只看自己有多宽。
 */
export function BenchView() {
  const id = useLab((s) => s.item), axle = useLab((s) => s.bench), set = useLab((s) => s.set), item = itemOf(id), part = partOf(item);
  // 这两样变了，描述和“能不能跟随”都要重算
  useLab((s) => s.now); useLab((s) => s.mode);
  const wants = useBench((s) => s.following), real = useBench((s) => s.real);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open], :popover-open")) set({ bench: undefined }); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [set]);
  if (!part || !axle) return null;
  const a = benchFor("a", part, axle), b = benchFor("b", part, axle), can = canFollow(part, axle), following = wants && can;
  const axles = [...new Set(item.controls.flatMap((c) => c.axle ?? []))], { magnified, caveat } = VIEWS[part], hint = following ? b.hint?.follow : b.hint?.manual;
  return (
    <section className="bench" aria-label={`${item.name}：单件试验台`}>
      <header>
        <h2>单件试验台</h2>
        {axles.length > 1 && <div role="group" aria-label="看哪根轴">{axles.map((x) => <Pill key={x} on={x === axle} onClick={() => set({ bench: x })}>{AXLE[x]}</Pill>)}</div>}
        <button type="button" className="bench-pill" onClick={() => set({ bench: undefined })}>关闭</button>
      </header>
      <div className="bench-body">
        <div className="bench-stage">
          <Rigs part={part} axle={axle} label={`${item.name}的零件，原始和改后并排`} />
          <Readout part={part} axle={axle} a={a} b={b} />
        </div>
        <div className="bench-side">
          {can && (
            <div className="bench-modes" role="group" aria-label="加载方式">
              <Pill on={!following} onClick={() => useBench.setState({ following: false })}>手动加载</Pill>
              <Pill on={following} onClick={() => useBench.setState({ following: true })}>跟随回放</Pill>
            </div>
          )}
          {!following && <Load item={id} bench={b} />}
          {hint && <p className="bench-dim">{hint}</p>}
          {magnified && <p className="bench-scale"><span>{real ? "变形按真实比例" : `变形放大 ${MAGNIFY} 倍`}</span><Pill on={real} onClick={() => useBench.setState({ real: !real })}>看真实比例</Pill></p>}
          {caveat && <p className="bench-dim">{caveat}。</p>}
          <Chart part={part} axle={axle} a={a} b={b} wide={following} />
          <table>
            <thead><tr><th><span className="sr-only">项目</span></th>{SIDES.map((k) => <th key={k} data-which={k}>{NAME[k]}</th>)}</tr></thead>
            <tbody>{b.facts.map((f, i) => <tr key={f.name}><th>{f.name}</th><td><Value text={a.facts[i].value} /></td><td><Value text={f.value} /></td></tr>)}</tbody>
          </table>
          <Steps a={a} b={b} />
          {item.text.bench && <p>{item.text.bench}</p>}
        </div>
      </div>
    </section>
  );
}
