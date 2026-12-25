/* 零件库的画面部分：React 组件。只有界面和整车的画面代码从这里导入 */
import type { ComponentType } from "react";
import type { Axle } from "../engine/index.ts";
import type { P3 } from "./kit/geometry.ts";
import type { PartId, Reading, Setting } from "./types.ts";

export interface RigProps<K extends PartId> {
  axle: Axle;
  setting: Setting<K>;
  color: string;
  /** 每帧调用，返回此刻的变形和受力 */
  read: () => Reading;
  /** 正在讲哪个调校项。只有几项共用的零件（轮胎）需要，和 Bench.byItem 一致 */
  item?: string;
  /** 变形的画面放大倍数。只有 PartView.magnified 为真的零件才需要用它 */
  magnify: number;
  /** 另一套台架的设定。变速箱靠它知道哪一挡改过 */
  other?: Setting<K>;
}

/** 台架上的小字，是网页文字，不画进三维画面。跟着读数走的内容或位置写成函数，每帧调用 */
export interface RigLabel { text: string | ((now: Reading) => string); /** 相对台架 */ at: P3 | ((now: Reading) => P3) }

/** 一个零件在试验台上的样子 */
export interface PartView<K extends PartId> {
  /** 台架和装在上面的零件，原点在台面中心 */
  Rig: ComponentType<RigProps<K>>;
  /** 真实变形太小、需要放大才看得见 */
  magnified: boolean;
  camera: { from: P3; at: P3 };
  /** 原始与改后两套台架各放在哪里，标签放在哪里（相对台架） */
  place: { a: P3; b: P3 };
  /** 上下排的零件（差速器、变速箱）在扁的画面里会很小，那时改成左右排，用这两个位置 */
  beside?: { a: P3; b: P3 };
  /** 画面的宽是高的几倍以上才改成左右排，默认 1.15。本身就宽的台架写大一些 */
  flat?: number;
  /** 箭头最长时会伸到的点（相对台架）。取景时留出来，加载拖到头也不出画面 */
  room?: P3[];
  tag: { a: P3; b: P3 };
  /** 台架上的小字，两套台架各写一份。内容和设定有关时写成函数 */
  labels?: RigLabel[] | ((p: Pick<RigProps<K>, "axle" | "setting" | "item" | "other">) => RigLabel[]);
  /** 画面上不是真实大小或快慢的地方，用一句话说明。变形放大的倍数由试验台自己写，不用在这里重复 */
  caveat?: string;
}
/** 台架还没做的零件先用它占位，pending.test.ts 靠这个名字找出它们。全部做完后删掉 */
export const pendingView = <K extends PartId>(): PartView<K> => ({
  Rig: () => null, magnified: false,
  camera: { from: [0.9, 0.8, 1.6], at: [0, 0.3, 0] }, place: { a: [-0.3, 0, 0], b: [0.3, 0, 0] }, tag: { a: [0, 0, 0], b: [0, 0, 0] },
});
export { arbView, Bar } from "./arb/view.tsx";
export { springView } from "./spring/view.tsx";
export { damperView } from "./damper/view.tsx";
export { diffView } from "./diff/view.tsx";
export { gearboxView } from "./gearbox/view.tsx";
export { tyreView } from "./tyre/view.tsx";
export { wingView } from "./wing/view.tsx";
export { brakeView } from "./brake/view.tsx";
export { engineView } from "./engine/view.tsx";
export { ballastView } from "./ballast/view.tsx";
