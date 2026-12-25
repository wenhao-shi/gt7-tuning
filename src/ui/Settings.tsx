import { useState } from "react";
import type { Axle } from "../engine/index.ts";
import { BUMPS, CORNERS, DEFAULT_SETUP, ITEMS, MEASURES, PHASE, sameSetup, type Control, type MeasureId, type SetupKey, type TuningItem } from "../library/index.ts";
import { measure, type Solved } from "../assembly/index.ts";
import { Glass } from "./Glass.tsx";
import { useLab } from "./lab.ts";
import { link } from "./share.ts";
import { bumpLine, cornerLine, num, sourceLine } from "./words.ts";

const read = (x: Solved, id: MeasureId) => num(measure(x, id), MEASURES[id].digits);

/** 一句话结论。读的是表里选中的那一格；播放和拖动时没有选中的格子，就说这个弯的弯中 */
function Result() {
  const { setup, base, now, item, mode, corner, bump, phase = "mid" } = useLab(), source = sourceLine(item, setup);
  const worst = (x: Solved) => { const { variation: v } = x.bump(bump); return Math.max(v[1], v[3]) * 100; };
  const line = sameSetup(now.setup, DEFAULT_SETUP) ? "拖动滑块，看车怎么变"
    : mode === "bump" ? bumpLine(BUMPS[bump].name, worst(base), worst(now))
    : cornerLine(`${CORNERS[corner].name}${PHASE[phase]}`, base.table[corner].cells[phase], now.table[corner].cells[phase]);
  return <div className="result" role="status"><h2>{line}</h2>{source && <p>{source}</p>}</div>;
}

/** 一个滑块。大字是 GT7 的单位，小字是真实的量。蓝色竖线是原始的位置，红色一段是改了多少 */
function Slider({ c }: { c: Control }) {
  const { setup, base, now, change } = useLab(), value = setup[c.key], from = DEFAULT_SETUP[c.key];
  const at = (v: number) => (v - c.min) / (c.max - c.min), unit = c.lead ? MEASURES[c.lead].unit : c.unit;
  const [was, is] = c.lead ? [read(base, c.lead), read(now, c.lead)] : [c.format(from), c.format(value)];
  const small = c.lead ? `${c.format(value)} ${c.unit}` : c.real && `${read(now, c.real)} ${MEASURES[c.real].unit}`;
  return (
    <label className="slider">
      <span className="read">
        <span>{c.name}{small && <em>{small}</em>}</span>
        <s><span className="sr-only">原始 </span>{was}</s><b><span className="sr-only">改后 </span>{is}</b><em>{unit}</em>
      </span>
      <span className="track" style={{ "--from": at(from), "--low": Math.min(at(from), at(value)), "--moved": Math.abs(at(value) - at(from)) } as React.CSSProperties}>
        <i className="moved" /><i className="origin" />
        <input type="range" min={c.min} max={c.max} step={c.step} value={value} aria-valuetext={`${is} ${unit}`} onChange={(e) => change({ [c.key]: e.target.valueAsNumber })} />
      </span>
    </label>
  );
}

function Share() {
  const [said, say] = useState("");
  const copy = () => navigator.clipboard.writeText(link()).then(() => say("已复制"), () => say("没有复制成功，请直接复制地址栏"));
  return <><button className="pill" onClick={copy}>复制链接</button><span role="status" className="dim">{said}</span></>;
}

/** 只在压路肩时才有的数字 */
const KERB: Partial<Record<MeasureId, true>> = { variation: true, airborne: true, settle: true, jolt: true };
/** 滑块分前后的，一根轴一台；不分前后的（发动机、差速器）只有一台 */
function benchesOf({ part, controls }: TuningItem): [Axle, string][] {
  if (!part) return [];
  return controls.some((c) => c.axle) ? [["f", "前"], ["r", "后"]] : [["r", "单件"]];
}
/** 讲解一开始展不展开：面板随内容变高（窄屏）或窗口够高时展开；矮窗口先把地方留给滑块，标题钉在面板底部，一点就开 */
const ROOMY = () => matchMedia("(width < 1080px), (height >= 1000px)").matches;
/** 左边：结论、滑块、预设、派生的数字和讲解 */
export function Settings() {
  const { setup, base, now, item, mode, bench, change, reset, set } = useLab(), info: TuningItem = ITEMS[item], { text } = info;
  const [roomy, setRoomy] = useState(ROOMY);
  const chosen = info.presets.find((p) => Object.entries(p.b).every(([k, v]) => setup[k as SetupKey] === v)), untouched = sameSetup(setup, DEFAULT_SETUP);
  const own = info.controls.every((c) => setup[c.key] === DEFAULT_SETUP[c.key]);
  // 看颠簸时，这几个数字在下面那排图里，按正在看的路面算；这里的只算第一种路面，两处会对不上，就不重复列
  const figures = info.measures.filter((id) => mode === "corner" || !(id in KERB)), benches = benchesOf(info);
  return (
    <div className="left">
      <Result />
      <Glass className="settings" aria-label={info.name}>
        <div className="scroll">
        {info.controls.map((c) => <Slider key={c.key} c={c} />)}
        <div className="presets" role="group" aria-label="预设">
          {info.presets.map((p) => <button key={p.name} className="pill filled" aria-pressed={p === chosen} onClick={() => change(p.b)}>{p.name}</button>)}
        </div>
        {chosen && <p>{chosen.lesson}</p>}
        <div className="row">
          <button className="pill" aria-disabled={own} onClick={() => reset(item)}>重置这一项</button>
          <button className="pill" aria-disabled={untouched} onClick={() => reset()}>全部重置</button>
        </div>
        {benches.length > 0 && (
          <div className="row" role="group" aria-label="单件试验台">
            {benches.map(([axle, name]) => <button key={axle} className="pill filled" data-opens={axle} aria-pressed={bench === axle} onClick={() => set({ bench: bench === axle ? undefined : axle })}>{name}试验台</button>)}
          </div>
        )}
        {figures.length > 0 && (
          <dl className="measures">
            {figures.some((id) => id in KERB) && <p>{BUMPS[0].name}时</p>}
            {figures.map((id) => <div key={id}><dt>{MEASURES[id].name}</dt><dd><s>{read(base, id)}</s><b>{read(now, id)}</b>{Number.isFinite(measure(now, id)) && <em>{MEASURES[id].unit}</em>}</dd></div>)}
          </dl>
        )}
        <div className="row"><Share /></div>
        </div>
        <details className="explain advice" open={roomy} onToggle={(e) => setRoomy(e.currentTarget.open)}>
          <summary>怎么调、为什么</summary>
          <dl>
            {([["怎么调", text.turn], ["会怎样", text.change], ["为什么", text.why], ["代价", text.cost], ["和 GT7 不同", text.game]] as const).map(([name, what]) => what && <div key={name}><dt>{name}</dt><dd>{what}</dd></div>)}
          </dl>
        </details>
      </Glass>
    </div>
  );
}
