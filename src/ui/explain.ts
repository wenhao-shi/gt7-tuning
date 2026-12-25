import type { Assessment, Axle, BalanceCell } from "../engine/index.ts";
import { ITEM_IDS, ITEMS, REASON, VERDICT, type Control, type ItemId, type Setup } from "../library/index.ts";

/** 平衡换成百分点，留一位小数。先取整再相减，表里的三个数才对得上 */
export const points = (balance: number) => Math.round(balance * 1000) / 10;
export const signed = (balance: number) => {
  const p = points(balance);
  return `${p > 0 ? "+" : p < 0 ? "−" : ""}${Math.abs(p).toFixed(1)}%`;
};
/**
 * 不到这么多个百分点，就说几乎不变，不画箭头。
 * 滑块动一格时，低速弯和中速弯的出弯有时会反着动，扫过的设定里最多 0.46：前面加硬后，后轮加油更狠，差速器多出的那份力几乎把变化抵消。
 * 这么小的变化说明不了方向
 */
export const STEADY = 0.5;
/** 改后比原始往哪边移了多少个百分点 */
export function shiftOf(a: number, b: number): { toward: "understeer" | "oversteer" | "none"; by: number } {
  const d = Math.round((points(b) - points(a)) * 10) / 10;
  return { toward: Math.abs(d) < STEADY ? "none" : d > 0 ? "understeer" : "oversteer", by: Math.abs(d) };
}
/**
 * 总表一格的说法。侧滑就是一般的推头、甩尾，不另说；抱死要说明是哪根轴。
 * 后轮空转不是车尾甩出去，所以不写甩尾
 */
export function cellWords({ verdict, reason }: Pick<BalanceCell, "verdict" | "reason">, full = true): string {
  if (verdict === "neutral" || reason === "slide") return VERDICT[verdict];
  const how = `${verdict === "understeer" ? "前" : "后"}轮${REASON[reason]}`;
  return reason === "spin" || !full ? how : `${VERDICT[verdict]}，${how}`;
}

/** 对比用的固定横向加速度 g */
export const REF_G = 1.2;

/** 一句话结论要用到的：侧倾，和这个弯弯中那一格的平衡 */
export type Outcome = Pick<Assessment, "roll" | "balance" | "verdict">;

/** 平衡的变化怎么说。改后仍偏另一边时，只能说那一边减轻了，不能说“更容易推头” */
function shiftText(A: Outcome, B: Outcome): string {
  const { toward, by } = shiftOf(A.balance, B.balance), much = by > 3 ? "明显" : "略微";
  if (toward === "none") return "前后平衡几乎不变";
  const away = toward === "understeer" ? "oversteer" : "understeer";
  return `${toward === "understeer" ? "前" : "后"}轮负担加重，弯中${
    B.verdict === away ? `${VERDICT[away]}${much}减轻` : B.verdict === "neutral" ? (A.verdict === "neutral" ? "仍接近中性" : `从${VERDICT[A.verdict]}变为中性`) : `${much}更容易${VERDICT[toward]}`}`;
}

/** 主舞台上方的一句话结论 */
export function headline(A: Outcome, B: Outcome, same: boolean): string {
  if (same) return "两套设定相同，拖动右侧滑块试试";
  const roll = B.roll / A.roll - 1, balance = shiftText(A, B);
  const rollText = roll < -0.05 ? "侧倾变小" : roll > 0.05 ? "侧倾变大" : "侧倾几乎不变";
  return rollText === "侧倾几乎不变" && balance === "前后平衡几乎不变" ? "变化很小，侧倾和平衡都几乎不变" : `${rollText}，${balance}`;
}

const changedIn = (item: ItemId, a: Setup, b: Setup) => ITEMS[item].controls.filter((c) => a[c.key] !== b[c.key]);
const range = (c: Control, a: Setup, b: Setup) => `${c.format(a[c.key])} → ${c.format(b[c.key])}${c.unit && ` ${c.unit}`}`;
/** 改过哪些零件。一项的滑块全改了就只说零件名，否则说到前后 */
function changedNames(a: Setup, b: Setup, except?: Control): string {
  return ITEM_IDS.flatMap((i) => {
    const all = changedIn(i, a, b), rest = all.filter((c) => c !== except);
    return rest.length && rest.length === ITEMS[i].controls.length ? [ITEMS[i].partName] : rest.map((c) => c.name);
  }).join("、");
}

/**
 * 单件试验台上方的结论。台上只有一个零件，车的变化却可能来自别的零件，
 * 所以先说台上这个改了没有，再说整车的变化是谁带来的。
 */
export function benchHeadline(A: Outcome, B: Outcome, a: Setup, b: Setup, item: ItemId, axle: Axle): string {
  const others = (except?: Control) => changedNames(a, b, except);
  const here = ITEMS[item].controls.find((c) => c.axle === axle)!;
  if (!others()) return headline(A, B, true);
  const effect = headline(A, B, false);
  if (a[here.key] === b[here.key]) return `${here.name}没有改动，改的是${others()}：${effect}`;
  const own = `${here.name} ${range(here, a, b)}`, rest = others(here);
  return rest ? `${own}，${rest}也改了。合起来：${effect}` : `${own}：${effect}`;
}
