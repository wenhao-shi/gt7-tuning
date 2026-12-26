import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BOOK, symbolsIn } from "../book.ts";
import type { Chapter } from "../chapter.ts";
import { KIND, typeset } from "./math.tsx";
import { clearTwins, lightTwins } from "./twin.ts";

/*
 * 指着、聚焦或点一下引用和符号，就在旁边看到它的内容，不用离开正在读的地方。
 * 全页只有一张卡片，事件挂在 document 上：公式是 KaTeX 排的静态网页，没法给每个字母装监听。
 */
interface Topic { kind: "eq" | "list" | "fig" | "sym"; /** 带章名，比如 whole/axle */ id: string }
const FIND = "[data-ref],[data-s],[data-eq]";

/** 这个元素该说明什么。整条式子只在用键盘停上去时列出全部字母，鼠标指的是单个字母 */
function topicOf(el: Element, whole: boolean): Topic | null {
  const { ref, s, eq } = (el as HTMLElement).dataset;
  if (s) return { kind: "sym", id: s };
  if (eq) return whole ? { kind: "list", id: eq } : null;
  const [kind, id] = ref!.split(":");
  return { kind, id } as Topic;
}
const T = ({ tex, c, display }: { tex: string; c: Chapter; display?: boolean }) => <span dangerouslySetInnerHTML={{ __html: typeset(tex, c, display) }} />;
const Meaning = ({ id }: { id: string }) => { const { tex, name, unit, here } = BOOK.sym(id); return <><dt><T tex={tex} c={BOOK.page(id.split("/")[0]!)} /></dt><dd>{name}{unit && <small>{unit}</small>}{here && <small>这辆车：{here}</small>}</dd></>; };
export const Symbols = ({ ids }: { ids: string[] }) => <dl className="symbols">{ids.map((id) => <Meaning key={id} id={id} />)}</dl>;

/** 这个量画在哪张图里 */
function Drawn({ id, leave }: { id: string; leave: () => void }) {
  const fig = BOOK.drawn(id);
  return fig ? <a href={`#${fig.chapter.id}/fig-${fig.id}`} onClick={leave}>图 {fig.no} 画着它<small>{fig.name}</small></a> : null;
}
function Body({ topic: { kind, id }, leave }: { topic: Topic; leave: () => void }) {
  if (kind === "sym") return <><Symbols ids={[id]} /><Drawn id={id} leave={leave} /></>;
  if (kind === "list") { const { tex, chapter } = BOOK.eq(id); return <Symbols ids={symbolsIn(tex, chapter)} />; }
  const eq = kind === "eq" ? BOOK.eq(id) : undefined, { chapter, id: own, name, no } = eq ?? BOOK.fig(id);
  return (
    <>
      <p className="what">{eq ? "式" : "图"} {no}　{name}{eq && <i>{KIND[eq.kind].name}</i>}</p>
      {eq ? eq.tex.split("\\qquad").map((t, i) => <T key={i} tex={t} c={chapter} display />) : <p>{BOOK.fig(id).shows}</p>}
      <a href={`#${chapter.id}/${kind}-${own}`} onClick={leave}>跳到原文<small>{chapter.section} · {chapter.short}</small></a>
    </>
  );
}

export function Card() {
  const [topic, setTopic] = useState<Topic | null>(null), box = useRef<HTMLDivElement>(null), anchor = useRef<Element | null>(null), enter = useRef(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const after = (ms: number, f: () => void) => { clearTimeout(timer); timer = setTimeout(f, ms); };
    const open = (el: Element, whole = false) => { const t = topicOf(el, whole); if (t) { anchor.current = el; setTopic(t); light(el); } return !!t; };
    const close = () => { clearTimeout(timer); anchor.current = null; setTopic(null); clearTwins(); };
    // 图里的同一个量也亮起来：一个字母、整条式子里的全部字母，或者滑块管着的那一个
    const light = (el: Element) => { const { s, eq, of } = (el as HTMLElement).dataset, all = s ? [s] : of ? [of] : eq ? symbolsIn(BOOK.eq(eq).tex, BOOK.eq(eq).chapter) : []; if (all.length) lightTwins(el, all); };
    const inside = (t: EventTarget | null) => t instanceof Node && !!box.current?.contains(t);
    const hit = (t: EventTarget | null) => (t instanceof Element ? t.closest(FIND) : null);
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = hit(e.target);
      // 移到卡片上时不关；离开时等一下，让指针来得及走过去
      if (inside(e.target)) clearTimeout(timer);
      else if (el && topicOf(el, false)) { if (el !== anchor.current) after(anchor.current ? 60 : 140, () => open(el)); else clearTimeout(timer); }
      else if (anchor.current) after(260, close);
      else {
        clearTimeout(timer);
        // 指着整条式子或者滑块：不开卡片，只让图亮
        const wide = e.target instanceof Element ? e.target.closest("[data-eq],[data-of]") : null; if (wide) light(wide); else clearTwins();
      }
    };
    const focus = (e: FocusEvent) => { const el = hit(e.target); if (inside(e.target)) return; if (el?.matches(":focus-visible") && open(el, true)) return; if (anchor.current) close(); const knob = e.target instanceof Element ? e.target.closest("[data-of]") : null; if (knob) light(knob); else clearTwins(); };
    const click = (e: MouseEvent) => { if (inside(e.target)) return; const el = hit(e.target); clearTimeout(timer); if (!el || !open(el)) close(); else enter.current = e.detail === 0; };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && anchor.current) { const back = anchor.current; if (inside(document.activeElement)) (back as HTMLElement).focus?.(); close(); } };
    document.addEventListener("pointerover", over); document.addEventListener("focusin", focus); document.addEventListener("click", click); document.addEventListener("keydown", key);
    return () => { clearTimeout(timer); clearTwins(); document.removeEventListener("pointerover", over); document.removeEventListener("focusin", focus); document.removeEventListener("click", click); document.removeEventListener("keydown", key); };
  }, []);

  useLayoutEffect(() => {
    const el = box.current, at = anchor.current;
    if (!el || !topic || !at) return;
    if (!el.matches(":popover-open")) el.showPopover();
    // 跟着正文一起滚；窄屏由样式固定在底部
    at.toggleAttribute("data-lit", true);
    const place = () => {
      const r = at.getBoundingClientRect();
      // 指着的地方已经滚出屏幕，就不用再说明它了
      if (r.bottom < 0 || r.top > innerHeight) { anchor.current = null; setTopic(null); clearTwins(); return; }
      const w = el.offsetWidth, h = el.offsetHeight;
      // 并排的版面里，卡片放在整条式子下面，不挡住同一条式子里别的字母
      const { top, bottom } = (at.closest("[data-layout] .eq") ?? at).getBoundingClientRect(), below = bottom + 8 + h < innerHeight || top < h + 16;
      el.style.setProperty("--x", `${Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2))}px`);
      el.style.setProperty("--y", `${below ? bottom + 8 : top - h - 8}px`);
    };
    place();
    // 用键盘按下去的，把焦点送到“跳到原文”上，再按一次就过去；按 Esc 回来
    if (enter.current) { enter.current = false; el.querySelector("a")?.focus(); }
    addEventListener("scroll", place, { passive: true }); addEventListener("resize", place);
    return () => { removeEventListener("scroll", place); removeEventListener("resize", place); at.removeAttribute("data-lit"); if (el.isConnected && el.matches(":popover-open")) el.hidePopover(); };
  }, [topic]);

  return <div ref={box} className="card" popover="manual" role="tooltip" aria-live="polite">{topic && <Body topic={topic} leave={() => setTopic(null)} />}</div>;
}
