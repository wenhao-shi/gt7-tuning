import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Axle } from "../engine/index.ts";
import { BUMPS, DEFAULT_SETUP, ITEMS, MEASURES, sameSetup, type Control, type ItemId, type MeasureId, type TuningItem } from "../library/index.ts";
import { measure, solve, type Solved } from "../assembly/index.ts";
import { roomForAdvice } from "./advice.ts";
import { Glass } from "./Glass.tsx";
import { headlineOf, START } from "./headline.ts";
import { useLab } from "./lab.ts";
import { presetOf, settingsOf } from "./presets.ts";
import { link } from "./share.ts";
import { KERB, lessonLine, minus, num, sourceLine } from "./words.ts";

const read = (x: Solved, id: MeasureId) => num(measure(x, id), MEASURES[id].digits);

/** 有的数字只在某个车速下成立，资料里写在名字的括号里 */
const whenOf = (id: MeasureId) => { const at = MEASURES[id].name.match(/（(.+)）/)?.[1]; return at ? `，${at} 时` : ""; };

/** 一句话结论，下面一行说还该看哪里 */
function Result() {
  const lab = useLab(), { title, below } = headlineOf(lab), source = sourceLine(lab.item, lab.setup);
  return <div className="result" role="status" aria-busy={lab.waiting}><h2>{title}</h2>{below && <p>{below}</p>}{title !== START && source && <p>{source}</p>}</div>;
}

/** 一个滑块。大字是 GT7 的单位，小字是真实的量。蓝色竖线是原始的位置，红色一段是改了多少 */
function Slider({ c }: { c: Control }) {
  const { setup, base, change } = useLab(), ahead = useMemo(() => solve(setup), [setup]), value = setup[c.key], from = DEFAULT_SETUP[c.key];
  const at = (v: number) => (v - c.min) / (c.max - c.min), unit = c.lead ? MEASURES[c.lead].unit : c.unit;
  const [was, is] = c.lead ? [read(base, c.lead), read(ahead, c.lead)] : [minus(c.format(from)), minus(c.format(value))];
  // 只跟滑块有关的数字，按滑块此刻的位置算，不等回放算完
  const small = c.lead ? `${c.format(value)} ${c.unit}${whenOf(c.lead)}` : c.real && `${read(ahead, c.real)} ${MEASURES[c.real].unit}`;
  const idle = c.needs && setup[c.needs.key] === 0 ? c.needs.why : undefined;
  return (
    <label className="slider">
      <span className="read">
        <span>{c.name}{small && <em>{small}</em>}{idle && <em className="idle">{idle}</em>}</span>
        <s><span className="sr-only">原始 </span>{was}</s><b><span className="sr-only">改后 </span>{is}</b><em>{unit}</em>
      </span>
      <span className="track" style={{ "--from": at(from), "--low": Math.min(at(from), at(value)), "--moved": Math.abs(at(value) - at(from)) } as React.CSSProperties}>
        <i className="moved" /><i className="origin" />
        <input type="range" min={c.min} max={c.max} step={c.step} value={value} aria-valuetext={`${is} ${unit}`} onChange={(e) => change({ [c.key]: e.target.valueAsNumber }, true)} />
      </span>
    </label>
  );
}

function Share() {
  const [done, say] = useState<boolean>();
  const copy = () => navigator.clipboard.writeText(link()).then(() => say(true), () => say(false));
  return <><button className="pill" onClick={copy} onBlur={() => say(undefined)}>{done ? "已复制" : "复制链接"}</button><span role="status" className={done ? "sr-only" : "dim"}>{done ? "已复制" : done === false && "没有复制成功，请直接复制地址栏"}</span></>;
}

/** 滑块分前后的，一根轴一台；不分前后的（发动机、差速器）只有一台 */
function benchesOf({ part, controls }: TuningItem): [Axle, string][] {
  if (!part) return [];
  return controls.some((c) => c.axle) ? [["f", "前"], ["r", "后"]] : [["r", "单件"]];
}
/**
 * 讲解展不展开。玩家在这一项里点过，就听玩家的；没点过，看滑块和按钮排完还剩多少地方。
 * 窄屏的面板随内容变高，不用抢地方，总是展开
 */
function useAdvice(item: ItemId) {
  const left = useRef<HTMLDivElement>(null), last = useRef<{ item: ItemId; open: boolean }>(undefined);
  const [fits, setFits] = useState(false), [asked, ask] = useState<Partial<Record<ItemId, boolean>>>({});
  useLayoutEffect(() => {
    const box = left.current!, find = (q: string) => box.querySelector<HTMLElement>(q), narrow = matchMedia("(width < 1080px)");
    const measure = () => {
      // .scroll 不会比内容高，所以 scrollHeight 就是全部控件的高度
      const taken = find(".scroll")!.scrollHeight + [".result", ".pinned", ".advice > summary"].reduce((sum, q) => sum + (find(q)?.offsetHeight ?? 0), 0);
      const was = last.current?.item === item ? last.current.open : undefined;
      const open = narrow.matches || roomForAdvice(box.clientHeight - parseFloat(getComputedStyle(box).rowGap) - taken, was);
      last.current = { item, open };
      setFits(open);
    };
    measure();
    const watch = new ResizeObserver(measure);
    for (const el of [box, find(".result")!, find(".scroll")!]) watch.observe(el);
    return () => watch.disconnect();
  }, [item]);
  const open = asked[item] ?? fits;
  return { left, open, asked: asked[item] === true, toggle: (now: boolean) => { if (now !== open) ask({ ...asked, [item]: now }); } };
}
/** 左边：结论、滑块、预设、派生的数字和讲解 */
export function Settings() {
  const { setup, base, now, waiting, item, mode, bench, change, reset, set } = useLab(), info: TuningItem = ITEMS[item], { text } = info;
  const { left, open, asked, toggle } = useAdvice(item);
  const chosen = presetOf(info, setup), untouched = sameSetup(setup, DEFAULT_SETUP);
  const own = info.controls.every((c) => setup[c.key] === DEFAULT_SETUP[c.key]);
  // 看颠簸时，这几个数字在下面那排图里，按正在看的路面算；这里的只算第一种路面，两处会对不上，就不重复列
  const figures = info.measures.filter((id) => mode === "corner" || !KERB[id]), benches = benchesOf(info);
  return (
    <div ref={left} className="left">
      <Result />
      <Glass className="settings" aria-label={info.name} data-many={info.controls.length > 4 || undefined}>
        {figures.length > 0 && (
          <dl className="measures pinned" aria-busy={waiting}>
            {figures.some((id) => KERB[id]) && <p>{BUMPS[0].name}时</p>}
            {figures.map((id) => <div key={id}><dt>{MEASURES[id].name}</dt><dd><s>{read(base, id)}</s><b>{read(now, id)}</b>{Number.isFinite(measure(now, id)) && <em>{MEASURES[id].unit}</em>}</dd></div>)}
          </dl>
        )}
        <div className="scroll">
        {info.controls.map((c) => <Slider key={c.key} c={c} />)}
        <div className="presets" role="group" aria-label="预设">
          {info.presets.map((p) => <button key={p.name} className="pill filled" aria-pressed={p === chosen} onClick={() => change(settingsOf(info, p))}>{p.name}</button>)}
        </div>
        {chosen && <p>{lessonLine(item, chosen.lesson, setup)}</p>}
        <div className="row tight">
          <button className="pill" aria-disabled={own} onClick={() => reset(item)}>重置这一项</button>
          <button className="pill" aria-disabled={untouched} onClick={() => reset()}>全部重置</button>
          <Share />
        </div>
        {benches.length > 0 && (
          <div className="row" role="group" aria-label="单件试验台">
            {benches.map(([axle, name]) => <button key={axle} className="pill filled" data-opens={axle} aria-pressed={bench === axle} onClick={() => set({ bench: bench === axle ? undefined : axle })}>{name}试验台</button>)}
          </div>
        )}
        </div>
        <details className="explain advice" data-asked={asked || undefined} open={open} onToggle={(e) => toggle(e.currentTarget.open)}>
          <summary>怎么调、为什么</summary>
          <dl>
            {([["怎么调", text.turn], ["会怎样", text.change], ["为什么", text.why], ["代价", text.cost], ["和 GT7 不同", text.game]] as const).map(([name, what]) => what && <div key={name}><dt>{name}</dt><dd>{what}{item === "arb" && what === text.why && <> <a className="deeper" href="./learn.html#arb">从钢的变形推一遍</a></>}</dd></div>)}
          </dl>
        </details>
      </Glass>
    </div>
  );
}
