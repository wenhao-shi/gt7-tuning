import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from "react";
import { EQUATIONS, EQ_IDS, FIGURES, PAGE, PAGES, symbolsIn, type FigId, type PageId } from "./equations.ts";
import { Card, Symbols } from "./kit/Card.tsx";
import { Whole } from "./pages/whole.tsx";
import { Arb } from "./pages/arb.tsx";
import { Again } from "./pages/again.tsx";
import { useLearn } from "./state.ts";

const BODY: Record<PageId, ComponentType> = { whole: Whole, arb: Arb, again: Again };
const TRIES: Record<PageId, FigId[]> = { whole: ["slip", "load", "ends"], arb: ["bench", "share"], again: ["retry", "stranger"] };
/** #arb/eq-share → 第二页，式 share */
const pageOf = (hash: string): PageId => { const p = hash.slice(1).split("/")[0] as PageId; return PAGES.includes(p) ? p : "whole"; };

/** 顶上一条：三个部分 */
const Top = ({ section }: { section: string }) => (
  <header className="bar-top">
    <a className="logo" href="./">Tuning Lab</a>
    <nav aria-label="三个部分"><a href="./">调校实验室</a><a href="#whole" aria-current={section === "原理" || undefined}>原理</a><a href="#arb" aria-current={section === "零件" || undefined}>零件</a></nav>
  </header>
);

/** 三页的先后，和每页做完了几个实验 */
function Trail({ at }: { at: PageId }) {
  const passed = useLearn((s) => s.passed);
  return (
    <nav className="trail" aria-label="这一章的三页">
      <ol>{PAGES.map((p, i) => <li key={p}><a href={`#${p}`} aria-current={p === at ? "page" : undefined}><small>{i + 1}　{PAGE[p].section}</small>{PAGE[p].short}<span className="marks" aria-label={`实验做完 ${TRIES[p].filter((t) => passed[t]).length} / ${TRIES[p].length}`}>{TRIES[p].map((t) => <i key={t} data-done={passed[t] || undefined} title={FIGURES[t].name} />)}</span></a></li>)}</ol>
    </nav>
  );
}

/**
 * 读到哪里，记在这条浏览记录上：按“后退”或刷新，回到离开时的位置；点链接过来的，到它指的地方或者从头读。
 * 浏览器自己记的不能用：换页以后内容还没画出来，它就已经滚过了。
 */
function usePage(start?: PageId) {
  const [page, setPage] = useState<PageId>(() => start ?? pageOf(location.hash)), goal = useRef<number | undefined>(undefined), shown = useRef(page);
  useLayoutEffect(() => {
    document.title = `${PAGE[page].title} | Tuning Lab`;
    shown.current = page;
    const y = goal.current ?? (history.state as { y?: number } | null)?.y;
    if (y !== undefined) scrollTo(0, y); else if (location.hash.includes("/")) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); else scrollTo(0, 0);
    goal.current = undefined;
  }, [page]);
  useEffect(() => {
    history.scrollRestoration = "manual";
    let timer: ReturnType<typeof setTimeout> | undefined;
    const keep = () => { clearTimeout(timer); history.replaceState({ y: Math.round(scrollY) }, ""); };
    const scroll = () => { clearTimeout(timer); timer = setTimeout(keep, 200); };
    const click = (e: MouseEvent) => { if (e.target instanceof Element && e.target.closest("a")) keep(); };
    const pop = (e: PopStateEvent) => {
      clearTimeout(timer);
      const to = pageOf(location.hash), y = (e.state as { y?: number } | null)?.y;
      if (to !== shown.current) { goal.current = y; setPage(to); } else if (y !== undefined) scrollTo(0, y);
    };
    addEventListener("scroll", scroll, { passive: true }); addEventListener("click", click, true); addEventListener("popstate", pop);
    return () => { clearTimeout(timer); removeEventListener("scroll", scroll); removeEventListener("click", click, true); removeEventListener("popstate", pop); };
  }, []);
  return page;
}

export function Reader({ start }: { start?: PageId }) {
  const page = usePage(start);
  const Body = BODY[page], { section, short, title } = PAGE[page], next = PAGES[PAGES.indexOf(page) + 1], ids = [...new Set(EQ_IDS.filter((i) => EQUATIONS[i].page === page).flatMap((i) => symbolsIn(EQUATIONS[i].tex)))];
  return (
    <>
      <Top section={section} />
      <main>
        <article id={page} key={page}>
          <Trail at={page} />
          <header className="title"><p>{section} · {short}</p><h1>{title}</h1></header>
          <Body />
          <details className="aside"><summary>这一页的式子里用到的字母</summary><Symbols ids={ids} /></details>
          <footer>{next ? <a className="next" href={`#${next}`}><small>下一页　{PAGE[next].section} · {PAGE[next].short}</small>{PAGE[next].title}</a> : <a className="next" href="./"><small>回到</small>调校实验室</a>}</footer>
        </article>
      </main>
      <Card />
    </>
  );
}
