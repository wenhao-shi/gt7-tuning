import katex from "katex";
import { Fragment, memo, type ReactNode } from "react";
import { BOOK } from "../book.ts";
import type { Chapter, Kind } from "../chapter.ts";

const macros = new Map<Chapter, Record<string, string>>(), drawn = new Map<string, string>();
/**
 * 排好的公式，同一段只排一次。字母用 c 这一章的那一套：\vlam 画成 λ，并且带上 data-s="whole/lam"，指到它就知道是哪个字母。
 */
export function typeset(tex: string, c: Chapter, displayMode = false) {
  const key = `${c.id}${displayMode}${tex}`;
  let html = drawn.get(key), mine = macros.get(c);
  if (!mine) macros.set(c, (mine = Object.fromEntries(Object.entries(c.symbols).map(([id, s]) => [`\\v${id}`, `\\htmlData{s=${c.id}/${id}}{${s.tex}}`]))));
  if (!html) drawn.set(key, (html = katex.renderToString(tex, { displayMode, macros: { ...mine }, trust: true, strict: false, throwOnError: true })));
  return html;
}

/** 行内公式。末尾的连接符让后面的标点跟着公式走，不会单独掉到下一行 */
export const Inline = memo(({ tex, c }: { tex: string; c: Chapter }) => <><span className="m" dangerouslySetInnerHTML={{ __html: typeset(tex, c) }} />{"\u2060"}</>);
/** 太宽时从 \qquad 处换行，手机上不用左右拖 */
export const Parts = memo(({ tex, c }: { tex: string; c: Chapter }) => <>{tex.split("\\qquad").map((t, i) => <span key={i} className="part" dangerouslySetInnerHTML={{ __html: typeset(t, c, true) }} />)}</>);

/** 用到的数放进公式里：6781 N 要排成正体单位 */
export function mathNumber(said: string) {
  const [, x, unit] = said.match(/^([^ %°]*) ?(.*)$/)!;
  return x!.replace("−", "-") + (!unit ? "" : unit === "%" ? "\\%" : unit === "°" ? "^\\circ" : `\\,\\mathrm{${unit}}`);
}

export const KIND: Record<Kind, { name: string; note: string }> = {
  derive: { name: "推导", note: "由前面的式子一步步算出来" },
  approx: { name: "近似", note: "为了算得动，有意简化；真实情况会差一点" },
  fit: { name: "实验拟合", note: "测出来的，不能从更基本的道理推出来" },
  define: { name: "定义", note: "只是起个名字" },
};

/** 编号的式子。聚焦时列出里面每个字母的意思 */
export function Numbered({ id }: { id: string }) {
  const { chapter, id: own, name, tex, kind, no } = BOOK.eq(id);
  return (
    <div className="eq numbered" id={`${chapter.id}/eq-${own}`} data-eq={id} tabIndex={0} role="group" aria-label={`式 ${no}：${name}（${KIND[kind].name}）`}>
      <Parts tex={tex} c={chapter} />
      <span className="no"><i>{KIND[kind].name}</i>({no})</span>
    </div>
  );
}

/** 引用一个式子或一张图。指、聚焦、点，都在原地给出它的内容 */
export function Ref({ eq, fig }: { eq?: string; fig?: string }) {
  return <button type="button" className="ref" data-ref={eq ? `eq:${eq}` : `fig:${fig}`}>{eq ? `式 ${BOOK.eq(eq).no}` : `图 ${BOOK.fig(fig!).no}`}</button>;
}

/** 普通文字里的引用：[whole/axle] 是式子，[fig:whole/ends] 是图；不带章名的，当成 home 这一章的。代码注释和检查的提示都用它 */
export function withRefs(text: string, home?: string): ReactNode {
  return text.split(/(\[(?:fig:)?(?:\w+\/)?\w+\])/).map((t, i) => {
    if (i % 2 === 0) return t;
    const [, isFig, id, name] = t.match(/^\[(fig:)?(?:(\w+)\/)?(\w+)\]$/)!, key = `${id ?? home}/${name}`;
    return (isFig ? BOOK.hasFig(key) : BOOK.hasEq(key)) ? <Ref key={i} {...(isFig ? { fig: key } : { eq: key })} /> : <Fragment key={i}>{t}</Fragment>;
  });
}
