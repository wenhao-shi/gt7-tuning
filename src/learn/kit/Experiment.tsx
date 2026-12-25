import { useId, useState, type FormEvent, type ReactNode } from "react";
import { mark, REACH, SUMS, type ReachId, type SumId } from "../checks.ts";
import { FIGURES, type FigId } from "../equations.ts";
import { pass, put, useLearn } from "../state.ts";
import { Code } from "./Prose.tsx";
import type { ListingId } from "./listings.ts";

/** 只看不做的图 */
export function Figure({ id, children, note }: { id: FigId; children: ReactNode; note: ReactNode }) {
  const { page, no } = FIGURES[id];
  return <figure className="fig" id={`${page}/fig-${id}`}>{children}<figcaption><b>图 {no}</b>{note}</figcaption></figure>;
}

/** 填一个算出来的数 */
function Sum({ id, unit }: { id: SumId; unit: string }) {
  const [text, setText] = useState(""), [say, setSay] = useState(""), field = useId();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x = Number(text.replace(/[,\s，]/g, ""));
    if (!text.trim() || !Number.isFinite(x)) { setSay("先填一个数。"); return; }
    const { ok, say } = mark(id, x);
    // 算出来的 Δ 摆到图上，下一个实验从它出发
    if (ok && id === "load") put({ delta: Math.round(x), lam: null });
    if (ok) pass(id); else setSay(say);
  };
  return (
    <form className="sum" onSubmit={submit}>
      <label htmlFor={field}>我算出来是</label><input id={field} inputMode="decimal" autoComplete="off" value={text} onChange={(e) => setText(e.currentTarget.value)} />{unit && <span>{unit}</span>}
      <button type="submit">检查</button><p role="status">{say}</p>
    </form>
  );
}

/** 调到某个状态，再按检查 */
function Reach({ id }: { id: ReachId }) {
  const [say, setSay] = useState("");
  return <div className="sum"><button type="button" onClick={() => { const left = REACH[id](useLearn.getState()); if (left) setSay(left); else pass(id); }}>检查</button><p role="status">{say}</p></div>;
}

/**
 * 一个实验：先猜，再动手，过一个要想一想的检查，最后解释为什么。
 * 没猜之前图是暗的；检查没过之前不给解释。
 */
export function Experiment({ id, ask, options, right, given, task, children, why, code }: {
  id: FigId & (ReachId | SumId);
  /** 先猜什么 */
  ask: ReactNode; options: string[]; right: number;
  /** 猜之前就要看清楚的东西 */
  given?: ReactNode;
  /** 要做到什么 */
  task: ReactNode;
  children: ReactNode;
  /** 过了检查以后的解释 */
  why: ReactNode;
  code: ListingId;
}) {
  const { page, no, name } = FIGURES[id], guess = useLearn((s) => s.guess[id]), passed = useLearn((s) => !!s.passed[id]);
  const open = guess !== undefined, title = useId();
  return (
    <figure className="fig try" id={`${page}/fig-${id}`} aria-labelledby={title} data-open={open || undefined} data-passed={passed || undefined}>
      <figcaption id={title}><b>图 {no}</b>{name}</figcaption>
      {given}
      <fieldset className="guess">
        <legend><i>先猜</i>{ask}</legend>
        <div>{options.map((o, i) => <button key={i} type="button" aria-pressed={guess === i} disabled={open && guess !== i} data-right={(passed && i === right) || undefined} onClick={() => put({ guess: { ...useLearn.getState().guess, [id]: i } })}>{o}</button>)}</div>
      </fieldset>
      <div className="play" inert={!open}>{children}</div>
      {open && <div className="task"><i>{passed ? "做到了" : "动手"}</i><div>{task}</div></div>}
      {open && !passed && (id in SUMS ? <Sum id={id as SumId} unit={SUMS[id as SumId].unit} /> : <Reach id={id as ReachId} />)}
      {passed && <div className="why" role="status"><i>为什么</i><div><p>{guess === right ? "你猜对了。" : guess !== undefined && <>你猜的是“{options[guess]}”，实际是“{options[right]}”。</>}</p>{why}</div></div>}
      <Code id={code} />
    </figure>
  );
}
