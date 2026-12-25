import type { BalanceCell, BumpRun } from "../engine/index.ts";
import { BUMPS, DEFAULT_SETUP, ITEM_IDS, ITEMS, MEASURES, REASON, VERDICT, type ItemId, type MeasureId, type Setup } from "../library/index.ts";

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
/** 别处写好的文字里，数字前的连字符换成真正的减号，“-0”只写 0 */
export const minus = (text: string) => text.replace(/(?<![\d\w])-(?=\d)/g, "−").replace(/−(0(?:\.0+)?)(?![.\d])/g, "$1");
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
/** 接地力波动的百分数变了不到半个点 */
export const steadyBump = (a: number, b: number) => Math.abs(Math.round(b * 10) / 10 - Math.round(a * 10) / 10) < STEADY - 1e-9;
/** 过颠簸看接地力波动，百分数 */
export function bumpLine(where: string, a: number, b: number): string {
  return steadyBump(a, b) ? `${where}，车轮压得几乎一样稳` : `${where}，车轮压得${b < a ? "更稳" : "更不稳"}`;
}
const changed = (item: ItemId, setup: Setup) => ITEMS[item].controls.some((c) => setup[c.key] !== DEFAULT_SETUP[c.key]);
export const changedItems = (setup: Setup) => ITEM_IDS.filter((i) => changed(i, setup));
/** 结果是全部改动合在一起的。改的不只是眼前这一项时要说出来，否则玩家会以为都是它造成的 */
export function sourceLine(item: ItemId, setup: Setup): string | undefined {
  const all = changedItems(setup), names = all.map((i) => ITEMS[i].name).join("、");
  if (!all.length || (all.length === 1 && all[0] === item)) return;
  return all.length === 1 ? `这一项没改，变化来自${names}` : `${names}都改了，这是合起来的结果`;
}

/** 预设的那句话是在其他项都没改时核对的。改了别的，就要说清楚，不然可能和表里的数字对不上 */
export const lessonLine = (item: ItemId, lesson: string, setup: Setup) => (changedItems(setup).some((i) => i !== item) ? `其他项都没改时：${lesson}` : lesson);

/** 只在压路肩时才有的数字，按第一种路面算 */
export const KERB: Partial<Record<MeasureId, true>> = { variation: true, airborne: true, settle: true, jolt: true };
/** 变了不到这个比例的数字，不值得放进标题。看颠簸时要求高一些，离地差一两毫秒不值得说 */
const NOTABLE = 0.01, NOTABLE_BUMP = 0.1;
interface Figure { id: MeasureId; a: number; b: number }
/** 压到的那一侧（右侧）前后两个车轮里更糟的一个 */
const worst = (four: readonly number[]) => Math.max(four[1], four[3]);
/** 一段颠簸的四个数字，单位和 MEASURES 里的一样。一直在晃时没有“晃完” */
export const BUMP_FIGURES: { id: "variation" | "airborne" | "settle" | "jolt"; of: (r: BumpRun) => number | undefined }[] = [
  { id: "variation", of: (r) => worst(r.variation) * 100 }, { id: "airborne", of: (r) => worst(r.airborne) * 1000 },
  { id: "settle", of: (r) => r.settle }, { id: "jolt", of: (r) => r.jolt / 9.80665 },
];
export const bumpFigures = (a: BumpRun, b: BumpRun): Figure[] =>
  BUMP_FIGURES.flatMap(({ id, of }) => { const [was, is] = [of(a), of(b)]; return was === undefined || is === undefined ? [] : [{ id, a: was, b: is }]; });
/**
 * 有些项不靠平衡起作用（变速箱改的是最高车速）。平衡几乎不变时，标题改说这一项里变得最多的那个数字；都没变就没有。
 * 看颠簸时 road 是正在看的路面，数字也是这种路面上的。
 * 变多少按两个数里大的那个算，所以从 0 变起、或变成永远到不了，都算变了一整份
 */
export function figureLine(figures: Figure[], road?: string): string | undefined {
  const share = ({ a, b }: Figure) => (a === b ? 0 : !Number.isFinite(a) || !Number.isFinite(b) ? 1 : Math.abs(b - a) / Math.max(Math.abs(a), Math.abs(b)));
  const text = ({ id, a, b }: Figure) => [a, b].map((v) => num(v, MEASURES[id].digits));
  const top = figures.filter((f) => { const [was, is] = text(f); return was !== is && share(f) >= (road ? NOTABLE_BUMP : NOTABLE); }).sort((x, y) => share(y) - share(x))[0];
  if (!top) return;
  const { name, unit } = MEASURES[top.id], [was, is] = text(top);
  // 数字和单位用不换行的空格连着，窄的时候整段一起换行，不会剩一个单位
  const change = `${was} → ${is}${Number.isFinite(top.b) ? ` ${unit}` : ""}`.replaceAll(" ", "\u00a0");
  return `${road ? `${road}，` : KERB[top.id] ? `${BUMPS[0].name}时，` : ""}${name} ${change}`;
}
