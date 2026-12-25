import { useEffect, useLayoutEffect, useRef } from "react";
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

/** 整个界面：三维画面铺底，面板浮在四周。试验台打开时占中间那块空地，自己填满、自己滚动 */
export function Shell() {
  const item = useLab((s) => s.item), bench = useLab((s) => s.bench), { stage, free } = useFree();
  useEffect(start, []);
  // 弹出的菜单和窗口自己会处理 Esc
  const onKeyDown = (e: React.KeyboardEvent) => { if (e.key === "Escape" && bench && !document.querySelector(":popover-open, dialog[open]")) useLab.getState().set({ bench: undefined }); };
  return (
    <main className="shell" data-bench={bench} onKeyDown={onKeyDown}>
      <title>{`${ITEMS[item].name} | Tuning Lab`}</title>
      <div ref={stage} className="stage"><Stage /></div>
      <header className="top">
        <h1 className="logo"><b>Tuning</b> Lab</h1>
        <ItemBar />
        <p className="key"><span data-which="a">原始</span><span data-which="b">改后</span></p>
      </header>
      <Settings />
      <div ref={free} className="free">{bench && <BenchView />}</div>
      <Table />
      <PlaybackBar />
    </main>
  );
}
