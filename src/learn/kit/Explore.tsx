import type { ReactNode } from "react";
import { BOOK, type ChapterId } from "../book.ts";
import { hands } from "../state.ts";
import type { Listing } from "./code.ts";
import { Code } from "./Prose.tsx";

/** 两个设定一不一样。手上的数只有数字、文字、列表和它们的组合 */
const same = (a: unknown, b: unknown): boolean => a === b || (!!a && !!b && typeof a === "object" && typeof b === "object" && Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([k, v]) => same(v, (b as Record<string, unknown>)[k])));
/** 现在正好停在这个设定上 */
export const isAt = (now: object, set: object) => Object.entries(set).every(([k, v]) => same(v, (now as Record<string, unknown>)[k]));

/**
 * 一个小实验：一进来就能动，不出题。
 * 从上到下是：几个点一下就到的设定、滑块、一句说明、图。说明挨着图，也挨着手，所以手机上点一下，不用滚就看得到变化。
 */
export function Explore({ id, controls, children, code }: {
  id: string;
  /** 滑块。设定改的是同一批数 */
  controls: ReactNode;
  /** 跟着变的图和读数 */
  children: ReactNode;
  code: Listing;
}) {
  const { chapter, id: own, no, name } = BOOK.fig(id), { presets, tell } = BOOK.trial(id), { use, put } = hands(chapter.id as ChapterId), now = use((h) => h);
  return (
    <figure className="fig explore" id={`${chapter.id}/fig-${own}`}>
      <figcaption><b>图 {no}</b>{name}</figcaption>
      <div className="pick" role="group" aria-label="几个设定">{presets.map(({ name, set }) => <button key={name} type="button" aria-pressed={isAt(now, set)} onClick={() => put(set as never)}>{name}</button>)}</div>
      {controls}
      <output className="tell">{tell(now)}</output>
      <div className="play">{children}</div>
      <Code {...code} />
    </figure>
  );
}
