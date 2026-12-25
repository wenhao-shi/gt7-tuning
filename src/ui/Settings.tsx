import type { Axle } from "../engine/index.ts";
import { DEFAULT_SETUP, ITEMS, MEASURES, type Control, type MeasureId, type SetupKey, type TuningItem } from "../library/index.ts";
import { measure, type Solved } from "../assembly/index.ts";
import { Glass } from "./Glass.tsx";
import { useLab } from "./lab.ts";

const read = (x: Solved, id: MeasureId) => measure(x, id).toFixed(MEASURES[id].digits);

/** 一个滑块。大字是 GT7 的单位，小字是真实的量 */
function Slider({ c }: { c: Control }) {
  const { setup, base, now, change } = useLab(), value = setup[c.key];
  const own = (v: number) => `${c.format(v)}${c.unit && ` ${c.unit}`}`;
  const [from, to, unit] = c.lead ? [read(base, c.lead), read(now, c.lead), MEASURES[c.lead].unit] : [c.format(DEFAULT_SETUP[c.key]), c.format(value), c.unit];
  const small = c.lead ? own(value) : c.real && `${read(now, c.real)} ${MEASURES[c.real].unit}`;
  return (
    <label className="slider">
      <span className="flex items-baseline gap-2">
        <span className="flex-1">{c.name}</span>
        <s><span className="sr-only">原始 </span>{from}</s>
        <b><span className="sr-only">改后 </span>{to}</b><em>{unit}</em>
      </span>
      <input type="range" min={c.min} max={c.max} step={c.step} value={value} aria-valuetext={`${to} ${unit}`} onChange={(e) => change({ [c.key]: e.target.valueAsNumber })} />
      {small && <em>{small}</em>}
    </label>
  );
}

export function Settings() {
  const { setup, item, bench, change, reset, set } = useLab(), info: TuningItem = ITEMS[item];
  const chosen = (b: object) => Object.entries(b).every(([k, v]) => setup[k as SetupKey] === v);
  return (
    <Glass className="settings" aria-label={info.name}>
      {info.controls.map((c) => <Slider key={c.key} c={c} />)}
      <div className="flex flex-wrap gap-2">
        {info.presets.map((p) => <button key={p.name} className="pill" aria-pressed={chosen(p.b)} title={p.lesson} onClick={() => change(p.b)}>{p.name}</button>)}
      </div>
      {info.part && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="单件试验台">
          {([["f", "前试验台"], ["r", "后试验台"]] as [Axle, string][]).map(([axle, name]) => (
            <button key={axle} className="pill" aria-pressed={bench === axle} onClick={() => set({ bench: bench === axle ? undefined : axle })}>{name}</button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button className="pill" onClick={() => reset(item)}>重置这一项</button>
        <button className="pill" onClick={() => reset()}>全部重置</button>
      </div>
    </Glass>
  );
}
