import type { AeroModel, Axle, DiffModel, DriveModel, Law, TyreModel } from "../engine/index.ts";

/** 发动机：转速 rpm → 功率 W */
export interface PowerCurve { power(rpm: number): number; readonly redline: number }
/** 接上发动机的变速箱 */
export type Gearing = Pick<DriveModel, "push" | "gearAt">;
/** 压上配重后，车身的质量、重心和惯量怎么变 */
export interface Load { mass: number; /** 离轴距中点多远 m，车尾方向为正 */ at: number }
/** 压着配重的那辆车，只有试验台要用。frontShare 就是装车时用的那个算法：放上这块配重，前轴承重占全车多少 0–1 */
export interface Carrier { /** 不含配重 kg */ mass: number; wheelbase: number; frontShare(load: Load): number }

/**
 * 每个零件由什么设定决定（setting，用界面单位，换算成 SI 是零件自己的事），交给引擎什么（model）。
 * 设定里可以有不是滑块的量，例如减振器要知道临界阻尼。它们由整车算好传进来，零件不知道自己装在哪辆车上。
 */
export interface PartTypes {
  /** 刀片档位 */
  arb: { setting: number; model: Law };
  /** N/mm */
  spring: { setting: number; model: Law };
  /** 占临界阻尼的 %；critical 是减振器处的临界阻尼 N·s/m */
  damper: { setting: { bump: number; rebound: number; critical: number }; model: Law };
  /** 度，camber 是 GT7 的“负外倾角”，toe 内束为正。外倾和束角由悬挂几何交给引擎，轮胎只负责它们让抓地怎么变 */
  tyre: { setting: { camber: number; toe: number }; model: TyreModel };
  /** GT7 的级数 */
  diff: { setting: { initial: number; accel: number; brake: number }; model: DiffModel };
  /** 前唇、尾翼的下压力，%。settled 只有试验台要用：装着它的车直线开到 v m/s、车身被压低以后，前、后底板离地多高 m */
  wing: { setting: { front: number; rear: number; settled?: (v: number) => Record<Axle, number> }; model: AeroModel };
  /** 前轴占多少 %；交给引擎的是 0–1 */
  brake: { setting: number; model: number };
  /** 最高车速 km/h（决定终传比）、六个挡的齿比、装着的发动机 */
  gearbox: { setting: { top: number; ratios: readonly number[]; engine: PowerCurve }; model: Gearing };
  /** 都是 % */
  engine: { setting: { output: number; restrictor: number }; model: PowerCurve };
  /** kg；position 是 GT7 的 −50（最前）到 50（最后） */
  ballast: { setting: { mass: number; position: number; car?: Carrier }; model: Load };
}
/** 有试验台的零件 */
export type PartId = keyof PartTypes;
export type Setting<K extends PartId> = PartTypes[K]["setting"];

/**
 * 试验台的一个读数。x 是主曲线的自变量，force 是主曲线在这里的值，单位都和 Bench 的曲线一致。
 * 只有空力在跟随回放时例外：刹车、加速、侧倾也会改变车身高度，force 取那一刻真实的下压力，可以不在曲线上
 */
export interface Reading {
  x: number; force: number;
  /** x 是速度的零件（减振器）：此刻离中间位置多远 m，压缩为正。只用来摆画面，受力和它无关 */
  place?: number;
}
/** 图表的一根轴。scale 把 SI 换成显示单位，min 默认 0 */
export interface ChartAxis { /** 这个量叫什么，写在读数前面。x 只在单看数字会弄错时才写 */ name?: string; min?: number; max: number; tick: number; unit: string; scale: number }

/** 某个设定下的零件放上试验台，界面需要知道的一切。界面按它画滑块、图表和表格，不认识具体零件 */
export interface Bench {
  /** 零件旁边的标签：detail 在窄屏省略 */
  tag: { title: string; detail?: string };
  /** 手动加载的滑块，单位为显示单位 */
  load: { label: string; unit: string; min: number; max: number; step: number; start: number };
  /** 手动加载量 → 曲线的 x。t 是秒数，只有来回运动的台架（减振器）才用它，不写就是第一个行程 */
  manual(load: number, t?: number): number;
  /** 手动加载时零件的位置，见 Reading.place */
  place?(load: number, t: number): number;
  /** 两种加载方式各一句：看什么 */
  hint?: { manual: string; follow?: string };
  /** 跟着读数走的一句补充，例如现在是几挡 */
  note?(x: number): string;
  /**
   * 图上的曲线，自变量和值都用 SI（发动机的自变量是 rpm）。第一条是主曲线，圆点和读数都读它。
   * 弹簧、防倾杆、减振器画的就是交给引擎的 Law，必须过原点、单调不减；功率、推力这类曲线不必
   */
  curves: { name?: string; law: (x: number) => number }[];
  chart: { title: string; caption: string; x: ChartAxis; y: ChartAxis; /** x 有正有负时，负的一边和正的一边各叫什么 */ sides?: [string, string]; /** 图上一条竖线，标出值得找的位置。at 用 SI */ mark?: { at: number; text: string } };
  /** 跟随回放时会远远超出手动加载范围的零件，那时换用这两根轴 */
  wide?: { x: ChartAxis; y: ChartAxis };
  /** 对比表的各行。同一个零件不论什么设定，行数和名称都相同 */
  facts: { name: string; value: string }[];
  /** 有固定档位的零件：每一档的数值，画成柱状图。at 是现在这一档的位置 */
  steps?: { title: string; at: number; list: { name: string; value: number }[] };
  /** 几个调校项共用一个零件、但要看的不是同一件事时，按调校项的 id 换成另一张台（轮胎：默认讲外倾角，toe 讲束角） */
  byItem?: Readonly<Record<string, Bench>>;
  /** 还没做。全部做完后删掉这一行和 pendingBench */
  pending?: true;
}

/** 一个零件的计算部分 */
export interface Part<K extends PartId> {
  model(axle: Axle, setting: Setting<K>): PartTypes[K]["model"];
  bench(axle: Axle, setting: Setting<K>): Bench;
}

/** 试验台还没做的零件先用它占位 */
export const pendingBench = (title: string): Bench => ({
  pending: true, tag: { title }, load: { label: "加载", unit: "", min: 0, max: 1, step: 0.1, start: 0 }, manual: (x) => x,
  curves: [{ law: (x) => x }], facts: [], chart: { title: "试验台还没做", caption: "", x: { max: 1, tick: 1, unit: "", scale: 1 }, y: { max: 1, tick: 1, unit: "", scale: 1 } },
});
