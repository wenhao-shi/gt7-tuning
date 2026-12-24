import type { Assessment } from "../engine/index.ts";

/** 对比用的固定横向加速度 g */
export const REF_G = 1.2;

/** 主舞台上方的一句话结论 */
export function headline(A: Assessment, B: Assessment, same: boolean): string {
  if (same) return "两套设定相同，拖动右侧滑块试试";
  const shift = B.balance - A.balance, roll = B.roll / A.roll - 1;
  const rollText = roll < -0.05 ? "侧倾变小" : roll > 0.05 ? "侧倾变大" : "侧倾几乎不变";
  if (Math.abs(shift) < 0.006)
    return rollText === "侧倾几乎不变" ? "变化很小，侧倾和平衡都几乎不变" : `${rollText}，前后平衡几乎不变`;
  const much = Math.abs(shift) > 0.03 ? "明显" : "略微";
  return shift > 0
    ? `${rollText}，前轮负担加重，${much}更容易推头`
    : `${rollText}，后轮负担加重，${much}更容易甩尾`;
}
