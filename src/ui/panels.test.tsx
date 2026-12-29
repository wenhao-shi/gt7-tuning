import { afterEach, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { solve } from "../assembly/index.ts";
import { ASSUMPTIONS, BUMPS, CHANNELS, DEFAULT_SETUP, ITEMS, type Setup } from "../library/index.ts";
import { useLab, type Lab } from "./lab.ts";
import { Settings } from "./Settings.tsx";
import { Table } from "./Table.tsx";

/* 界面上真正写出来的字。在服务器上渲染时，useLab 读的是它的初始状态，所以直接改初始状态 */
const start = useLab.getInitialState(), before = { ...start };
afterEach(() => { Object.assign(start, before); });
const show = (panel: React.ReactNode, setup: Partial<Setup>, rest: Partial<Lab> = {}) => {
  const now = solve({ ...DEFAULT_SETUP, ...setup });
  Object.assign(start, { setup: now.setup, now, ...rest });
  return renderToStaticMarkup(panel).replace(/<[^>]+>/g, "|");
};
const exit = (setup: Partial<Setup>, corner = 2) => show(<Table />, setup, { mode: "corner", corner, phase: "exit" });

test("出弯的讲解和表里算出来的结果一致：下压力全移到后面，高速弯出弯变成转向不足", () => {
  const text = exit({ "aero.f": 140, "aero.r": 60 }), at = solve({ ...DEFAULT_SETUP, "aero.f": 60, "aero.r": 140 }).table[2].cells.exit;
  expect(at.verdict).toBe("understeer"); expect(at.balance * 100).toBeCloseTo(19.77, 1);
  const under = exit({ "aero.f": 60, "aero.r": 140 }), neutral = exit({ "aero.f": 90, "aero.r": 110 });
  for (const t of [under, neutral, text, exit({})]) expect(t).not.toContain("总是");
  expect(under).toContain("前轮先用完抓地"); expect(neutral).toContain("差不多同时用完抓地");
  expect(text).toContain("还是后轮先用完抓地"); expect(exit({})).not.toContain("按现在的设定");
  // 原因是按原始设定算的，每一处都要说清楚
  expect(under).toContain("原始设定出弯时，为什么后轮先用完抓地"); expect(under).toContain("原始设定下三个弯出弯");
});
test("图和表说的不是同一件事，标签写清楚：图是此刻已经用掉的抓地，表是继续加快的推算，而且没有管发动机够不够力", () => {
  const text = show(<Table />, {});
  expect(CHANNELS.gripF.name).toBe("前轮已用抓地"); expect(CHANNELS.gripR.name).toBe("后轮已用抓地");
  expect(text).toContain("继续加快：靠左，车头先滑"); expect(text).toContain("推算时不管发动机够不够力");
});
test("读数点说的是路有多弯，不是方向盘转了多少", () => {
  const text = show(<Table />, {});
  for (const wrong of ["方向打到四分之三", "方向回掉"]) expect(text).not.toContain(wrong);
  expect(text).toContain("不是方向盘转了多少");
});
test("预设的那句话：别的项也改过时，说清楚它是在其他项都没改时核对的", () => {
  const long = ITEMS.gears.presets.find((p) => p.name === "长齿比")!, at = (more: Partial<Setup>) => show(<Settings />, { ...long.b, ...more }, { item: "gears" });
  expect(at({})).toContain(`|${long.lesson}|`);
  expect(at({ "power.output": 70 })).toContain(`其他项都没改时：${long.lesson}`);
});
test("阻尼比的预设只在压路肩时核对过，每一句都写明是压路肩；单个颠簸上，都太硬的车轮并不会离地", () => {
  for (const p of ITEMS.damping.presets) expect(p.lesson).toContain("压上路肩");
  const hard = solve({ ...DEFAULT_SETUP, ...ITEMS.damping.presets.find((p) => p.name === "都太硬")!.b }), hump = BUMPS.findIndex((b) => b.id === "hump");
  expect(Math.max(...hard.bump(hump).airborne)).toBe(0); expect(Math.max(...hard.bump(0).airborne)).toBeGreaterThan(0);
});
test("下压力滑块的大字是 200 km/h 时的，写在旁边", () => {
  expect(show(<Settings />, {}, { item: "aero" }).match(/100 %，200 km\/h 时/g)).toHaveLength(2);
});
test("缓冲块就是缓冲块：哪里都不说弹簧压到底", () => {
  const all = JSON.stringify([ITEMS, ASSUMPTIONS]);
  expect(all).not.toMatch(/弹簧[^，。]{0,4}压到底/); expect(all).toContain("顶到缓冲块");
});
