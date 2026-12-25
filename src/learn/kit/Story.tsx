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
    // 屏幕三分之二高的地方有一条看不见的线，哪一段压着它就是正在读哪一段
    const o = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) setAct((e.target as HTMLElement).dataset.act as A); }, { rootMargin: "-66% 0px -33% 0px" });
    for (const el of text.current!.children) o.observe(el);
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
