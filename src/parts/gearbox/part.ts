import { pendingBench, type Part } from "../types.ts";
import { gearing, type GearboxSpec } from "./law.ts";

export const gearbox = (spec: GearboxSpec): Part<"gearbox"> => ({ model: (_axle, setting) => gearing(spec, setting), bench: () => pendingBench("变速箱") });
