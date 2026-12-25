import { useMemo } from "react";
import { assess, balanceTable, PACE } from "../engine/index.ts";
import { ITEM_IDS, ITEMS, MENU, sameSetup } from "../library/index.ts";
import { VIEWS as PART_VIEWS } from "../assembly/view.ts";
import { benchHeadline, headline, REF_G } from "./explain.ts";
import { MotionScene } from "./MotionScene.tsx";
import { PartScene } from "./PartScene.tsx";
import { BENCH_SCALE, ROLL_SCALE, useCorner, useLab, type View } from "./store.ts";
import { Side } from "./Side.tsx";
import { Key, Timeline } from "./Timeline.tsx";
import { TrackPane } from "./TrackPane.tsx";

const VIEWS: { id: View; name: string }[] = [
  { id: "part", name: "零件" }, { id: "motion", name: "动态" }, { id: "track", name: "转向特性总表" },
];
/** 已经做好的调校项，按名称查 */
const READY = Object.fromEntries(ITEM_IDS.map((i) => [ITEMS[i].name, i]));

function Nav() {
  const { item, setItem } = useLab();
  return (
    <nav className="nav overflow-y-auto px-4 py-5 text-sm" style={{ gridArea: "nav" }} aria-label="调校项目">
      <p className="mb-6 leading-snug font-semibold">GT7<br />调校实验室</p>
      <ul className="space-y-3">
        {MENU.map((g) => (
          <li key={g.name}>
            <span className={g.items ? "" : "text-dim"}>{g.name}</span>
            {g.items && (
              <ul className="mt-1.5 space-y-1">
                {g.items.map((i) => (
                  <li key={i}>
                    {READY[i] ? (
                      <button aria-current={READY[i] === item ? "page" : undefined} onClick={() => setItem(READY[i])}
                        className={`-mx-2 w-[calc(100%+1rem)] rounded px-2 py-1 text-left ${READY[i] === item ? "bg-raised font-semibold" : "hover:bg-raised"}`}>
                        {i}
                      </button>
                    ) : <span className="block py-1 text-dim">{i}</span>}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs leading-relaxed text-dim">亮色的项目可以点开，其余陆续加入。</p>
    </nav>
  );
}

const Chip = ({ on, children, ...p }: React.ComponentProps<"button"> & { on: boolean }) => (
  <button aria-pressed={on} {...p}
    className={`rounded px-2.5 py-1.5 text-xs ${on ? "bg-text text-ink" : "bg-raised hover:bg-line"}`}>
    {children}
  </button>
);

function StageControls({ view }: { view: View }) {
  const { focus, item, bench, camera, exaggerate, set } = useLab();
  const onBench = view === "part" && focus === "bench", { text, part } = ITEMS[item], { magnified } = PART_VIEWS[part];
  if (view === "track") return null;
  return (
    <div className="absolute inset-x-6 bottom-4 flex flex-wrap items-center gap-1.5">
      {view === "part" && ([["car", "整车"], ["front", "前悬挂"], ["rear", "后悬挂"], ["corner", "单轮特写"], ["bench", "单件试验台"]] as const).map(([id, n]) => (
        <Chip key={id} on={focus === id} onClick={() => set({ focus: id })}>{n}</Chip>
      ))}
      {view === "motion" && ([["chase", "跟车"], ["top", "俯视"]] as const).map(([id, n]) => (
        <Chip key={id} on={camera === id} onClick={() => set({ camera: id })}>{n}</Chip>
      ))}
      <span className="ml-auto rounded bg-ink/80 px-2 py-1.5 text-xs">
        {view === "motion" ? `两车走同一条路线，车速平方都是各自极限的 ${PACE * 100}%`
          : onBench ? (bench.follow ? text.bench.follow : text.bench.manual)
          : focus === "corner" ? "只显示改后的设定，可拖动旋转、滚轮缩放" : focus !== "car" ? text.stage : "箭头长度表示车轮载荷，轮胎变黄表示接近极限"}
      </span>
      {(!onBench || magnified) && <Chip on={exaggerate || onBench} disabled={onBench} onClick={() => set({ exaggerate: !exaggerate })}>
        {onBench ? `变形放大 ×${BENCH_SCALE}` : exaggerate ? `侧倾放大 ×${ROLL_SCALE}` : "侧倾真实比例"}
      </Chip>}
    </div>
  );
}

export function App() {
  const { a, b, cars, view, item, focus, bench: { axle }, set } = useLab(), onBench = view === "part" && focus === "bench";
  const corner = useCorner();
  const title = useMemo(() => {
    // 平衡读总表的弯中那一格，标题和表不会说法不同
    const [A, B] = [cars.a, cars.b].map((c) => ({ ...balanceTable(c, [corner])[0].cells.mid, roll: assess(c, REF_G, corner.radius).roll }));
    return onBench ? benchHeadline(A, B, a, b, item, axle) : headline(A, B, sameSetup(a, b));
  }, [cars, a, b, onBench, item, axle, corner]);
  const minis = VIEWS.filter((v) => v.id !== view);
  // 三个画面始终挂载，只换位置，切换时 3D 场景不用重建
  const place = (id: View): React.CSSProperties => {
    if (id === view) return { gridArea: "main" };
    const first = minis[0].id === id;
    return { gridArea: "m1", width: "calc(50% - 0.5px)", justifySelf: first ? "start" : "end" };
  };
  return (
    <main className="lab">
      <title>{`${ITEMS[item].name} | GT7 调校实验室`}</title>
      <Nav />
      {VIEWS.map(({ id, name }) => {
        const main = id === view;
        return (
          <section key={id} className="pane" style={place(id)} aria-label={name}>
            {id === "part" && <PartScene main={main} />}
            {id === "motion" && <MotionScene main={main} />}
            {id === "track" && <TrackPane main={main} />}
            {main ? (
              <>
                <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-ink to-transparent" />
                <header className="pointer-events-none absolute inset-x-6 top-5 flex items-start justify-between gap-6">
                  <h1 className="text-lg leading-snug font-semibold text-balance sm:text-2xl" aria-live="polite">
                    {title}
                  </h1>
                  <p className="flex shrink-0 gap-4 pt-2 text-xs"><Key which="a" /><Key which="b" /></p>
                </header>
                <StageControls view={id} />
              </>
            ) : (
              <button onClick={() => set({ view: id })}
                className="group absolute inset-0 text-left hover:bg-text/5 focus-visible:-outline-offset-2">
                <span className="absolute top-3 left-4 text-xs text-dim group-hover:text-text">
                  {name}{id === "motion" ? `：${corner.name}` : ""}
                </span>
                <span className="sr-only">，切换到主画面</span>
              </button>
            )}
          </section>
        );
      })}
      <Timeline />
      <Side />
    </main>
  );
}
