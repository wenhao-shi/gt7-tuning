import { pendingBench, type Part } from "../types.ts";

export const brake = (): Part<"brake"> => ({ model: (_axle, front) => front / 100, bench: () => pendingBench("制动") });
