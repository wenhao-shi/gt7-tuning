import { Children, createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { BOOK } from "../book.ts";
import { hold, makeScrub, onScroll, progress, refresh, type Scrub } from "./scrub.ts";
import { Room } from "./room.tsx";

/** 正在画的这张图读到了哪里 */
export const At = createContext<Scrub>(makeScrub());
/** 测试用：把每一屏的那句话都写出来，不只是现在这一屏的 */
export const EveryNote = createContext(false);
/** 并排放得下的宽度。和 learn.css 里的一样 */
export const BESIDE = "(width >= 1080px)";
/** 正在读的那一带的正中，离屏幕顶多少。窄屏上图占着上面一截，读的是它下面的那一截；bottom 是图的下边，没有图就不写 */
export const reading = (H: number, bottom = 0) => (Math.min(Math.max(0, bottom), H) + H) / 2;
/** 这一屏旁边的图占到哪里。宽屏上图在旁边，不占 */
const covered = (el: Element) => { const box = matchMedia(BESIDE).matches ? null : el.closest(".beside"); return box ? box.firstElementChild!.getBoundingClientRect().bottom : 0; };
/** 读到第几屏：最后一个顶边过了自己那条线的。一屏都没到是 -1 */
export const reached = (all: readonly { top: number; line: number }[]) => all.findLastIndex(({ top, line }) => top <= line);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * 一屏只讲一件事。id 是它自己的链接（#arb/at-strain），title 是这一件事的名字；big 的那种开始新的一节。
 */
export function Block({ chapter, id, title, big, children }: { chapter: string; id: string; title: string; big?: boolean; children: ReactNode }) {
  const H = big ? "h2" : "h3";
  if (useContext(Room)) return null;
  return <section className="block" id={`${chapter}/at-${id}`} data-block={title}><div><H>{title}</H>{children}</div></section>;
}

/**
 * 左边一张图一直停着，右边的字一屏一屏走过去；读到第几屏，图就做到第几步。窄屏上图停在上面。
 * picture 只画一次，会动的地方由 kit/draw.tsx 的元素自己跟着 At 走。notes 是每一屏图下面的那句话：量的是什么、哪边是正、零在哪里、单位。
 */
export function Beside({ id, notes, picture, children }: { id: string; notes: readonly ReactNode[]; picture: ReactNode | ((at: Scrub) => ReactNode); children: ReactNode }) {
  const { chapter, id: own, no, name } = BOOK.fig(id), box = useRef<HTMLDivElement>(null), text = useRef<HTMLDivElement>(null), [at] = useState(() => makeScrub()), [now, setNow] = useState(0), every = useContext(EveryNote), room = useContext(Room);
  useEffect(() => onScroll({
    read: () => {
      const mids = [...text.current!.children].map((el) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; }), H = innerHeight;
      return progress(mids, reading(H, covered(box.current!)), H * 0.8);
    },
    write: (raw) => { at.set(calm() ? Math.max(0, Math.round(raw)) : hold(raw)); setNow(Math.max(0, Math.round(raw))); },
  }), [at]);
  // 查字的时候：每一屏的图各画一遍，正文不画
  if (room) return room.only ? null : <>{Children.toArray(children).map((_, i) => { const t = makeScrub(i); return <div key={i} data-shot={`${own}@${i + 1}`}><At value={t}>{typeof picture === "function" ? picture(t) : picture}</At></div>; })}</>;
  return (
    <div className="beside" ref={box} id={`${chapter.id}/fig-${own}`}>
      <figure className="pinned"><div className="canvas"><At value={at}>{typeof picture === "function" ? picture(at) : picture}</At></div>
        <figcaption><b>图 {no}</b>{name}{every ? notes.map((note, i) => <p key={i}>{note}</p>) : <p>{notes[Math.min(now, notes.length - 1)]}</p>}</figcaption></figure>
      <div className="passages" ref={text}>{children}</div>
    </div>
  );
}
/** 只在换段的时候重画的部分，比如三维画面下面垫着的线条图 */
export function ByStep({ children }: { children: (i: number) => ReactNode }) {
  const at = useContext(At), [i, setI] = useState(0);
  useEffect(() => at.on((t) => setI(Math.max(0, Math.round(t)))), [at]);
  return <>{children(i)}</>;
}

const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || el.matches("textarea, select, input:not([type=range])"));
/** 读到第几屏；J 往后一屏，K 往前一屏。方向键、空格和翻页键都不占用 */
export function Steps() {
  const [at, setAt] = useState<{ i: number; n: number; id: string; title: string }>(), going = useRef<{ i: number; by: ReturnType<typeof setTimeout> } | null>(null), seen = useRef(-1);
  const list = () => [...document.querySelectorAll<HTMLElement>("article [data-block]")];
  const go = (by: number) => {
    const all = list(), from = going.current?.i ?? seen.current, i = Math.min(all.length - 1, Math.max(0, from + by));
    if (going.current) clearTimeout(going.current.by);
    going.current = { i, by: setTimeout(() => { going.current = null; }, 900) };
    all[i]?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || typing(e.target)) return; const by = { KeyJ: 1, KeyK: -1 }[e.code]; if (by) { e.preventDefault(); go(by); } };
    addEventListener("keydown", key);
    const off = onScroll({
      read: () => { const all = list(), H = innerHeight, i = reached(all.map((el) => ({ top: el.getBoundingClientRect().top, line: reading(H, covered(el)) }))); return { i, n: all.length, id: all[i]?.id ?? "", title: all[i]?.dataset.block ?? "" }; },
      write: (x) => { seen.current = x.i; setAt((was) => (was?.i === x.i && was.n === x.n ? was : x)); },
    });
    // 图装上以后高度会变
    const o = new ResizeObserver(refresh); o.observe(document.body);
    return () => { removeEventListener("keydown", key); off(); o.disconnect(); };
  }, []);
  if (!at) return null;
  return (
    <nav className="steps" aria-label="一屏一屏地走">
      <button type="button" onClick={() => go(-1)} disabled={at.i <= 0} aria-label="前一屏" title="前一屏（K）" aria-keyshortcuts="K">↑</button>
      <button type="button" onClick={() => go(1)} disabled={at.i === at.n - 1} aria-label="后一屏" title="后一屏（J）" aria-keyshortcuts="J">↓</button>
      <a href={at.id ? `#${at.id}` : undefined} title="这一屏的链接"><span>{at.i < 0 ? `共 ${at.n} 屏` : `${at.i + 1} / ${at.n}`}</span>{at.title}</a>
    </nav>
  );
}
