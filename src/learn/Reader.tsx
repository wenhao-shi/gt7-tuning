import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentType } from "react";
import { BOOK, symbolsIn, type Page } from "./book.ts";
import { Steps } from "./kit/Beside.tsx";
import { Card, Symbols } from "./kit/Card.tsx";
import { useLearn } from "./state.ts";

const FIRST = BOOK.pages[0]!.id;
/** #arb/eq-share → arb */
const pageOf = (hash: string) => { const p = decodeURIComponent(hash.slice(1)).split("/")[0]!; return BOOK.has(p) ? p : FIRST; };

/** 下载过的正文。每一章单独一份，读到才下载 */
const bodies = new Map<string, ComponentType>();
export async function loadPage(id: string) { if (!bodies.has(id)) bodies.set(id, (await BOOK.page(id).page()).default as ComponentType); }

/** 顶上一条：三个部分 */
const Top = ({ section }: { section: string }) => (
  <header className="bar-top"><div>
    <a className="logo" href="./">Tuning Lab</a>
    <nav aria-label="三个部分"><a href="./">调校实验室</a>{["原理", "零件"].map((s) => { const first = BOOK.pages.find((p) => p.section === s); return first && <a key={s} href={`#${first.id}`} aria-current={section === s || undefined}>{s}</a>; })}</nav>
  </div></header>
);

/** 一页的名字，和它的实验做完了几个 */
function Stop({ page: { id, no, short, tries }, section, at }: { page: Page; section?: string; at: string }) {
  const passed = useLearn((s) => s.passed);
  return (
    <a href={`#${id}`} aria-current={id === at ? "page" : undefined}><small>{no}{section && `　${section}`}</small><span>{short}</span>
      {tries.length > 0 && <span className="marks" role="img" aria-label={`实验做完 ${tries.filter((t) => passed[t]).length} / ${tries.length}`}>{tries.map((t) => <i key={t} data-done={passed[t] || undefined} title={BOOK.hasFig(t) ? BOOK.fig(t).name : undefined} />)}</span>}
    </a>
  );
}
/** 前一页、这一页、后一页。页数多了以后，别的都在“目录”里，按原理和零件分开 */
export function Trail({ pages = BOOK.pages, at }: { pages?: readonly Page[]; at: string }) {
  const [open, setOpen] = useState(false), panel = useId(), button = useRef<HTMLButtonElement>(null);
  const i = pages.findIndex((p) => p.id === at), from = Math.max(0, Math.min(i - 1, pages.length - 3));
  return (
    <nav className="trail" aria-label="前后几页" onKeyDown={(e) => { if (e.key === "Escape" && open) { setOpen(false); button.current?.focus(); } }}>
      <ol className="near">{pages.slice(from, from + 3).map((p) => <li key={p.id}><Stop page={p} section={p.section} at={at} /></li>)}</ol>
      {pages.length > 3 && <>
        <button ref={button} type="button" className="all" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)}>目录<small>第 {i + 1} 页，共 {pages.length} 页</small></button>
        <div id={panel} className="contents" hidden={!open}>{(["原理", "零件"] as const).map((s) => <section key={s}><h2>{s}</h2><ol>{pages.filter((p) => p.section === s).map((p) => <li key={p.id}><Stop page={p} at={at} /></li>)}</ol></section>)}</div>
      </>}
    </nav>
  );
}

/**
 * 现在是哪一页，停在哪里。
 * 读到哪里记在这条浏览记录上：按“后退”或刷新，回到离开时的位置；点链接过来的，到它指的地方，没有指就从头读。
 * 浏览器自己记的不能用：换页以后内容还没画出来，它就已经滚过了。
 */
function usePage(start?: string) {
  const [page, setPage] = useState(() => { const id = start ?? pageOf(location.hash); return bodies.has(id) ? id : undefined; }), [lost, setLost] = useState(false), shown = useRef(page);
  const place = () => {
    if (!page) return;
    const y = (history.state as { y?: number } | null)?.y, spot = location.hash.includes("/") && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (y !== undefined) scrollTo(0, y); else if (spot) spot.scrollIntoView(); else scrollTo(0, 0);
  };
  useLayoutEffect(() => { shown.current = page; if (page) document.title = `${BOOK.page(page).title} | Tuning Lab`; place(); /* 图量过自己的宽度，高度会变，等它们重画完再放一次 */ queueMicrotask(place); }, [page]);
  useEffect(() => {
    history.scrollRestoration = "manual";
    let timer: ReturnType<typeof setTimeout> | undefined;
    // 新的一页还没下载完时，画面上还是上一页，这时的位置不能记到新的一页头上
    const keep = () => { clearTimeout(timer); if (pageOf(location.hash) === shown.current) history.replaceState({ y: Math.round(scrollY) }, ""); };
    const scroll = () => { clearTimeout(timer); timer = setTimeout(keep, 200); };
    const show = () => { const to = pageOf(location.hash); loadPage(to).then(() => { if (pageOf(location.hash) === to) { setLost(false); setPage(to); } }, () => setLost(true)); };
    const click = (e: MouseEvent) => {
      const link = e.target instanceof Element && e.target.closest("a");
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      keep();
      // 指向正在读的这一页：回到开头。浏览器找不到叫这个名字的地方，自己不会动
      if (link.hash === `#${shown.current}`) scrollTo(0, 0);
    };
    const pop = (e: PopStateEvent) => {
      clearTimeout(timer);
      const y = (e.state as { y?: number } | null)?.y;
      if (pageOf(location.hash) !== shown.current) show(); else if (y !== undefined) scrollTo(0, y); else if (!location.hash.includes("/")) scrollTo(0, 0);
    };
    show();
    addEventListener("scroll", scroll, { passive: true }); addEventListener("click", click, true); addEventListener("popstate", pop);
    return () => { clearTimeout(timer); removeEventListener("scroll", scroll); removeEventListener("click", click, true); removeEventListener("popstate", pop); };
  }, []);
  // 下一页先下载好
  useEffect(() => { const next = page && BOOK.pages[BOOK.page(page).no]; if (!next) return; const t = setTimeout(() => void loadPage(next.id).catch(() => {}), 1500); return () => clearTimeout(t); }, [page]);
  return { page, lost };
}

export function Reader({ start }: { start?: string }) {
  const { page, lost } = usePage(start), chapter = page ? BOOK.page(page) : undefined, Body = page && bodies.get(page), next = chapter && BOOK.pages[chapter.no];
  return (
    <>
      <Top section={chapter?.section ?? ""} />
      <main>
        {lost && <p className="lost" role="alert">这一页没有下载下来。<button type="button" onClick={() => location.reload()}>再试一次</button></p>}
        {chapter && Body && <article key={page} data-chapter={page} data-layout={chapter.drawn && "beside"}>
          <Trail at={chapter.id} />
          <header className="title"><p>{chapter.section} · {chapter.short}</p><h1>{chapter.title}</h1></header>
          <Body />
          <details className="aside"><summary>这一页的式子里用到的字母</summary><Symbols ids={[...new Set(Object.values(chapter.equations).flatMap((e) => symbolsIn(e.tex, chapter)))]} /></details>
          {chapter.drawn && <Steps />}
          <footer>{next ? <a className="next" href={`#${next.id}`}><small>下一页　{next.section} · {next.short}</small>{next.title}</a> : <a className="next" href="./"><small>回到</small>调校实验室</a>}</footer>
        </article>}
      </main>
      {/* 换一章就换一张新的，上一章指着的东西已经不在了 */}
      <Card key={page} />
    </>
  );
}
