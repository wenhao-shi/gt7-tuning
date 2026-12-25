import { pendingBench, type Part } from "../types.ts";
import { powerCurve, type EngineSpec } from "./law.ts";

export const engine = (spec: EngineSpec): Part<"engine"> => ({ model: (_axle, setting) => powerCurve(spec, setting), bench: () => pendingBench("发动机") });
