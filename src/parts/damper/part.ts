import { pendingBench, type Part } from "../types.ts";
import { damperLaw, type DamperSpec } from "./law.ts";

export const damper = (spec: DamperSpec): Part<"damper"> => ({ model: (_axle, setting) => damperLaw(spec, setting), bench: () => pendingBench("减振器") });
