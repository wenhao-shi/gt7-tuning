import { expect, test } from "bun:test";
import { PHASES, type Axle } from "./engine/index.ts";
import { DEFAULT_SETUP, ITEM_IDS, ITEMS, PENDING, type Setup, type SetupKey, type TuningItem } from "./library/index.ts";
import { benchOf, measure, solve } from "./assembly/index.ts";

/*
 * 还没做完的东西。由程序找出来，和这份清单逐条比对：做完一项就删掉它那一行，多了少了都会失败。
 * 清单空了，这个文件就是验收：每个滑块都有作用，每一项都有文字、预设和试验台。
 */
const TODO = [
  // 过弯
  "滑块没有作用：camber.f", "滑块没有作用：camber.r", "滑块没有作用：toe.f", "滑块没有作用：toe.r",

  // 动力
  "滑块没有作用：gear.top", "滑块没有作用：gear.1", "滑块没有作用：gear.2", "滑块没有作用：gear.3",
  "滑块没有作用：gear.4", "滑块没有作用：gear.5", "滑块没有作用：gear.6",

  // 零件：底盘和传动
  "没有试验台：damper", "没有台架：damper",
  "没有试验台：diff", "没有台架：diff",
  "没有试验台：gearbox", "没有台架：gearbox",

  // 零件：其余
  "没有试验台：tyre", "没有台架：tyre",
  "没有试验台：wing", "没有台架：wing",
  "没有试验台：brake", "没有台架：brake",
  "没有试验台：engine", "没有台架：engine",
  "没有试验台：ballast", "没有台架：ballast",

  // 文字和预设
  ...["ride", "damping", "camber", "toe", "diff", "aero", "brake", "gears", "power", "ballast"].flatMap((i) => [`没有文字：${i}`, `没有预设：${i}`]),
];

/** 玩家看得见的结果：平衡表、每个弯的极限、直道、压路肩。滑块推到两头，这里总该有数字变 */
const outcome = (s: Setup) => {
  const x = solve(s), kerb = x.bump(0);
  return [
    ...x.table.flatMap((r) => PHASES.map((p) => r.cells[p].balance)), ...(["limit.slow", "limit.medium", "limit.fast", "topSpeed", "accel"] as const).map((m) => measure(x, m)),
    ...kerb.variation, kerb.jolt,
  ];
};
function works(key: SetupKey, min: number, max: number): boolean {
  // 没有配重时，挪动它的位置当然没有变化
  const base = { ...DEFAULT_SETUP, "ballast.mass": key === "ballast.position" ? 100 : 0 }, a = outcome({ ...base, [key]: min }), b = outcome({ ...base, [key]: max });
  return a.some((v, i) => Math.abs(v - b[i]) > 1e-3 * Math.max(Math.abs(v), 0.1));
}

test("没做完的正好是清单上的这些", async () => {
  // 看源码而不是导入：bun test 下 react-three-fiber 会加载 CommonJS 版本，时好时坏
  const views = await Bun.file(new URL("./assembly/view.ts", import.meta.url)).text();
  const found: string[] = [], items: TuningItem[] = ITEM_IDS.map((i) => ITEMS[i]);
  for (const { id, controls, presets, text, part } of items) {
    for (const c of controls) if (!works(c.key, c.min, c.max)) found.push(`滑块没有作用：${c.key}`);
    if (Object.values(text).includes(PENDING) || (part && !text.bench)) found.push(`没有文字：${id}`);
    if (presets.length < 2) found.push(`没有预设：${id}`);
  }
  for (const part of new Set(items.flatMap((i) => i.part ?? []))) {
    if ((["f", "r"] as Axle[]).some((a) => benchOf(part, DEFAULT_SETUP, a).pending)) found.push(`没有试验台：${part}`);
    if (new RegExp(`\\b${part}: pendingView\\(`).test(views)) found.push(`没有台架：${part}`);
  }
  expect(found.sort()).toEqual(TODO.sort());
});
