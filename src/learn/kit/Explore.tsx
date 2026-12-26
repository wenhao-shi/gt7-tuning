import { useContext, useLayoutEffect, useRef, type ReactNode } from "react";
import { BOOK, type ChapterId } from "../book.ts";
import { hands } from "../state.ts";
import type { Listing } from "./code.ts";
import { watchOverlap } from "./overlap.ts";
import { Code } from "./Prose.tsx";
import { Room } from "./room.tsx";

/** 两个设定一不一样。手上的数只有数字、文字、列表和它们的组合 */
const same = (a: unknown, b: unknown): boolean => a === b || (!!a && !!b && typeof a === "object" && typeof b === "object" && Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([k, v]) => same(v, (b as Record<string, unknown>)[k])));
/** 现在正好停在这个设定上 */
export const isAt = (now: object, set: object) => Object.entries(set).every(([k, v]) => same(v, (now as Record<string, unknown>)[k]));

/**
 * 一个小实验，自己占一屏：一进来就能动，不出题。
 * 宽屏上左边是模型和图，右边是设定、滑块、一句话、读数和说明，拖的时候都看得见。窄屏上滑块和那句话在前，图紧跟着。
 */
export function Explore({ id, controls, reads, children, notes, code }: {
  id: string;
  /** 滑块。设定改的是同一批数 */
  controls: ReactNode;
  /** 跟着变的模型和图 */
  children: ReactNode;
  reads: ReactNode;
  /** 看出来的是什么，几句话 */
  notes: ReactNode;
  code: Listing;
}) {
  const { chapter, id: own, no, name } = BOOK.fig(id), { presets, tell } = BOOK.trial(id), { use, put } = hands(chapter.id as ChapterId), now = use((h) => h), room = useContext(Room), play = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => (play.current ? watchOverlap(play.current) : undefined), []);
  if (room) return room.only && room.only !== own ? null : <div data-shot={`${own}@`}>{children}</div>;
  return (
    <section className="block" id={`${chapter.id}/at-${own}`} data-block={name}>
      <figure className="fig explore" id={`${chapter.id}/fig-${own}`}>
        <div className="hand">
          <figcaption><b>图 {no}</b>{name}</figcaption>
          <div className="pick" role="group" aria-label="几个设定">{presets.map(({ name, set }) => <button key={name} type="button" aria-pressed={isAt(now, set)} onClick={() => put(set as never)}>{name}</button>)}</div>
          {controls}
          <output className="tell">{tell(now)}</output>
        </div>
        <div className="play" ref={play}>{children}</div>
        <div className="after">{reads}{notes}<Code {...code} /></div>
      </figure>
    </section>
  );
}
