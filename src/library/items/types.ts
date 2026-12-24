import type { Axle } from "../../engine/index.ts";
import type { PartId } from "../../parts/index.ts";
import type { Setup, SetupKey } from "../setup.ts";

/** 一个滑块 */
export interface Control {
  key: SetupKey;
  name: string;
  axle: Axle;
  min: number; max: number; step: number;
  unit: string;
  format: (v: number) => string;
}

/** 一个调校项的资料：叫什么、能调多少、怎么讲。只有文字和数字，不含计算 */
export interface TuningItem {
  id: string;
  name: string;
  /** 零件的叫法，用在句子里 */
  partName: string;
  /** 由哪个零件体现。零件自带三维外形和试验台 */
  part: PartId;
  controls: Control[];
  presets: { name: string; b: Partial<Setup> }[];
  /** 改动这一项时，下列派生值也显示出来 */
  derived?: "rideFrequency";
  text: {
    /** “为什么”第一条：零件怎样影响侧倾。后面会接上“0.77° → 0.65°” */
    why: string;
    /** 共同抵抗侧倾的零件，作句子主语 */
    together: string;
    /** 主画面右下角的提示 */
    stage: string;
    bench: { manual: string; follow: string; followDetail: string; note: string };
    /** GT7 里怎么表示这一项 */
    game: string;
  };
}
