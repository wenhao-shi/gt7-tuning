import type { BalanceCell } from "../engine/index.ts";
import { DEFAULT_SETUP, ITEM_IDS, ITEMS, REASON, VERDICT, type ItemId, type Setup } from "../library/index.ts";

/** 平衡换成百分点，留一位小数。先取整再相减，表里的几个数才对得上 */
export const points = (balance: number) => Math.round(balance * 1000) / 10;
/**
 * 不到这么多个百分点，就说几乎不变。
 * 计算把弯道切成小段，切得更细，入弯的数会变最多约 0.4，所以这么小的变化说明不了方向。弯中和出弯没有这个问题
 */
export const STEADY = 0.5;
/** 改后比原始往哪边移了多少个百分点 */
export function shiftOf(a: number, b: number): { toward: "understeer" | "oversteer" | "none"; by: number } {
  const d = Math.round((points(b) - points(a)) * 10) / 10;
  return { toward: Math.abs(d) < STEADY ? "none" : d > 0 ? "understeer" : "oversteer", by: Math.abs(d) };
}
/**
 * 平衡表一格的说法。侧滑是最普通的情形，不另说；抱死要说明是哪根轴。
 * 后轮空转不是车尾甩出去，所以只说空转
 */
export function cellWords({ verdict, reason }: Pick<BalanceCell, "verdict" | "reason">): string {
  if (verdict === "neutral" || reason === "slide") return VERDICT[verdict];
  const how = `${verdict === "understeer" ? "前" : "后"}轮${REASON[reason]}`;
  return reason === "spin" ? how : `${VERDICT[verdict]}，${how}`;
}

/** 数字的写法：负号用真正的减号，不写“−0”。算不出的时间是无穷大，表示永远到不了那个车速 */
export function num(v: number, digits = 0): string {
  if (!Number.isFinite(v)) return "到不了";
  const s = Math.abs(v).toFixed(digits);
  return v < 0 && Number(s) !== 0 ? `−${s}` : s;
}
const AWAY = { understeer: "oversteer", oversteer: "understeer" } as const;
/** 平衡表一格的变化，一句话。和表里的字、数用同一份结果 */
export function cornerLine(where: string, a: BalanceCell, b: BalanceCell): string {
  const { toward } = shiftOf(a.balance, b.balance), was = cellWords(a), is = cellWords(b);
  if (toward === "none") return `${where}几乎不变`;
  if (was !== is) return `${where}，${was}变${is}`;
  if (b.verdict === "neutral") return `${where}仍是中性，稍偏${VERDICT[toward]}`;
  // 后轮空转不是转向过度，只能说空转本身
  const what = b.reason === "spin" && b.verdict === "oversteer" ? "后轮空转" : VERDICT[b.verdict];
  return `${where}，${what}${toward === AWAY[b.verdict] ? "减轻" : "加重"}`;
}
/** 过颠簸看接地力波动，百分数 */
export function bumpLine(where: string, a: number, b: number): string {
  const d = Math.round(b * 10) / 10 - Math.round(a * 10) / 10;
  return Math.abs(d) < STEADY - 1e-9 ? `${where}，车轮压得几乎一样稳` : `${where}，车轮压得${d < 0 ? "更稳" : "更不稳"}`;
}
const changed = (item: ItemId, setup: Setup) => ITEMS[item].controls.some((c) => setup[c.key] !== DEFAULT_SETUP[c.key]);
export const changedItems = (setup: Setup) => ITEM_IDS.filter((i) => changed(i, setup));
/** 结果是全部改动合在一起的。改的不只是眼前这一项时要说出来，否则玩家会以为都是它造成的 */
export function sourceLine(item: ItemId, setup: Setup): string | undefined {
  const all = changedItems(setup), names = all.map((i) => ITEMS[i].name).join("、");
  if (!all.length || (all.length === 1 && all[0] === item)) return;
  return all.length === 1 ? `这一项没改，变化来自${names}` : `${names}都改了，这是合起来的结果`;
}
