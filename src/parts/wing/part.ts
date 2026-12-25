import { pendingBench, type Part } from "../types.ts";
import { wingModel, type WingSpec } from "./law.ts";

/** 前轴是前唇，后轴是尾翼 */
export const wing = (spec: WingSpec): Part<"wing"> => ({ model: (_axle, setting) => wingModel(spec, setting), bench: (axle) => pendingBench(axle === "f" ? "前唇" : "尾翼") });
