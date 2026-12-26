import type { ComponentProps, ReactNode } from "react";
import { BOOK, type ChapterId, type EqId, type FigId, type NumId, type Own, type OwnTrial } from "../book.ts";
import { Experiment, Figure } from "./Experiment.tsx";
import { Explore } from "./Explore.tsx";
import { Inline, mathNumber, Numbered, Parts, Ref } from "./math.tsx";

/**
 * 一章写正文用的全套东西，认得这一章的名字：`const { m, Eq, R } = kit("arb")`。
 * 自己章里的式子、图、数直接写名字（share）；别的章的写全名（whole/axle）。写错了类型检查会报错。
 */
export function kit<C extends ChapterId>(home: C) {
  const c = BOOK.page(home), full = (id: string) => (id.includes("/") ? id : `${home}/${id}`);
  type Eqs = Own<C, "equations">; type Figs = Own<C, "figures">; type Nums = Own<C, "numbers"> | NumId;
  return {
    /** 行内公式：m`\vlam = 0.5` */
    m: (s: TemplateStringsArray, ...v: (string | number)[]) => <Inline tex={String.raw(s, ...v)} c={c} />,
    /** 单独一行的中间步骤，不编号：d`...` */
    d: (s: TemplateStringsArray, ...v: (string | number)[]) => <div className="eq" tabIndex={-1}><Parts tex={String.raw(s, ...v)} c={c} /></div>,
    /** 算出来的数，放进公式里 */
    q: (id: Nums) => mathNumber(BOOK.quote(full(id))),
    /** 算出来的数，原样的文字。选项里用 */
    quote: (id: Nums) => BOOK.quote(full(id)),
    /** 算出来的数，放进正文里 */
    V: ({ id }: { id: Nums }) => <data value={full(id)}>{BOOK.quote(full(id))}</data>,
    /** 编号的式子 */
    Eq: ({ id }: { id: Eqs }) => <Numbered id={full(id)} />,
    /** 引用一个式子或一张图 */
    R: ({ eq, fig }: { eq?: Eqs | EqId; fig?: Figs | FigId }) => <Ref {...(eq ? { eq: full(eq) } : { fig: full(fig!) })} />,
    /** 图里的文字不能点，用这个取编号：“图 1.2” */
    figName: (id: Figs | FigId) => `图 ${BOOK.fig(full(id)).no}`,
    /** 说到别的一页：“第二页”。页码由 chapters.ts 的先后决定 */
    P: ({ id }: { id: ChapterId }) => <a className="ref" href={`#${id}`}>{BOOK.page(id).ordinal}</a>,
    pageName: (id: ChapterId) => BOOK.page(id).ordinal,
    Figure: ({ id, ...rest }: Omit<ComponentProps<typeof Figure>, "id"> & { id: Figs; children: ReactNode }) => <Figure id={full(id)} {...rest} />,
    Experiment: ({ id, ...rest }: Omit<ComponentProps<typeof Experiment>, "id"> & { id: Figs & Own<C, "checks">; children: ReactNode }) => <Experiment id={full(id)} {...rest} />,
    /** 不出题的小实验：设定、滑块、一句话、图。设定和那句话写在这一章的 trials.ts */
    Explore: ({ id, ...rest }: Omit<ComponentProps<typeof Explore>, "id"> & { id: Figs & OwnTrial<C>; children: ReactNode }) => <Explore id={full(id)} {...rest} />,
  };
}
