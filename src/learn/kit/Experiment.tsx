import { useId, useState, type FormEvent, type ReactNode } from "react";
import { BOOK } from "../book.ts";
import type { Reach, Sum } from "../chapter.ts";
import type { Listing } from "./code.ts";
import { guess as choose, pass, SKIP, useLearn } from "../state.ts";
import { withRefs } from "./math.tsx";
import { Code } from "./Prose.tsx";

/** 只看不做的图 */
export function Figure({ id, children, note }: { id: string; children: ReactNode; note: ReactNode }) {
  const { chapter, id: own, no } = BOOK.fig(id);
  return <figure className="fig" id={`${chapter.id}/fig-${own}`}>{children}<figcaption><b>图 {no}</b>{note}</figcaption></figure>;
}

/** 填的数对不对；不对时说一句有用的 */
export function mark({ answer, within, slips, hint }: Sum, x: number): { ok: boolean; say: string } {
  const near = (v: number, w: number) => Math.abs(x - v) <= Math.abs(v) * w;
  if (near(answer, within)) return { ok: true, say: "" };
  const known = slips.find((s) => near(s.value, Math.min(within, 0.02)));
  return { ok: false, say: known?.say ?? `${x > answer ? "大了" : "小了"}。${hint}` };
}

/** 填一个算出来的数 */
function Fill({ id, sum }: { id: string; sum: Sum }) {
  const [text, setText] = useState(""), [say, setSay] = useState(""), field = useId(), { chapter } = BOOK.fig(id);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x = Number(text.replace(/[,\s，]/g, ""));
    if (!text.trim() || !Number.isFinite(x)) { setSay("先填一个数。"); return; }
    const { ok, say } = mark(sum, x);
    if (!ok) { setSay(say); return; }
    if (sum.then) useLearn.setState((s) => ({ hands: { ...s.hands, [chapter.id]: { ...s.hands[chapter.id], ...sum.then!(x) } } }));
    pass(id);
  };
  return (
    <form className="sum" onSubmit={submit}>
      <label htmlFor={field}>我算出来是</label><input id={field} inputMode="decimal" autoComplete="off" value={text} onChange={(e) => setText(e.currentTarget.value)} />{sum.unit && <span>{sum.unit}</span>}
      <button type="submit">检查</button><p role="status">{withRefs(say, chapter.id)}</p>
    </form>
  );
}

/** 调到某个状态，再按检查 */
function Try({ id, reach }: { id: string; reach: Reach }) {
  const [say, setSay] = useState(""), { chapter } = BOOK.fig(id);
  return <div className="sum"><button type="button" onClick={() => { const left = reach(useLearn.getState().hands[chapter.id]); if (left) setSay(left); else pass(id); }}>检查</button><p role="status">{withRefs(say, chapter.id)}</p></div>;
}

/**
 * 一个实验：先猜，再动手，过一个要想一想的检查，最后解释为什么。
 * 没猜之前图照样看得清，只是滑块和读数收着，原来的位置写明怎么打开；检查没过之前不给解释。
 */
export function Experiment({ id, ask, options, right, given, task, gate = "猜一个，滑块和读数就出来。", children, why, code }: {
  id: string;
  /** 先猜什么 */
  ask: ReactNode; options: string[]; right: number;
  /** 猜之前就要看清楚的东西 */
  given?: ReactNode;
  /** 要做到什么 */
  task: ReactNode;
  /** 没猜之前写在门上的一句。没有滑块的实验要说清楚出来的是什么 */
  gate?: string;
  children: ReactNode;
  /** 过了检查以后的解释 */
  why: ReactNode;
  code: Listing;
}) {
  const { chapter, id: own, no, name } = BOOK.fig(id), check = BOOK.check(id), guess = useLearn((s) => s.guess[id]), passed = useLearn((s) => !!s.passed[id]);
  const open = guess !== undefined, guessed = open && guess !== SKIP, title = useId();
  return (
    <figure className="fig try" id={`${chapter.id}/fig-${own}`} aria-labelledby={title}>
      <figcaption id={title}><b>图 {no}</b>{name}</figcaption>
      {given}
      <fieldset className="guess">
        <legend><i>先猜</i>{ask}</legend>
        <div>{options.map((o, i) => <button key={i} type="button" aria-pressed={guess === i} disabled={guessed && guess !== i} data-right={(passed && i === right) || undefined} onClick={() => choose(id, i)}>{o}</button>)}</div>
      </fieldset>
      <div className="play" inert={!open}>{children}</div>
      {!open && <p className="gate">{gate}<button type="button" onClick={() => choose(id, SKIP)}>不猜，直接打开</button></p>}
      {open && <div className="task"><i>{passed ? "做到了" : "动手"}</i><div>{task}</div></div>}
      {open && !passed && (typeof check === "function" ? <Try id={id} reach={check as Reach} /> : <Fill id={id} sum={check as Sum} />)}
      {passed && <div className="why" role="status"><i>为什么</i><div><p>{guess === right ? "你猜对了。" : guessed ? <>你猜的是“{options[guess]}”，实际是“{options[right]}”。</> : <>先猜的那一题，答案是“{options[right]}”。</>}</p>{why}</div></div>}
      <Code {...code} />
    </figure>
  );
}
