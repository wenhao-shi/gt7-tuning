import katex from "katex";
import { memo } from "react";
import { EQUATIONS, eqNo, FIGURES, type EqId, type FigId, type Kind } from "../equations.ts";
import { quote, type NumId } from "../numbers.ts";
import { SYM_IDS, SYMBOLS } from "../symbols.ts";

/** \vlam 画成 λ，并且带上 data-s="lam"，指到它就知道是哪个符号 */
const macros = Object.fromEntries(SYM_IDS.map((id) => [`\\v${id}`, `\\htmlData{s=${id}}{${SYMBOLS[id].tex}}`]));
const drawn = new Map<string, string>();
/** 排好的公式。同一段只排一次 */
export function typeset(tex: string, displayMode = false) {
  const key = `${displayMode}${tex}`;
  let html = drawn.get(key);
  if (!html) drawn.set(key, (html = katex.renderToString(tex, { displayMode, macros: { ...macros }, trust: true, strict: false, throwOnError: true })));
  return html;
}

const Inline = memo(({ tex }: { tex: string }) => <span className="m" dangerouslySetInnerHTML={{ __html: typeset(tex) }} />);
/** 行内公式：m`\vlam = 0.5` */
export const m = (s: TemplateStringsArray, ...v: (string | number)[]) => <Inline tex={String.raw(s, ...v)} />;

/** 用到的数放进公式里：6781 N 要排成正体单位 */
export function q(id: NumId) {
  const [, x, unit] = quote(id).match(/^([^ %°]*) ?(.*)$/)!;
  return x!.replace("−", "-") + (!unit ? "" : unit === "%" ? "\\%" : unit === "°" ? "^\\circ" : `\\,\\mathrm{${unit}}`);
}

/** 太宽时从 \qquad 处换行，手机上不用左右拖 */
const Parts = memo(({ tex }: { tex: string }) => <>{tex.split("\\qquad").map((t, i) => <span key={i} className="part" dangerouslySetInnerHTML={{ __html: typeset(t, true) }} />)}</>);

/** 中间步骤，不编号：d`...` */
export const d = (s: TemplateStringsArray, ...v: (string | number)[]) => <div className="eq" tabIndex={-1}><Parts tex={String.raw(s, ...v)} /></div>;

export const KIND: Record<Kind, { name: string; note: string }> = {
  derive: { name: "推导", note: "由前面的式子一步步算出来" },
  approx: { name: "近似", note: "为了算得动，有意简化；真实情况会差一点" },
  fit: { name: "实验拟合", note: "测出来的，不能从更基本的道理推出来" },
  define: { name: "定义", note: "只是起个名字" },
};

/** 编号的式子。聚焦时列出里面每个字母的意思 */
export function Eq({ id }: { id: EqId }) {
  const { page, tex, name, kind } = EQUATIONS[id], no = eqNo(id);
  return (
    <div className="eq numbered" id={`${page}/eq-${id}`} data-eq={id} tabIndex={0} role="group" aria-label={`式 ${no}：${name}（${KIND[kind].name}）`}>
      <Parts tex={tex} />
      <span className="no"><i>{KIND[kind].name}</i>({no})</span>
    </div>
  );
}

/** 引用一个式子或一张图。指、聚焦、点，都在原地给出它的内容 */
export function R({ eq, fig }: { eq?: EqId; fig?: FigId }) {
  return <button type="button" className="ref" data-ref={eq ? `eq:${eq}` : `fig:${fig}`}>{eq ? `式 ${eqNo(eq)}` : `图 ${FIGURES[fig!].no}`}</button>;
}

/** 正文里引用的一个算出来的数 */
export const V = ({ id }: { id: NumId }) => <data value={id}>{quote(id)}</data>;
