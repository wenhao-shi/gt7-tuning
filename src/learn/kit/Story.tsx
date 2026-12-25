import { useEffect, useRef, useState, type ReactNode } from "react";
import { BOOK, type FigId } from "../book.ts";

/**
 * 图钉在上面，字从下面走过，读到哪一段，图就做到哪一步。段落和 acts 一一对应。
 * 按钮也能换：先看动作再读字，或者读完回头再看一遍。
 */
export function Story<A extends string>({ id, acts, picture, note, children }: {
  id: FigId; acts: readonly { id: A; name: string }[];
  /** 这一步的图 */
  picture: (act: A) => ReactNode;
  note: (act: A) => ReactNode;
  children: Record<A, ReactNode>;
}) {
  const [act, setAct] = useState<A>(acts[0]!.id), text = useRef<HTMLDivElement>(null), { chapter, id: own, no } = BOOK.fig(id);
  useEffect(() => {
    // 屏幕三分之二高的地方有一条看不见的线，最后一个越过它的段落就是正在读的。
    // 观察的范围从这条线一直往上：一下子跳过好几段，每一段也都算越过了，图不会停在旧的一步
    const lines = [...text.current!.children], passed = new Set<Element>();
    const o = new IntersectionObserver((all) => {
      for (const e of all) if (e.isIntersecting) passed.add(e.target); else passed.delete(e.target);
      setAct(((lines.findLast((el) => passed.has(el)) ?? lines[0]) as HTMLElement).dataset.act as A);
    }, { rootMargin: "1000000px 0px -34% 0px" });
    for (const el of lines) o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <div className="story" id={`${chapter.id}/fig-${own}`}>
      <div className="pin fig">
        {picture(act)}
        <div className="acts"><p><b>图 {no}</b>{note(act)}</p><div role="group" aria-label="让画面做哪个动作">{acts.map(({ id, name }) => <button key={id} type="button" aria-pressed={act === id} onClick={() => setAct(id)}>{name}</button>)}</div></div>
      </div>
      <div ref={text} className="lines">{acts.map(({ id }) => <div key={id} data-act={id} data-now={act === id || undefined}>{children[id]}</div>)}</div>
    </div>
  );
}
