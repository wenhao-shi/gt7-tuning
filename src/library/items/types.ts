import type { Axle, Phase } from "../../engine/index.ts";
import type { PartId } from "../../parts/index.ts";
import type { BumpId } from "../bumps.ts";
import type { CornerId } from "../corners.ts";
import type { ChannelId, MeasureId } from "../measures.ts";
import type { Setup, SetupKey } from "../setup.ts";

/** 一个滑块 */
export interface Control {
  key: SetupKey;
  name: string;
  /** 不分前后的滑块没有这一项 */
  axle?: Axle;
  min: number; max: number; step: number;
  unit: string;
  format: (v: number) => string;
  /** 主读数用 GT7 的单位。滑块自己的值不是 GT7 的单位时（弹簧用 N/mm），写出主读数是哪个量，滑块的值退到次要位置 */
  lead?: MeasureId;
  /** 滑块的值已经是 GT7 的单位时，次要位置写哪个真实的量 */
  real?: MeasureId;
}
export interface Preset {
  name: string;
  b: Partial<Setup>;
  /** 点了以后看什么，一句话 */
  lesson: string;
}

export interface ItemText {
  /** 调它，车会怎样变 */
  change: string;
  why: string;
  cost: string;
  /** 什么情况下往哪边调 */
  turn: string;
  /** 试验台上看什么。有试验台的项必有 */
  bench?: string;
  /** 和 GT7 不同的地方 */
  game?: string;
}
/** 还没写的文字用它占位，全部写完后删掉 */
export const PENDING = "待写";
export const pendingText: ItemText = { change: PENDING, why: PENDING, cost: PENDING, turn: PENDING, bench: PENDING };

/** 车上会发光的东西。upperArm、tieRod 是调外倾角、束角时真正动的杆，没有试验台；floor 是底板和离地高度的标线，不是零件 */
export type GlowId = PartId | "upperArm" | "tieRod" | "floor";

/** 一个调校项的资料：叫什么、能调多少、怎么讲。只有文字和数字，不含计算 */
export interface TuningItem {
  id: string;
  name: string;
  /** GT7 里的叫法 */
  gt7: string;
  /** main 在设定栏上，more 收在“更多”里 */
  group: "main" | "more";
  controls: Control[];
  presets: Preset[];
  /** 讲它时哪些零件发光。其余一律不发光 */
  glow: GlowId[];
  /** 试验台上放哪个零件。没有对应零件的项（车身高度）不写 */
  part?: PartId;
  /** 打开时停在哪里：变化最明显的地方 */
  start: { corner: CornerId; phase: Phase } | { bump: BumpId };
  /** 滑块下面列出的派生数字 */
  measures: MeasureId[];
  /** 默认的几条曲线之外，再加一条和它最有关的 */
  chart?: ChannelId;
  text: ItemText;
}
