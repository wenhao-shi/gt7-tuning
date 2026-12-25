import { beforeEach, expect, test } from "bun:test";
import { PHASES } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, ITEM_IDS, ITEMS, type Setup, type TuningItem } from "../library/index.ts";
import { solve } from "../assembly/index.ts";
import { headlineOf, START } from "./headline.ts";
import { useLab } from "./lab.ts";
import { settingsOf } from "./presets.ts";
import { points, STEADY } from "./words.ts";

const lab = () => useLab.getState(), items: TuningItem[] = ITEM_IDS.map((i) => ITEMS[i]), base = solve(DEFAULT_SETUP);
beforeEach(() => { lab().reset(); lab().show(1, "mid"); });
/** 直接看表里的数，不用标题自己的找法。单位是百分点，和表里写的一样留一位小数 */
const shifts = (now = lab().now) => now.table.flatMap((r, corner) => PHASES.map((phase) => ({ corner, phase, by: Math.round(Math.abs(points(r.cells[phase].balance) - points(base.table[corner].cells[phase].balance)) * 10) / 10 })));
const SPOTS = CORNERS.flatMap((_, corner) => [...PHASES, undefined].map((phase) => ({ corner, phase })));

test.each(items.flatMap((item) => item.presets.map((p) => [`${item.name}：${p.name}`, item, p] as const)))("%s：别的格子变了，标题就不说几乎不变", (_, item, p) => {
  const now = solve({ ...DEFAULT_SETUP, ...settingsOf(item, p) } as Setup), all = shifts(now), top = Math.max(...all.map((x) => x.by));
  // 从哪一格开始看都一样，不只是打开时的那一格
  for (const spot of SPOTS) {
    const { title, below, most } = headlineOf({ ...lab(), item: item.id as never, base, now, mode: "corner", picked: false, ...spot });
    if (top >= STEADY) expect(title).not.toContain("几乎不变");
    // 点名的一格真的是变得最多的，而且一定圈出来
    if (most) expect(all.find((x) => x.corner === most.corner && x.phase === most.phase)!.by).toBe(top);
    expect(Boolean(most)).toBe(Boolean(below?.includes("圈出来")));
  }
});
test("打开一项点预设：差速器只减减速，标题说入弯，圈出那一格", () => {
  lab().open("diff"); lab().change({ "diff.brake": 5 });
  const { title, below, most } = headlineOf(lab());
  expect(most?.phase).toBe("entry"); expect(title).toContain(`${CORNERS[most!.corner].name}入弯，`); expect(below).toBe("低速弯出弯几乎不变，看表里圈出来的那一格");
});
test("玩家自己点的格子一直是标题的主角；换一项、开始播放就不再是", () => {
  lab().open("diff"); lab().show(0, "exit", true); lab().change({ "diff.brake": 5 });
  expect(headlineOf(lab()).title).toBe("低速弯出弯几乎不变"); expect(headlineOf(lab()).below).toMatch(/^变化最大的是.速弯入弯，表里圈出来了$/);
  lab().set({ phase: undefined }); expect(headlineOf(lab()).title).toContain("入弯，");
  lab().show(0, "exit", true); lab().open("diff"); expect(headlineOf(lab()).title).toContain("入弯，");
});
test("先说这一项自己的数字；什么都没变才说几乎不变；没有改动时请玩家动手", () => {
  lab().open("gears"); expect(headlineOf(lab()).title).toBe(START);
  lab().change({ "gear.top": 230 }); expect(headlineOf(lab()).title).toStartWith("最高车速"); expect(headlineOf(lab()).below).toBe("中速弯出弯几乎不变");
  lab().show(1, "exit", true); expect(headlineOf(lab())).toMatchObject({ title: "中速弯出弯几乎不变", below: expect.stringContaining("最高车速") });
  lab().reset(); lab().open("toe"); lab().change({ "toe.f": 0.1 }); expect(headlineOf(lab())).toEqual({ title: "低速弯弯中几乎不变" });
});
