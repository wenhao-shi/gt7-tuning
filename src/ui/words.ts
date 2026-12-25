import type { BalanceCell } from "../engine/index.ts";
import { REASON, VERDICT } from "../library/index.ts";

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
