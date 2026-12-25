import { useEffect, useLayoutEffect, useRef } from "react";
import type { Axle } from "../engine/index.ts";
import { ITEMS } from "../library/index.ts";
import { BenchView } from "./bench/BenchView.tsx";
import { ItemBar } from "./ItemBar.tsx";
import { useLab } from "./lab.ts";
import { PlaybackBar } from "./PlaybackBar.tsx";
import { start } from "./playback.ts";
import { Stage } from "./scene/Stage.tsx";
import { Settings } from "./Settings.tsx";
import { Table } from "./Table.tsx";

/**
 * 面板没有挡住的那块地方。它是网格里的一格，所以面板怎么排它都对。
 * 四边各被占掉多少 px，写在三维画面容器的行内样式 --free-left、--free-right、--free-top、--free-bottom 上，车摆在剩下的正中。
 */
function useFree() {
  const stage = useRef<HTMLDivElement>(null), free = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const s = stage.current!.getBoundingClientRect(), f = free.current!.getBoundingClientRect();
      const sides = { left: f.left - s.left, right: s.right - f.right, top: f.top - s.top, bottom: s.bottom - f.bottom };
      for (const [side, px] of Object.entries(sides)) stage.current!.style.setProperty(`--free-${side}`, `${Math.max(0, Math.round(px))}px`);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(stage.current!); watch.observe(free.current!);
    return () => watch.disconnect();
  }, []);
  return { stage, free };
}

/**
 * 打开试验台：焦点跟着进去，接着按 Tab 就到它的按钮；窄屏时它在上面，也滚过去。
 * 关掉试验台：焦点还给打开它的那个按钮。换调校项也会关掉它，那时焦点在设定栏上，不动。
 */
function useBenchFocus(bench: Axle | undefined, free: React.RefObject<HTMLDivElement | null>) {
  const last = useRef(bench);
  useEffect(() => {
    const was = last.current;
    last.current = bench;
    const box = free.current!, at = document.activeElement;
    if (bench && !was) { box.focus({ preventScroll: true }); box.scrollIntoView({ block: "nearest" }); }
    if (!bench && was && (at === document.body || at === box)) document.querySelector<HTMLElement>(`[data-opens="${was}"]`)?.focus();
  }, [bench, free]);
}

/** 整个界面：三维画面铺底，面板浮在四周。试验台打开时占中间那块空地，自己填满、自己滚动 */
export function Shell() {
  const item = useLab((s) => s.item), bench = useLab((s) => s.bench), { stage, free } = useFree();
  useEffect(start, []);
  useBenchFocus(bench, free);
  return (
    <main className="shell" data-bench={bench}>
      <title>{`${ITEMS[item].name} | Tuning Lab`}</title>
      <div ref={stage} className="stage"><Stage /></div>
      <header className="top">
        <h1 className="logo"><b>Tuning</b> Lab</h1>
        <nav className="sections" aria-label="别的部分"><a href="./learn.html#whole">原理</a><a href="./learn.html#arb">零件</a></nav>
        <ItemBar />
        <p className="key"><span data-which="a">原始</span><span data-which="b">改后</span></p>
      </header>
      <Settings />
      <div ref={free} className="free" tabIndex={-1} role="group" aria-label={bench && "单件试验台"}>{bench && <BenchView />}</div>
      <Table />
      <PlaybackBar />
    </main>
  );
}
