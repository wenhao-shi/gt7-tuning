import type { Assessment, Axle, CornerFit } from "../engine/index.ts";
import { ITEM_IDS, ITEMS, type Control, type ItemId, type Setup } from "../library/index.ts";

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
export function benchHeadline(A: Assessment, B: Assessment, a: Setup, b: Setup, item: ItemId, axle: Axle): string {
  const others = (except?: Control) => changedNames(a, b, except);
  const here = ITEMS[item].controls.find((c) => c.axle === axle)!;
  if (!others()) return headline(A, B, true);
  const effect = headline(A, B, false);
  if (a[here.key] === b[here.key]) return `${here.name}没有改动，改的是${others()}：${effect}`;
  const own = `${here.name} ${range(here, a, b)}`, rest = others(here);
  return rest ? `${own}，${rest}也改了。合起来：${effect}` : `${own}：${effect}`;
}

type Fit = Pick<CornerFit, "delta" | "runoff">;
/** 分数约等于 1% 的过弯抓地；0.2 以内看不出差别，1 以上差别明显 */
const word = (d: number) =>
  Math.abs(d) < 0.2 ? "差别不大" : d > 0 ? (d > 1 ? "改后明显更适合" : "改后略适合")
    : d < -1 ? "原始明显更适合" : "原始略适合";

/** 一个弯的结论。会冲出路面就不能说“差别不大” */
export const cornerWord = ({ delta, runoff }: Fit) =>
  runoff && Math.abs(delta) < 0.2 ? "改后会冲出路面" : word(delta);

/** 改后车重放原始车的操作时冲出路面，在哪里 */
export const runoffNote = ({ runoff }: Fit) =>
  runoff === "corner" ? "同样的操作，改后车在弯里就冲出路面"
    : runoff === "after" ? "同样的操作，改后车出弯后越走越偏，冲出路面" : "";

/** 整条赛道的结论，和有几个弯会冲出路面 */
export function trackWord({ delta, corners }: { delta: number; corners: Fit[] }): { verdict: string; off: string } {
  const n = corners.filter((c) => c.runoff).length;
  return {
    verdict: n && Math.abs(delta) < 0.2 ? "改后不更适合" : word(delta),
    off: n ? `${n} 个弯会冲出路面` : "",
  };
}
