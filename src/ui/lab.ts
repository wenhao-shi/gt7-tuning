import { create } from "zustand";
import type { Axle, Phase } from "../engine/index.ts";
import { BUMPS, CORNERS, DEFAULT_SETUP, ITEMS, type ItemId, type Setup, type SetupKey } from "../library/index.ts";
import { solve, type Solved } from "../assembly/index.ts";
import { line } from "./background.ts";
import { revive } from "./job.ts";
import { queue } from "./turns.ts";

/*
 * 新界面的全部状态。三维画面、图表、表格和试验台都只从这里读，互相不认识。
 * 每帧变化的东西（播放到哪里）不在这里，见 playback.ts。
 */
type Mode = "corner" | "bump";
export interface Lab {
  /** 滑块的位置。滑块先动，结果随后到，所以拖动时它会比 now 早一点 */
  setup: Setup;
  /** 原始。永远是默认设定 */
  base: Solved;
  /** 改后。画面正在显示的结果 */
  now: Solved;
  /** 换了一套设定，它的第一个结果还没算好。这时 now 还是上一套的，界面要让人看得出来。拖着同一个滑块不算换 */
  waiting: boolean;
  item: ItemId;
  mode: Mode;
  /** 第几个代表弯、第几种颠簸 */
  corner: number;
  bump: number;
  /** 平衡表里选中的那一格。在进度条上拖动以后不再停在格子上，就是 undefined */
  phase?: Phase;
  /** 选中的那一格是玩家自己点的。自己点的，标题就一直说它 */
  picked?: boolean;
  /** 每次 open、show、showBump 加一。播放时钟看到它变了就跳过去，所以再点一次同一格也有反应 */
  visit: number;
  /** 正在看哪根轴的试验台，不看就是 undefined */
  bench?: Axle;
  hideBody: boolean;
  /** 改一个或几个滑块，预设也用它。drag 表示正拖着一个滑块，途中的结果也值得显示 */
  change(p: Partial<Setup>, drag?: boolean): void;
  /** 恢复一项；不写就全部恢复 */
  reset(item?: ItemId): void;
  /** 换调校项，并停到变化最明显的地方 */
  open(item: ItemId): void;
  /** 平衡表的一格 */
  show(corner: number, phase: Phase, picked?: boolean): void;
  showBump(bump: number): void;
  /** 从颠簸回到过弯，停到这一项变化最明显的地方。打开时看颠簸的项没有这样的地方，就停在弯中 */
  showCorner(): void;
  set(p: Partial<Pick<Lab, "bench" | "hideBody" | "phase">>): void;
}

/** 一项打开时停在哪里 */
const startOf = (item: ItemId): Pick<Lab, "mode" | "phase"> & Partial<Pick<Lab, "corner" | "bump">> => {
  const { start } = ITEMS[item];
  return "bump" in start ? { mode: "bump", phase: undefined, bump: BUMPS.findIndex((b) => b.id === start.bump) }
    : { mode: "corner", phase: start.phase, corner: CORNERS.findIndex((c) => c.id === start.corner) };
};
/** 把后台算好的一段颠簸放进结果里，其余照旧用到才算 */
const withRun = (x: Solved, index: number, run: ReturnType<Solved["bump"]>): Solved =>
  Object.create(x, { bump: { value: (i: number) => (i === index ? run : x.bump(i)) } });

export const useLab = create<Lab>((set, get) => {
  const base = solve(DEFAULT_SETUP), runs = line("run"), inTurns = queue();
  /** 第几套设定。拖着同一个滑块时一直是同一套；点预设、恢复、换画面都算新的一套，上一套还没到的结果就不要了 */
  let turn = 0, held: string | undefined;
  /** 表、回放和曲线要用的都先算好，再一起换上。界面用到时是现成的，不会全挤在一帧里算 */
  const ready = (x: Solved, mine: number) => inTurns({
    parts: [...CORNERS.map((_, i) => () => x.run(i)), () => x.table, () => x.run(get().corner).frames],
    done: () => { if (mine === turn) set({ now: x, waiting: false }); },
  });
  const put = (setup: Setup, holding?: string) => {
    const { mode, bump } = get(), same = holding !== undefined && holding === held;
    if (!same) turn++;
    held = holding;
    const mine = turn;
    set(same ? { setup } : { setup, waiting: true });
    if (mode === "corner") { runs.drop(); return ready(solve(setup), mine); }
    runs.ask({ setup, bump }, (run) => { if (mine === turn) ready(withRun(solve(setup), bump, revive(run)), mine); });
  };
  const visit = (p: Partial<Lab>) => {
    set({ ...p, visit: get().visit + 1 });
    // 结果还没到就换了画面：按新画面要的重新算，不拿上一套的结果顶着
    if (get().now.setup !== get().setup) put(get().setup);
  };
  return {
    visit: 0, setup: DEFAULT_SETUP, base, now: base, waiting: false, item: "spring", mode: "corner", corner: 1, bump: 0, phase: "mid", hideBody: false,
    change: (p, drag) => put({ ...get().setup, ...p }, drag ? Object.keys(p).join() : undefined),
    reset(item) {
      const keys: SetupKey[] | undefined = item && ITEMS[item].controls.map((c) => c.key);
      put(keys ? { ...get().setup, ...Object.fromEntries(keys.map((k) => [k, DEFAULT_SETUP[k]])) } : DEFAULT_SETUP);
    },
    open: (item) => visit({ item, bench: undefined, picked: false, ...startOf(item) }),
    show: (corner, phase, picked = false) => visit({ mode: "corner", corner, phase, picked }),
    showBump: (bump) => visit({ mode: "bump", bump, phase: undefined }),
    showCorner() { const to = startOf(get().item); visit({ picked: false, ...(to.mode === "corner" ? to : { mode: "corner", phase: "mid" }) }); },
    set,
  };
});
