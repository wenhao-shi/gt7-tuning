import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EQUATIONS, eqNo, FIGURES, PAGE, symbolsIn, type EqId, type FigId } from "../equations.ts";
import { SYMBOLS, type SymId } from "../symbols.ts";
import { KIND, typeset } from "./math.tsx";

/*
 * 指着、聚焦或点一下引用和符号，就在旁边看到它的内容，不用离开正在读的地方。
 * 全页只有一张卡片，事件挂在 document 上：公式是 KaTeX 排的静态网页，没法给每个字母装监听。
 */
type Topic = { kind: "eq"; id: EqId } | { kind: "list"; id: EqId } | { kind: "fig"; id: FigId } | { kind: "sym"; id: SymId };
const FIND = "[data-ref],[data-s],[data-eq]";

/** 这个元素该说明什么。整条式子只在用键盘停上去时列出全部字母，鼠标指的是单个字母 */
function topicOf(el: Element, whole: boolean): Topic | null {
  const { ref, s, eq } = (el as HTMLElement).dataset;
  if (s) return { kind: "sym", id: s as SymId };
  if (eq) return whole ? { kind: "list", id: eq as EqId } : null;
  const [kind, id] = ref!.split(":");
  return { kind, id } as Topic;
}
const T = ({ tex, display }: { tex: string; display?: boolean }) => <span dangerouslySetInnerHTML={{ __html: typeset(tex, display) }} />;
const Meaning = ({ id }: { id: SymId }) => { const { tex, name, unit, here } = SYMBOLS[id]; return <><dt><T tex={tex} /></dt><dd>{name}{unit && <small>{unit}</small>}{here && <small>这辆车：{here}</small>}</dd></>; };
export const Symbols = ({ ids }: { ids: SymId[] }) => <dl className="symbols">{ids.map((id) => <Meaning key={id} id={id} />)}</dl>;

function Body({ topic, leave }: { topic: Topic; leave: () => void }) {
  if (topic.kind === "sym") return <Symbols ids={[topic.id]} />;
  if (topic.kind === "list") return <Symbols ids={symbolsIn(EQUATIONS[topic.id].tex)} />;
  const eq = topic.kind === "eq" ? { ...EQUATIONS[topic.id], no: eqNo(topic.id) } : undefined, { page, name, no } = eq ?? FIGURES[topic.id as FigId];
  return (
    <>
      <p className="what">{eq ? "式" : "图"} {no}　{name}{eq && <i>{KIND[eq.kind].name}</i>}</p>
      {eq?.tex.split("\\qquad").map((t, i) => <T key={i} tex={t} display />)}
      <a href={`#${page}/${topic.kind}-${topic.id}`} onClick={leave}>跳到原文<small>{PAGE[page].section} · {PAGE[page].short}</small></a>
    </>
  );
}

export function Card() {
  const [topic, setTopic] = useState<Topic | null>(null), box = useRef<HTMLDivElement>(null), anchor = useRef<Element | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const after = (ms: number, f: () => void) => { clearTimeout(timer); timer = setTimeout(f, ms); };
    const open = (el: Element, whole = false) => { const t = topicOf(el, whole); if (t) { anchor.current = el; setTopic(t); } return !!t; };
    const close = () => { clearTimeout(timer); anchor.current = null; setTopic(null); };
    const inside = (t: EventTarget | null) => t instanceof Node && !!box.current?.contains(t);
    const hit = (t: EventTarget | null) => (t instanceof Element ? t.closest(FIND) : null);
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = hit(e.target);
      // 移到卡片上时不关；离开时等一下，让指针来得及走过去
      if (inside(e.target)) clearTimeout(timer);
      else if (el && topicOf(el, false)) { if (el !== anchor.current) after(anchor.current ? 60 : 140, () => open(el)); else clearTimeout(timer); }
      else if (anchor.current) after(260, close);
      else clearTimeout(timer);
    };
    const focus = (e: FocusEvent) => { const el = hit(e.target); if (inside(e.target)) return; if (el?.matches(":focus-visible") && open(el, true)) return; if (anchor.current) close(); };
    const click = (e: MouseEvent) => { if (inside(e.target)) return; const el = hit(e.target); clearTimeout(timer); if (!el || !open(el)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && anchor.current) { const back = anchor.current; if (inside(document.activeElement)) (back as HTMLElement).focus?.(); close(); } };
    document.addEventListener("pointerover", over); document.addEventListener("focusin", focus); document.addEventListener("click", click); document.addEventListener("keydown", key);
    return () => { clearTimeout(timer); document.removeEventListener("pointerover", over); document.removeEventListener("focusin", focus); document.removeEventListener("click", click); document.removeEventListener("keydown", key); };
  }, []);

  useLayoutEffect(() => {
    const el = box.current, at = anchor.current;
    if (!el || !topic || !at) return;
    if (!el.matches(":popover-open")) el.showPopover();
    // 跟着正文一起滚；窄屏由样式固定在底部
    const place = () => {
      const r = at.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, below = r.bottom + 8 + h < innerHeight || r.top < h + 16;
      el.style.setProperty("--x", `${Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2))}px`);
      el.style.setProperty("--y", `${below ? r.bottom + 8 : r.top - h - 8}px`);
    };
    place();
    addEventListener("scroll", place, { passive: true }); addEventListener("resize", place);
    return () => { removeEventListener("scroll", place); removeEventListener("resize", place); if (el.isConnected && el.matches(":popover-open")) el.hidePopover(); };
  }, [topic]);

  return <div ref={box} className="card" popover="manual" role="tooltip" aria-live="polite">{topic && <Body topic={topic} leave={() => setTopic(null)} />}</div>;
}
