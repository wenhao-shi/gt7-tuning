import type { Axle, Law, PartMotion } from "../engine/index.ts";

/** 试验台的一个读数。x 是引擎里的变形量（SI），force 单位 N */
export interface Reading { x: number; force: number }

/** 图表的一根轴。scale 把 SI 换成显示单位 */
export interface ChartAxis { max: number; tick: number; unit: string; scale: number }

/**
 * 试验台需要知道的一切。界面按这份描述画滑块、图表和表格，不认识具体零件。
 */
export interface BenchSpec {
  /** 跟随过弯时，读引擎的哪一路变形 */
  channel: keyof PartMotion;
  /** 手动加载的滑块，单位为显示单位 */
  load: { label: string; unit: string; min: number; max: number; step: number; start: number };
  /** 手动加载量 → 变形 x */
  manual(axle: Axle, setting: number, load: number): number;
  chart: { title: string; caption: string; x: ChartAxis; y: ChartAxis };
  /** 零件旁边的标签：title 必有，detail 在窄屏省略 */
  tag(axle: Axle, setting: number): { title: string; detail?: string };
  /** 对比表的各行 */
  facts(axle: Axle, setting: number): { name: string; value: string }[];
  /** 有固定档位的零件：每一档的数值，画成柱状图 */
  steps?: { title: string; list(axle: Axle): { setting: number; name: string; value: number }[] };
}

/**
 * 一个零件的计算部分。Setting 用界面单位（档位、N/mm 等），换算成 SI 是零件自己的事。
 * 受力随单一变形量变化的零件（防倾杆、弹簧、减振器）都用这个接口。
 */
export interface Part {
  /** 某个设定下的受力规律，交给引擎 */
  law(axle: Axle, setting: number): Law;
  bench: BenchSpec;
}
